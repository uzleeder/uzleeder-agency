/* UzLeeder team robots (/team): the AI teammates as real 3D characters.
   Each robot is built from simple shapes on a small skeleton (hips → torso → head, shoulders → elbows → hands,
   hips → knees → ankles), dressed in its teammate's colours, outfit and prop, and animated by hand-written poses
   that blend into each other: idle breathing and weight shifts, a walk and a run with real steps, a jump, wave,
   dance, think, celebrate, point, work on a laptop, read, meditate, relax, and a signature move per prop.
   It chases the cursor (or walks to a tap on a phone), catches it with a jump, and when nobody plays with it,
   it entertains itself. Only the robot in the frame is live; the others show a still picture of themselves.
   Bundled with three.js into /team-robots.js by build/build-robots.mjs; team-stage.js loads it. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial,
  SphereGeometry, CylinderGeometry, CapsuleGeometry, TorusGeometry, PlaneGeometry, BoxGeometry, ConeGeometry,
  CanvasTexture, SpriteMaterial, Sprite, HemisphereLight, DirectionalLight, PMREMGenerator, Color, Vector3, Vector2,
  Raycaster, Plane, DoubleSide, ACESFilmicToneMapping, SRGBColorSpace, MathUtils, Quaternion
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const TAU = Math.PI * 2, clamp = MathUtils.clamp, lerp = MathUtils.lerp;
const smooth = (x) => x * x * (3 - 2 * x);
const HIP_Y = 0.6;             // hips above the floor when standing
const HEIGHT = 2.12;           // whole robot
const EYE_Y = 0.46;            // eyes, in the head

/* ---------- looks: the UzLeeder 12-robot ability system ----------
   Each teammate is one role with its signature colour, armour, outfit, tools and two signature moves. */
const LOOKS = {
  chatgpt: { role: "explorer", armor: "white", accent: "#3fa9ff", moves: ["explore", "dance", "think"] },
  codex: { role: "developer", armor: "dark", accent: "#5dff3a", eye: "#c9ffb4", hood: "#16181c", trim: "#5dff3a", phones: "#2c5a20", moves: ["work", "focus"] },
  "claude code": { role: "strategist", armor: "dark", accent: "#ff8a2a", hood: "#c9691f", scarf: "#d77c2e", cape: "#7a3f14", prop: "tablet", moves: ["analyze", "plan"] },
  perplexity: { role: "analyst", armor: "white", accent: "#a65bff", phones: "#5e34c4", glasses: true, prop: "tablet", moves: ["research", "report"] },
  gemini: { role: "innovator", armor: "white", accent: "#7f9cff", halo: true, shoulders: ["#4285f4", "#ea4335", "#fbbc05", "#34a853"], moves: ["sketch", "innovate"] },
  elevenlabs: { role: "communicator", armor: "white", accent: "#2fd8ff", phones: "#17222c", prop: "mic", moves: ["talk", "share"] },
  higgsfield: { role: "artist", armor: "white", accent: "#ff3fd0", phones: "#7d3dff", prop: "camera", moves: ["shoot", "sketch"] },
  claude: { role: "traveler", armor: "dark", accent: "#ffc21f", hat: "#b98a3e", phones: "#d9a21b", prop: "map", moves: ["explore", "guide"] },
  cursor: { role: "builder", armor: "white", accent: "#cfe0f5", pack: "#3d6b2b", belt: "#5b3f22", prop: "wrench", moves: ["build", "engineer"] },
  n8n: { role: "guardian", armor: "dark", accent: "#ff2a3a", eye: "#ff4545", prop: "shield", propHand: "L", free: "R", moves: ["defend", "alert"] },
  midjourney: { role: "creative", armor: "white", accent: "#4dff7a", beret: "#16171c", prop: "brush", palette: true, free: "R", moves: ["perform", "show"] },
  notebooklm: { role: "scholar", armor: "dark", accent: "#7a6bff", phones: "#5b45d6", gradcap: true, prop: "book", moves: ["readStand", "teach"] }
};

/* ---------- materials ---------- */
function materials(look, env) {
  const accent = new Color(look.accent);
  const glossBlack = new MeshPhysicalMaterial({ color: 0x0b0c0f, roughness: 0.26, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1 });
  const screen = new MeshPhysicalMaterial({ color: 0x020203, roughness: 0.1, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4 });
  // "white" is the armour plating: white, or graphite for the dark-armoured roles
  const white = look.armor === "dark"
    ? new MeshPhysicalMaterial({ color: 0x2a2d35, roughness: 0.3, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 })
    : new MeshPhysicalMaterial({ color: 0xeef0f3, roughness: 0.3, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12 });
  const joint = new MeshPhysicalMaterial({ color: 0x101114, roughness: 0.35, metalness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const glow = new MeshBasicMaterial({ color: accent, toneMapped: false });
  const eye = new MeshBasicMaterial({ color: look.eye ? new Color(look.eye) : new Color("#e6f8ff").lerp(accent, 0.18), toneMapped: false });
  const hands = look.hands ? new MeshPhysicalMaterial({ color: look.hands, roughness: 0.4, clearcoat: 0.5, emissive: new Color(look.hands), emissiveIntensity: 0.25 }) : joint;
  const cloth = (c) => new MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, side: DoubleSide });
  return { glossBlack, screen, white, joint, glow, eye, hands, cloth, accent };
}

/* ---------- geometry helpers ---------- */
const G = {};
function geo(key, make) { return G[key] || (G[key] = make()); }
const rbox = (w, h, d, r) => geo("rb" + [w, h, d, r], () => new RoundedBoxGeometry(w, h, d, 5, r));
const cap = (r, l) => geo("cp" + [r, l], () => new CapsuleGeometry(r, l, 6, 14));
const sph = (r) => geo("sp" + r, () => new SphereGeometry(r, 28, 18));
const cyl = (rt, rb, h, s = 28) => geo("cy" + [rt, rb, h, s], () => new CylinderGeometry(rt, rb, h, s));
const tor = (r, t, arc = TAU) => geo("to" + [r, t, arc], () => new TorusGeometry(r, t, 10, 40, arc));
function mesh(g, m, x = 0, y = 0, z = 0) { const o = new Mesh(g, m); o.position.set(x, y, z); return o; }

/* ---------- a robot ----------
   The UzLeeder robot (from the character sheet): a big glossy helmet with a dark visor and two glowing eyes,
   white ear cups with light rings and a band over the top; white armour on a black frame — chest plate with the
   UzLeeder mark, round shoulder pads, arm and leg shells — black gloves with glowing wrists, a black backpack,
   chunky boots with glowing soles. Each teammate adds its glow colour, outfit and prop. */
function buildRobot(look, iconImg, mats) {
  const M = mats;
  const R = { look, root: new Group(), parts: {} };
  const P = R.parts;
  const root = R.root;
  const hips = P.hips = new Group(); hips.position.y = HIP_Y; hips.rotation.order = "ZXY"; root.add(hips);
  hips.add(mesh(rbox(0.44, 0.2, 0.32, 0.09), M.joint, 0, -0.03, 0));
  for (const s of [1, -1]) hips.add(mesh(rbox(0.12, 0.16, 0.3, 0.05), M.white, s * 0.2, -0.04, 0));   // hip plates
  if (look.belt) {                // the builder's tool belt
    const bm = new MeshStandardMaterial({ color: look.belt, roughness: 0.7 });
    const belt = mesh(tor(0.255, 0.038), bm, 0, 0.02, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.74, 1); hips.add(belt);
    for (const [x, z] of [[0.17, 0.15], [-0.17, 0.15], [0.24, -0.02]]) hips.add(mesh(rbox(0.1, 0.13, 0.07, 0.02), bm, x, -0.05, z));
  }

  const torso = P.torso = new Group(); torso.position.y = 0.06; hips.add(torso);
  torso.add(mesh(rbox(0.58, 0.5, 0.4, 0.16), M.joint, 0, 0.27, 0));                   // the frame
  torso.add(mesh(rbox(0.56, 0.36, 0.14, 0.09), M.white, 0, 0.33, 0.14));              // chest plate
  torso.add(mesh(rbox(0.5, 0.1, 0.36, 0.045), M.white, 0, 0.08, 0.01));               // belly band
  const mark = new Mesh(geo("mark", () => new PlaneGeometry(0.16, 0.147)), new MeshBasicMaterial({ map: brandMark(look.armor !== "dark"), transparent: true }));
  mark.position.set(0, 0.34, 0.212); torso.add(mark);
  // backpack, with the teammate's logo (or the UzLeeder mark)
  const pack = P.pack = new Group(); pack.position.set(0, 0.3, -0.25); torso.add(pack);
  pack.add(mesh(rbox(0.44, 0.4, 0.16, 0.07), look.pack ? new MeshPhysicalMaterial({ color: look.pack, roughness: 0.45, clearcoat: 0.5 }) : M.glossBlack, 0, 0, -0.04));
  for (const s of [1, -1]) pack.add(mesh(rbox(0.018, 0.3, 0.02, 0.008), M.glow, s * 0.2, 0, -0.12));
  let backMap = brandMark(false);
  if (iconImg) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#f4f6f9"; g.beginPath(); if (g.roundRect) g.roundRect(4, 4, 120, 120, 30); else g.rect(4, 4, 120, 120); g.fill();
    try { g.drawImage(iconImg, 22, 22, 84, 84); backMap = new CanvasTexture(c); backMap.colorSpace = SRGBColorSpace; } catch (e) { /* keep the mark */ }
  }
  const badge = new Mesh(geo("badge", () => new PlaneGeometry(0.17, 0.17)), new MeshBasicMaterial({ map: backMap, transparent: true }));
  badge.position.set(0, 0, -0.122); badge.rotation.y = Math.PI; pack.add(badge);
  torso.add(mesh(cyl(0.1, 0.11, 0.1), M.joint, 0, 0.55, 0));                         // neck

  /* head */
  const head = P.head = new Group(); head.position.y = 0.58; torso.add(head);
  head.add(mesh(rbox(1.04, 0.88, 0.9, 0.42), M.glossBlack, 0, 0.45, 0));
  head.add(mesh(rbox(0.86, 0.62, 0.14, 0.22), M.screen, 0, 0.43, 0.39));
  const eyes = P.eyes = new Group(); eyes.position.set(0, EYE_Y, 0.465); head.add(eyes);
  P.eyeL = mesh(rbox(0.17, 0.19, 0.04, 0.05), M.eye, 0.18, 0, 0); eyes.add(P.eyeL);
  P.eyeR = mesh(rbox(0.17, 0.19, 0.04, 0.05), M.eye, -0.18, 0, 0); eyes.add(P.eyeR);
  // a soft glow around each eye (the visor lights up around them)
  const glowM = new MeshBasicMaterial({ map: glowTexture(), color: new Color("#bfefff").lerp(M.accent, 0.35), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.6, blending: 2 });
  for (const s of [1, -1]) { const g = mesh(geo("glow", () => new PlaneGeometry(0.46, 0.46)), glowM, s * 0.18, 0, -0.012); eyes.add(g); P["glow" + (s > 0 ? "L" : "R")] = g; }
  // happy "^ ^" and calm "◡ ◡" eyes (arcs), shown instead of the squares
  const arcG = tor(0.075, 0.022, Math.PI);
  P.arcL = mesh(arcG, M.eye, 0.18, -0.02, 0.01); P.arcR = mesh(arcG, M.eye, -0.18, -0.02, 0.01);
  eyes.add(P.arcL, P.arcR); P.arcL.scale.setScalar(0.001); P.arcR.scale.setScalar(0.001);
  // ear cups + band (headphones); some teammates wear coloured ones
  const cupMat = look.phones ? new MeshPhysicalMaterial({ color: look.phones, roughness: 0.3, clearcoat: 1 }) : M.white;
  for (const s of [1, -1]) {
    const cup = mesh(cyl(0.2, 0.2, 0.14), cupMat, s * 0.53, 0.44, 0); cup.rotation.z = Math.PI / 2; head.add(cup);
    const inner = mesh(cyl(0.135, 0.135, 0.03), M.joint, s * 0.605, 0.44, 0); inner.rotation.z = Math.PI / 2; head.add(inner);
    const ring = mesh(tor(0.16, 0.02), M.glow, s * 0.602, 0.44, 0); ring.rotation.y = Math.PI / 2; head.add(ring);
    const em = new Mesh(geo("earmark", () => new PlaneGeometry(0.15, 0.138)), new MeshBasicMaterial({ map: brandMark(false), transparent: true }));
    em.position.set(s * 0.623, 0.44, 0); em.rotation.y = s * Math.PI / 2; head.add(em);                // the mark on each ear
  }
  head.add(mesh(tor(0.5, look.phones ? 0.05 : 0.038, Math.PI), cupMat, 0, 0.44, -0.06));
  if (look.hood) {
    const hood = mesh(geo("hood", () => new SphereGeometry(0.7, 32, 18, 0, Math.PI)), M.cloth(look.hood), 0, 0.45, 0.02);
    hood.rotation.y = Math.PI; hood.scale.set(1, 0.86, 0.95); head.add(hood);
    if (look.trim) { const tr = mesh(tor(0.69, 0.024), M.glow, 0, 0.45, 0.02); tr.scale.set(1, 0.86, 1); head.add(tr); }
  }
  if (look.beret) {
    const b = mesh(sph(0.47), M.cloth(look.beret), -0.06, 0.88, -0.04); b.scale.set(1, 0.3, 1); b.rotation.z = 0.16; head.add(b);
    head.add(mesh(cyl(0.015, 0.02, 0.06, 8), M.cloth(look.beret), -0.09, 1.03, -0.04));
  }
  if (look.glasses) {
    const fr = new MeshBasicMaterial({ color: new Color("#9fe8ff"), toneMapped: false });
    for (const s of [1, -1]) head.add(mesh(tor(0.135, 0.016), fr, s * 0.18, EYE_Y, 0.5));
    head.add(mesh(rbox(0.12, 0.022, 0.02, 0.008), fr, 0, EYE_Y + 0.02, 0.5));
  }
  if (look.hat) {                 // the traveller's wide-brimmed hat
    const hm = M.cloth(look.hat), hat = new Group(); hat.position.set(0, 0.84, -0.02); hat.rotation.set(-0.08, 0, 0.1); head.add(hat);
    hat.add(mesh(cyl(0.68, 0.7, 0.035, 40), hm));
    hat.add(mesh(cyl(0.36, 0.42, 0.26, 32), hm, 0, 0.14, 0));
    hat.add(mesh(cyl(0.425, 0.425, 0.06, 32), new MeshStandardMaterial({ color: 0x3b2a18, roughness: 0.8 }), 0, 0.05, 0));
  }
  if (look.gradcap) {             // the scholar's mortarboard, with a glowing tassel
    const cm = new MeshPhysicalMaterial({ color: 0x15161b, roughness: 0.5, clearcoat: 0.4 }), cap = new Group();
    cap.position.set(0, 0.86, -0.02); cap.rotation.x = -0.1; head.add(cap);
    cap.add(mesh(cyl(0.36, 0.42, 0.16, 32), cm, 0, 0.05, 0));
    const board = mesh(new BoxGeometry(0.86, 0.035, 0.86), cm, 0, 0.14, 0); board.rotation.y = Math.PI / 4; cap.add(board);
    cap.add(mesh(sph(0.03), M.glow, 0, 0.165, 0));
    const tas = P.tassel = new Group(); tas.position.set(0.44, 0.15, 0.2); cap.add(tas);
    tas.add(mesh(cyl(0.008, 0.008, 0.22, 6), M.glow, 0, -0.11, 0)); tas.add(mesh(cyl(0.032, 0.02, 0.08, 10), M.glow, 0, -0.25, 0));
  }
  if (look.halo) {
    const halo = P.halo = new Group(); halo.position.y = 0.6; halo.rotation.x = 0.12; torso.add(halo);
    look.shoulders.forEach((c, k) => {
      const a = mesh(tor(0.64, 0.024, Math.PI / 2), new MeshBasicMaterial({ color: c, toneMapped: false }));
      a.rotation.x = Math.PI / 2; a.rotation.z = k * Math.PI / 2; halo.add(a);
    });
  }
  if (look.scarf) {
    const sc = M.cloth(look.scarf);
    const ring = mesh(tor(0.25, 0.085), sc, 0, 0.54, 0); ring.rotation.x = Math.PI / 2; torso.add(ring);
    const tail = P.scarfTail = new Group(); tail.position.set(0.13, 0.5, 0.25); torso.add(tail);
    tail.add(mesh(rbox(0.12, 0.28, 0.05, 0.022), sc, 0, -0.13, 0));
  }
  if (look.cape) {
    const cp = P.cape = new Group(); cp.position.set(0, 0.52, -0.36); torso.add(cp);
    cp.add(mesh(rbox(0.72, 0.7, 0.025, 0.012), M.cloth(look.cape), 0, -0.34, -0.02));
  }

  /* arms: L is the robot's left (+x), R its right (-x) */
  for (const [side, s] of [["L", 1], ["R", -1]]) {
    const sh = P["sh" + side] = new Group(); sh.position.set(s * 0.39, 0.44, 0); sh.rotation.order = "ZYX"; torso.add(sh);
    const padMat = look.shoulders ? new MeshPhysicalMaterial({ color: look.shoulders[side === "L" ? 0 : 1], roughness: 0.35, clearcoat: 0.8 }) : M.white;
    sh.add(mesh(sph(0.1), M.joint));
    const pad = mesh(sph(0.15), padMat, s * 0.025, 0.03, 0); pad.scale.set(1, 0.85, 1); sh.add(pad);
    sh.add(mesh(cap(0.084, 0.08), M.white, 0, -0.14, 0));
    const el = P["el" + side] = new Group(); el.position.y = -0.25; sh.add(el);
    el.add(mesh(sph(0.078), M.joint));
    const er = mesh(tor(0.08, 0.012), M.glow); er.rotation.x = Math.PI / 2; el.add(er);
    el.add(mesh(cap(0.082, 0.06), M.white, 0, -0.1, 0));
    const wr = mesh(tor(0.074, 0.014), M.glow, 0, -0.185, 0); wr.rotation.x = Math.PI / 2; el.add(wr);
    const hand = P["hand" + side] = new Group(); hand.position.y = -0.21; el.add(hand);
    const fist = mesh(sph(0.1), M.hands, 0, -0.045, 0); fist.scale.set(1, 1.08, 0.95); hand.add(fist);
    hand.add(mesh(sph(0.04), M.hands, -s * 0.07, -0.02, 0.045));                         // thumb
  }
  /* legs */
  for (const [side, s] of [["L", 1], ["R", -1]]) {
    const hp = P["hp" + side] = new Group(); hp.position.set(s * 0.13, -0.05, 0); hp.rotation.order = "ZYX"; hips.add(hp);
    hp.add(mesh(sph(0.1), M.joint));
    hp.add(mesh(cap(0.125, 0.06), M.white, 0, -0.115, 0));
    const kn = P["kn" + side] = new Group(); kn.position.y = -0.23; hp.add(kn);
    kn.add(mesh(sph(0.1), M.joint));
    const kr = mesh(tor(0.104, 0.013), M.glow); kr.rotation.x = Math.PI / 2; kn.add(kr);
    kn.add(mesh(cap(0.115, 0.05), M.white, 0, -0.1, 0));
    const an = P["an" + side] = new Group(); an.position.y = -0.2; kn.add(an);
    an.add(mesh(sph(0.07), M.joint));
    an.add(mesh(rbox(0.27, 0.15, 0.37, 0.07), M.glossBlack, 0, -0.06, 0.04));           // boot
    an.add(mesh(rbox(0.21, 0.05, 0.13, 0.02), M.white, 0, 0.0, 0.15));                   // toe cap
    an.add(mesh(rbox(0.275, 0.022, 0.375, 0.01), M.glow, 0, -0.13, 0.04));              // glowing sole edge
    an.add(mesh(rbox(0.25, 0.02, 0.35, 0.01), M.joint, 0, -0.137, 0.04));
  }

  /* props */
  addProps(R, M);
  root.traverse((o) => { if (o.isMesh) o.userData.robot = R; });
  return R;
}

function addProps(R, M) {
  const P = R.parts, look = R.look, hR = P.handR, hL = P.handL;
  const metal = new MeshPhysicalMaterial({ color: 0xcfd5dc, metalness: 0.9, roughness: 0.25 });
  const dark = new MeshPhysicalMaterial({ color: 0x1a1b20, roughness: 0.4, clearcoat: 0.6 });
  // things held in the right hand hang along the forearm: local -y is "out of the fist"
  if (look.prop === "magnifier") {
    const g = P.prop = new Group(); g.position.set(0, -0.07, 0.03); hR.add(g);
    g.add(mesh(cyl(0.024, 0.028, 0.2, 12), dark, 0, -0.06, 0));
    const ring = mesh(tor(0.13, 0.022), metal, 0, -0.29, 0); g.add(ring);
    const glass = mesh(cyl(0.125, 0.125, 0.008, 32), new MeshPhysicalMaterial({ color: 0xbfefff, transparent: true, opacity: 0.35, roughness: 0, metalness: 0, clearcoat: 1 }), 0, -0.29, 0);
    glass.rotation.x = Math.PI / 2; g.add(glass);
  }
  if (look.prop === "mic") {
    const g = P.prop = new Group(); g.position.set(0, -0.03, 0.06); g.rotation.x = -1.2; hR.add(g);
    g.add(mesh(cyl(0.028, 0.022, 0.22, 14), dark, 0, 0.05, 0));
    g.add(mesh(sph(0.06), new MeshPhysicalMaterial({ color: 0x2b2d33, metalness: 0.6, roughness: 0.45 }), 0, 0.19, 0));
  }
  if (look.prop === "tablet") {
    const g = P.prop = new Group(); g.position.set(0, -0.05, 0.1); g.rotation.x = -1.35; hR.add(g);
    g.add(mesh(rbox(0.36, 0.26, 0.025, 0.02), dark));
    g.add(mesh(rbox(0.32, 0.22, 0.004, 0.01), new MeshBasicMaterial({ color: new Color(look.accent).multiplyScalar(0.55), toneMapped: false }), 0, 0, 0.014));
  }
  if (look.prop === "clapper") {
    const g = P.prop = new Group(); g.position.set(0, -0.06, 0.12); g.rotation.x = -1.4; hR.add(g);
    g.add(mesh(new BoxGeometry(0.34, 0.24, 0.025), dark));
    const top = P.clapTop = new Group(); top.position.set(-0.17, 0.13, 0); g.add(top);
    const bar = mesh(new BoxGeometry(0.34, 0.05, 0.026), new MeshBasicMaterial({ color: 0xf2f2f2 }), 0.17, 0.025, 0); top.add(bar);
    for (let k = 0; k < 4; k++) top.add(mesh(new BoxGeometry(0.04, 0.051, 0.027), dark, 0.05 + k * 0.08, 0.025, 0));
  }
  if (look.prop === "book" || look.prop === "map") {
    const g = P.prop = new Group(); g.position.set(0, -0.08, 0.06); hR.add(g);
    const map = look.prop === "map";
    const cover = new MeshPhysicalMaterial({ color: map ? 0xc9a46a : 0x6b3f8a, roughness: 0.6, clearcoat: 0.3 });
    const paper = new MeshStandardMaterial({ color: map ? 0xe8d6a6 : 0xf1ead8, roughness: 0.9 });
    // two halves hinged at the spine (local x = 0); "open" rotates them apart
    for (const s of [1, -1]) {
      const half = P["book" + (s > 0 ? "A" : "B")] = new Group(); half.rotation.y = s * 1.45; g.add(half);
      half.add(mesh(new BoxGeometry(0.18, 0.26, 0.018), cover, s * 0.09, 0, 0));
      half.add(mesh(new BoxGeometry(0.165, 0.24, 0.02), paper, s * 0.085, 0, s > 0 ? 0.012 : 0.012));
    }
  }
  if (look.prop === "camera") {
    const g = P.prop = new Group(); g.position.set(0, -0.09, 0.05); g.rotation.x = -1.5; hR.add(g);
    g.add(mesh(rbox(0.28, 0.18, 0.13, 0.03), dark));
    const lens = mesh(cyl(0.068, 0.075, 0.11, 28), new MeshPhysicalMaterial({ color: 0x0e0f12, metalness: 0.6, roughness: 0.3 }), 0, 0, 0.11); lens.rotation.x = Math.PI / 2; g.add(lens);
    const glass = mesh(cyl(0.05, 0.05, 0.01, 24), new MeshBasicMaterial({ color: new Color(look.accent).multiplyScalar(0.7), toneMapped: false }), 0, 0, 0.167); glass.rotation.x = Math.PI / 2; g.add(glass);
    g.add(mesh(rbox(0.07, 0.04, 0.05, 0.01), new MeshBasicMaterial({ color: 0xffffff }), 0.08, 0.105, 0));
  }
  if (look.prop === "wrench") {
    const g = P.prop = new Group(); g.position.set(0, -0.05, 0.03); g.rotation.x = -0.5; hR.add(g);
    g.add(mesh(cyl(0.022, 0.022, 0.32, 10), metal, 0, -0.14, 0));
    g.add(mesh(rbox(0.12, 0.07, 0.035, 0.01), metal, 0, -0.32, 0));
    for (const x of [0.04, -0.04]) g.add(mesh(rbox(0.032, 0.07, 0.035, 0.008), metal, x, -0.38, 0));
  }
  if (look.prop === "shield") {       // strapped to the left forearm, facing outwards
    const g = P.prop = new Group(); g.position.set(0.05, -0.12, 0.12); P.elL.add(g);
    g.add(mesh(rbox(0.44, 0.54, 0.05, 0.1), new MeshPhysicalMaterial({ color: 0x1b1c21, roughness: 0.3, metalness: 0.4, clearcoat: 1 })));
    g.add(mesh(rbox(0.48, 0.58, 0.03, 0.11), M.glow, 0, 0, -0.012));
    const m = new Mesh(new PlaneGeometry(0.26, 0.24), new MeshBasicMaterial({ map: brandMark(false), transparent: true })); m.position.z = 0.027; g.add(m);
  }
  if (look.prop === "brush") {
    const g = P.prop = new Group(); g.position.set(0, -0.06, 0.04); g.rotation.x = -0.7; hR.add(g);
    g.add(mesh(cyl(0.012, 0.016, 0.34, 8), new MeshStandardMaterial({ color: 0xa0601e, roughness: 0.6 }), 0, -0.08, 0));
    const tip = mesh(new ConeGeometry(0.022, 0.08, 10), new MeshBasicMaterial({ color: 0xff8c2a }), 0, -0.29, 0); tip.rotation.x = Math.PI; g.add(tip);
  }
  if (look.palette) {
    const g = P.palette = new Group(); g.position.set(0.05, -0.06, 0.08); g.rotation.set(-1.2, 0, 0.3); hL.add(g);
    const board = mesh(cyl(0.2, 0.2, 0.02, 28), new MeshStandardMaterial({ color: 0xd8b48a, roughness: 0.7 })); board.scale.set(1.2, 1, 0.9); g.add(board);
    ["#ff4d6d", "#ffd23f", "#3ec1ff", "#7cff6b", "#b46bff"].forEach((c, k) => {
      const a = k / 5 * 4.2 + 0.4;
      const dot = mesh(sph(0.03), new MeshBasicMaterial({ color: c }), Math.cos(a) * 0.15, 0.015, Math.sin(a) * 0.11); dot.scale.y = 0.35; g.add(dot);
    });
  }
  // a book on the lap for "read" (open, pages towards the robot)
  const lb = P.lapBook = new Group(); lb.visible = false; lb.position.set(0, 0.4, 0.46); lb.rotation.x = -0.7; R.root.add(lb);
  const coverM = new MeshPhysicalMaterial({ color: 0x8a4f22, roughness: 0.55, clearcoat: 0.3 }), paperM = new MeshStandardMaterial({ color: 0xf3ecd9, roughness: 0.9 });
  for (const s of [1, -1]) {
    const half = new Group(); half.rotation.z = -s * 0.16; lb.add(half);
    half.add(mesh(new BoxGeometry(0.2, 0.016, 0.28), coverM, s * 0.1, 0, 0));
    half.add(mesh(new BoxGeometry(0.185, 0.02, 0.26), paperM, s * 0.095, 0.014, 0));
  }
  // laptop for "work" (lives on the floor in front of the robot, hidden until needed)
  const lap = P.laptop = new Group(); lap.visible = false; R.root.add(lap);
  const base = mesh(rbox(0.46, 0.025, 0.32, 0.012), dark, 0, 0.012, 0); lap.add(base);
  const lid = P.lid = new Group(); lid.position.set(0, 0.025, 0.16); lid.rotation.x = -Math.PI / 2; lap.add(lid);
  const lidM = mesh(rbox(0.46, 0.3, 0.02, 0.012), dark, 0, 0.15, 0); lid.add(lidM);
  const scr = mesh(new PlaneGeometry(0.42, 0.26), new MeshBasicMaterial({ color: new Color(look.accent).multiplyScalar(0.35), toneMapped: false }), 0, 0.15, -0.011);
  scr.rotation.y = Math.PI; lid.add(scr);
  const logo = mesh(new PlaneGeometry(0.09, 0.08), new MeshBasicMaterial({ map: brandMark(false), transparent: true }), 0, 0.15, 0.011); lid.add(logo);
  lap.position.set(0, 0.29, 0.56); lap.scale.setScalar(1.35);   // on its crossed legs; the screen faces the robot, the lid's logo faces you
}

let GLOW = null;
function glowTexture() {
  if (GLOW) return GLOW;
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, "rgba(255,255,255,.9)"); gr.addColorStop(0.3, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); GLOW = new CanvasTexture(c); return GLOW;
}
const BRAND = {};
function brandMark(onWhite) {
  const k = onWhite ? "w" : "d";
  if (BRAND[k]) return BRAND[k];
  const c = document.createElement("canvas"); c.width = 192; c.height = 176;
  const g = c.getContext("2d"); g.lineJoin = "miter"; g.scale(4, 4);
  g.strokeStyle = "#e8202f"; g.lineWidth = 7; g.beginPath(); g.moveTo(4, 41); g.lineTo(24, 5); g.lineTo(44, 41); g.stroke();
  g.strokeStyle = onWhite ? "#16171b" : "#ffffff"; g.lineWidth = 5.5; g.beginPath(); g.moveTo(14, 41); g.lineTo(24, 23); g.lineTo(34, 41); g.stroke();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; BRAND[k] = t;
  return t;
}

/* ---------- poses ----------
   A pose is a flat set of numbers (radians / scene units). Conventions (robot faces +z, its left is +x):
   *F = flex forward, *A = raise out to the side, *T = twist, El/Kn = bend, sp = torso, hd = head (X down, Y to its left). */
const CH = ["rootY", "hipsX", "hipsZ", "bodyX", "bodyZ", "spX", "spY", "spZ", "hdX", "hdY", "hdZ",
  "lShF", "lShA", "lShT", "lEl", "rShF", "rShA", "rShT", "rEl",
  "lHpF", "lHpA", "lKn", "lAn", "rHpF", "rHpA", "rKn", "rAn", "happy", "calm", "squint", "eyeX", "eyeY", "look"];
function rest() {
  return { rootY: 0, hipsX: 0, hipsZ: 0, bodyX: 0, bodyZ: 0, spX: 0.02, spY: 0, spZ: 0, hdX: 0, hdY: 0, hdZ: 0,
    lShF: 0.05, lShA: 0.12, lShT: 0, lEl: 0.28, rShF: 0.05, rShA: 0.12, rShT: 0, rEl: 0.28,
    lHpF: 0, lHpA: 0.03, lKn: 0.04, lAn: -0.04, rHpF: 0, rHpA: 0.03, rKn: 0.04, rAn: -0.04,
    happy: 0, calm: 0, squint: 0, eyeX: 0, eyeY: 0, look: 1 };
}
// which arm is free (the other may hold a prop) — actions use "f" and "o" and get mapped to l/r
function arms(p, free) {
  const f = free === "R" ? "r" : "l", o = f === "l" ? "r" : "l";
  return { set(k, v) { p[(k[0] === "f" ? f : o) + k.slice(1)] = v; }, add(k, v) { p[(k[0] === "f" ? f : o) + k.slice(1)] += v; } };
}
const footFlat = (p) => { p.lAn = p.lHpF - p.lKn; p.rAn = p.rHpF - p.rKn; };
function crossLegs(p) {           // sitting cross-legged on the floor
  p.rootY = -(HIP_Y - 0.25); p.lHpF = p.rHpF = 1.3; p.lHpA = p.rHpA = 0.85; p.lKn = p.rKn = 2.3; p.lAn = p.rAn = 0.25;
}
function sitBase(p) {             // sitting on the floor, legs out in front
  p.rootY = -(HIP_Y - 0.17); p.lHpF = p.rHpF = 1.45; p.lKn = 0.35; p.rKn = 0.5; p.lHpA = p.rHpA = 0.12;
  p.lAn = 0.6; p.rAn = 0.45; p.spX = 0.05;
}

const POSES = {
  idle(t, p) {
    const br = Math.sin(t * TAU / 3.6), sh = Math.sin(t * TAU / 7.5);
    p.spX += 0.018 * br; p.rootY += 0.006 * br - 0.004;
    p.hipsX = 0.022 * sh; p.spZ = -0.035 * sh; p.lHpA += 0.02 * sh; p.rHpA -= 0.02 * sh;
    p.lKn += Math.max(0, -sh) * 0.06; p.rKn += Math.max(0, sh) * 0.06; footFlat(p);
    p.lShF += 0.03 * Math.sin(t * 1.3); p.rShF += 0.03 * Math.sin(t * 1.3 + 1.7);
    p.hdZ = 0.02 * sh;
  },
  gait(p, ph, a, r) {             // the walk / run cycle; a = how much (0–1), r = running (0–1)
    const s = Math.sin(ph), c = Math.cos(ph);
    const A = (0.42 + 0.36 * r) * a;
    p.lHpF = A * s; p.rHpF = -A * s;
    p.lKn = 0.08 + (0.8 + 0.75 * r) * a * Math.max(0, c) + 0.12 * r * a;
    p.rKn = 0.08 + (0.8 + 0.75 * r) * a * Math.max(0, -c) + 0.12 * r * a;
    footFlat(p); p.lAn += 0.25 * a * Math.max(0, -s) * (1 - Math.max(0, c)); p.rAn += 0.25 * a * Math.max(0, s) * (1 - Math.max(0, -c));
    const Aa = (0.4 + 0.55 * r) * a;
    p.lShF = -Aa * s + 0.08 * r; p.rShF = Aa * s + 0.08 * r;
    p.lEl = p.rEl = 0.3 + 1.15 * r * a + 0.15 * a; p.lShA = p.rShA = 0.12 + 0.06 * r;
    p.rootY = a * ((1 - r) * 0.035 * (Math.abs(c) - 0.6) + r * (0.06 * (Math.abs(s) - 0.35) - 0.04));
    p.spX = (0.05 + 0.22 * r) * a; p.spY = 0.16 * a * s; p.spZ = 0.035 * a * c;
    p.hipsX = -0.03 * a * s * (1 - 0.6 * r);
    p.hdX = -p.spX * 0.6 + 0.03 * a * Math.abs(c); p.hdY = -p.spY * 0.8;
  },
  wave(t, p, ctx) {
    const A = arms(p, ctx.free);
    A.set("fShA", 2.0); A.set("fShT", 1.0); A.set("fShF", -0.2);
    A.set("fEl", 1.3 + 0.38 * Math.sin(t * TAU * 2.1));
    p.spZ = (ctx.free === "R" ? 1 : -1) * 0.07; p.hdZ = (ctx.free === "R" ? -1 : 1) * 0.12; p.happy = smooth(clamp(t * 3, 0, 1));
    p.rootY += 0.012 * Math.sin(t * TAU * 2.1);
  },
  dance(t, p) {
    const b = 2.1, k = Math.abs(Math.sin(Math.PI * b * t)), sw = Math.sin(Math.PI * b * t);
    p.rootY = -0.07 * k; p.lKn = p.rKn = 0.18 + 0.38 * k; p.lHpF = p.rHpF = 0.12 + 0.2 * k; footFlat(p);
    p.lHpA = 0.16; p.rHpA = 0.16;
    const seg = Math.floor(t * b / 2) % 4;
    if (seg < 2) {                 // disco: one arm points up and out, the other down; hips swing to the pointing side
      const L = seg === 0 ? 1 : -1;
      const up = L > 0 ? "l" : "r", dn = L > 0 ? "r" : "l";
      p[up + "ShA"] = 2.3; p[up + "ShT"] = 1; p[up + "El"] = 0.05; p[up + "ShF"] = 0.25;
      p[dn + "ShA"] = 0.75; p[dn + "ShF"] = -0.15; p[dn + "El"] = 0.1;
      p.hipsX = 0.08 * L * k; p.spZ = -0.14 * L; p.hdZ = 0.12 * L; p.spY = 0.2 * L; p.hdY = 0.3 * L;
    } else if (seg === 2) {        // arms pumping, one then the other
      p.lShF = 1.1 + 0.9 * Math.sin(TAU * b * t / 2); p.rShF = 1.1 - 0.9 * Math.sin(TAU * b * t / 2);
      p.lEl = p.rEl = 1.6; p.lShA = p.rShA = 0.25; p.hipsX = 0.07 * sw; p.spZ = -0.12 * sw;
    } else {                       // arms out, swaying
      p.lShA = 1.1 + 0.45 * sw; p.rShA = 1.1 - 0.45 * sw; p.lShT = p.rShT = 1.4; p.lEl = p.rEl = 0.9 + 0.3 * k; p.lShF = p.rShF = 0.2;
      p.hipsX = 0.07 * sw; p.spZ = -0.12 * sw; p.spY = 0.25 * Math.sin(Math.PI * b * t / 2);
    }
    p.hdX = 0.12 * Math.sin(TAU * b * t); p.happy = 1; p.look = 0.3;
  },
  think(t, p, ctx) {
    const A = arms(p, ctx.free);
    A.set("fShF", 1.9); A.set("fShA", 0.6); A.set("fShT", -0.5); A.set("fEl", 0.7 + 0.06 * Math.sin(t * TAU * 1.4));
    if (!ctx.prop) { A.set("oShF", 0.8); A.set("oShA", 0.45); A.set("oShT", -0.5); A.set("oEl", 1.5); }
    const sw = Math.sin(t * TAU / 4);
    p.hdZ = (ctx.free === "R" ? -1 : 1) * 0.18 + 0.04 * sw; p.hdX = -0.16; p.hdY = 0.25 * (ctx.free === "R" ? -1 : 1);
    p.spX = -0.03; p.eyeY = 0.035; p.eyeX = 0.03 * (ctx.free === "R" ? -1 : 1); p.look = 0;
    p.hipsX = 0.02 * sw; p.lKn += 0.05; footFlat(p);
  },
  celebrate(t, p) {
    const pump = Math.sin(t * TAU * 2.4), hop = Math.max(0, Math.sin(t * TAU * 1.6));
    p.lShA = p.rShA = 2.55 + 0.18 * pump; p.lShT = p.rShT = 1.0; p.lEl = p.rEl = 0.2 + 0.35 * Math.max(0, pump); p.lShF = p.rShF = 0;
    p.rootY = 0.1 * hop - 0.04; p.lKn = p.rKn = 0.15 + 0.4 * (1 - hop); p.lHpF = p.rHpF = 0.1 + 0.2 * (1 - hop); footFlat(p);
    p.spX = -0.08; p.hdX = -0.18; p.happy = 1; p.look = 0.2;
  },
  point(t, p, ctx) {
    const A = arms(p, ctx.free);
    A.set("fShF", 1.45); A.set("fShA", 0.22); A.set("fEl", 0.12);
    p.spX = 0.04; p.spY = (ctx.free === "R" ? -1 : 1) * -0.12; p.happy = 0.5;
  },
  stretch(t, p) {
    const u = smooth(clamp(t / 0.7, 0, 1)) * (1 - smooth(clamp((t - 2) / 0.6, 0, 1)));
    p.lShF = p.rShF = lerp(0.05, 2.9, u); p.lEl = p.rEl = lerp(0.28, 0.2, u); p.lShA = p.rShA = lerp(0.12, 0.25, u);
    p.spX = -0.14 * u; p.hdX = -0.25 * u; p.rootY = 0.03 * u; p.lAn = p.rAn = 0.3 * u; p.calm = u; p.look = 1 - u;
  },
  lookAround(t, p, ctx) {
    p.yaw = 0.55 * Math.sin(t * TAU / 4.2); p.hdY = 0.55 * Math.sin(t * TAU / 4.2 - 0.6); p.hdX = -0.05; p.look = 0;
    p.eyeX = 0.03 * Math.sin(t * TAU / 4.2 - 0.3);
  },
  work(t, p) {
    crossLegs(p); p.spX = 0.34; p.hdX = 0.36 + (Math.floor(t / 2.6) % 3 === 2 ? -0.4 : 0); p.look = 0;
    p.lShF = p.rShF = 0.45; p.lShA = p.rShA = 0.22;
    p.lEl = 0.45 + 0.14 * Math.max(0, Math.sin(t * TAU * 4.5)); p.rEl = 0.45 + 0.14 * Math.max(0, Math.sin(t * TAU * 4.5 + 2));
    p.eyeY = -0.035;
  },
  read(t, p) {
    crossLegs(p); p.spX = 0.26; p.hdX = 0.42; p.hdZ = 0.05 * Math.sin(t * TAU / 5); p.look = 0; p.eyeY = -0.035;
    p.lShF = p.rShF = 0.42; p.lShA = p.rShA = 0.34; p.lShT = p.rShT = -0.4; p.lEl = p.rEl = 0.75;
    if (t % 3.2 > 2.6) p.rEl += 0.35;                      // turning a page
    p.calm = 0.2;
  },
  meditate(t, p) {
    crossLegs(p); p.rootY += 0.015 * Math.sin(t * TAU / 4);
    p.lShF = p.rShF = 0.45; p.lShA = p.rShA = 0.42; p.lEl = p.rEl = 0.55; p.spX = -0.02 + 0.015 * Math.sin(t * TAU / 4); p.hdX = 0.06; p.calm = 1; p.look = 0;
  },
  relax(t, p) {                     // lying on its side, head down, eyes closed in a smile
    p.bodyZ = 1.19; p.rootY = 0.27 - HIP_Y; p.hipsX = 0.3 + 0.008 * Math.sin(t * TAU / 4);
    p.lHpF = 0.55; p.lKn = 0.95; p.lHpA = 0.1; p.rHpF = 0.25; p.rKn = 0.55; p.lAn = p.rAn = 0;
    p.lShF = 0.3; p.lShA = 0.05; p.lEl = 0.5; p.rShF = 1.45; p.rShA = 0.15; p.rEl = 1.25;
    p.spX = 0.04; p.hdZ = -0.22; p.hdX = 0.02 * Math.sin(t * TAU / 4); p.happy = 1; p.look = 0;
  },
  inspect(t, p) {
    p.rShF = 1.6; p.rShA = 0.4; p.rShT = -0.5; p.rEl = 0.9; p.spX = 0.16; p.hdX = 0.18; p.look = 0;
    const sw = Math.sin(t * TAU / 2.4); p.spY = 0.32 * sw; p.hdY = 0.15 * sw; p.eyeX = 0.04 * sw;
    p.lKn += 0.12; p.rKn += 0.12; p.rootY = -0.03; footFlat(p);
  },
  paint(t, p) {
    p.lShF = 0.8; p.lShA = 0.6; p.lShT = -0.5; p.lEl = 1.0;
    p.rShF = 1.3 + 0.3 * Math.sin(t * TAU * 0.9); p.rShA = 0.25 + 0.22 * Math.cos(t * TAU * 0.9); p.rShT = -0.5; p.rEl = 0.9 + 0.3 * Math.sin(t * TAU * 1.8);
    p.hdY = -0.25; p.hdX = 0.05; p.spY = -0.15; p.look = 0; p.happy = 0.4;
  },
  sing(t, p) {
    p.rShF = 1.9; p.rShA = 0.7; p.rShT = -0.5; p.rEl = 0.6;
    p.lShA = 0.95 + 0.3 * Math.sin(t * TAU * 0.7); p.lShT = 1.3; p.lEl = 0.45; p.lShF = 0.3;
    p.hdZ = 0.15 * Math.sin(t * TAU * 0.8); p.spZ = -0.06 * Math.sin(t * TAU * 0.8); p.hdX = -0.12;
    p.rootY = -0.015 * Math.abs(Math.sin(t * TAU * 1.6)); p.happy = 1; p.look = 0;
  },
  clap(t, p) {
    p.rShF = 1.5; p.rShA = 0.3; p.rShT = -0.5; p.rEl = 1.0; p.lShF = 1.2; p.lShA = 0.5; p.lShT = -0.5; p.lEl = 1.2; p.hdX = 0.1; p.spX = 0.05; p.look = 0.5;
  },
  tap(t, p) {
    p.rShF = 0.9; p.rShA = 0.4; p.rShT = -0.5; p.rEl = 1.4; p.lShF = 0.95; p.lShA = 0.55; p.lShT = -0.5; p.lEl = 1.5 + 0.14 * Math.max(0, Math.sin(t * TAU * 2.2));
    p.hdX = 0.32; p.spX = 0.06; p.look = 0; p.eyeY = -0.03;
  },
  /* ---- the roles' signature moves ---- */
  explore(t, p, ctx) {             // scouting: hand up by the visor, looking far left and right
    const A = arms(p, ctx.free);
    A.set("fShA", 2.15); A.set("fShT", 1.0); A.set("fShF", 0.35); A.set("fEl", 1.75);
    const sw = Math.sin(t * TAU / 3.4);
    p.yaw = 0.45 * sw; p.hdY = 0.35 * sw; p.hdX = -0.1; p.spX = 0.08; p.eyeX = 0.04 * sw; p.look = 0;
    p.lKn += 0.06; p.rKn += 0.06; footFlat(p);
  },
  focus(t, p) {                    // concentrating: leaning in, hands together, eyes narrowed
    p.lShF = p.rShF = 0.95; p.lShA = p.rShA = 0.45; p.lShT = p.rShT = -0.5; p.lEl = p.rEl = 1.45 + 0.05 * Math.sin(t * TAU * 3);
    p.spX = 0.14; p.hdX = 0.12; p.squint = 0.6; p.look = 0.4;
  },
  plan(t, p, ctx) { POSES.think(t, p, ctx); p.hdX = -0.22; },
  analyze(t, p) { POSES.tap(t, p); p.hdY = 0.12 * Math.sin(t * TAU / 2.2); p.squint = 0.3; },
  research(t, p) {                 // scanning a tablet held up, head and eyes following
    p.rShF = 1.25; p.rShA = 0.3; p.rShT = -0.5; p.rEl = 1.15;
    p.lShF = 1.05; p.lShA = 0.6; p.lShT = -0.5; p.lEl = 1.35 + 0.12 * Math.max(0, Math.sin(t * TAU * 1.8));
    const sw = Math.sin(t * TAU / 2); p.hdY = 0.14 * sw; p.eyeX = 0.04 * sw; p.hdX = 0.18; p.spX = 0.08; p.look = 0;
  },
  report(t, p) {                   // presenting: holds the tablet out to you and points at it
    p.rShF = 1.35; p.rShA = 0.15; p.rShT = -0.5; p.rEl = 0.55;
    p.lShF = 1.2; p.lShA = 0.2; p.lShT = -0.5; p.lEl = 0.3 + 0.1 * Math.sin(t * TAU * 1.5);
    p.spY = 0.15; p.hdZ = 0.08; p.happy = 0.7;
  },
  sketch(t, p, ctx) {              // drawing shapes in the air
    const A = arms(p, ctx.free), a = t * TAU * 0.8;
    A.set("fShF", 1.35 + 0.28 * Math.sin(a)); A.set("fShA", 0.35 + 0.3 * Math.cos(a)); A.set("fShT", -0.5); A.set("fEl", 0.55 + 0.15 * Math.sin(2 * a));
    p.hdY = (ctx.free === "R" ? -1 : 1) * 0.2 + 0.12 * Math.cos(a); p.hdX = -0.05; p.look = 0; p.happy = 0.4;
  },
  innovate(t, p, ctx) {            // thinks… then the idea: a finger up and a little hop
    if (t < 1.5) { POSES.think(t, p, ctx); return; }
    const u = t - 1.5, A = arms(p, ctx.free);
    A.set("fShF", 2.6); A.set("fShA", 0.25); A.set("fEl", 0.1);
    p.rootY = 0.09 * Math.max(0, Math.sin(Math.min(u, 0.5) / 0.5 * Math.PI)); p.happy = 1; p.hdX = -0.2;
  },
  talk(t, p, ctx) {                // talking with its hands (and into the mic)
    const a = t * TAU * 1.1;
    if (ctx.prop) { p.rShF = 1.9; p.rShA = 0.7; p.rShT = -0.5; p.rEl = 0.6; }
    else { p.rShF = 0.9 + 0.25 * Math.sin(a + 1.5); p.rShA = 0.5; p.rShT = -0.5; p.rEl = 1.2 + 0.25 * Math.sin(a + 2); }
    p.lShF = 0.9 + 0.3 * Math.sin(a); p.lShA = 0.45 + 0.2 * Math.cos(a); p.lShT = 1.0; p.lEl = 1.1 + 0.3 * Math.sin(a * 1.3);
    p.hdX = 0.06 * Math.sin(a * 2); p.hdZ = 0.08 * Math.sin(a * 0.5); p.spY = 0.08 * Math.sin(a * 0.5); p.happy = 0.5;
  },
  share(t, p) {                    // arms open towards you
    const u = smooth(clamp(t / 0.5, 0, 1));
    p.lShF = p.rShF = 0.9 * u; p.lShA = p.rShA = 0.12 + 0.75 * u; p.lShT = p.rShT = 1.2 * u; p.lEl = p.rEl = 0.4;
    p.spX = -0.05; p.hdX = -0.1; p.happy = 1; p.rootY = 0.01 * Math.sin(t * TAU);
  },
  shoot(t, p) {                    // camera up to the eye, crouched, panning
    p.rShF = 1.9; p.rShA = 0.7; p.rShT = -0.5; p.rEl = 0.6;
    p.lShF = 1.7; p.lShA = 0.45; p.lShT = -0.5; p.lEl = 0.9;
    const sw = Math.sin(t * TAU / 3); p.spY = 0.25 * sw; p.hdY = 0.1 * sw; p.spX = 0.05;
    p.lKn += 0.18; p.rKn += 0.18; p.rootY = -0.05; footFlat(p); p.look = 0; p.squint = 0.5;
  },
  guide(t, p, ctx) {               // "this way!": points ahead, then waves you along
    const A = arms(p, ctx.free);
    if (t % 2.4 < 1.3) { A.set("fShF", 1.45); A.set("fShA", 0.5); A.set("fEl", 0.1); p.spY = (ctx.free === "R" ? 1 : -1) * 0.2; }
    else { A.set("fShF", 1.3); A.set("fShA", 0.2); A.set("fShT", -0.5); A.set("fEl", 1.2 + 0.45 * Math.sin(t * TAU * 2.2)); }
    p.happy = 0.8; p.hdX = -0.05;
  },
  build(t, p) {                    // hammering with the wrench: slow lift, quick strike
    const k = (t % 0.7) / 0.7, up = k < 0.65 ? smooth(k / 0.65) : k < 0.8 ? 1 - (k - 0.65) / 0.15 : 0;
    p.rShF = 0.75 + 1.45 * up; p.rShA = 0.3; p.rShT = -0.5; p.rEl = 0.4 + 1.0 * up;
    p.lShF = 0.9; p.lShA = 0.5; p.lShT = -0.5; p.lEl = 1.2;
    p.spX = 0.22; p.hdX = 0.3; p.lKn += 0.15; p.rKn += 0.15; p.rootY = -0.04; footFlat(p); p.look = 0; p.squint = 0.3;
  },
  engineer(t, p) { POSES.inspect(t, p); p.hdZ = 0.15; p.squint = 0.4; },
  defend(t, p) {                   // shield up in front, wide stance, ready
    p.lShF = 1.45; p.lShA = 0.2; p.lShT = -0.5; p.lEl = 1.3;
    p.rShF = 0.7; p.rShA = 0.35; p.rEl = 1.8;
    p.lHpA = p.rHpA = 0.3; p.lKn = p.rKn = 0.55; p.lHpF = p.rHpF = 0.25; p.rootY = -0.08 + 0.012 * Math.sin(t * TAU * 1.5); footFlat(p);
    p.spX = 0.16; p.hdX = 0.05; p.squint = 0.55; p.look = 0.6;
  },
  alert(t, p) {                    // quick looks left and right
    const s = Math.tanh(Math.sin(t * TAU * 0.9) * 4);
    p.hdY = 0.6 * s; p.spY = 0.2 * s; p.eyeX = 0.05 * s; p.lShA = p.rShA = 0.45; p.lEl = p.rEl = 0.9; p.lShF = p.rShF = 0.4;
    p.lKn = p.rKn = 0.3; p.rootY = -0.04; footFlat(p); p.look = 0;
  },
  perform(t, p, ctx) { POSES.dance(t, p, ctx); },
  show(t, p) {                     // shows you its palette, flourishes the brush, takes a bow
    p.lShF = 1.35; p.lShA = 0.35; p.lShT = -0.5; p.lEl = 0.6;
    p.rShA = 1.3 + 0.4 * Math.sin(t * TAU * 1.2); p.rShT = 1.2; p.rEl = 0.7; p.rShF = 0.3;
    if (t > 2.4) { const b = smooth(clamp((t - 2.4) / 0.4, 0, 1)) * (1 - smooth(clamp((t - 3.4) / 0.4, 0, 1))); p.spX += 0.45 * b; p.hdX += 0.2 * b; }
    p.happy = 1;
  },
  readStand(t, p) {                // reading the open book held in both hands
    p.lShF = p.rShF = 0.9; p.lShA = p.rShA = 0.4; p.lShT = p.rShT = -0.5; p.lEl = p.rEl = 1.4;
    p.hdX = 0.34; p.spX = 0.05; p.look = 0; p.eyeY = -0.03; p.calm = 0.2; p.hipsX = 0.015 * Math.sin(t * TAU / 5);
  },
  teach(t, p) {                    // book in one arm, the other points up and explains
    p.rShF = 0.85; p.rShA = 0.35; p.rShT = -0.5; p.rEl = 1.5;
    if (t % 3 < 1.5) { p.lShF = 2.5; p.lShA = 0.3; p.lEl = 0.15; } else { p.lShF = 1.0 + 0.2 * Math.sin(t * TAU * 1.4); p.lShA = 0.7; p.lShT = 1.0; p.lEl = 0.8; }
    p.hdX = -0.06 + 0.05 * Math.sin(t * TAU * 1.2); p.hdZ = 0.08; p.happy = 0.6;
  },
  // the jump for the pointer: crouch, spring up reaching, land
  jump(t, p) {
    const c1 = 0.18, air = 0.62;
    let crouch = 0, reach = 0;
    if (t < c1) crouch = smooth(t / c1); else if (t < c1 + air) { reach = smooth(clamp((t - c1) / 0.12, 0, 1)) * (1 - smooth(clamp((t - c1 - air + 0.12) / 0.12, 0, 1))); }
    else crouch = 0.7 * (1 - smooth(clamp((t - c1 - air) / 0.3, 0, 1)));
    p.rootY = -0.13 * crouch; p.lHpF = p.rHpF = 0.55 * crouch + 0.85 * reach; p.lKn = p.rKn = 1.15 * crouch + 1.35 * reach; footFlat(p);
    p.lHpA = p.rHpA = 0.03 + 0.22 * reach; p.spX = 0.35 * crouch - 0.1 * reach;
    p.lShF = p.rShF = -0.55 * crouch + 0.2 * reach; p.lShA = p.rShA = 0.15 + 2.1 * reach; p.lShT = p.rShT = reach; p.lEl = p.rEl = 0.3 + 0.1 * reach;
    p.hdX = 0.15 * crouch - 0.3 * reach; p.happy = reach; p.look = 0.3;
  }
};
const ACTION = {               // how long each lasts, whether it sits, which emote it shows
  wave: { dur: 2.4 }, dance: { dur: 6.2, emote: "♪", repeat: true }, think: { dur: 3.6, emote: "?" }, celebrate: { dur: 2, emote: "!", confetti: true },
  point: { dur: 2.2 }, stretch: { dur: 2.8 }, lookAround: { dur: 4.2 }, work: { dur: 7, sit: true }, read: { dur: 6.5, sit: true },
  meditate: { dur: 6.5, sit: true }, relax: { dur: 6.5, sit: true }, inspect: { dur: 4.8 }, paint: { dur: 5 }, sing: { dur: 5, emote: "♪", repeat: true },
  clap: { dur: 2.6, emote: "!" }, tap: { dur: 4.2 }, jump: { dur: 1.1 },
  explore: { dur: 4.4, emote: "✦" }, focus: { dur: 4, emote: "</>" }, plan: { dur: 3.6, emote: "♞" }, analyze: { dur: 4.2, emote: "📈" },
  research: { dur: 4.4, emote: "🔍" }, report: { dur: 3.2, emote: "📊" }, sketch: { dur: 4.2, emote: "✏️" }, innovate: { dur: 3.4, emote: "?", emoteAt: 1.5, emote2: "💡" },
  talk: { dur: 4.5, emote: "💬", repeat: true }, share: { dur: 2.8, emote: "❤" }, shoot: { dur: 4, flash: [1, 2.2, 3.2] }, guide: { dur: 4.8, emote: "✈" },
  build: { dur: 4.2, emote: "🔧", sparks: true }, engineer: { dur: 4, emote: "⚙" }, defend: { dur: 3.6, emote: "🛡" }, alert: { dur: 3.4, emote: "!" },
  perform: { dur: 6, emote: "♪", repeat: true }, show: { dur: 3.9, emote: "★" }, readStand: { dur: 5.5 }, teach: { dur: 5, emote: "🎓" }
};

/* ---------- emotes: a symbol that floats up from the head ---------- */
function emoteSprite(sym, color) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d");
  g.font = (sym.length > 2 ? "bold 58px" : "bold 90px") + " 'Outfit', system-ui, 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = color; g.shadowBlur = 18; g.fillStyle = color; g.fillText(sym, 64, 70);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  const s = new Sprite(new SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  s.scale.setScalar(0.42);
  return s;
}
function shadowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(0.6, "rgba(0,0,0,.22)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

/* ---------- the character: behaviour + animation for one robot ---------- */
class Character {
  constructor(R) {
    this.R = R;
    const look = R.look;
    this.propHand = look.propHand || "R";
    this.free = look.free || (look.prop ? (this.propHand === "L" ? "R" : "L") : "R");
    this.prop = !!look.prop;
    this.cur = rest(); this.reset();
  }
  reset() {
    this.x = 0; this.z = 0; this.vx = 0; this.vz = 0; this.yaw = 0; this.yawV = 0; this.phase = 0; this.amp = 0; this.run = 0;
    this.mode = "idle"; this.until = 0; this.gaitRun = false; this.action = null; this.actT = 0; this.actW = 0; this.lift = 0; this.liftV = 0;
    this.nextIdle = 1.2; this.idleT = 0; this.blinkAt = 1.5; this.blinkT = -1; this.lastActs = []; this.emotes = [];
    this.lookYaw = 0; this.lookPitch = 0; this.armed = true; this.pause = 0;
    this.cur = rest();
    const P = this.R.parts; if (P.laptop) P.laptop.visible = false;
  }
  play(name) {
    if (!POSES[name]) return;
    this.action = name; this.actT = 0; this.actDur = ACTION[name].dur; this.ending = false;
    this.lastActs.unshift(name); this.lastActs.length = Math.min(this.lastActs.length, 4);
    if (ACTION[name].emote) this.wantEmote = ACTION[name].emote;
    if (ACTION[name].confetti) this.wantConfetti = true;
  }
  // stop what it's doing: it eases out of the pose (getting up from the floor takes longer)
  stop() { if (!this.action || this.ending) return; this.ending = true; this.after = null; this.actDur = Math.min(this.actDur, this.actT + (ACTION[this.action].sit ? 0.7 : 0.3)); }
  finish() {
    const nx = this.ending ? null : this.after;
    this.action = null; this.ending = false; this.after = null; this.idleT = 0; this.nextIdle = 2.5 + Math.random() * 2.5;
    if (nx) this.play(nx);
  }
  pickIdle() {
    const L = this.R.look;
    const pool = [["lookAround", 2.2], ["think", 1.2], ["dance", 1.3], ["stretch", 0.9], ["wave", 0.9], ["relax", 0.9], ["read", 0.9], ["meditate", 0.5], ["point", 0.5], ["celebrate", 0.5]];
    (L.moves || []).forEach((m) => { const e = pool.find((q) => q[0] === m); if (e) e[1] += 4; else pool.push([m, 4]); });
    if (!this.prop && !(L.moves || []).includes("work")) pool.push(["work", 0.8]);
    const choices = pool.filter(([n]) => !this.lastActs.slice(0, 2).includes(n));
    let sum = choices.reduce((a, [, w]) => a + w, 0), r = Math.random() * sum;
    for (const [n, w] of choices) { if ((r -= w) <= 0) return n; }
    return choices[0][0];
  }
}

/* ---------- the stage ---------- */
function mount(api) {
  const canvas = document.createElement("canvas");
  canvas.className = "ts-3dcanvas";
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) { return null; }
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const hemi = new HemisphereLight(0xffffff, 0x223344, 0.7); scene.add(hemi);
  const key = new DirectionalLight(0xffffff, 2.1); key.position.set(2.5, 4, 5); scene.add(key);
  const rim = new DirectionalLight(0x88ccff, 4); rim.position.set(-3, 2.5, -4); scene.add(rim);
  const rim2 = new DirectionalLight(0x88ccff, 1.6); rim2.position.set(3.5, 1.5, -3); scene.add(rim2);
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  const shadow = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; scene.add(shadow);
  // the glowing pad on the floor under the robot (as on the character sheet)
  const pad = new Group(); pad.position.y = 0.004; scene.add(pad);
  const padM = new MeshBasicMaterial({ color: 0x9be6ff, transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false });
  const padM2 = new MeshBasicMaterial({ color: 0x9be6ff, transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false });
  const ring1 = new Mesh(new TorusGeometry(0.62, 0.012, 8, 96), padM); ring1.rotation.x = Math.PI / 2; pad.add(ring1);
  const ring2 = new Mesh(new TorusGeometry(0.8, 0.006, 6, 96), padM2); ring2.rotation.x = Math.PI / 2; pad.add(ring2);
  const padGlow = new Mesh(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map: glowTexture(), color: 0x9be6ff, transparent: true, opacity: 0.32, depthWrite: false, blending: 2, toneMapped: false }));
  padGlow.rotation.x = -Math.PI / 2; pad.add(padGlow);
  // speed streaks behind a running robot
  const streakTex = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 4; const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 4); return new CanvasTexture(c); })();
  const streakM = new MeshBasicMaterial({ map: streakTex, color: 0x9be6ff, transparent: true, opacity: 0, depthWrite: false, blending: 2, toneMapped: false, side: DoubleSide });
  const streaks = new Group(); scene.add(streaks);
  [0.45, 0.8, 1.15, 1.5, 1.85].forEach((y, k) => { const m = new Mesh(new PlaneGeometry(1, 0.02 + (k % 2) * 0.012), streakM); m.position.y = y; m.userData.k = k; streaks.add(m); });
  let fx = [];
  const CONFETTI = ["#ff4d6d", "#ffd23f", "#3ec1ff", "#7cff6b", "#b46bff", "#ff8c2a"].map((c) => new MeshBasicMaterial({ color: c, side: DoubleSide, toneMapped: false }));
  const confG = new PlaneGeometry(0.06, 0.035);
  function confetti(x, z) {
    for (let k = 0; k < 56; k++) {
      const m = new Mesh(confG, CONFETTI[k % CONFETTI.length]);
      const a = Math.random() * TAU, sp = 0.6 + Math.random() * 1.6;
      m.position.set(x + Math.cos(a) * 0.2, 1.9 + Math.random() * 0.3, z + Math.sin(a) * 0.2);
      const v = new Vector3(Math.cos(a) * sp, 2.2 + Math.random() * 2, Math.sin(a) * sp * 0.6), spin = new Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9);
      scene.add(m);
      fx.push({ t: 0, step(dt) {
        this.t += dt; v.y -= 5.5 * dt; v.multiplyScalar(1 - dt * 1.2);
        m.position.addScaledVector(v, dt); if (m.position.y < 0.01) { m.position.y = 0.01; v.set(0, 0, 0); spin.set(0, 0, 0); }
        m.rotation.x += spin.x * dt; m.rotation.y += spin.y * dt; m.rotation.z += spin.z * dt;
        if (this.t > 2.6) { scene.remove(m); return false; } return true; } });
    }
  }
  function ripple(x, z, color) {
    const mat = new MeshBasicMaterial({ color, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false });
    const m = new Mesh(new TorusGeometry(0.4, 0.016, 6, 64), mat); m.rotation.x = Math.PI / 2; m.position.set(x, 0.01, z); scene.add(m);
    fx.push({ t: 0, step(dt) { this.t += dt; const u = this.t / 0.6; m.scale.setScalar(0.6 + u * 1.6); mat.opacity = 0.9 * (1 - u);
      if (u >= 1) { scene.remove(m); m.geometry.dispose(); mat.dispose(); return false; } return true; } });
  }
  function flash(pos) {               // the camera's flash
    const m = new Sprite(new SpriteMaterial({ map: glowTexture(), color: 0xffffff, transparent: true, depthWrite: false, blending: 2, toneMapped: false }));
    m.position.copy(pos); m.position.z += 0.15; scene.add(m);
    fx.push({ t: 0, step(dt) { this.t += dt; const u = this.t / 0.32; m.scale.setScalar(0.3 + 1.3 * u); m.material.opacity = 1 - u;
      if (u >= 1) { scene.remove(m); m.material.dispose(); return false; } return true; } });
  }
  const sparkM = new MeshBasicMaterial({ color: 0xffe9a8, transparent: true, depthWrite: false, blending: 2, toneMapped: false, side: DoubleSide });
  const sparkG = new PlaneGeometry(0.035, 0.035);
  function sparks(pos) {              // sparks where the wrench strikes
    for (let k = 0; k < 12; k++) {
      const m = new Mesh(sparkG, sparkM); m.position.copy(pos); m.position.z += 0.12; scene.add(m);
      const a = Math.random() * TAU, v = new Vector3(Math.cos(a) * (0.6 + Math.random()), 0.8 + Math.random() * 1.6, Math.sin(a) * 0.6 + 0.6);
      fx.push({ t: 0, step(dt) { this.t += dt; v.y -= 7 * dt; m.position.addScaledVector(v, dt); m.scale.setScalar(Math.max(0.01, 1 - this.t / 0.5));
        if (this.t > 0.5) { scene.remove(m); return false; } return true; } });
    }
  }
  function clearFx() { fx.forEach((f) => { f.t = 99; f.step(0); }); fx = []; }

  const cache = new Map();          // name → { R, ch }
  const icons = new Map();
  let robots = [];                  // per slide index: entry or null
  let curI = -1, active = null, W = 0, H = 0, bounds = { halfW: 3, margin: 1, zMin: -2.5, zMax: 0.8, D: 8 };
  let running = false, inView = false, last = 0, frame = 0, snapTimer = 0, snaps = new Map();
  const pointer = { on: false, x: 0, z: 0, lx: 0, ly: 0, lz: 0, t: -1e9, touch: false, until: 0 };
  const ray = new Raycaster(), floor = new Plane(new Vector3(0, 1, 0), 0), ndc = new Vector2(), tmp = new Vector3();

  function lookFor(name) { return LOOKS[name] || { body: "black", accent: "#9be6ff" }; }
  function loadIcon(src) {
    // only hosts that allow drawing their images (the logo CDN, this site); others would just log CORS errors
    let ok = false; try { const u = new URL(src, location.href); ok = u.origin === location.origin || u.hostname === "cdn.jsdelivr.net"; } catch (e) { /* bad URL */ }
    if (!src || !ok) return Promise.resolve(null);
    if (icons.has(src)) return icons.get(src);
    const p = new Promise((res) => { const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async"; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; setTimeout(() => res(null), 4000); });
    icons.set(src, p); return p;
  }
  function entryFor(m) {
    const key = m.name.toLowerCase();
    if (cache.has(key)) return cache.get(key);
    const look = Object.assign({}, lookFor(key));
    const ent = { R: null, ch: null, ready: null, look };
    ent.ready = loadIcon(m.icon).then((img) => {
      ent.R = buildRobot(look, img, materials(look));
      ent.ch = new Character(ent.R);
      return ent;
    });
    cache.set(key, ent); return ent;
  }

  /* views: a still picture on every robot slide, the live canvas on the current one */
  function attach() {
    const slides = api.slides(), team = api.team();
    robots = slides.map((el, i) => {
      if (!el.classList.contains("ts-is-robot")) return null;
      let v = el.querySelector(".ts-3dview");
      if (!v) { v = document.createElement("div"); v.className = "ts-3dview"; v.innerHTML = '<img class="ts-3dsnap" alt="" decoding="async">'; el.appendChild(v); }
      const ent = entryFor(team[i]);
      return { el, view: v, img: v.querySelector("img"), ent, color: team[i].color };
    });
    resize(); setCurrent(api.cur());
    Promise.all(robots.filter(Boolean).map((r) => r.ent.ready)).then(() => { queueSnaps(); setCurrent(api.cur(), true); });
  }

  function resize() {
    const r = api.stage.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    const phone = W < 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.6 : 1.75));
    renderer.setSize(W, H, false);
    // frame the robot like its portrait: about 42% of the height on a desktop, 30% on a phone, centred at 54% / 42%
    const frac = phone ? 0.3 : 0.42, centre = phone ? 0.43 : 0.55;
    const V = HEIGHT / frac, D = V / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)));
    camera.aspect = W / H;
    camera.position.set(0, 1.25, D); camera.lookAt(0, 0.98, 0);
    camera.setViewOffset(W, H, 0, (0.5 - centre) * H, W, H);
    camera.updateProjectionMatrix();
    const halfW = (D) * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    // keep clear of the text (bottom left) and the next-teammate card (bottom right)
    bounds = { halfW, margin: phone ? 0.7 : 2.2, zMin: -2.6, zMax: phone ? 0.3 : 0.45, D };
    clearTimeout(snapTimer); snapTimer = setTimeout(queueSnaps, 350);
  }

  function lights(color, accent) {
    const a = new Color(accent || "#9be6ff");
    padM.color.copy(a); padM2.color.copy(a); padGlow.material.color.copy(a); streakM.color.copy(a);
    const c = new Color(color);
    rim.color.copy(c).lerp(new Color(0xffffff), 0.25); rim2.color.copy(rim.color);
    hemi.groundColor.copy(c).multiplyScalar(0.5);
  }
  function placeShadow(ch) {
    shadow.position.x = ch.x; shadow.position.z = ch.z;
    const s = 1.05 * (1 - clamp(ch.lift, 0, 1) * 0.45);
    shadow.scale.set(s, s * 0.8, 1); shadow.material.opacity = 1 - clamp(ch.lift, 0, 1) * 0.5;
    pad.position.x = ch.x; pad.position.z = ch.z;
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 600);
    padM.opacity = 0.62 + 0.25 * pulse; padGlow.material.opacity = 0.22 + 0.12 * pulse;
  }

  /* still pictures of every robot, standing at home, for the frames that are not live */
  let snapQueue = [];
  function queueSnaps() {
    snapQueue = robots.map((r, i) => i).filter((i) => robots[i] && robots[i].ent.R);
    // the neighbours of the current frame first
    snapQueue.sort((a, b) => Math.abs(a - curI) - Math.abs(b - curI));
    drainSnaps();
  }
  function drainSnaps() {
    if (!snapQueue.length) return;
    const i = snapQueue.shift(), r = robots[i];
    if (r && r.ent.R) {
      const R = r.ent.R, was = R.root.parent;
      scene.children.filter((o) => o.userData.isRobotRoot).forEach((o) => scene.remove(o));
      R.root.userData.isRobotRoot = true;
      const ch = new Character(R); ch.reset(); applyPose(R, ch.cur, ch, 0);
      R.root.position.set(0, 0, 0); R.root.rotation.y = 0; orientShield(R);
      scene.add(R.root); lights(r.color, r.ent.look.accent); placeShadow(ch); streaks.visible = false;
      renderer.render(scene, camera);
      const key = W + "x" + H;
      canvas.toBlob((b) => {
        if (!b) return;
        const old = snaps.get(i); if (old) URL.revokeObjectURL(old.url);
        const url = URL.createObjectURL(b); snaps.set(i, { url, key });
        r.img.onload = () => r.el.classList.add("ts-3d-on"); r.img.src = url;
      });
      scene.remove(R.root);
      if (was) was.add(R.root);
      if (active) {
        const A = active.ent.R, ach = active.ent.ch;
        scene.add(A.root); A.root.userData.isRobotRoot = true; lights(active.color, active.ent.look.accent); streaks.visible = true;
        applyPose(A, ach.cur, ach, 0); A.root.position.set(ach.x, Math.max(0, ach.lift), ach.z); A.root.rotation.y = ach.yaw; placeShadow(ach);
        renderer.render(scene, camera);
      }
    }
    setTimeout(drainSnaps, 30);
  }

  function setCurrent(i, force) {
    if (i === curI && !force) return;
    curI = i;
    robots.forEach((r) => r && r.view.classList.remove("is-live"));
    if (active) scene.remove(active.ent.R.root);
    active = robots[i] && robots[i].ent.R ? robots[i] : null;
    if (active) {
      const ch = active.ent.ch; ch.reset(); ch.greet = 0.5;           // wave hello when it arrives
      scene.add(active.ent.R.root); active.ent.R.root.userData.isRobotRoot = true;
      lights(active.color, active.ent.look.accent); clearFx();
      active.view.appendChild(canvas); active.view.classList.add("is-live"); active.el.classList.add("ts-3d-on");
      pointer.on = false;
    } else canvas.remove();
    sync();
  }

  /* pointer → a spot on the floor (where to run) and a spot in the air (where to look) */
  function toNdc(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function aim(e, touch) {
    if (!active) return;
    toNdc(e);
    const hit = ray.ray.intersectPlane(floor, tmp);
    let x, z;
    if (hit && tmp.z > bounds.zMin - 2) { x = tmp.x; z = tmp.z; }
    else { const t = (bounds.zMin - ray.ray.origin.z) / ray.ray.direction.z; x = ray.ray.origin.x + ray.ray.direction.x * t; z = bounds.zMin; }
    pointer.z = clamp(z, bounds.zMin, bounds.zMax);
    const half = Math.max(0.2, (bounds.D - pointer.z) / bounds.D * bounds.halfW - bounds.margin);
    pointer.x = clamp(x, -half, half);
    // where it should look: the pointer on the upright plane through the robot
    const ch = active.ent.ch, pz = ch.z, dz = ray.ray.direction.z;
    const t = Math.abs(dz) > 1e-4 ? (pz - ray.ray.origin.z) / dz : 10;
    pointer.lx = ray.ray.origin.x + ray.ray.direction.x * t; pointer.ly = ray.ray.origin.y + ray.ray.direction.y * t; pointer.lz = pz;
    pointer.on = true; pointer.t = performance.now(); pointer.touch = !!touch; pointer.until = touch ? pointer.t + 3500 : 0;
    sync();
  }
  function hitRobot(e) {
    if (!active) return false;
    toNdc(e);
    return ray.intersectObject(active.ent.R.root, true).length > 0;
  }
  api.stage.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") aim(e, false); }, { passive: true });
  api.stage.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { pointer.on = false; pointer.t = performance.now(); } });
  api.stage.addEventListener("click", (e) => {
    if (e.target.closest("button, a")) return;
    if (hitRobot(e)) { react(); return; }
    if (e.pointerType !== "mouse") aim(e, true);
  });
  function react() {
    if (!active) return;
    const ch = active.ent.ch, opts = ["celebrate", "dance", "wave", "jump"];
    ch.mode = "idle"; ch.vx = ch.vz = 0;
    ch.play(opts[Math.floor(Math.random() * opts.length)]);
  }

  /* ---------- the frame loop ---------- */
  function sync() {
    const want = !!active && inView && !document.hidden;
    if (want && !running) { running = true; last = performance.now(); frame = requestAnimationFrame(loop); }
    if (!want && running) { running = false; cancelAnimationFrame(frame); }
  }
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (active) { think(active.ent.ch, dt, now); animate(active, dt, now); fx = fx.filter((f) => f.step(dt)); renderer.render(scene, camera); }
    frame = requestAnimationFrame(loop);
  }

  // decide what the robot does: chase, walk home, or entertain itself
  function think(ch, dt, now) {
    if (pointer.on && pointer.until && now > pointer.until) pointer.on = false;
    const chasing = pointer.on;
    const tx = chasing ? pointer.x : 0, tz = chasing ? pointer.z : 0;
    const dx = tx - ch.x, dz = tz - ch.z, dist = Math.hypot(dx, dz), speed = Math.hypot(ch.vx, ch.vz);
    const reach = chasing ? Math.hypot(pointer.x - ch.x, pointer.z - ch.z) : 99;
    const sitting = ch.action && ACTION[ch.action].sit;
    ch.pause -= dt;

    if (ch.mode === "idle" && ch.pause <= 0) {
      const far = chasing ? dist > 0.55 : dist > 0.08 && now - pointer.t > 1400;
      if (far && ch.action !== "jump") {
        if (ch.action) ch.stop();
        ch.mode = "notice"; ch.until = now + (sitting ? 520 : 150 + Math.random() * 130);    // getting up takes a moment
      } else if (chasing && ch.armed && reach < 0.5 && !pointer.touch && ch.action !== "jump") {
        ch.armed = false; ch.play("jump"); ch.after = "celebrate";
      }
    } else if (ch.mode === "notice" && now > ch.until) {
      ch.gaitRun = dist > 1.6; ch.mode = "windup"; ch.until = now + (ch.gaitRun ? 140 : 80);
    } else if (ch.mode === "windup" && now > ch.until) {
      ch.mode = "go";
    } else if (ch.mode === "go") {
      if (dist > 2.2) ch.gaitRun = true;
      if (chasing && ch.armed && reach < 0.5 && speed < 2.2 && !pointer.touch) { ch.mode = "idle"; ch.armed = false; ch.play("jump"); ch.after = "celebrate"; }
      else if (dist < 0.06 && speed < 0.12) { ch.mode = "idle"; ch.vx = ch.vz = 0; ch.idleT = 0; ch.nextIdle = chasing ? 1.8 : 1.2 + Math.random() * 1.5; }
    }
    if (!ch.armed && reach > 0.9) ch.armed = true;

    // moving: speed up and slow down like a body, brake before arriving
    const vmax = ch.gaitRun ? 2.5 : 1.05, acc = ch.gaitRun ? 6 : 3.2, dec = ch.gaitRun ? 4.5 : 3;
    let wx = 0, wz = 0;
    if (ch.mode === "go" && dist > 0.01) { const v = Math.min(vmax, Math.sqrt(2 * dec * Math.max(0, dist - 0.02))); wx = dx / dist * v; wz = dz / dist * v; }
    // turn before walking off: little speed until it faces the way
    if (ch.mode === "go") { const want = Math.atan2(wx, wz), off = Math.abs(angDiff(want, ch.yaw)); const k = clamp(1.4 - off, 0.15, 1); wx *= k; wz *= k; }
    let ddx = wx - ch.vx, ddz = wz - ch.vz; const dd = Math.hypot(ddx, ddz), lim = acc * dt;
    if (dd > lim) { ddx *= lim / dd; ddz *= lim / dd; }
    ch.ax = ddx / Math.max(dt, 1e-3); ch.vx += ddx; ch.vz += ddz;
    ch.x += ch.vx * dt; ch.z += ch.vz * dt;

    // facing: the way it goes; otherwise towards you, turned a bit towards the pointer
    const sp = Math.hypot(ch.vx, ch.vz);
    let yawT;
    if (ch.mode === "go" || sp > 0.15) yawT = Math.atan2(ch.vx || wx, ch.vz || wz);
    else if (ch.mode === "notice" || ch.mode === "windup") yawT = Math.atan2(dx, dz) * 0.6;
    else yawT = chasing && !sitting ? clamp(Math.atan2(pointer.lx - ch.x, Math.max(0.5, bounds.D - ch.z)) * 0.9, -0.7, 0.7) : 0;
    if (ch.mode === "idle") yawT += ch.poseYaw || 0;
    if (ch.action === "point") yawT = clamp(Math.atan2(pointer.lx - ch.x, 2.5), -0.9, 0.9);
    const e = angDiff(yawT, ch.yaw);
    ch.yawV += (e * 60 - ch.yawV * 13) * dt; ch.yawV = clamp(ch.yawV, -9, 9); ch.yaw += ch.yawV * dt;

    // the idle director
    if (ch.greet > 0) { ch.greet -= dt; if (ch.greet <= 0 && ch.mode === "idle" && !ch.action) ch.play("wave"); }
    if (ch.mode === "idle" && !ch.action && sp < 0.1) {
      ch.idleT += dt;
      const busy = pointer.on && now - pointer.t < 2500 && !pointer.touch;
      if (ch.idleT > ch.nextIdle) { ch.idleT = 0; if (busy) { ch.nextIdle = 1.5; if (Math.random() < 0.35) ch.play(Math.random() < 0.5 ? "point" : "wave"); } else { ch.play(ch.pickIdle()); } }
    }
    if (ch.action) {
      ch.actT += dt;
      if (ch.actT >= ch.actDur) ch.finish();
    }
  }

  function animate(r, dt, now) {
    const ch = r.ent.ch, R = r.ent.R, P = R.parts, t = now / 1000;
    const sp = Math.hypot(ch.vx, ch.vz);
    // the step cycle follows the distance travelled, so the feet don't slide
    ch.run += ((sp > 1.35 ? 1 : 0) - ch.run) * Math.min(1, dt * 5);
    const strideLen = lerp(0.36, 0.62, ch.run);
    const turning = Math.min(1, Math.abs(ch.yawV) / 5);
    const ampT = Math.max(clamp(sp / 0.75, 0, 1), turning * 0.6, ch.mode === "windup" ? 0.2 : 0);
    ch.amp += (ampT - ch.amp) * Math.min(1, dt * 9);
    if (ch.amp > 0.02) ch.phase += (sp * dt / strideLen) * Math.PI + turning * dt * 7;
    else ch.phase = Math.round(ch.phase / Math.PI) * Math.PI;

    // base: idle blended with the step cycle
    const base = rest(); POSES.idle(t, base);
    if (ch.amp > 0.01) { const g = rest(); POSES.gait(g, ch.phase, ch.amp, ch.run); blendInto(base, g, smooth(clamp(ch.amp * 1.6, 0, 1))); }
    // the prop arm holds the prop in front
    if (ch.prop) {
      const h = ch.propHand === "L" ? "l" : "r";
      if (R.look.prop === "shield") { base[h + "ShA"] += 0.12; base[h + "El"] = Math.max(base[h + "El"], 0.6); }
      else { base[h + "ShF"] += 0.4 * (1 - ch.run * 0.6); base[h + "El"] = Math.max(base[h + "El"], 1.25 - 0.3 * ch.amp); }
    }
    if (ch.mode === "windup") { base.rootY -= 0.06; base.lKn += 0.35; base.rKn += 0.35; base.lHpF += 0.15; base.rHpF += 0.15; base.spX += 0.15; footFlat(base); }
    // braking: lean back; speeding up: lean in
    const accLean = clamp((ch.ax || 0) * (ch.vx * Math.sin(ch.yaw) + ch.vz * Math.cos(ch.yaw) >= 0 ? 1 : -1) / 6, -1, 1);
    base.spX += 0.07 * accLean * ch.amp;

    // the action on top
    const target = rest();
    let w = 0;
    if (ch.action) {
      const ap = rest(); POSES[ch.action](ch.actT, ap, { free: ch.free, prop: ch.prop });
      ch.poseYaw = (ap.yaw || 0) * smooth(clamp(ch.actT / 0.5, 0, 1));
      const sit = ACTION[ch.action].sit, inT = sit ? 0.75 : 0.32, outT = sit ? 0.7 : 0.35;
      w = smooth(clamp(ch.actT / inT, 0, 1)) * smooth(clamp((ch.actDur - ch.actT) / outT, 0, 1));
      Object.assign(target, base); blendInto(target, ap, w);
      if (ch.action === "jump") {
        const tt = ch.actT, pt = ch.prevT || 0;
        ch.lift = tt > 0.2 && tt < 0.78 ? Math.sin((tt - 0.2) / 0.58 * Math.PI) * 0.42 : 0;
        if ((pt < 0.2 && tt >= 0.2) || (pt < 0.78 && tt >= 0.78)) ripple(ch.x, ch.z, r.ent.look.accent);
      }
      const pt0 = ch.prevT || 0, tt0 = ch.actT, A0 = ACTION[ch.action], crossed = (x) => pt0 < x && tt0 >= x;
      if (A0.emoteAt && crossed(A0.emoteAt)) ch.wantEmote = A0.emote2;
      if (A0.flash && A0.flash.some(crossed)) ch.wantFlash = true;
      if (A0.sparks && tt0 > 0.56 && Math.floor((tt0 - 0.56) / 0.7) > Math.floor((pt0 - 0.56) / 0.7)) ch.wantSparks = true;
      ch.prevT = ch.actT;
    } else { Object.assign(target, base); ch.poseYaw = 0; ch.lift = 0; }

    if (ch.wantConfetti) { ch.wantConfetti = false; confetti(ch.x, ch.z); }
    // speed streaks while running
    const runK = clamp((sp - 1.4) / 0.9, 0, 1) * ch.run;
    streakM.opacity = 0.55 * runK;
    if (runK > 0.01) {
      const dx = ch.vx / (sp || 1), dz = ch.vz / (sp || 1);
      streaks.children.forEach((m) => { const k = m.userData.k, len = (0.7 + 0.25 * ((k * 7) % 3)) * (0.5 + runK);
        m.scale.x = len; m.rotation.y = Math.atan2(-dz, dx); m.position.x = ch.x - dx * (0.45 + len / 2 + 0.1 * k); m.position.z = ch.z - dz * (0.45 + len / 2) - 0.1; });
    }
    // props and extras
    P.laptop.visible = ch.action === "work" && w > 0.05;
    if (P.laptop.visible) { const s = smooth(clamp(w * 1.4, 0, 1)); P.laptop.scale.setScalar(Math.max(0.001, 1.35 * s)); P.lid.rotation.x = lerp(-Math.PI / 2, 0.3, s); }
    P.lapBook.visible = ch.action === "read" && w > 0.05;
    if (P.lapBook.visible) P.lapBook.scale.setScalar(Math.max(0.001, 1.35 * smooth(clamp(w * 1.4, 0, 1))));
    if (P.prop && R.look.prop === "book") P.prop.visible = !P.lapBook.visible;
    if (P.bookA) { const open = R.look.prop === "map" ? 1 : ch.action === "readStand" ? w : ch.action === "teach" ? 0.6 * w : 0; P.bookA.rotation.y = lerp(1.45, 0.25, open); P.bookB.rotation.y = lerp(-1.45, -0.25, open); if (open > 0.5) P.bookA.rotation.y -= 0.05 * Math.max(0, Math.sin(ch.actT * 2.4)); }
    if (P.clapTop) { const k = ch.action === "clap" ? ch.actT % 1.3 : 2; P.clapTop.rotation.z = k < 0.7 ? 0.5 * smooth(k / 0.7) : k < 0.78 ? 0.5 * (1 - (k - 0.7) / 0.08) : 0; }
    if (P.tassel) P.tassel.rotation.z = 0.12 * Math.sin(t * 2.3) + 0.25 * Math.min(1, sp / 2) + (ch.lift > 0 ? 0.5 : 0);
    if (P.halo) P.halo.rotation.y += dt * (ch.action === "meditate" ? 2.2 : 0.7);
    if (P.cape) P.cape.rotation.x = 0.1 + sp * 0.22 + Math.sin(ch.phase * 2) * 0.05 * ch.amp + (ch.lift > 0 ? 0.3 : 0);
    if (P.scarfTail) P.scarfTail.rotation.x = -0.05 - sp * 0.2 + Math.sin(ch.phase * 2 + 0.5) * 0.06 * ch.amp;

    // head looks at the pointer (or where it's going)
    let ly = 0, lp = 0;
    if (pointer.on && !pointer.touch) {
      const hx = ch.x, hy = HIP_Y + 0.6 + 0.45, hz = ch.z;
      const ax = pointer.lx - hx, ay = pointer.ly - hy, az = Math.max(0.6, (bounds.D || 8) - hz) * 0.35;
      ly = clamp(angDiff(Math.atan2(ax, az), ch.yaw), -0.95, 0.95); lp = clamp(-Math.atan2(ay, Math.hypot(ax, az)), -0.55, 0.5);
    } else if (sp > 0.2) { ly = 0; lp = 0.05; }
    ch.lookYaw += (ly - ch.lookYaw) * Math.min(1, dt * 7); ch.lookPitch += (lp - ch.lookPitch) * Math.min(1, dt * 7);
    target.hdY += ch.lookYaw * target.look * 0.75; target.hdX += ch.lookPitch * target.look * 0.8;
    target.spY += ch.lookYaw * target.look * 0.2;
    target.eyeX += ch.lookYaw * target.look * 0.035; target.eyeY -= ch.lookPitch * target.look * 0.03;

    // everything eases towards its target a little (no snapping between poses)
    const k = 1 - Math.exp(-dt * 16);
    for (const c of CH) ch.cur[c] += (target[c] - ch.cur[c]) * k;
    // blinking
    ch.blinkAt -= dt;
    if (ch.blinkAt <= 0) { ch.blinkT = 0; ch.blinkAt = 2.2 + Math.random() * 3.6; if (Math.random() < 0.18) ch.blinkAt = 0.25; }
    let blink = 0; if (ch.blinkT >= 0) { ch.blinkT += dt; blink = Math.sin(clamp(ch.blinkT / 0.14, 0, 1) * Math.PI); if (ch.blinkT > 0.14) ch.blinkT = -1; }
    applyPose(R, ch.cur, ch, blink);
    R.root.position.set(ch.x, Math.max(0, ch.lift), ch.z); R.root.rotation.y = ch.yaw;
    orientShield(R);
    placeShadow(ch);
    if (ch.wantFlash || ch.wantSparks) {
      R.root.updateMatrixWorld(true); const hp = new Vector3(); P.handR.getWorldPosition(hp);
      if (ch.wantFlash) flash(hp);
      if (ch.wantSparks) sparks(hp);
      ch.wantFlash = ch.wantSparks = false;
    }

    // emotes
    if (ch.wantEmote) { const s = emoteSprite(ch.wantEmote, ch.R.look.accent); s.position.set(ch.x + 0.35, 2.05, ch.z); scene.add(s); ch.emotes.push({ s, t: 0 }); ch.wantEmote = null; }
    ch.emotes = ch.emotes.filter((em) => {
      em.t += dt; em.s.position.y += dt * 0.35; em.s.position.x += Math.sin(em.t * 4) * dt * 0.1;
      em.s.material.opacity = clamp(em.t / 0.2, 0, 1) * (1 - clamp((em.t - 1.3) / 0.5, 0, 1));
      if (em.t > 1.8) { scene.remove(em.s); em.s.material.map.dispose(); em.s.material.dispose(); if (ch.action && ACTION[ch.action].repeat && ch.actT < ch.actDur - 1.5) ch.wantEmote = ACTION[ch.action].emote; return false; }
      return true;
    });
  }

  if ("IntersectionObserver" in window) new IntersectionObserver((en) => { inView = en[0].isIntersecting; sync(); }, { rootMargin: "60px" }).observe(api.stage);
  else inView = true;
  document.addEventListener("visibilitychange", sync);
  if ("ResizeObserver" in window) new ResizeObserver(() => { resize(); }).observe(api.stage);
  else addEventListener("resize", resize);

  attach();
  return { setCurrent: (i) => setCurrent(i), rebuild: () => { if (active) scene.remove(active.ent.R.root); active = null; curI = -1; attach(); }, react };
}

// the shield is strapped to the forearm but always faces the way the robot faces, like a held shield
const _q1 = new Quaternion(), _q2 = new Quaternion();
function orientShield(R) {
  if (R.look.prop !== "shield") return;
  R.root.updateMatrixWorld(true);
  R.parts.prop.parent.getWorldQuaternion(_q1); R.root.getWorldQuaternion(_q2);
  R.parts.prop.quaternion.copy(_q1.invert().multiply(_q2));
}
function blendInto(a, b, w) { if (w <= 0) return; for (const c of CH) a[c] = a[c] + (b[c] - a[c]) * w; }
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }

function applyPose(R, p, ch, blink) {
  const P = R.parts;
  P.hips.position.set(p.hipsX, HIP_Y + p.rootY, p.hipsZ);
  P.hips.rotation.set(p.bodyX, 0, p.bodyZ);
  P.torso.rotation.set(p.spX, p.spY, p.spZ);
  P.head.rotation.set(p.hdX, p.hdY, p.hdZ);
  P.shL.rotation.set(-p.lShF, p.lShT, p.lShA); P.shR.rotation.set(-p.rShF, -p.rShT, -p.rShA);
  P.elL.rotation.x = -p.lEl; P.elR.rotation.x = -p.rEl;
  P.hpL.rotation.set(-p.lHpF, 0, p.lHpA); P.hpR.rotation.set(-p.rHpF, 0, -p.rHpA);
  P.knL.rotation.x = p.lKn; P.knR.rotation.x = p.rKn; P.anL.rotation.x = p.lAn; P.anR.rotation.x = p.rAn;
  // eyes: squares ↔ happy arcs (^ ^) ↔ calm arcs (closed), blinking, looking around
  const arc = clamp(Math.max(p.happy, p.calm), 0, 1), sq = 1 - arc;
  const ey = Math.max(0.04, sq * (1 - blink * 0.92) * (1 - 0.55 * clamp(p.squint || 0, 0, 1)));
  P.eyeL.scale.set(1, ey, 1); P.eyeR.scale.set(1, ey, 1);
  const gl = 0.35 + 0.65 * Math.max(ey, arc * 0.7); P.glowL.scale.set(1, gl, 1); P.glowR.scale.set(1, gl, 1);
  const as = Math.max(0.001, arc); P.arcL.scale.setScalar(as); P.arcR.scale.setScalar(as);
  const calm = p.calm > p.happy; P.arcL.rotation.z = P.arcR.rotation.z = calm ? Math.PI : 0;
  P.arcL.position.y = P.arcR.position.y = calm ? 0.02 : -0.02;
  P.eyes.position.x = clamp(p.eyeX, -0.06, 0.06); P.eyes.position.y = EYE_Y + clamp(p.eyeY, -0.05, 0.05);
}

/* for checking poses by eye (not used by the site): renders robots × poses into a grid */
function gallery(canvas, items, cols, cw, chh) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.setPixelRatio(1);
  const rows = Math.ceil(items.length / cols); renderer.setSize(cols * cw, rows * chh, false);
  const scene = new Scene(); scene.background = new Color(0x15161c);
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  scene.add(new HemisphereLight(0xffffff, 0x223344, 0.7));
  const key = new DirectionalLight(0xffffff, 2.1); key.position.set(2.5, 4, 5); scene.add(key);
  const rim = new DirectionalLight(0x88ccff, 3.2); rim.position.set(-3, 2.5, -4); scene.add(rim);
  const cam = new PerspectiveCamera(30, cw / chh, 0.1, 50);
  renderer.setScissorTest(true);
  items.forEach((it, k) => {
    const look = Object.assign({}, LOOKS[it.name] || { body: "black", accent: "#9be6ff" });
    const R = buildRobot(look, null, materials(look)), ch = new Character(R), P = R.parts;
    const p = rest(); POSES.idle(it.t || 0, p);
    if (it.pose === "walk" || it.pose === "run") { const g = rest(); POSES.gait(g, it.phase || 0, 1, it.pose === "run" ? 1 : 0); Object.assign(p, g); }
    else if (it.pose && it.pose !== "idle") { const a = rest(); POSES[it.pose](it.t || 1, a, { free: ch.free, prop: ch.prop }); Object.assign(p, a); }
    if (ch.prop && !(it.pose in { think: 1, inspect: 1, paint: 1, sing: 1, clap: 1, tap: 1, read: 1, celebrate: 1, dance: 1, jump: 1, stretch: 1, meditate: 1, relax: 1, work: 1 })) { p.rShF += 0.4; p.rEl = Math.max(p.rEl, 1.25); }
    applyPose(R, p, ch, 0);
    if (it.pose === "work") { P.laptop.visible = true; P.lid.rotation.x = 0.3; }
    if (it.pose === "read") P.lapBook.scale.setScalar(1.35);
    if (it.pose === "read") { P.lapBook.visible = true; if (P.prop && look.prop === "book") P.prop.visible = false; }
    if (it.pose === "jump") R.root.position.y = 0.35;
    R.root.rotation.y = it.yaw || 0; orientShield(R);
    scene.add(R.root);
    const x = (k % cols) * cw, y = (rows - 1 - Math.floor(k / cols)) * chh;
    renderer.setViewport(x, y, cw, chh); renderer.setScissor(x, y, cw, chh);
    cam.position.set(0, 1.25, 6.6); cam.lookAt(0, 0.98, 0); cam.updateProjectionMatrix();
    renderer.render(scene, cam);
    scene.remove(R.root);
  });
}

window.UzTeamRobots = { mount, gallery };
