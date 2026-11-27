// Uzbek 2026 alphabet converter (uz-latin.js). Run: node server/test-uz-latin.cjs
const U = require("../uz-latin.js");
const results = [];
const check = (name, ok, got) => results.push((ok ? "PASS " : "FAIL ") + name + (ok ? "" : "  → " + JSON.stringify(got)));
const T = [
  // the law's own examples
  ["O‘zbekiston", "Özbekiston"], ["og‘irligi", "oğirligi"], ["saqlash sharoiti", "saqlaş şaroiti"], ["choy", "çoy"],
  // every apostrophe form used for oʻ / gʻ
  ["oʻqish", "öqiş"], ["o'qish", "öqiş"], ["o’qish", "öqiş"], ["g'oya", "ğoya"], ["Gʻalaba", "Ğalaba"],
  // capitals
  ["Shahar", "Şahar"], ["TOSHKENT", "TOŞKENT"], ["O‘ZBEKISTON", "ÖZBEKISTON"], ["Chiroyli", "Çiroyli"], ["AQSh", "AQŞ"],
  // unchanged: tutuq, s’h, ng, Uzbek q
  ["ma’lumot", "ma’lumot"], ["ta'lim", "ta'lim"], ["Is’hoq", "Is’hoq"], ["tong", "tong"], ["quyosh", "quyoş"],
  // unchanged: English and brand words
  ["ChatGPT", "ChatGPT"], ["YouTube", "YouTube"], ["Shopify", "Shopify"], ["Machine learning", "Machine learning"],
  ["English", "English"], ["finished", "finished"], ["orchestration", "orchestration"], ["Michroma", "Michroma"],
  ["dashboardlar", "dashboardlar"], ["Pitchni", "Pitchni"], ["Tashkent", "Tashkent"], ["Python", "Python"],
  // unchanged: links, emails, handles
  ["https://uzleeder.uz/shop", "https://uzleeder.uz/shop"], ["max@uzleeder.uz", "max@uzleeder.uz"], ["@uzleeder_services_bot", "@uzleeder_services_bot"],
  // sentences
  ["Men Toshkentdagi UzLeeder asoschisiman.", "Men Toşkentdagi UzLeeder asosçisiman."],
  ["Shoptoli, maosh va kechqurun", "Şoptoli, maoş va keçqurun"]
];
T.forEach(([i, o]) => { const g = U.text(i); check(JSON.stringify(i) + " → " + JSON.stringify(o), g === o, g); });
const h = U.html('<p>O‘zgaruvchi <code>print("shahar")</code> <a href="/shop">bosh</a></p><pre><code>chap = 1</code></pre>');
check("HTML: text converted, tags/attributes/code kept", h === '<p>Özgaruvçi <code>print("shahar")</code> <a href="/shop">boş</a></p><pre><code>chap = 1</code></pre>', h);
check("already new text stays the same", U.text("Özbekiston, şahar, çoy, oğirligi") === "Özbekiston, şahar, çoy, oğirligi");
const fails = results.filter(r => r.startsWith("FAIL"));
fails.forEach(r => console.log(r));
console.log("\n" + (fails.length ? fails.length + " FAILED" : "ALL " + results.length + " UZBEK ALPHABET TESTS PASSED"));
process.exit(fails.length ? 1 : 0);
