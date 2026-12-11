// Built-in ventures for the homepage Startups section (#startups) — the starting content. Once the Control Center imports them, the canonical
// records live in the shared store (api/_lib/startups.js) and this file is only the first-run / offline fallback.
// ACCURACY RULE: only verified facts; plans are written as plans.
// Sources: "T-Port 2.0" investor deck (Nov 2026 edition) and "CAIBER Learn 2.0" pitch (UzLeeder, 2026); company registration: UzLeeder LLC, in progress (owner, Dec 2026).
// Not shown on purpose: prices, revenue scenarios, break-even numbers, valuations — the decks call them hypotheses.
// Exception (owner's decision, Nov 2026): T-Port shows the deck's market estimates and the pre-seed round, each labelled as such.
// Text fields are { en, uz, ru }; missing languages fall back to English.
module.exports = [
  {
    slug: "t-port",
    aliases: ["uzport"],
    name: "T-Port",
    category: "logistics",
    status: "beta",
    detail: true,
    archived: false,
    logo: "/projects/startups/t-port-mark-2026.png",
    pitch: "/projects/pitches/t-port-2.0-nov26.html",
    // short pitch (December 2026): a full-screen HTML deck with a UZ | EN switch on top (and its PDF inside); opens in the visitor's language
    shortPitch: { uz: "/projects/pitches/t-port-short-pitch.html#uz", en: "/projects/pitches/t-port-short-pitch.html#en" },
    // T-Port 2.0 identity (investor deck, November 2026): blue T mark with the Uzbekistan flag ribbon, T-PORT wordmark, cyan accent on deep navy
    brand: { font: "michroma", bg: "#071533", bg2: "#0B2A5E", fg: "#F2F6FF", a1: "#22B8FF", eyebrow: { en: "The Global Transit Gateway", uz: "Global tranzit darvozasi", ru: "Глобальный транзитный шлюз" }, parts: [{ t: "T", c: "a1" }, { t: "-PORT", c: "fg", glue: true }] },
    team: [{ name: "Mehriddin Abdualim (Max)", role: { en: "Founder & lead architect", uz: "Asoschi va bosh arxitektor", ru: "Основатель и ведущий архитектор" } }],
    tagline: {
      en: "One destination. Every way to get there.",
      uz: "Bitta manzil. Unga yetishning barcha yo'llari.",
      ru: "Одна цель. Все способы до неё добраться."
    },
    summary: {
      en: "An AI-powered multimodal routing platform for Uzbekistan and Central Asia: ask in plain words, and T-Port builds one door-to-door journey across rail, air, coaches and verified shared transport — with transparent prices and travel documents in the same flow.",
      uz: "O'zbekiston va Markaziy Osiyo uchun AI asosidagi multimodal marshrut platformasi: oddiy so'z bilan so'raysiz — T-Port poyezd, samolyot, avtobus va tekshirilgan umumiy transport bo'ylab eshikdan eshikkacha bitta sayohat tuzadi, shaffof narxlar va sayohat hujjatlari bilan birga.",
      ru: "Мультимодальная платформа маршрутов на базе AI для Узбекистана и Центральной Азии: спросите простыми словами — T-Port соберёт одну поездку «от двери до двери» на поезде, самолёте, автобусе и проверенном общем транспорте, с прозрачными ценами и документами для поездки в одном потоке."
    },
    stageNote: {
      en: "Public beta at t-port-uz.vercel.app: journey search (train, bus, flight, taxi and multimodal with up to 2 changes), the T-AI planner, trips and profiles — on demonstration data. Pre-seed round open · $30K–50K — to finish T-AI, connect the first transport feeds and get licensed to operate; target: 3 carrier APIs live and 10,000 routes a month within 6 months. Registration of UzLeeder LLC in Uzbekistan is in progress.",
      uz: "Ochiq beta: t-port-uz.vercel.app — sayohat qidiruvi (poyezd, avtobus, samolyot, taksi va 2 tagacha almashinuvli multimodal), T-AI rejalashtiruvchisi, sayohatlar va profillar — namoyish ma'lumotlarida. Pre-seed raund ochiq · $30K–50K — T-AI'ni yakunlash, birinchi transport ma'lumot oqimlarini ulash va faoliyat uchun litsenziya olish uchun; maqsad: 6 oy ichida 3 ta tashuvchi API va oyiga 10 000 ta marshrut. UzLeeder LLC O'zbekistonda ro'yxatdan o'tkazilmoqda.",
      ru: "Открытая бета: t-port-uz.vercel.app — поиск поездок (поезд, автобус, самолёт, такси и мультимодальные маршруты до 2 пересадок), планировщик T-AI, поездки и профили — на демонстрационных данных. Открыт pre-seed раунд · $30K–50K — чтобы завершить T-AI, подключить первые транспортные потоки данных и получить лицензию на работу; цель: 3 API перевозчиков и 10 000 маршрутов в месяц за 6 месяцев. Регистрация UzLeeder LLC в Узбекистане в процессе."
    },
    notice: {
      en: "The beta runs on demonstration data: schedules, fares and operators are simulated, not real travel information, and T-Port does not sell tickets yet — it is pre-revenue. Market estimates from the investor deck: TAM ~$1.8B (Central Asia intercity logistics, ticketing and inbound travel), SAM $280M+ (Uzbekistan domestic intercity transit and tourism ticketing), SOM $15M over 3 years (5% of digital intercity bookings in Uzbekistan). These are estimates, not results.",
      uz: "Beta namoyish ma'lumotlarida ishlaydi: jadvallar, narxlar va tashuvchilar simulyatsiya qilingan, haqiqiy sayohat ma'lumoti emas; T-Port hozircha chipta sotmaydi va daromad olmayapti. Investor taqdimotidagi bozor baholari: TAM ~$1,8 mlrd (Markaziy Osiyo shaharlararo logistikasi, chiptalar va kiruvchi turizm), SAM $280 mln+ (O'zbekiston ichki shaharlararo transport va turizm chiptalari), SOM 3 yilda $15 mln (O'zbekistondagi raqamli shaharlararo bronlarning 5%). Bular natija emas, baholar.",
      ru: "Бета работает на демонстрационных данных: расписания, цены и перевозчики смоделированы и не являются реальной информацией о поездках; T-Port пока не продаёт билеты и не получает выручку. Оценки рынка из презентации для инвесторов: TAM ~$1,8 млрд (междугородняя логистика, продажа билетов и въездной туризм в Центральной Азии), SAM $280 млн+ (внутренние междугородние перевозки и туристические билеты в Узбекистане), SOM $15 млн за 3 года (5% цифровых междугородних бронирований в Узбекистане). Это оценки, а не результаты."
    },
    problem: {
      en: "Data fragmentation — travelers check 4–6 platforms per trip (rail, airport timetables, regional bus schedules) or go to a shared-taxi stand with no schedule at all.\nPricing volatility — no standard tariffs, arbitrary surges and cash-only payment; a major barrier for foreign visitors.\nAlgorithmic void — when Afrosiyob tickets sell out weeks ahead, no tool builds a multi-leg alternative, such as regional rail plus a verified shared taxi.",
      uz: "Ma'lumotlar tarqoqligi — yo'lovchi har bir sayohat uchun 4–6 ta platformani tekshiradi (temir yo'l, aeroport jadvallari, viloyat avtobus jadvallari) yoki umuman jadvalsiz taksi to'xtash joyiga boradi.\nNarxlar beqarorligi — standart tarif yo'q, narxlar o'zboshimcha oshadi, to'lov faqat naqd; chet ellik mehmonlar uchun katta to'siq.\nAlgoritmik bo'shliq — Afrosiyob chiptalari haftalar oldin tugasa, ko'p bosqichli muqobil yo'lni (masalan, viloyat poyezdi va tekshirilgan umumiy taksi) tuzadigan vosita yo'q.",
      ru: "Разрозненность данных — на одну поездку путешественник проверяет 4–6 платформ (железная дорога, расписания аэропортов, региональные автобусы) или едет на стоянку маршрутных такси вообще без расписания.\nНестабильные цены — нет стандартных тарифов, произвольные наценки, оплата только наличными; серьёзный барьер для иностранных гостей.\nАлгоритмический пробел — когда билеты на «Афросиаб» распроданы за недели, нет инструмента, который соберёт альтернативу из нескольких участков, например региональный поезд плюс проверенное общее такси."
    },
    features: {
      en: "Natural-language journeys — T-AI turns one request (\"fastest way from Samarkand to Zaamin tomorrow morning under $20\") into origin, arrival target, budget and luggage (in the beta, on demonstration data).\nDeterministic routing core — graph search (Dijkstra / A*) computes real connections, transfer buffers and tariffs; AI never decides a time or a price (in the beta, on demonstration data).\nHybrid fallback routes — when single-mode inventory runs out, T-Port combines scheduled rail with verified ground transport (planned).\nIntegrated travel — heritage stops on long layovers and e-visa guidance in the same flow (planned).",
      uz: "Oddiy til bilan sayohat — T-AI bitta so'rovni (\"ertaga ertalab Samarqanddan Zominga $20 dan arzon eng tez yo'l\") jo'nash joyi, yetib borish vaqti, byudjet va yukka ajratadi (betada, namoyish ma'lumotlarida).\nAniq marshrut yadrosi — graf qidiruvi (Dijkstra / A*) haqiqiy ulanishlar, almashinuv vaqti va tariflarni hisoblaydi; vaqt yoki narxni AI hal qilmaydi (betada, namoyish ma'lumotlarida).\nGibrid zaxira marshrutlar — bitta transport turida joy tugasa, T-Port jadvalli poyezdni tekshirilgan yer transporti bilan birlashtiradi (reja).\nYagona sayohat — uzoq kutishlarda tarixiy joylarga to'xtash va e-viza bo'yicha yo'riqnoma shu oqimning o'zida (reja).",
      ru: "Поездки на естественном языке — T-AI превращает один запрос («самый быстрый путь из Самарканда в Заамин завтра утром дешевле $20») в точку отправления, время прибытия, бюджет и багаж (в бете, на демонстрационных данных).\nДетерминированное ядро маршрутов — поиск по графу (Dijkstra / A*) вычисляет реальные стыковки, запас на пересадку и тарифы; время и цену AI никогда не решает (в бете, на демонстрационных данных).\nГибридные запасные маршруты — когда в одном виде транспорта мест нет, T-Port объединяет поезд по расписанию с проверенным наземным транспортом (план).\nЕдиное путешествие — остановки у исторических мест при долгих пересадках и помощь с e-visa в том же потоке (план)."
    },
    users: {
      en: "Domestic commuters — students and regional professionals on dense routes (Tashkent, Samarkand, Bukhara, Fergana Valley) who need guaranteed departures.\nFree independent travelers — inbound tourists and backpackers who want self-guided regional travel without the fees of rigid tour agencies.",
      uz: "Ichki yo'lovchilar — gavjum yo'nalishlardagi (Toshkent, Samarqand, Buxoro, Farg'ona vodiysi) talabalar va viloyat mutaxassislari, ularga kafolatlangan jo'nash kerak.\nMustaqil sayohatchilar — qat'iy turagentliklarga katta to'lov qilmasdan o'zi sayohat qilishni xohlaydigan kiruvchi turistlar va bekpekerlar.",
      ru: "Внутренние пассажиры — студенты и специалисты из регионов на загруженных направлениях (Ташкент, Самарканд, Бухара, Ферганская долина), которым нужны гарантированные отправления.\nНезависимые путешественники — въездные туристы и бэкпекеры, которые хотят путешествовать по регионам сами, без высоких сборов жёстких турагентств."
    },
    approach: {
      en: "Intelligence first, then data, then scale: the engine already works on open and informal data, so the MVP never waits on carrier APIs.\nA strict boundary between AI and math: language models handle intent, station-name matching and dialogue; deterministic code computes routes, times and prices.\nBuilt for regional networks: fast, low-bandwidth mobile web with offline caching. Planned stack: Next.js, TypeScript and Tailwind on the client; Python and FastAPI; LangChain with Llama 3 and Claude APIs; PostgreSQL, SQLAlchemy and Redis; Docker and CI/CD.",
      uz: "Avval intellekt, keyin ma'lumot, keyin kengayish: dvigatel ochiq va norasmiy ma'lumotlar bilan allaqachon ishlaydi, shuning uchun MVP tashuvchi API'larini kutmaydi.\nAI va matematika o'rtasida qat'iy chegara: til modellari so'rov, bekat nomlarini moslash va muloqotni bajaradi; marshrut, vaqt va narxni aniq algoritmik kod hisoblaydi.\nViloyat tarmoqlari uchun: tez, kam trafik talab qiladigan mobil veb va oflayn kesh. Rejadagi texnologiyalar: mijoz tomonda Next.js, TypeScript va Tailwind; Python va FastAPI; LangChain bilan Llama 3 va Claude API; PostgreSQL, SQLAlchemy va Redis; Docker va CI/CD.",
      ru: "Сначала интеллект, затем данные, затем масштаб: движок уже работает на открытых и неформальных данных, поэтому MVP не ждёт API перевозчиков.\nСтрогая граница между AI и математикой: языковые модели понимают запрос, сопоставляют названия станций и ведут диалог; маршруты, время и цены считает детерминированный код.\nДля региональных сетей: быстрый мобильный веб для медленного интернета с офлайн-кешем. Планируемый стек: Next.js, TypeScript и Tailwind на клиенте; Python и FastAPI; LangChain с Llama 3 и Claude API; PostgreSQL, SQLAlchemy и Redis; Docker и CI/CD."
    },
    technologies: ["Python", "FastAPI", "LangChain"],
    roadmap: [
      { state: "done", title: { en: "T-Port 2.0 investor deck", uz: "T-Port 2.0 investor taqdimoti", ru: "Презентация T-Port 2.0 для инвесторов" }, text: { en: "Product, architecture, market and pre-seed plan (November 2026).", uz: "Mahsulot, arxitektura, bozor va pre-seed rejasi (2026-yil noyabr).", ru: "Продукт, архитектура, рынок и план pre-seed (ноябрь 2026)." } },
      { state: "done", title: { en: "Public beta", uz: "Ochiq beta", ru: "Открытая бета" }, text: { en: "Search, the T-AI planner, trips and profiles on demonstration data — t-port-uz.vercel.app.", uz: "Qidiruv, T-AI rejalashtiruvchisi, sayohatlar va profillar namoyish ma'lumotlarida — t-port-uz.vercel.app.", ru: "Поиск, планировщик T-AI, поездки и профили на демонстрационных данных — t-port-uz.vercel.app." } },
      { state: "now", title: { en: "Company registration · UzLeeder LLC", uz: "Kompaniyani ro'yxatdan o'tkazish · UzLeeder LLC", ru: "Регистрация компании · UzLeeder LLC" }, text: { en: "UzLeeder LLC in Uzbekistan — registration is in progress.", uz: "O'zbekistonda UzLeeder LLC — ro'yxatdan o'tkazish jarayonda.", ru: "UzLeeder LLC в Узбекистане — регистрация в процессе." } },
      { state: "now", title: { en: "Phase 0 · T-AI reasoning core", uz: "0-bosqich · T-AI fikrlash yadrosi", ru: "Этап 0 · ядро рассуждений T-AI" }, text: { en: "Intent parsing, graph route compilation and offline heuristic pricing — Python, FastAPI, LangChain.", uz: "So'rovni tahlil qilish, graf asosida marshrut tuzish va oflayn evristik narxlash — Python, FastAPI, LangChain.", ru: "Разбор запроса, построение маршрута по графу и офлайн-эвристика цен — Python, FastAPI, LangChain." } },
      { state: "next", title: { en: "Phase 1 · Carrier API ingestion", uz: "1-bosqich · Tashuvchi API'larini ulash", ru: "Этап 1 · подключение API перевозчиков" }, text: { en: "Direct rail, air and intercity bus APIs, plus fallback regional schedule sources.", uz: "Temir yo'l, aviatsiya va shaharlararo avtobus API'lari hamda zaxira viloyat jadval manbalari.", ru: "Прямые API железной дороги, авиации и междугородних автобусов плюс запасные источники региональных расписаний." } },
      { state: "later", title: { en: "Phase 2 · Contextual tourism", uz: "2-bosqich · Kontekstli turizm", ru: "Этап 2 · контекстный туризм" }, text: { en: "Heritage stops in Samarkand, Bukhara and Khiva built into long layovers.", uz: "Uzoq kutishlarga Samarqand, Buxoro va Xivadagi tarixiy joylarni qo'shish.", ru: "Исторические остановки в Самарканде, Бухаре и Хиве при долгих пересадках." } },
      { state: "later", title: { en: "Phase 3 · E-visa and border clearance", uz: "3-bosqich · E-viza va chegara", ru: "Этап 3 · e-visa и прохождение границы" }, text: { en: "Visa application automation, entry-requirement checks and customs advice.", uz: "Viza arizasini avtomatlashtirish, kirish talablarini tekshirish va bojxona bo'yicha maslahat.", ru: "Автоматизация визовых заявок, проверка требований для въезда и советы по таможне." } },
      { state: "later", title: { en: "Phase 4 · Central Asia", uz: "4-bosqich · Markaziy Osiyo", ru: "Этап 4 · Центральная Азия" }, text: { en: "Almaty and Shymkent, Bishkek, Dushanbe and Khujand corridors.", uz: "Olmaota va Chimkent, Bishkek, Dushanbe va Xo'jand yo'nalishlari.", ru: "Коридоры Алматы и Шымкент, Бишкек, Душанбе и Худжанд." } }
    ],
    links: [{ label: { en: "Try the beta", uz: "Betani sinab ko'ring", ru: "Попробовать бету" }, url: "https://t-port-uz.vercel.app", kind: "demo" },
      { label: { en: "Investor deck (PDF)", uz: "Investor taqdimoti (PDF)", ru: "Презентация для инвесторов (PDF)" }, url: "/projects/pitches/t-port-2.0-nov26.pdf", kind: "docs" }]
  },
  {
    slug: "caiber-learn",
    name: "CAIBER Learn",
    category: "edtech",
    status: "research",
    detail: true,
    archived: false,
    logo: "",
    pitch: "/projects/pitches/caiber-learn-2.0.html",
    // the wordmark from the CAIBER Learn 2.0 pitch cover (Space Grotesk 700, violet Learn, amber 2.0)
    brand: { font: "grotesk", bg: "#14182B", fg: "#F3F2EE", a1: "#8E90FF", a2: "#FFB547", eyebrow: { en: "President AI Award 2027", uz: "President AI Award 2027", ru: "President AI Award 2027" }, parts: [{ t: "CAIBER", c: "fg" }, { t: "Learn", c: "a1" }, { t: "2.0", c: "a2" }] },
    team: [
      { name: "Mehriddin Abdualim (Max)", role: { en: "Founder & Lead Architect", uz: "Asoschi va bosh arxitektor", ru: "Основатель и ведущий архитектор" } },
      { name: "Jack", role: { en: "Project & Ecosystem Manager", uz: "Loyiha va ekotizim menejeri", ru: "Менеджер проекта и экосистемы" } }
    ],
    tagline: {
      en: "Learn smarter. Grow further. Build your future.",
      uz: "Aqlli o'qing. Yuqoriga o'sing. Kelajagingizni quring.",
      ru: "Учитесь умнее. Растите дальше. Стройте своё будущее."
    },
    summary: {
      en: "An AI-powered diagnostic and adaptive learning platform: placement and topic tests show each learner's level and gaps, then build a personal study path. English first — General English, Pre-IELTS and IELTS. Starting in Uzbekistan.",
      uz: "AI asosidagi diagnostika va moslashuvchan ta'lim platformasi: daraja va mavzu testlari har bir o'quvchining darajasi va bo'shliqlarini ko'rsatadi, so'ng shaxsiy o'quv yo'lini tuzadi. Avval ingliz tili — General English, Pre-IELTS va IELTS. O'zbekistondan boshlanadi.",
      ru: "Платформа диагностики и адаптивного обучения на основе AI: входные и тематические тесты показывают уровень и пробелы каждого ученика и строят личный план. Сначала английский — General English, Pre-IELTS и IELTS. Начинаем с Узбекистана."
    },
    stageNote: {
      en: "Foundation sprint (October–December 2026): student and teacher interviews, the data model and a diagnostic and gap-analysis prototype. The pitch is prepared for the President AI Award 2027.",
      uz: "Poydevor sprinti (2026-yil oktyabr–dekabr): o'quvchi va o'qituvchilar bilan suhbatlar, ma'lumotlar modeli va diagnostika hamda bo'shliq tahlili prototipi. Pitch President AI Award 2027 uchun tayyorlangan.",
      ru: "Фундаментальный спринт (октябрь–декабрь 2026): интервью с учениками и учителями, модель данных и прототип диагностики и анализа пробелов. Питч подготовлен для President AI Award 2027."
    },
    notice: {
      en: "There is no public product yet. Learner, center and revenue numbers in the pitch are scenarios, not results. Scores and CEFR levels come from deterministic rules — AI explains and guides, it never assigns grades or writes the homework.",
      uz: "Ochiq mahsulot hali yo'q. Pitch'dagi o'quvchi, markaz va daromad raqamlari — natija emas, ssenariy. Ball va CEFR darajasi qat'iy qoidalardan chiqadi — AI tushuntiradi va yo'l ko'rsatadi, baho qo'ymaydi va uy vazifasini yozib bermaydi.",
      ru: "Публичного продукта пока нет. Числа учеников, центров и доходов в питче — сценарии, а не результаты. Баллы и уровни CEFR считаются по строгим правилам — AI объясняет и направляет, но не ставит оценки и не пишет домашние задания."
    },
    problem: {
      en: "Learners study blind: distance and cost keep good mentors out of reach, courses treat every student the same, and nobody shows which skills hold the score back.\nTeachers and centers lose hours to manual grading, have no topic-level gap analytics, and juggle paper tests, Telegram homework and YouTube lessons.",
      uz: "O'quvchilar ko'r-ko'rona o'qiydi: masofa va narx yaxshi ustozni uzoqlashtiradi, kurslar hammaga bir xil, qaysi ko'nikma ballni pasaytirayotganini hech kim ko'rsatmaydi.\nO'qituvchi va markazlar qo'lda tekshirishga soatlab vaqt sarflaydi, mavzu bo'yicha bo'shliq tahlili yo'q, qog'oz test, Telegram'dagi uy vazifasi va YouTube darslari tarqoq.",
      ru: "Ученики учатся вслепую: расстояние и цена отрезают от хороших преподавателей, курсы одинаковы для всех, и никто не показывает, какие навыки тянут балл вниз.\nУчителя и центры тратят часы на ручную проверку, у них нет анализа пробелов по темам, а тесты на бумаге, домашка в Telegram и уроки на YouTube разрознены."
    },
    solution: {
      en: "AI diagnostic assessment that pinpoints the CEFR level (A1–C1) and hidden gaps.\nDaily study plans built from the test results — no time spent on mastered topics.\nPractice in vocabulary, grammar, reading, listening and writing.\nA teacher–student bridge with automated grading, and progress tracking with spaced repetition.",
      uz: "CEFR darajasi (A1–C1) va yashirin bo'shliqlarni aniqlaydigan AI diagnostika.\nTest natijasidan tuzilgan kundalik reja — o'zlashtirilgan mavzuga vaqt ketmaydi.\nLug'at, grammatika, o'qish, tinglash va yozish mashqlari.\nAvtomatik tekshiruvli o'qituvchi–o'quvchi aloqasi va takrorlash bilan progress kuzatuvi.",
      ru: "AI-диагностика, определяющая уровень CEFR (A1–C1) и скрытые пробелы.\nЕжедневный план на основе результатов теста — без траты времени на освоенное.\nПрактика лексики, грамматики, чтения, аудирования и письма.\nСвязь учитель–ученик с автоматической проверкой и отслеживание прогресса с интервальным повторением."
    },
    features: {
      en: "CAIBER Study — daily vocabulary units, grammar drills, reading and a personal progress dashboard (planned).\nDiagnostic & AI Tutor — plain-language error explanations and rubric-based writing feedback (planned).\nCAIBER Classroom — a web-CRM and LMS for tutors and centers: test assignment, instant grading, group gap analytics (planned).\nRetention Engine — study streaks and spaced-repetition reminders via Telegram and web (planned).",
      uz: "CAIBER Study — kundalik lug'at, grammatika mashqlari, o'qish va shaxsiy progress paneli (reja).\nDiagnostika va AI Tutor — xatolarni oddiy tilda tushuntirish va yozma ishlarga mezon asosida fikr (reja).\nCAIBER Classroom — repetitor va markazlar uchun veb-CRM va LMS: test berish, tezkor tekshiruv, guruh bo'shliq tahlili (reja).\nRetention Engine — Telegram va veb orqali o'qish ketma-ketligi va takrorlash eslatmalari (reja).",
      ru: "CAIBER Study — ежедневная лексика, грамматика, чтение и личная панель прогресса (план).\nDiagnostic & AI Tutor — объяснение ошибок простым языком и отзывы на письмо по критериям (план).\nCAIBER Classroom — веб-CRM и LMS для репетиторов и центров: выдача тестов, мгновенная проверка, анализ пробелов группы (план).\nRetention Engine — серии занятий и напоминания об интервальном повторении в Telegram и вебе (план)."
    },
    users: {
      en: "Learners aged 14–24 preparing for CEFR / IELTS and university admissions.\nPrivate English tutors, independent IELTS instructors and regional academies.",
      uz: "CEFR / IELTS va universitetga kirishga tayyorlanayotgan 14–24 yoshli o'quvchilar.\nXususiy ingliz tili repetitorlari, mustaqil IELTS o'qituvchilari va hududiy akademiyalar.",
      ru: "Ученики 14–24 лет, готовящиеся к CEFR / IELTS и поступлению в вуз.\nЧастные репетиторы английского, независимые преподаватели IELTS и региональные академии."
    },
    approach: {
      en: "Diagnose first, then teach.\nDeterministic scoring: scores, CEFR mapping and repetition intervals come from strict rules; the AI layer is isolated from grading.\nCurriculum-bound AI that explains in Uzbek, Russian or English, with a Socratic mode that never writes the essay.\nThe diagnostic stays free; later tracks: programming and IT, then Central Asia.",
      uz: "Avval diagnostika, keyin ta'lim.\nQat'iy baholash: ball, CEFR va takrorlash oraliqlari qoidalardan chiqadi; AI qatlami baholashdan ajratilgan.\nO'quv dasturiga bog'langan AI o'zbek, rus yoki ingliz tilida tushuntiradi; Sokrat rejimi inshoni yozib bermaydi.\nDiagnostika bepul qoladi; keyingi yo'nalishlar: dasturlash va IT, so'ng Markaziy Osiyo.",
      ru: "Сначала диагностика, потом обучение.\nСтрогое оценивание: баллы, уровни CEFR и интервалы повторения считаются по правилам; слой AI отделён от оценок.\nAI, привязанный к программе, объясняет на узбекском, русском или английском; сократовский режим не пишет эссе за ученика.\nДиагностика остаётся бесплатной; следующие направления — программирование и IT, затем Центральная Азия."
    },
    technologies: [],
    roadmap: [
      { state: "now", title: { en: "Foundation sprint · Oct–Dec 2026", uz: "Poydevor sprinti · 2026 okt–dek", ru: "Фундаментальный спринт · окт–дек 2026" }, text: { en: "Interviews, data model, diagnostic and gap-analysis prototype, first English units.", uz: "Suhbatlar, ma'lumotlar modeli, diagnostika va bo'shliq tahlili prototipi, birinchi ingliz tili bo'limlari.", ru: "Интервью, модель данных, прототип диагностики и анализа пробелов, первые разделы английского." } },
      { state: "next", title: { en: "Core MVP · Jan–Mar 2027", uz: "Asosiy MVP · 2027 yan–mar", ru: "Основной MVP · янв–мар 2027" }, text: { en: "Web platform, AI writing and grammar explanations, a first closed beta group.", uz: "Veb-platforma, yozish va grammatika bo'yicha AI tushuntirishlari, birinchi yopiq beta guruh.", ru: "Веб-платформа, AI-объяснения по письму и грамматике, первая закрытая бета-группа." } },
      { state: "later", title: { en: "Academy pilots · Apr–Jun 2027", uz: "Akademiya sinovlari · 2027 apr–iyun", ru: "Пилоты с академиями · апр–июн 2027" }, text: { en: "Controlled pilots with partner centers; measure score gains between assessments.", uz: "Hamkor markazlar bilan nazoratli sinov; testlar orasidagi ball o'sishini o'lchash.", ru: "Контролируемые пилоты с центрами-партнёрами; измерение роста баллов между тестами." } },
      { state: "later", title: { en: "From July 2027", uz: "2027-yil iyuldan", ru: "С июля 2027" }, text: { en: "Present verified pilot data, launch paid plans, expand the curriculum.", uz: "Tasdiqlangan sinov natijalarini taqdim etish, pullik rejalar, dasturni kengaytirish.", ru: "Представить проверенные данные пилотов, запустить платные планы, расширить программу." } }
    ],
    links: [{ label: { en: "Pitch deck (PDF)", uz: "Pitch taqdimoti (PDF)", ru: "Питч (PDF)" }, url: "/projects/pitches/caiber-learn-2.0.pdf", kind: "docs" }]
  },
  {
    slug: "future-ventures",
    name: "Future Ventures",
    category: "experimental",
    status: "exploring",
    detail: false,
    archived: false,
    logo: "",
    tagline: {
      en: "Research directions — not companies or products.",
      uz: "Tadqiqot yo'nalishlari — kompaniya yoki mahsulot emas.",
      ru: "Исследовательские направления — не компании и не продукты."
    },
    summary: {
      en: "Directions UzLeeder is considering: AI research and AI-powered products, accessible education technology, smart-city technology and a long-term aerospace ambition. These are ambitions, not existing units — each must justify itself technically and financially before it becomes a venture.",
      uz: "UzLeeder ko'rib chiqayotgan yo'nalishlar: AI tadqiqotlari va AI mahsulotlar, hamma uchun ochiq ta'lim texnologiyalari, aqlli shahar texnologiyalari va uzoq muddatli aerokosmik maqsad. Bular mavjud bo'linmalar emas, maqsadlar — har biri loyihaga aylanishidan oldin texnik va moliyaviy jihatdan o'zini oqlashi kerak.",
      ru: "Направления, которые рассматривает UzLeeder: исследования и продукты AI, доступные образовательные технологии, технологии умного города и долгосрочная аэрокосмическая цель. Это амбиции, а не существующие подразделения — каждое должно оправдать себя технически и финансово, прежде чем стать проектом."
    },
    technologies: [],
    roadmap: [],
    links: []
  }
];
