/* MAX'S CODE app — Uzbek for every screen.
   When the app language is UZ (MX.lang), interface text is swapped for Uzbek right after each screen is drawn and whenever
   new text appears (toasts, dialogs, results). Course content — titles, vocabulary, journal entries, code — is left exactly as
   written. The Uzbek here uses the old spelling; uz-latin.js then shows it in the 2026 alphabet (Ö, Ğ, Ş, Ç). */
(function () {
  "use strict";
  var MX = window.MX; if (!MX) return;

  var T = {
    // navigation and frame
    "Overview": "Umumiy ko‘rinish", "Learning Roadmap": "O‘quv yo‘l xaritasi", "Courses": "Kurslar", "Video Lessons": "Video darslar",
    "Coding Lab": "Kod laboratoriyasi", "Projects": "Loyihalar", "My Journals": "Kundaliklarim", "Code Snippets": "Kod parchalari",
    "Vocabulary": "Lug‘at", "Assessments": "Baholashlar", "Progress Analytics": "Rivojlanish tahlili", "Resources": "Manbalar",
    "Settings": "Sozlamalar", "My profile": "Mening profilim", "Profile": "Profil", "Main navigation": "Asosiy menyu",
    "Collapse sidebar": "Yon panelni yig‘ish", "Sign out": "Chiqish", "Open menu": "Menyuni ochish", "Switch theme": "Mavzuni almashtirish",
    "Start a study session": "O‘qish mashg‘ulotini boshlash", "Study": "O‘qish", "Stop": "To‘xtatish", "by UzLeeder": "UzLeeder loyihasi",
    "Max’s Code — From Learning to Engineering": "Max’s Code — o‘rganishdan muhandislikkacha", "Student": "Talaba", "Admin": "Admin",
    "Language": "Til", "Demo Student": "Demo talaba",
    // loading, sign-in, demo
    "Starting Max’s Code…": "Max’s Code ishga tushmoqda…", "Connecting…": "Ulanmoqda…", "Loading your courses…": "Kurslaringiz yuklanmoqda…",
    "Preparing the Python lab…": "Python laboratoriyasi tayyorlanmoqda…", "Almost ready…": "Deyarli tayyor…", "Loading your learning data…": "O‘quv ma’lumotlaringiz yuklanmoqda…",
    "Learning Today.": "Bugun o‘rganaman.", "Engineering Tomorrow.": "Ertaga quraman.",
    "Courses, lessons, a real Python lab, journals, vocabulary and projects — your learning, organised and private.": "Kurslar, darslar, haqiqiy Python laboratoriyasi, kundaliklar, lug‘at va loyihalar — o‘qishingiz tartibli va shaxsiy.",
    "Sign in to MAX'S CODE": "MAX'S CODE'ga kirish", "Sign in": "Kirish", "Login": "Login", "Password": "Parol",
    "You’re using the beta/demo version.": "Siz beta/demo versiyadan foydalanyapsiz.", "The full version is coming soon.": "To‘liq versiya tez orada chiqadi.",
    "Try the demo": "Demoni sinab ko‘ring", "Demo login": "Demo login", "Demo password": "Demo parol", "Open demo": "Demoni ochish", "or sign in": "yoki kiring",
    "Students: log in with Telegram, or get a sign-in code by email. New here? Your account is created the first time — no password needed.": "Talabalar: Telegram orqali kiring yoki emailga kirish kodini oling. Yangimisiz? Hisobingiz birinchi kirishda yaratiladi — parol kerak emas.",
    "or with email": "yoki email orqali", "Admin password": "Admin paroli", "Open admin panel": "Admin panelni ochish", "Email": "Email",
    "Send me a code": "Menga kod yuboring", "Send again": "Qayta yuborish", "Send again in": "Qayta yuborish:", "Sign-in code": "Kirish kodi",
    "We sent a code to": "Kodni yubordik:", ". Check your inbox (and spam).": ". Pochtangizni (va spam papkasini) tekshiring.", "Other email": "Boshqa email",
    "A new code is on its way.": "Yangi kod yo‘lda.", "The code has at least 6 digits.": "Kod kamida 6 ta raqamdan iborat.", "Log in with Telegram": "Telegram orqali kirish",
    "Please enter a valid email address.": "To‘g‘ri email manzilini kiriting.", "Please wait a minute before asking for another code.": "Yangi kod so‘rashdan oldin bir daqiqa kuting.",
    "That code is wrong or has expired. Check it, or send a new one.": "Kod noto‘g‘ri yoki muddati o‘tgan. Tekshiring yoki yangisini yuboring.",
    "Email sign-in is not open yet for this address. Please try again later.": "Bu manzil uchun email orqali kirish hali ochilmagan. Keyinroq urinib ko‘ring.",
    "New sign-ups are closed right now.": "Hozircha yangi ro‘yxatdan o‘tish yopiq.", "Something went wrong. Please try again.": "Nimadir xato ketdi. Qayta urinib ko‘ring.",
    "Sign-in is not configured on this server.": "Bu serverda kirish sozlanmagan.", "Wrong password.": "Parol noto‘g‘ri.", "Telegram login failed.": "Telegram orqali kirib bo‘lmadi.",
    "Demo login failed.": "Demoga kirib bo‘lmadi.", "Your session ended — sign in again.": "Sessiya tugadi — qayta kiring.", "Your session ended. Sign in again.": "Sessiya tugadi. Qayta kiring.",
    "Demo: changes stay in this tab and aren't saved.": "Demo: o‘zgarishlar faqat shu oynada qoladi va saqlanmaydi.",
    "The demo doesn't save changes. Sign in with Telegram or email to keep your work.": "Demo o‘zgarishlarni saqlamaydi. Ishingizni saqlash uchun Telegram yoki email orqali kiring.",
    "Could not load": "Yuklab bo‘lmadi", "Try again": "Qayta urinish", "Something went wrong on this page": "Bu sahifada nimadir xato ketdi",
    "This list changed in another tab — reloading.": "Bu ro‘yxat boshqa oynada o‘zgardi — qayta yuklanmoqda.",
    // overview
    "Every concept you understand brings you closer to becoming an engineer.": "Tushungan har bir tushunchangiz sizni muhandis bo‘lishga yaqinlashtiradi.",
    "New journal entry": "Yangi kundalik yozuvi", "Roadmap progress": "Yo‘l xaritasi bo‘yicha natija", "Current course": "Joriy kurs", "Current chapter": "Joriy bob",
    "Lessons completed": "Tugatilgan darslar", "add lessons to track them": "kuzatish uchun darslarni qo‘shing", "Study time": "O‘qish vaqti",
    "Learning streak": "Ketma-ket o‘qish kunlari", "start today": "bugun boshlang", "Exercises solved": "Yechilgan mashqlar", "Projects · Journal": "Loyihalar · Kundalik",
    "projects completed · journal entries": "tugatilgan loyihalar · kundalik yozuvlari", "Continue learning": "O‘qishni davom ettirish",
    "No lessons are added to this chapter yet. Add the lessons from your course to track them one by one.": "Bu bobga hali dars qo‘shilmagan. Kursingizdagi darslarni birma-bir kuzatish uchun qo‘shing.",
    "Open chapter": "Bobni ochish", "Today's mission": "Bugungi vazifa", "New lesson": "Yangi dars", "Video study": "Video bilan o‘qish", "Essential notes": "Asosiy qaydlar",
    "Ticks appear when you complete a lesson, run an exercise, write a journal entry or log a session today.": "Bugun dars tugatsangiz, mashq bajarsangiz, kundalik yozsangiz yoki mashg‘ulot qayd etsangiz, belgi paydo bo‘ladi.",
    "Upcoming milestones": "Yaqin marralar", "Next chapter": "Keyingi bob", "Not taken yet": "Hali topshirilmagan", "Not taken yet.": "Hali topshirilmagan.",
    "Recent activity": "So‘nggi faollik", "Your activity will appear here as you study.": "O‘qiganingiz sari faolligingiz shu yerda ko‘rinadi.",
    "Nothing planned for today. Change your weekly plan in": "Bugunga hech narsa rejalashtirilmagan. Haftalik rejani o‘zgartiring:", "Nothing in progress": "Jarayonda hech narsa yo‘q",
    "Pick a course to start.": "Boshlash uchun kurs tanlang.", "Welcome": "Xush kelibsiz", "Welcome back": "Qaytganingizdan xursandmiz",
    "Everything starts at zero and is private to you — your progress, journal and code are only yours.": "Hammasi noldan boshlanadi va faqat sizga tegishli — natijangiz, kundaligingiz va kodingiz faqat sizniki.",
    "Set up my curriculum": "O‘quv dasturimni tayyorlash", "Your curriculum is ready.": "O‘quv dasturingiz tayyor.",
    // roadmap
    "From Python fundamentals to production engineering": "Python asoslaridan haqiqiy muhandislikkacha",
    "Stage progress comes from your courses in MAX'S CODE. Future stages stay “planned” until you start them.": "Bosqich natijasi MAX'S CODE'dagi kurslaringizdan olinadi. Keyingi bosqichlar boshlamaguningizcha “rejada” bo‘lib turadi.",
    "Add stage": "Bosqich qo‘shish", "Edit stage": "Bosqichni tahrirlash", "New stage": "Yangi bosqich", "Stage title": "Bosqich nomi",
    "Objectives, topics and completion criteria": "Maqsadlar, mavzular va tugatish mezonlari", "Learning objectives": "O‘quv maqsadlari",
    "Learning objectives (one per line)": "O‘quv maqsadlari (har qatorda bittadan)", "Completion criteria": "Tugatish mezonlari",
    "Completion criteria (one per line)": "Tugatish mezonlari (har qatorda bittadan)", "Topics": "Mavzular", "Topics (one per line)": "Mavzular (har qatorda bittadan)",
    "Planned": "Rejada", "Prerequisites": "Talablar", "Prerequisites (one per line)": "Talablar (har qatorda bittadan)",
    // courses
    "Your courses": "Kurslaringiz", "New course": "Yangi kurs", "Edit course": "Kursni tahrirlash", "Course title": "Kurs nomi", "Course": "Kurs",
    "MAX'S CODE progress comes from the lessons you complete here. Progress on DataCamp is recorded separately — completing one never changes the other.": "MAX'S CODE natijasi shu yerda tugatgan darslaringizdan olinadi. DataCamp natijasi alohida qayd etiladi — biri ikkinchisini hech qachon o‘zgartirmaydi.",
    "Not started": "Boshlanmagan", "In progress": "Jarayonda", "Completed": "Tugatilgan", "Needs revision": "Qayta ko‘rish kerak",
    "Add chapter": "Bob qo‘shish", "Add the chapters of this course.": "Bu kursning boblarini qo‘shing.", "Create your first course.": "Birinchi kursingizni yarating.",
    "DataCamp — recorded by you": "DataCamp — siz qayd etgan", "Update recorded progress": "Qayd etilgan natijani yangilash", "Course project": "Kurs loyihasi",
    "Course platform": "Kurs platformasi", "Course platform (recorded)": "Kurs platformasi (qayd etilgan)", "Platform": "Platforma", "Provider": "Platforma",
    "Typed in by you — never calculated from MAX'S CODE.": "Siz kiritgan — MAX'S CODE'dan hech qachon hisoblanmaydi.",
    "Typed in on each course page. Completing lessons here never changes these numbers.": "Har bir kurs sahifasida kiritiladi. Bu yerda dars tugatish bu raqamlarni o‘zgartirmaydi.",
    "Progress on the course platform (%)": "Kurs platformasidagi natija (%)", "Recorded on": "Qayd etilgan sana", "Recorded progress on": "Qayd etilgan natija:",
    "Assessment score": "Baholash bali", "Score out of": "Maksimal ball", "Recorded course-platform scores:": "Kurs platformasidagi qayd etilgan ballar:",
    // chapters and lessons
    "Chapter": "Bob", "Chapters": "Boblar", "Chapter title": "Bob nomi", "Chapter number": "Bob raqami", "Chapter (optional)": "Bob (ixtiyoriy)",
    "Edit chapter": "Bobni tahrirlash", "New chapter": "Yangi bob", "Edit study notes": "O‘quv qaydlarini tahrirlash", "Study notes": "O‘quv qaydlari",
    "Chapter study notes": "Bobning o‘quv qaydlari", "Study notes — Chapter": "O‘quv qaydlari — bob", "Chapter status": "Bob holati",
    "English explanation": "Inglizcha tushuntirish", "Code example": "Kod misoli", "Try it in the Coding Lab": "Kod laboratoriyasida sinab ko‘ring",
    "Knowledge check": "Bilimni tekshirish", "Related snippets": "Tegishli kod parchalari", "Line by line": "Qatorma-qator",
    "A · O‘zbekcha tushuntirish": "A · O‘zbekcha tushuntirish", "B · English explanation": "B · Inglizcha tushuntirish", "C · Code example": "C · Kod misoli",
    "D · Line-by-line explanation": "D · Qatorma-qator tushuntirish", "F · Essential notes (for your notebook)": "F · Asosiy qaydlar (daftaringiz uchun)",
    "G · Knowledge check — one per line: question :: answer": "G · Bilimni tekshirish — har qatorda bittadan: savol :: javob",
    "Edit explanation (A–G)": "Tushuntirishni tahrirlash (A–G)", "Add the Uzbek and English explanation, a code example, vocabulary, notes and questions": "O‘zbekcha va inglizcha tushuntirish, kod misoli, lug‘at, qaydlar va savollarni qo‘shing",
    "Lessons and videos": "Darslar va videolar", "Add lesson": "Dars qo‘shish", "Edit lesson": "Darsni tahrirlash", "Lesson": "Dars", "Lesson title": "Dars nomi",
    "Add each lesson with its real title, video link and transcript. Then follow the 9-step study workflow.": "Har bir darsni haqiqiy nomi, video havolasi va matni bilan qo‘shing. Keyin 9 bosqichli o‘qish tartibiga amal qiling.",
    "Add each lesson from your course with its real title and, if you have it, the video link and transcript.": "Kursingizdagi har bir darsni haqiqiy nomi va bo‘lsa, video havolasi va matni bilan qo‘shing.",
    "No lessons yet": "Hali dars yo‘q", "Lessons are not invented here — add them from your course, one by one, with the exact titles.": "Bu yerda darslar o‘ylab topilmaydi — ularni kursingizdan aniq nomlari bilan birma-bir qo‘shing.",
    "Add your first lesson": "Birinchi darsingizni qo‘shing", "Use the exact title from your course.": "Kursingizdagi aniq nomni yozing.",
    "Used only when the chapter has no lessons yet.": "Faqat bobda hali dars bo‘lmaganda ishlatiladi.", "Order in chapter": "Bobdagi tartibi", "Order": "Tartib",
    "Video": "Video", "Video URL": "Video havolasi", "Transcript": "Matn", "Summary": "Qisqacha mazmun", "Lesson summary": "Dars mazmuni", "No summary yet.": "Hali mazmun yo‘q.",
    "No transcript.": "Matn yo‘q.", "No video link.": "Video havolasi yo‘q.", "Open the lesson video": "Dars videosini ochish", "Watch the video": "Videoni ko‘rish",
    "Paste the lesson link (YouTube, DataCamp…). Leave empty if you have none.": "Dars havolasini qo‘ying (YouTube, DataCamp…). Bo‘lmasa, bo‘sh qoldiring.",
    "Paste it in “Edit lesson” or import a .txt file.": "Uni “Darsni tahrirlash”ga qo‘ying yoki .txt fayl yuklang.", "Paste it, or import a .txt file on the lesson page.": "Uni qo‘ying yoki dars sahifasida .txt fayl yuklang.",
    "Add the lesson URL with “Edit lesson”.": "Dars havolasini “Darsni tahrirlash” orqali qo‘shing.", "Import .txt transcript": ".txt matnni yuklash",
    "Study this lesson": "Bu darsni o‘qish", "Study workflow": "O‘qish tartibi", "Completed lesson": "Tugatilgan dars", "Marked: needs revision": "Belgilandi: qayta ko‘rish kerak",
    "Understand the concept": "Tushunchani tushunish", "Read the explanation": "Tushuntirishni o‘qish", "Reproduce the code": "Kodni qayta yozish",
    "Experiment with the code": "Kod bilan tajriba qilish", "Complete exercises": "Mashqlarni bajarish", "Write journal notes": "Kundalikka yozish", "Review the code": "Kodni ko‘rib chiqish",
    "Nothing is marked as completed. Lessons, video links and transcripts are added by you.": "Hech narsa tugatilgan deb belgilanmagan. Darslar, video havolalari va matnlarni o‘zingiz qo‘shasiz.",
    // coding lab and exercises
    "Write and run Python": "Python yozing va ishga tushiring", "New exercise": "Yangi mashq", "Edit exercise": "Mashqni tahrirlash", "Exercise": "Mashq", "Exercises": "Mashqlar",
    "Code runs with real Python (Pyodide) inside your browser — isolated from the page and never on the server. Ctrl+Enter runs.": "Kod brauzeringizda haqiqiy Python (Pyodide) bilan ishlaydi — sahifadan ajratilgan va hech qachon serverda emas. Ctrl+Enter ishga tushiradi.",
    "Playground": "Mashq maydoni", "Reset": "Tozalash", "Save as snippet": "Kod parchasi sifatida saqlash", "Run": "Ishga tushirish", "Running…": "Ishlamoqda…",
    "Program input (for input())": "Dastur kirishi (input() uchun)", "Press Run to execute your code.": "Kodingizni bajarish uchun “Ishga tushirish”ni bosing.",
    "One line per input() call": "Har bir input() uchun bitta qator", "Output": "Natija", "Cleared.": "Tozalandi.", "Your solution": "Yechimingiz", "Submit": "Topshirish",
    "Run to see output. Submit to check it against the expected output and tests.": "Natijani ko‘rish uchun ishga tushiring. Kutilgan natija va testlar bilan tekshirish uchun topshiring.",
    "Test cases": "Test holatlari", "Test results": "Test natijalari", "Hints": "Maslahatlar", "Hints (one per line)": "Maslahatlar (har qatorda bittadan)",
    "No submissions yet.": "Hali yuborilgan yechim yo‘q.", "Submissions": "Yuborilgan yechimlar", "Instructions": "Ko‘rsatma", "Starter code": "Boshlang‘ich kod",
    "Expected output": "Kutilgan natija", "Expected output (exact)": "Kutilgan natija (aniq)", "Example input": "Namuna kirish",
    "Example input (one line per input() call)": "Namuna kirish (har bir input() uchun bitta qator)", "Difficulty": "Qiyinlik", "Beginner": "Boshlang‘ich",
    "Intermediate": "O‘rta", "Advanced": "Yuqori", "Solved": "Yechilgan", "Topic": "Mavzu", "Topic (for revision tracking)": "Mavzu (qayta ko‘rishni kuzatish uchun)",
    "Test cases — start each with ### name, then Python asserts": "Test holatlari — har birini ### nom bilan boshlang, keyin Python assert'lari",
    "All checks passed. Consider a journal entry about what you learned.": "Barcha tekshiruvlardan o‘tdi. O‘rganganingiz haqida kundalikka yozib qo‘ying.",
    "Output matches the expected output": "Natija kutilgan natijaga mos", "Runs without errors": "Xatosiz ishlaydi", "The code stopped with an error.": "Kod xato bilan to‘xtadi.",
    "Python stopped unexpectedly.": "Python kutilmaganda to‘xtadi.", "Keep running": "Davom ettirish", "Loading Python (first time ≈ 10 MB, then cached)…": "Python yuklanmoqda (birinchi marta ≈ 10 MB, keyin saqlanadi)…",
    "Create your first exercise.": "Birinchi mashqingizni yarating.", "Create an exercise for this lesson.": "Bu dars uchun mashq yarating.", "Create one for this chapter.": "Bu bob uchun yarating.",
    "Create one.": "Yarating.", "Programming challenge": "Dasturlash topshirig‘i", "Write a function": "Funksiya yozing",
    // projects
    "Build what you learn": "O‘rganganingizni quring", "New project": "Yangi loyiha", "Edit project": "Loyihani tahrirlash", "Project": "Loyiha", "Project name": "Loyiha nomi",
    "Every project has requirements, step-by-step tasks, tests and a final checklist. Solutions are not given away — you build them.": "Har bir loyihada talablar, bosqichma-bosqich vazifalar, testlar va yakuniy ro‘yxat bor. Yechimlar berilmaydi — ularni o‘zingiz qurasiz.",
    "Create your first project.": "Birinchi loyihangizni yarating.", "Plan & tasks": "Reja va vazifalar", "Code & tests": "Kod va testlar", "Notes & review": "Qaydlar va baho",
    "Required concepts": "Kerakli tushunchalar", "Required concepts (one per line)": "Kerakli tushunchalar (har qatorda bittadan)", "Suggested folder structure": "Tavsiya etilgan papka tuzilmasi",
    "No repository yet": "Hali repozitoriy yo‘q", "Testing requirements": "Test talablari", "Testing requirements (one per line)": "Test talablari (har qatorda bittadan)",
    "Project status": "Loyiha holati", "Tasks": "Vazifalar", "Tasks (one per line)": "Vazifalar (har qatorda bittadan)", "Milestones": "Marralar", "Milestones (one per line)": "Marralar (har qatorda bittadan)",
    "Final evaluation checklist": "Yakuniy baholash ro‘yxati", "Final evaluation checklist (one per line)": "Yakuniy baholash ro‘yxati (har qatorda bittadan)", "Final reflection": "Yakuniy xulosa",
    "GitHub repository": "GitHub repozitoriysi", "GitHub repository URL": "GitHub repozitoriysi havolasi", "Project code": "Loyiha kodi", "Project updated": "Loyiha yangilandi",
    "Run to test your code here, or link your files on GitHub.": "Kodingizni shu yerda sinash uchun ishga tushiring yoki GitHub'dagi fayllaringizni bog‘lang.",
    "None yet — add them with “Edit project”.": "Hali yo‘q — ularni “Loyihani tahrirlash” orqali qo‘shing.", "Bonus project": "Bonus loyiha", "My notes": "Qaydlarim", "Save notes": "Qaydlarni saqlash",
    "Reflection": "Xulosa", "Related course": "Tegishli kurs", "Related chapter": "Tegishli bob", "Key concepts": "Asosiy tushunchalar", "Key concepts (one per line)": "Asosiy tushunchalar (har qatorda bittadan)",
    // journal
    "Your coding journal": "Kod kundaligingiz", "Write what you understand — in Uzbek and English. Markdown and code are supported.": "Tushunganingizni o‘zbek va ingliz tilida yozing. Markdown va kod qo‘llab-quvvatlanadi.",
    "Export Markdown": "Markdown'ga eksport", "Import .md": ".md yuklash", "Weekly review": "Haftalik xulosa", "New entry": "Yangi yozuv", "Edit entry": "Yozuvni tahrirlash",
    "Favorites": "Saralanganlar", "Favorite": "Saralanganlarga", "Unfavorite": "Saralanganlardan olish", "All courses": "Barcha kurslar", "Your journal is empty": "Kundaligingiz bo‘sh",
    "Start with the daily template — a few honest lines are enough.": "Kundalik shablondan boshlang — bir necha samimiy qator kifoya.", "Write today's entry": "Bugungi yozuvni yozish",
    "Filter by course": "Kurs bo‘yicha saralash", "Journal entry": "Kundalik yozuvi", "Journal": "Kundalik", "Entry": "Yozuv", "Entry (Markdown)": "Yozuv (Markdown)",
    "Uzbek first, then English. Every field is optional except the title.": "Avval o‘zbekcha, keyin inglizcha. Sarlavhadan boshqa hamma maydon ixtiyoriy.",
    "Concepts Journal": "Tushunchalar kundaligi", "Python Syntax Journal": "Python sintaksisi kundaligi", "Code Snippets Journal": "Kod parchalari kundaligi",
    "Vocabulary Journal": "Lug‘at kundaligi", "Errors and Debugging Journal": "Xatolar va tuzatish kundaligi", "Exercise Journal": "Mashqlar kundaligi",
    "Project Journal": "Loyiha kundaligi", "Weekly Review Journal": "Haftalik xulosa kundaligi", "Python Syntax": "Python sintaksisi", "Errors and Debugging": "Xatolar va tuzatish",
    "Weekly Review": "Haftalik xulosa", "Main concept": "Asosiy tushuncha", "Code snippet": "Kod parchasi", "Mistakes I made": "Qilgan xatolarim", "Mistakes": "Xatolar",
    "Personal reflection": "Shaxsiy xulosa", "Next learning objective": "Keyingi o‘quv maqsadi", "Tags (comma separated)": "Teglar (vergul bilan)", "Cancel": "Bekor qilish",
    "Save entry": "Yozuvni saqlash", "Title": "Sarlavha", "Date": "Sana", "Please add a title.": "Iltimos, sarlavha yozing.", "Markdown supported": "Markdown qo‘llab-quvvatlanadi",
    "Update your journal": "Kundaligingizni yangilang", "Daily journal —": "Kundalik yozuv —", "Weekly review — week of": "Haftalik xulosa — hafta:",
    "Search journal": "Kundalikdan qidirish", "No entries match": "Mos yozuv yo‘q",
    // snippets
    "Your snippet library": "Kod parchalari kutubxonangiz", "Small, correct examples you can copy, run and learn from.": "Nusxalab, ishga tushirib o‘rganish mumkin bo‘lgan kichik va to‘g‘ri misollar.",
    "Export": "Eksport", "New snippet": "Yangi kod parchasi", "Edit snippet": "Kod parchasini tahrirlash", "Copy": "Nusxalash", "Copied.": "Nusxalandi.", "Copy Python code": "Python kodini nusxalash",
    "Edit": "Tahrirlash", "Delete": "O‘chirish", "Deleted.": "O‘chirildi.", "Saved.": "Saqlandi.", "Search snippets": "Kod parchalaridan qidirish",
    "Change the filters or create a snippet.": "Filtrlarni o‘zgartiring yoki kod parchasi yarating.", "Change the filter or search.": "Filtr yoki qidiruvni o‘zgartiring.", "Change the filters.": "Filtrlarni o‘zgartiring.",
    "Python code": "Python kodi", "Explanation": "Tushuntirish", "Category": "Toifa", "General": "Umumiy", "Click one to load its code.": "Kodini yuklash uchun birini bosing.",
    // vocabulary
    "Programming vocabulary": "Dasturlash lug‘ati", "Import CSV": "CSV yuklash", "Export CSV": "CSV'ga eksport", "New word": "Yangi so‘z", "Edit word": "So‘zni tahrirlash",
    "Word list": "So‘zlar ro‘yxati", "Flashcards": "Kartochkalar", "Quiz": "Viktorina", "All categories": "Barcha toifalar", "Any status": "Har qanday holat",
    "New": "Yangi", "Learning": "O‘rganilmoqda", "Known": "O‘rganilgan", "English": "Inglizcha", "Learning status": "O‘rganish holati", "Search words": "So‘zlardan qidirish",
    "English word": "Inglizcha so‘z", "Simple definition": "Oddiy ta’rif", "Example sentence": "Misol gap", "Python example": "Python misoli", "No words": "So‘z yo‘q",
    "Add words or change the filters.": "So‘z qo‘shing yoki filtrlarni o‘zgartiring.", "Not enough words": "So‘zlar yetarli emas",
    "The quiz needs at least 4 words in the current filter.": "Viktorina uchun joriy filtrda kamida 4 ta so‘z kerak.", "Click or press Space to see the Uzbek": "O‘zbekchasini ko‘rish uchun bosing yoki Space tugmasini bosing",
    "I knew it": "Bilardim", "Still learning": "Hali o‘rganyapman", "Quiz finished": "Viktorina tugadi", "Words you missed moved back to “Learning”.": "Topolmagan so‘zlaringiz “O‘rganilmoqda”ga qaytarildi.",
    "Import vocabulary": "Lug‘atni yuklash", "(known words hidden)": "(o‘rganilgan so‘zlar yashirilgan)", "Correct": "To‘g‘ri", "Correct answer": "To‘g‘ri javob", "Correct answer:": "To‘g‘ri javob:",
    // assessments
    "Check what you understand": "Tushunganingizni tekshiring", "Scores show what to revise next — they are not a verdict. Retake as often as you like.": "Ballar keyin nimani takrorlashni ko‘rsatadi — bu hukm emas. Xohlagancha qayta topshiring.",
    "New assessment": "Yangi baholash", "Edit questions": "Savollarni tahrirlash", "Add question": "Savol qo‘shish", "Save questions": "Savollarni saqlash", "No questions yet": "Hali savol yo‘q",
    "Add questions first.": "Avval savol qo‘shing.", "Multiple choice": "Bir nechta javobli", "True / false": "To‘g‘ri / noto‘g‘ri", "Predict the output": "Natijani toping",
    "Find the error": "Xatoni toping", "Complete the code": "Kodni to‘ldiring", "Clear answers": "Javoblarni tozalash", "Finish and see results": "Yakunlab natijani ko‘rish",
    "Exact output": "Aniq natija", "Your answer": "Javobingiz", "Your answer:": "Javobingiz:", "Question": "Savol", "Model answer": "Namuna javob", "Result": "Natija",
    "Last result": "So‘nggi natija", "Best": "Eng yaxshi", "Attempts": "Urinishlar", "Score history": "Ballar tarixi", "Weak topics": "Zaif mavzular", "Revision plan": "Takrorlash rejasi",
    "Mark your code answers": "Kod javoblaringizni belgilang", "My answer is correct": "Javobim to‘g‘ri", "No explanation yet.": "Hali tushuntirish yo‘q.",
    "Explanation (shown after answering)": "Tushuntirish (javobdan keyin ko‘rinadi)", "Options (one per line — multiple choice, true/false, find the error)": "Variantlar (har qatorda bittadan — bir nechta javobli, to‘g‘ri/noto‘g‘ri, xatoni toping)",
    "All assessments": "Barcha baholashlar", "Assessment": "Baholash", "New quiz": "Yangi viktorina", "Back": "Orqaga", "Next": "Keyingi", "Close": "Yopish",
    "Re-read the study notes, redo the examples, then the exercises": "O‘quv qaydlarini qayta o‘qing, misollarni qayta bajaring, keyin mashqlarni",
    // analytics
    "How your learning is going": "O‘qishingiz qanday ketmoqda", "Every number here comes from what you saved. DataCamp progress, MAX'S CODE progress and project progress are kept separate.": "Bu yerdagi har bir raqam siz saqlagan ma’lumotdan olinadi. DataCamp, MAX'S CODE va loyiha natijalari alohida saqlanadi.",
    "Log study time": "O‘qish vaqtini qayd etish", "Export progress": "Natijani eksport qilish", "Overall roadmap": "Umumiy yo‘l xaritasi", "Weekly study time": "Haftalik o‘qish vaqti",
    "No study sessions yet": "Hali o‘qish mashg‘uloti yo‘q", "Use the Study timer at the top, or log time manually.": "Yuqoridagi O‘qish taymeridan foydalaning yoki vaqtni qo‘lda kiriting.",
    "Topics needing revision": "Takrorlash kerak bo‘lgan mavzular", "Take an assessment or mark a lesson “needs revision” to see topics here.": "Mavzularni shu yerda ko‘rish uchun baholash topshiring yoki darsni “qayta ko‘rish kerak” deb belgilang.",
    "MAX'S CODE progress": "MAX'S CODE natijasi", "Assessment scores": "Baholash ballari", "No attempts yet.": "Hali urinish yo‘q.", "Study sessions": "O‘qish mashg‘ulotlari",
    "No sessions yet.": "Hali mashg‘ulot yo‘q.", "Study minutes per week": "Haftalik o‘qish daqiqalari", "Save session": "Mashg‘ulotni saqlash", "Save study session": "O‘qish mashg‘ulotini saqlash",
    "Session saved.": "Mashg‘ulot saqlandi.", "Study time logged": "O‘qish vaqti qayd etildi", "Minutes": "Daqiqa", "What did you study?": "Nimani o‘qidingiz?", "Time": "Vaqt",
    "Study minutes (optional)": "O‘qish daqiqalari (ixtiyoriy)", "Progress": "Natija", "Nothing to export.": "Eksport qilish uchun hech narsa yo‘q.",
    // resources
    "Learning resources": "O‘quv manbalari", "Documentation, articles and tools you trust. Add only links you have checked.": "Ishonchli hujjatlar, maqolalar va vositalar. Faqat tekshirgan havolalaringizni qo‘shing.",
    "Add resource": "Manba qo‘shish", "Edit resource": "Manbani tahrirlash", "New resource": "Yangi manba", "Add documentation or articles you use.": "Foydalanadigan hujjat yoki maqolalaringizni qo‘shing.",
    "Documentation": "Hujjatlar", "Article": "Maqola", "Book": "Kitob", "Tool": "Vosita", "Other": "Boshqa", "Type": "Turi", "URL": "Havola", "Note": "Izoh", "Notes": "Izohlar",
    "Delete this resource?": "Bu manba o‘chirilsinmi?",
    // settings
    "Plan and preferences": "Reja va sozlamalar", "Your weekly study plan drives Today's mission on the Overview. Understanding matters more than speed.": "Haftalik o‘qish rejangiz Umumiy ko‘rinishdagi Bugungi vazifani belgilaydi. Tushunish tezlikdan muhimroq.",
    "Weekly learning schedule": "Haftalik o‘qish jadvali", "One activity per line. Untick a day to make it a rest day.": "Har qatorda bitta ish. Dam olish kuni qilish uchun belgini olib tashlang.",
    "Monday": "Dushanba", "Tuesday": "Seshanba", "Wednesday": "Chorshanba", "Thursday": "Payshanba", "Friday": "Juma", "Saturday": "Shanba", "Sunday": "Yakshanba",
    "Targets": "Maqsadlar", "Daily study time (minutes)": "Kunlik o‘qish vaqti (daqiqa)", "Videos per study day": "O‘qish kuniga videolar", "Recommended: 1–3, depending on difficulty.": "Tavsiya: qiyinlikka qarab 1–3 ta.",
    "Weekly target (minutes)": "Haftalik maqsad (daqiqa)", "Reminders": "Eslatmalar", "Remind me to study while this page is open": "Sahifa ochiq turganda o‘qishni eslatib turing",
    "Uses browser notifications; they only work while MAX'S CODE is open in a tab.": "Brauzer bildirishnomalaridan foydalanadi; ular faqat MAX'S CODE ochiq oynada bo‘lganda ishlaydi.",
    "Save plan and preferences": "Reja va sozlamalarni saqlash", "Settings saved.": "Sozlamalar saqlandi.", "Backup and restore": "Zaxira nusxa va tiklash",
    "A JSON backup contains every course, lesson, journal entry, snippet, word, project, assessment and session.": "JSON zaxira nusxada barcha kurslar, darslar, kundalik yozuvlari, kod parchalari, so‘zlar, loyihalar, baholashlar va mashg‘ulotlar bor.",
    "Download JSON backup": "JSON zaxira nusxani yuklab olish", "Restore / import JSON": "JSON'dan tiklash / yuklash", "Curriculum": "O‘quv dasturi",
    "Adds any starting records you deleted (by id). Your edits and progress are never overwritten.": "O‘chirib yuborgan boshlang‘ich yozuvlaringizni qayta qo‘shadi (id bo‘yicha). Tahrirlaringiz va natijangiz hech qachon ustidan yozilmaydi.",
    "Restore missing starter content": "Yetishmayotgan boshlang‘ich kontentni tiklash", "Nothing was missing.": "Hech narsa yetishmagan emas.", "Import backup": "Zaxira nusxani yuklash",
    "Merge": "Birlashtirish", "Replace": "Almashtirish", "That is not a valid JSON file.": "Bu yaroqli JSON fayl emas.", "No MAX'S CODE data found in that file.": "Bu faylda MAX'S CODE ma’lumotlari topilmadi.",
    "Found:": "Topildi:", "Imported": "Yuklandi", "Restored": "Tiklandi", "Added": "Qo‘shildi", "Please confirm": "Iltimos, tasdiqlang", "Discard": "Bekor qilish",
    // profile
    "How you appear in Max’s Code. Only you can see your learning space.": "Max’s Code'da qanday ko‘rinishingiz. O‘quv makoningizni faqat siz ko‘rasiz.", "Demo:": "Demo:",
    "changes stay in this tab.": "o‘zgarishlar faqat shu oynada qoladi.", "Edit profile": "Profilni tahrirlash", "Display name": "Ko‘rinadigan ism",
    "Used in the sidebar and greetings.": "Yon panel va salomlashuvda ishlatiladi.", "Headline": "Qisqa tavsif", "Level": "Daraja", "City": "Shahar", "Learning goal": "O‘quv maqsadi",
    "About me": "Men haqimda", "Website": "Veb-sayt", "Avatar colour": "Avatar rangi", "Save profile": "Profilni saqlash", "Profile saved.": "Profil saqlandi.",
    "Add a headline": "Qisqa tavsif qo‘shing", "Goal": "Maqsad", "Account": "Hisob", "Signed in with": "Kirish usuli", "Role": "Rol", "Email / handle": "Email / foydalanuvchi nomi",
    "Your sign-in account is managed by": "Kirish hisobingizni boshqaradi:", "the public demo": "ochiq demo", "This page only changes how you appear here.": "Bu sahifa faqat bu yerda qanday ko‘rinishingizni o‘zgartiradi.",
    "Your sign-in account is managed by the public demo. This page only changes how you appear here.": "Kirish hisobingizni ochiq demo boshqaradi. Bu sahifa faqat bu yerda qanday ko‘rinishingizni o‘zgartiradi.",
    "e.g. Learning Python to build AI tools": "masalan: AI vositalarini yaratish uchun Python o‘rganyapman", "e.g. Tashkent": "masalan: Toshkent",
    "e.g. Finish the Python track and ship my first project": "masalan: Python yo‘nalishini tugatib, birinchi loyihamni chiqarish", "A few words about you and why you are learning.": "O‘zingiz va nega o‘rganayotganingiz haqida bir necha so‘z.",
    "accent": "asosiy rang", "blue": "ko‘k", "green": "yashil", "violet": "binafsha", "amber": "sariq", "pink": "pushti",
    // misc
    "Not found": "Topilmadi", "This page or record does not exist (it may have been deleted).": "Bu sahifa yoki yozuv mavjud emas (o‘chirilgan bo‘lishi mumkin).", "Go to Overview": "Umumiy ko‘rinishga o‘tish",
    "Status": "Holat", "Description": "Tavsif", "Number": "Raqam", "Search": "Qidirish", "Print": "Chop etish", "All": "Hammasi", "Reading": "O‘qish", "Practiced": "Mashq qilingan",
    "Latest": "Eng so‘nggi", "Score": "Ball", "Practice": "Amaliyot", "Lessons": "Darslar", "Words": "So‘zlar",
    "Search lessons": "Darslardan qidirish", "Save code": "Kodni saqlash", "Save test results": "Test natijalarini saqlash",
    "Write what you tested and what happened…": "Nimani sinaganingiz va nima bo‘lganini yozing…", "Save notes and reflection": "Qaydlar va xulosani saqlash",
    "Definition": "Ta’rif", "Example": "Misol", "Python": "Python"
  };

  // text built from numbers and names
  var tr = function (s) { return T[s] || s; };
  var P = [
    [/^Welcome back, (.+)\.$/, function (m) { return "Qaytganingizdan xursandmiz, " + m[1] + "."; }],
    [/^Welcome, (.+)\.$/, function (m) { return "Xush kelibsiz, " + m[1] + "."; }],
    [/^(\d+)% in MAX'S CODE$/, function (m) { return "MAX'S CODE'da " + m[1] + "%"; }],
    [/^Ch (\d+) · (.+)$/, function (m) { return m[1] + "-bob · " + m[2]; }],
    [/^Ch (\d+) — (.+)$/, function (m) { return m[1] + "-bob — " + m[2]; }],
    [/^Ch (\d+)$/, function (m) { return m[1] + "-bob"; }],
    [/^Chapter (\d+)$/, function (m) { return m[1] + "-bob"; }],
    [/^(.+) · Chapter (\d+)$/, function (m) { return m[1] + " · " + m[2] + "-bob"; }],
    [/^(\d+) min$/, function (m) { return m[1] + " daq"; }],
    [/^(\d+) min this week$/, function (m) { return "shu hafta " + m[1] + " daq"; }],
    [/^(\d+) days?$/, function (m) { return m[1] + " kun"; }],
    [/^Project · (\d+)\/(\d+) tasks$/, function (m) { return "Loyiha · " + m[1] + "/" + m[2] + " vazifa"; }],
    [/^(\d+)\/(\d+) tasks$/, function (m) { return m[1] + "/" + m[2] + " vazifa"; }],
    [/^(\d+)% · (\d+) lessons? · (\d+) exercises?$/, function (m) { return m[1] + "% · " + m[2] + " dars · " + m[3] + " mashq"; }],
    [/^Stage (\d+)$/, function (m) { return m[1] + "-bosqich"; }],
    [/^Course (\d+) · (.+)$/, function (m) { return m[1] + "-kurs · " + m[2]; }],
    [/^(\d+) chapters? · (\d+) lessons?$/, function (m) { return m[1] + " bob · " + m[2] + " dars"; }],
    [/^(\d+) topics? · (\d+) lessons?$/, function (m) { return m[1] + " mavzu · " + m[2] + " dars"; }],
    [/^(All|Not started|In progress|Completed|Needs revision|Lessons|Practice) \((\d+)\)$/, function (m) { return tr(m[1]) + " (" + m[2] + ")"; }],
    [/^(\d+)\/(\d+) solved$/, function (m) { return m[1] + "/" + m[2] + " yechilgan"; }],
    [/^Project (\d+)$/, function (m) { return m[1] + "-loyiha"; }],
    [/^Project (\d+) · (.+)$/, function (m) { return m[1] + "-loyiha · " + m[2]; }],
    [/^(\d+) questions?$/, function (m) { return m[1] + " ta savol"; }],
    [/^(\d+) sessions?$/, function (m) { return m[1] + " ta mashg‘ulot"; }],
    [/^(\d+) need revision$/, function (m) { return m[1] + " ta qayta ko‘rish kerak"; }],
    [/^(\d+) submissions?$/, function (m) { return m[1] + " ta yechim"; }],
    [/^(\d+) lessons?$/, function (m) { return m[1] + " dars"; }],
    [/^(\d+) exercises?$/, function (m) { return m[1] + " mashq"; }],
    [/^Q(\d+) · (.+)$/, function (m) { return m[1] + "-savol · " + tr(m[2]); }],
    [/^(\d+) \/ (\d+) answered$/, function (m) { return m[1] + " / " + m[2] + " ta javob berildi"; }],
    [/^Show hint (\d+) of (\d+)$/, function (m) { return "Maslahat " + m[1] + "/" + m[2]; }],
    [/^(\d+)% · no lessons yet — status: (.+)$/, function (m) { return m[1] + "% · hali dars yo‘q — holat: " + tr(m[2]); }],
    [/^English → O‘zbekcha, with definitions and Python examples\. (\d+) of (\d+) words known\.$/, function (m) { return "Inglizcha → O‘zbekcha, ta’riflar va Python misollari bilan. " + m[2] + " ta so‘zdan " + m[1] + " tasi o‘rganilgan."; }],
    [/^Search (lessons|journal|snippets|words) \( \/ \)$/, function (m) { return tr("Search " + m[1]) + " ( / )"; }],
    [/^Search (lessons)$/, function () { return "Darslardan qidirish"; }],
    [/^last (\d+) weeks$/, function (m) { return "oxirgi " + m[1] + " hafta"; }],
    [/^Student · (.+)$/, function (m) { return "Talaba · " + m[1]; }],
    [/^Signed in · (.+)$/, function (m) { return "Kirilgan · " + m[1]; }],
    [/^(\d+) of (\d+)$/, function (m) { return m[1] + " / " + m[2]; }]
  ];
  // "Ch1 0% · Ch2 0% · …" lines
  var CH = /\bCh(\d+)\b/g;

  // new-alphabet letters back to the English spelling, in case uz-latin.js saw the text first
  var unlatin = function (s) { return s.replace(/ç/g, "ch").replace(/Ç/g, "Ch").replace(/ş/g, "sh").replace(/Ş/g, "Sh"); };
  function translateText(raw) {
    var s = raw.replace(/\s+/g, " ").trim(); if (!s || !/[A-Za-z]{2}/.test(s)) return null;
    var keys = [s, unlatin(s)];
    for (var k = 0; k < keys.length; k++) {
      if (T[keys[k]]) return T[keys[k]];
      for (var i = 0; i < P.length; i++) { var m = P[i][0].exec(keys[k]); if (m) return P[i][1](m, keys[k]); }
    }
    if (CH.test(s)) { CH.lastIndex = 0; if (/^(Ch\d+ \d+%( · )?)+$/.test(s)) return s.replace(CH, function (a, n) { return n + "-bob"; }); }
    CH.lastIndex = 0;
    return null;
  }
  var SKIP = "pre,code,textarea,.cm,.editor,.code,.console,.ed,[data-no-uz],.mc-md,.prose,.vw";
  var ATTRS = ["placeholder", "title", "aria-label"];
  function uzify(root) {
    if (MX.lang !== "uz" || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, todo = [];
    while ((n = w.nextNode())) { var p = n.parentElement; if (!p || p.closest(SKIP)) continue; var t = translateText(n.nodeValue); if (t && t !== n.nodeValue.trim()) todo.push([n, t]); }
    todo.forEach(function (x) { var lead = x[0].nodeValue.match(/^\s*/)[0], tail = x[0].nodeValue.match(/\s*$/)[0]; x[0].nodeValue = lead + x[1] + tail; });
    var els = root.querySelectorAll ? root.querySelectorAll("[placeholder],[title],[aria-label]") : [];
    Array.prototype.forEach.call(els, function (el) { ATTRS.forEach(function (a) { var v = el.getAttribute(a); if (!v) return; var t = translateText(v); if (t && t !== v) el.setAttribute(a, t); }); });
    // the "#/…" page title in the browser tab stays "UzLeeder — …"; document language is set by the app (lang="uz")
  }
  MX.uzify = uzify;

  // translate right after every screen is drawn, and whenever new text appears (toasts, dialogs, results)
  var origRender = MX.render;
  if (origRender) MX.render = function () { var r = origRender.apply(this, arguments); uzify(document.getElementById("root")); return r; };
  var busy = false;
  new MutationObserver(function (recs) {
    if (MX.lang !== "uz" || busy) return; busy = true;
    try { recs.forEach(function (r) { if (r.type === "childList") r.addedNodes.forEach(function (n) { if (n.nodeType === 1) uzify(n); else if (n.nodeType === 3 && n.parentElement) uzify(n.parentElement); }); else if (r.type === "characterData" && r.target.parentElement) uzify(r.target.parentElement); }); }
    finally { busy = false; }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  // first paint (the sign-in page or the app may already be on screen)
  uzify(document.getElementById("root"));
})();
