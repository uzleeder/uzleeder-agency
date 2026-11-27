const { randomBytes, randomUUID } = require("node:crypto");
const { body, json, onlyPost } = require("./http");
const store = require("./store");

const { getJSON, putJSON, listAll, newest } = store._raw;
const INVITES = "reviews/invites/";
const RESPONSES = "reviews/responses/";
const VALID_TOKEN = /^[A-Za-z0-9_-]{43}$/;
const LIFETIME = 30 * 24 * 60 * 60 * 1000;
const LANGUAGES = ["en", "uz", "ru"];
const privateStorage = () => store.configured() && store.accessMode() === "private";
const unavailable = res => json(res, 503, { error: "Private testimonial storage is unavailable." });
const field = (value, max) => typeof value === "string" && value.trim().length <= max ? value.trim() : null;

async function create(res, data) {
  if (!privateStorage()) return unavailable(res);
  const project = field(data.project ?? "", 120);
  if (project === null) return json(res, 400, { error: "Enter a project name of up to 120 characters." });
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const invite = { id: randomUUID(), project, expiresAt: new Date(now + LIFETIME).toISOString() };
  await putJSON(INVITES + token + ".json", invite, false);
  await store.log({ action: "review.invite", object: invite.id });
  return json(res, 201, { id: invite.id, path: "/testimonial.html#" + token });
}

async function list(res) {
  if (!privateStorage()) return unavailable(res);
  const records = newest(await listAll(INVITES)).slice(0, 100);
  const invites = [];
  for (let i = 0; i < records.length; i += 15) {
    const group = await Promise.all(records.slice(i, i + 15).map(async ({ pathname }) => {
      const file = pathname.slice(INVITES.length);
      const invite = await getJSON(pathname);
      if (!invite) return null;
      const response = await getJSON(RESPONSES + invite.id + ".json");
      const expired = Date.parse(invite.expiresAt) <= Date.now();
      const state = response ? "submitted" : expired ? "expired" : "open";
      const path = state === "open" ? "/testimonial.html#" + file.slice(0, -5) : undefined;
      return { ...invite, state, path, response };
    }));
    invites.push(...group.filter(Boolean));
  }
  return json(res, 200, { invites });
}

async function publicReview(req, res) {
  if (!onlyPost(req, res)) return;
  if (!privateStorage()) return unavailable(res);
  let data;
  try { data = await body(req); } catch { return json(res, 400, { error: "Invalid request." }); }
  if (!data || typeof data.token !== "string" || !VALID_TOKEN.test(data.token)) {
    return json(res, 404, { code: "invalid" });
  }
  try {
    const invite = await getJSON(INVITES + data.token + ".json");
    if (!invite) return json(res, 404, { code: "invalid" });
    const key = RESPONSES + invite.id + ".json";
    if (await getJSON(key)) return json(res, 409, { code: "submitted" });
    if (Date.parse(invite.expiresAt) <= Date.now()) return json(res, 410, { code: "expired" });
    if (data.action === "check") return json(res, 200, { project: invite.project });
    if (data.action !== "submit") return json(res, 400, { code: "validation" });

    const name = field(data.name, 80);
    const role = field(data.role ?? "", 120);
    const text = field(data.text, 2500);
    const rating = data.rating ?? 0;
    if (!name || role === null || !text || !Number.isInteger(rating) || rating < 0 || rating > 5 ||
        !LANGUAGES.includes(data.lang) || typeof data.consent !== "boolean") {
      return json(res, 400, { code: "validation" });
    }

    const review = { name, role, text, lang: data.lang, rating, consent: data.consent, submittedAt: new Date().toISOString() };
    try {
      await putJSON(key, review, false);
    } catch (error) {
      if (await getJSON(key)) return json(res, 409, { code: "submitted" });
      throw error;
    }
    await store.log({ action: "review.received", actor: "Client", object: invite.id });
    return json(res, 201, { ok: true });
  } catch {
    console.error("Testimonial storage operation failed");
    return json(res, 500, { code: "storage" });
  }
}

module.exports = { create, list, publicReview };
