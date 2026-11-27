// MAX'S CODE — starting curriculum. Added once by ln.seed; records Max already has (same id) are never overwritten.
// Course and chapter names, topics, examples, projects and vocabulary come from Max's program (Nov 2026).
// Study notes (Uzbek first, then English) explain general Python concepts; they are not DataCamp material.
// Lessons, video links and transcripts are NOT seeded: Max adds them from his own courses.
// VERSION changes whenever starter records are added; spaces set up with an older version receive the new records
// automatically on their next visit (learn.js load → seed), and nothing they already have is overwritten.
const VERSION = "2026-11-27b";

/* ---------- roadmap ---------- */
const stage = (num, title, status, objectives, topics, prerequisites, criteria, courseIds = [], projectIds = []) =>
  ({ id: "st" + String(num).padStart(2, "0"), num, title, status, objectives, topics, prerequisites, criteria, courseIds, projectIds, assessment: courseIds.length ? "Course assessment + revision check" : "" });
const stages = [
  stage(1, "Python Fundamentals", "in_progress", ["Write and run Python scripts", "Use variables, data types and operators", "Control the flow of a program with conditions and loops"],
    ["Syntax", "print()", "Variables", "Data types", "Collections", "Conditions", "Loops"], ["None — this is the start"], ["All Course 1 chapters studied", "Course 1 revision check ≥ 80%", "Student Grade Tracker finished"], ["c1"], ["p01"]),
  stage(2, "Intermediate Python", "planned", ["Organise code with functions and modules", "Handle errors safely"], ["Modules and packages", "Functions", "Scope", "Lambda", "Exceptions"],
    ["Stage 01"], ["Course 2 chapters studied", "Registration system finished", "Bonus project finished"], ["c2"], ["p02", "pbonus"]),
  stage(3, "Python Toolbox", "planned", ["Iterate like a Python developer", "Write comprehensions and generators"], ["Iterators", "enumerate / zip", "Comprehensions", "Generators"],
    ["Stage 02"], ["Course 3 chapters studied", "Data Processing Application finished"], ["c3"], ["p03"]),
  stage(4, "Python Data Structures", "planned", ["Choose the right data structure", "Work with nested data"], ["Sequences", "Dictionaries", "Sets", "Numbers and booleans", "Nested structures"],
    ["Stage 03"], ["Course 4 chapters studied", "Student and Course Management System finished"], ["c4"], ["p04"]),
  stage(5, "Advanced Python", "planned", ["Write object-oriented, tested Python"], ["Classes and objects", "Files", "Testing", "Type hints", "Virtual environments"], ["Stage 04"], ["Capstone application finished"], [], ["p05"]),
  stage(6, "Git and GitHub", "planned", ["Track every project with version control"], ["Commits", "Branches", "Pull requests", "README files"], ["Stage 01"], ["Every project in a public repository"]),
  stage(7, "SQL and Databases", "planned", ["Store and query data"], ["SELECT", "JOIN", "Schema design", "Python + databases"], ["Stage 04"], ["A project with a real database"]),
  stage(8, "Backend Development", "planned", ["Build a web backend"], ["HTTP", "Web frameworks", "Authentication", "Deployment"], ["Stages 05–07"], ["A deployed backend"]),
  stage(9, "APIs and Software Architecture", "planned", ["Design clean, maintainable systems"], ["REST APIs", "Architecture patterns", "Documentation"], ["Stage 08"], ["A documented API"]),
  stage(10, "AI Engineering", "planned", ["Build applications on top of AI models"], ["LLM APIs", "Prompting", "RAG", "Agents", "Evaluation"], ["Stage 09"], ["A working AI application"]),
  stage(11, "Real-World Projects", "planned", ["Ship projects people use"], ["Requirements", "Iteration", "Feedback"], ["Stage 10"], ["Projects with real users"]),
  stage(12, "Production Engineering", "planned", ["Run software reliably"], ["Monitoring", "Security", "Performance", "CI/CD"], ["Stage 11"], ["A production system you maintain"])
];

/* ---------- courses ---------- */
const courses = [
  { id: "c1", order: 1, title: "Introduction to Python for Developers", provider: "DataCamp", status: "in_progress", projectId: "p01", stageId: "st01",
    description: "Python basics: syntax, data types, control flow and loops.",
    external: { progress: 77, score: 100, scoreMax: 200, note: "Recorded by Max. A score is a map of what to revise, not a verdict." } },
  { id: "c2", order: 2, title: "Intermediate Python for Developers", provider: "DataCamp", status: "not_started", projectId: "p02", stageId: "st02", description: "The Python ecosystem, functions, lambda functions and error handling." },
  { id: "c3", order: 3, title: "Python Toolbox", provider: "DataCamp", status: "not_started", projectId: "p03", stageId: "st03", description: "Iterators, list comprehensions and generators, brought together in practice." },
  { id: "c4", order: 4, title: "Data Types in Python", provider: "DataCamp", status: "not_started", projectId: "p04", stageId: "st04", description: "Sequences, dictionaries, numbers, booleans, sets and advanced data types." },
  // completed by Max on DataCamp (Statement of Accomplishment, Nov 2026); a 1-hour project with one chapter
  { id: "c5", order: 5, title: "Cleaning Data with Generative AI", provider: "DataCamp", status: "not_started",
    description: "A 1-hour DataCamp project: clean a messy dataset step by step with the help of a generative-AI chatbot — duplicates, missing values and inconsistent formatting — using prompt engineering.",
    external: { note: "Completed by Max on DataCamp — Statement of Accomplishment, Nov 2026." } }
];

/* ---------- chapters with bilingual study notes (A Uzbek · B English · C code · D line by line · E vocab · F notes · G questions) ---------- */
const V = (en, uz, example) => ({ en, uz, example });
const Q = (q, a) => ({ q, a });
const ch = (num, courseId, title, topics, study) => ({ id: "ch" + String(num).padStart(2, "0"), num, courseId, title, topics, status: "not_started", study });
const chapters = [
  ch(1, "c1", "Introduction to Python",
    ["What is Python?", "Python as a programming language", "Python applications", "Open-source software", "Python installation and environment", "Python scripts", "Basic syntax", "print()", "Comments", "Variables", "Assignment", "Naming conventions", "Strings", "Integers", "Basic operations"],
    { uz: "Python — o‘qilishi oson, ochiq kodli (open-source) dasturlash tili. Unda veb-saytlar, ma’lumotlar tahlili, avtomatlashtirish va sun’iy intellekt dasturlari yoziladi.\n\nDastur — kompyuter tartib bilan bajaradigan buyruqlar ketma-ketligi. Python kodni yuqoridan pastga, qatorma-qator bajaradi.\n\nO‘zgaruvchi (variable) — qiymatga berilgan nom. `=` belgisi tenglik emas, balki “o‘ng tomondagi qiymatni chap tomondagi nomga saqla” degani (assignment). print() esa natijani ekranga chiqaradi.",
      en: "Python is a readable, open-source programming language used for websites, data analysis, automation and AI.\n\nA program is a sequence of instructions the computer runs in order. Python runs your script from top to bottom, line by line.\n\nA variable is a name attached to a value. `=` does not mean “equals” — it means “store the value on the right under the name on the left” (assignment). print() shows a value on the screen.",
      code: 'name = "Max"\nage = 16\n\nprint(name)\nprint(age)',
      lines: '1 — creates the variable name and stores the string "Max" in it.\n2 — creates the variable age and stores the integer 16.\n4 — print() shows the value of name: Max\n5 — print() shows the value of age: 16',
      vocab: [V("Variable", "O‘zgaruvchi", "name"), V("Value", "Qiymat", '"Max"'), V("Assignment", "Qiymat berish", "age = 16"), V("Function", "Funksiya", "print()")],
      notes: "• Python runs code top to bottom.\n• = stores a value (assignment), it is not “equals”.\n• Variable names: lowercase_with_underscores, no spaces, cannot start with a digit.\n• # starts a comment — Python ignores it.",
      questions: [Q("What does `age = 16` do?", "It stores the integer 16 under the name age."), Q("Is `2name = \"Max\"` a valid variable name?", "No — a variable name cannot start with a digit."), Q("What does a line starting with # do?", "Nothing — it is a comment for people reading the code.")] }),
  ch(2, "c1", "Working with Data Types",
    ["What are data types?", "Strings", "Integers", "Floats", "Booleans", "type()", "Type conversion", "String operations", "String methods", "Lists", "Tuples", "Dictionaries", "Sets", "Indexing", "Slicing", "Mutable and immutable objects"],
    { uz: "Har bir qiymatning turi (data type) bor: matn — str, butun son — int, o‘nlik son — float, rost/yolg‘on — bool. Tur qiymat bilan nima qilish mumkinligini belgilaydi: sonlarni qo‘shish mumkin, matnlarni esa birlashtirish.\n\ntype() qiymatning turini ko‘rsatadi. int(), float(), str() bir turdan boshqasiga o‘tkazadi.\n\nTo‘plam turlari: list — o‘zgaruvchan ro‘yxat [ ], tuple — o‘zgarmas ketma-ketlik ( ), dict — kalit-qiymat juftliklari { }, set — takrorlanmaydigan qiymatlar to‘plami. Indeks 0 dan boshlanadi.",
      en: "Every value has a data type: text is str, whole numbers are int, decimal numbers are float, True/False is bool. The type decides what you can do with a value: numbers can be added, strings can be joined.\n\ntype() tells you the type of a value. int(), float() and str() convert between types.\n\nCollections: a list [ ] can change, a tuple ( ) cannot, a dict { } stores key-value pairs, and a set keeps only unique values. Indexing starts at 0.",
      code: 'name = "Max"\nage = 16\nheight = 1.75\nis_learning = True\n\nprint(type(name))\nprint(type(age))',
      lines: "1–4 — four variables with four different types: str, int, float, bool.\n6 — type(name) is <class 'str'>.\n7 — type(age) is <class 'int'>.",
      vocab: [V("Data type", "Ma’lumot turi", "int, str"), V("String", "Matn", '"Max"'), V("Integer", "Butun son", "16"), V("Float", "O‘nlik son", "1.75"), V("Boolean", "Mantiqiy qiymat", "True")],
      notes: "• str, int, float, bool — the four basic types.\n• type(x) shows the type; int(\"5\") converts text to a number.\n• list = mutable, tuple = immutable.\n• Indexing starts at 0; s[0:3] is a slice (end not included).",
      questions: [Q('What is type(3.0)?', "<class 'float'>"), Q('What does "Python"[0:2] give?', '"Py" — the slice stops before index 2.'), Q("Which one can be changed after it is created: list or tuple?", "list")] }),
  ch(3, "c1", "Control Flow and Loops",
    ["Boolean values", "Comparison operators", "Logical operators", "Conditional statements", "if", "elif", "else", "for loops", "while loops", "range()", "break", "continue", "Iterating over collections", "Nested loops"],
    { uz: "Shartlar (if, elif, else) dasturga qaror qabul qilishni o‘rgatadi: shart True bo‘lsa — blok bajariladi, aks holda keyingisi tekshiriladi. Taqqoslash operatorlari: ==, !=, >, <, >=, <=. Mantiqiy operatorlar: and, or, not.\n\nSikllar kodni takrorlaydi. for — ro‘yxat yoki range() ustida aylanadi, while — shart True bo‘lguncha davom etadi. break siklni to‘xtatadi, continue esa keyingi aylanishga o‘tadi.\n\nPythonda blok bo‘sh joy (indentation, odatda 4 ta probel) bilan belgilanadi.",
      en: "Conditions (if, elif, else) let a program make decisions: when a condition is True its block runs, otherwise the next one is checked. Comparison operators: ==, !=, >, <, >=, <=. Logical operators: and, or, not.\n\nLoops repeat code. for walks over a list or range(); while repeats as long as its condition stays True. break stops the loop, continue skips to the next round.\n\nIn Python a block is marked by indentation (usually 4 spaces).",
      code: 'score = 85\n\nif score >= 80:\n    print("Great work!")\nelse:\n    print("Keep practicing.")',
      lines: '1 — store 85 in score.\n3 — check: is score greater than or equal to 80? 85 >= 80 is True.\n4 — runs because the condition is True: prints Great work!\n5–6 — the else block runs only when the condition is False.',
      vocab: [V("Condition", "Shart", "score >= 80"), V("Comparison", "Taqqoslash", "=="), V("Loop", "Sikl", "for n in range(3):"), V("Iterate", "Ketma-ket aylanish", "for name in names:")],
      notes: "• == compares, = assigns.\n• if → elif → else: only the first True block runs.\n• range(3) gives 0, 1, 2.\n• Indentation defines the block — be consistent (4 spaces).",
      questions: [Q("What does range(1, 4) produce?", "1, 2, 3"), Q("What is the difference between break and continue?", "break ends the loop; continue skips the rest of this round and goes to the next one."), Q("score = 80 — which message prints in the example?", "Great work! (80 >= 80 is True)")] }),
  ch(4, "c2", "Python Ecosystem",
    ["Python ecosystem", "Python environments", "Modules", "Packages", "Imports", "Built-in modules", "Standard library", "External libraries", "Package management", "Project organization"],
    { uz: "Modul — boshqa dasturlarda qayta ishlatish uchun yozilgan .py fayl. Paket — modullar jamlanmasi. Python bilan birga keladigan modullar standart kutubxona (math, random, datetime) deyiladi.\n\nimport modulni dasturga ulaydi. Tashqi kutubxonalar pip orqali o‘rnatiladi (masalan: pip install requests). Har bir loyiha uchun alohida muhit (virtual environment) ishlatish kutubxona versiyalarini tartibda saqlaydi.",
      en: "A module is a .py file written to be reused. A package is a collection of modules. Modules that ship with Python form the standard library (math, random, datetime).\n\nimport brings a module into your program. External libraries are installed with pip (for example: pip install requests). A separate virtual environment per project keeps library versions organised.",
      code: "import math\n\nnumber = 25\n\nprint(math.sqrt(number))",
      lines: "1 — load the built-in math module.\n3 — store 25 in number.\n5 — math.sqrt() returns the square root: 5.0",
      vocab: [V("Module", "Modul", "math"), V("Package", "Paket", "requests"), V("Import", "Import qilish (ulash)", "import math"), V("Library", "Kutubxona", "standard library")],
      notes: "• import module → module.function()\n• from math import sqrt → sqrt() directly.\n• pip installs external packages.\n• One virtual environment per project.",
      questions: [Q("What does math.sqrt(9) return?", "3.0 (a float)"), Q("What is the standard library?", "The modules that come with Python, no installation needed."), Q("Which tool installs external packages?", "pip")] }),
  ch(5, "c2", "Working with Functions",
    ["Function fundamentals", "Defining functions", "Calling functions", "Parameters", "Arguments", "Return values", "Default parameters", "Keyword arguments", "Variable scope", "Local and global variables", "Reusable code"],
    { uz: "Funksiya — nom berilgan, qayta ishlatiladigan kod bloki. def bilan e’lon qilinadi. Parametr — funksiya qabul qiladigan o‘zgaruvchi, argument — chaqirishda beriladigan haqiqiy qiymat.\n\nreturn natijani funksiyadan qaytaradi; return bo‘lmasa, funksiya None qaytaradi. Funksiya ichida yaratilgan o‘zgaruvchi lokal — u faqat shu funksiya ichida ko‘rinadi.",
      en: "A function is a named, reusable block of code, defined with def. A parameter is the variable a function receives; an argument is the actual value you pass when calling it.\n\nreturn sends a result back; without return a function gives None. Variables created inside a function are local — they exist only inside that function.",
      code: 'def greet(name):\n    return f"Hello, {name}!"\n\nmessage = greet("Max")\n\nprint(message)',
      lines: '1 — define a function greet with one parameter: name.\n2 — return an f-string with the name inserted.\n4 — call greet with the argument "Max"; the returned text is stored in message.\n6 — prints Hello, Max!',
      vocab: [V("Parameter", "Parametr", "def greet(name):"), V("Argument", "Argument", 'greet("Max")'), V("Return value", "Qaytariladigan qiymat", "return total"), V("Scope", "Ko‘rinish sohasi", "local / global")],
      notes: "• def name(params): … return value\n• print() shows; return gives the value back to the caller.\n• Default parameter: def greet(name=\"friend\").\n• Local variables disappear when the function ends.",
      questions: [Q("What does a function return if it has no return statement?", "None"), Q("In greet(\"Max\"), is \"Max\" a parameter or an argument?", "An argument (name is the parameter)."), Q("What is the difference between print and return?", "print shows a value on screen; return hands the value back so code can use it.")] }),
  ch(6, "c2", "Lambda Functions and Error Handling",
    ["Lambda expressions", "Anonymous functions", "try", "except", "else", "finally", "ValueError", "TypeError", "Exception handling", "Raising exceptions", "Input validation", "Defensive programming"],
    { uz: "lambda — bir qatorli, nomsiz (anonim) funksiya: lambda x: x ** 2. U qisqa amallar uchun qulay, masalan sorted() yoki map() bilan.\n\nXatolar (exceptions) dasturni to‘xtatib qo‘yishi mumkin. try blokida xavfli kod yoziladi, except esa xato bo‘lsa nima qilishni aytadi. else — xato bo‘lmaganda, finally — har doim bajariladi. raise bilan xatoni o‘zingiz chiqarasiz, masalan noto‘g‘ri kiritilgan ma’lumot uchun.",
      en: "lambda creates a one-line, anonymous function: lambda x: x ** 2. It is handy for short operations, for example with sorted() or map().\n\nExceptions (errors) can stop a program. Risky code goes in a try block; except says what to do if an error happens. else runs when there was no error, finally always runs. raise lets you signal an error yourself, for example for invalid input.",
      code: 'square = lambda number: number ** 2\nprint(square(5))\n\ntry:\n    number = int(input("Enter a number: "))\n    print(number * 2)\nexcept ValueError:\n    print("Please enter a valid number.")',
      lines: '1 — a lambda that returns number squared, stored in square.\n2 — square(5) is 25.\n4–6 — try to turn the input into an int and double it.\n7–8 — if the text is not a number, int() raises ValueError and this message prints instead of crashing.',
      vocab: [V("Exception", "Istisno / xatolik", "ValueError"), V("Lambda", "Lambda (nomsiz funksiya)", "lambda x: x * 2"), V("Validation", "Tekshirish", "if not name:"), V("Raise", "Xato chiqarish", 'raise ValueError("...")')],
      notes: "• lambda args: expression — one expression, no statements.\n• try / except ValueError / else / finally.\n• Catch specific errors, not everything.\n• raise ValueError(\"message\") for invalid data.",
      questions: [Q('What does int("abc") raise?', "ValueError"), Q("When does a finally block run?", "Always — with or without an error."), Q("Write a lambda that adds 1 to a number.", "lambda n: n + 1")] }),
  ch(7, "c3", "Using Iterators in Python",
    ["Iterables", "Iterators", "iter()", "next()", "enumerate()", "zip()", "Looping over collections", "Iteration protocols"],
    { uz: "Iterable — ustida aylanish mumkin bo‘lgan obyekt (ro‘yxat, matn, lug‘at). Iterator esa qiymatlarni bittadan beradi: iter() iterator yaratadi, next() navbatdagi qiymatni oladi. Qiymatlar tugasa — StopIteration.\n\nenumerate() har bir elementga tartib raqamini qo‘shib beradi, zip() esa bir nechta ro‘yxatni juftlab aylanadi.",
      en: "An iterable is anything you can loop over (lists, strings, dictionaries). An iterator hands out values one at a time: iter() creates it, next() takes the next value, and StopIteration means it is finished.\n\nenumerate() adds a counter to each item; zip() walks several lists side by side.",
      code: 'names = ["Max", "Ali", "John"]\n\nfor index, name in enumerate(names):\n    print(index, name)',
      lines: "1 — a list of three names.\n3 — enumerate gives pairs (0, \"Max\"), (1, \"Ali\"), (2, \"John\"); they are unpacked into index and name.\n4 — prints 0 Max, 1 Ali, 2 John.",
      vocab: [V("Iterable", "Aylanish mumkin bo‘lgan obyekt", "[1, 2, 3]"), V("Iterator", "Iterator", "iter(names)"), V("Unpack", "Ochib olish", "a, b = (1, 2)")],
      notes: "• for uses iter() and next() behind the scenes.\n• enumerate(items, start=1) to count from 1.\n• zip(a, b) stops at the shorter list.",
      questions: [Q("What does next() do?", "Returns the next value from an iterator."), Q('list(zip([1, 2], ["a", "b"]))?', '[(1, "a"), (2, "b")]')] }),
  ch(8, "c3", "List Comprehensions and Generators",
    ["List comprehensions", "Conditional comprehensions", "Nested comprehensions", "Generator expressions", "yield", "Generator functions", "Memory efficiency", "Lazy evaluation"],
    { uz: "List comprehension — ro‘yxatni bir qatorda yaratish usuli: [ifoda for element in iterable if shart]. U oddiy for sikliga qaraganda qisqa va o‘qilishi oson.\n\nGenerator qiymatlarni hammasini birdaniga emas, kerak bo‘lganda bittadan yaratadi (lazy evaluation) — bu xotirani tejaydi. Generator ifodasi ( ) bilan yoziladi, generator funksiyasi esa yield ishlatadi.",
      en: "A list comprehension builds a list in one line: [expression for item in iterable if condition]. It is shorter and often clearer than a for loop.\n\nA generator produces values one at a time, only when needed (lazy evaluation), which saves memory. A generator expression uses ( ); a generator function uses yield.",
      code: "numbers = [1, 2, 3, 4, 5]\n\nsquares = [n ** 2 for n in numbers]\n\nprint(squares)",
      lines: "1 — a list of numbers.\n3 — for each n in numbers, compute n ** 2 and collect the results into a new list.\n5 — prints [1, 4, 9, 16, 25]",
      vocab: [V("Comprehension", "Qisqa yaratish ifodasi", "[n for n in nums]"), V("Generator", "Generator", "(n for n in nums)"), V("Yield", "Qiymat berib turish", "yield n"), V("Lazy evaluation", "Kerak bo‘lganda hisoblash", "range(10**9)")],
      notes: "• [expr for x in xs if cond]\n• ( ) instead of [ ] → generator (lazy).\n• yield pauses the function and resumes on next().",
      questions: [Q("Write the even numbers from 0 to 9 as a comprehension.", "[n for n in range(10) if n % 2 == 0]"), Q("Why use a generator for a very large range?", "It does not keep all values in memory at once.")] }),
  ch(9, "c3", "Bringing It All Together",
    ["Combining Python concepts", "Organizing larger programs", "Data processing", "Functions and collections", "Iteration patterns", "Code readability", "Practical programming challenges"],
    { uz: "Bu bobda oldingi mavzular birlashtiriladi: ma’lumotni o‘qish, funksiyalar bilan qayta ishlash, comprehension va iteratorlar bilan filtrlash. Katta dasturni kichik, aniq vazifali funksiyalarga bo‘lish — kodni o‘qish va tekshirishni osonlashtiradi.",
      en: "This chapter combines the earlier topics: reading data, processing it with functions, filtering with comprehensions and iterators. Splitting a large program into small functions with one clear job makes it easier to read and test.",
      code: 'scores = {"Max": 85, "Ali": 72, "John": 91}\n\ndef passed(data, limit=75):\n    return [name for name, score in data.items() if score >= limit]\n\nprint(passed(scores))',
      lines: "1 — a dictionary of names and scores.\n3–4 — a function that returns the names whose score reaches the limit, using a comprehension over .items().\n6 — prints ['Max', 'John']",
      vocab: [V("Readability", "O‘qilishi osonligi", "clear names"), V("Refactor", "Kodni qayta tuzish", "split into functions")],
      notes: "• One function = one job.\n• Give variables meaningful names.\n• Test small pieces before combining them.",
      questions: [Q("Why split a program into functions?", "Smaller pieces are easier to read, test and reuse.")] }),
  ch(10, "c4", "Fundamental Sequence Data Types",
    ["Strings", "Lists", "Tuples", "Indexing", "Slicing", "Sequence operations", "Mutability", "Immutability", "Sequence methods"],
    { uz: "Ketma-ketlik (sequence) — tartiblangan elementlar: str, list, tuple. Ularning hammasida indekslash (s[0]), kesish (s[1:3]), uzunlik (len) va in tekshiruvi ishlaydi. list o‘zgaruvchan (mutable) — elementni almashtirish mumkin; str va tuple o‘zgarmas (immutable).",
      en: "A sequence is an ordered collection: str, list, tuple. All of them support indexing (s[0]), slicing (s[1:3]), len() and the in check. A list is mutable — items can be replaced; str and tuple are immutable.",
      code: 'colors = ["red", "green", "blue"]\ncolors[0] = "black"\nprint(colors)\nprint(colors[-1])\nprint(colors[0:2])',
      lines: '1 — a list of three strings.\n2 — lists are mutable: replace the first item.\n3 — ["black", "green", "blue"]\n4 — index -1 is the last item: blue\n5 — slice from 0 up to (not including) 2: ["black", "green"]',
      vocab: [V("Sequence", "Ketma-ketlik", "list, str"), V("Mutable", "O‘zgaruvchan", "list"), V("Immutable", "O‘zgarmas", "tuple"), V("Slice", "Kesma", "s[1:3]")],
      notes: "• Negative index counts from the end.\n• s[start:stop:step]\n• Strings cannot be changed in place — create a new one.",
      questions: [Q('"hello"[::-1]?', '"olleh"'), Q("Can you do t[0] = 5 on a tuple?", "No — tuples are immutable (TypeError).")] }),
  ch(11, "c4", "Dictionaries: The Root of Python",
    ["Key-value pairs", "Creating dictionaries", "Accessing values", "Updating values", "Adding and removing entries", "keys()", "values()", "items()", "Nested dictionaries", "Dictionary iteration"],
    { uz: "Lug‘at (dict) ma’lumotni kalit-qiymat juftliklari ko‘rinishida saqlaydi. Qiymatga kalit orqali murojaat qilinadi: student[\"name\"]. Kalit noyob bo‘lishi kerak. get() kalit bo‘lmasa xato o‘rniga None (yoki standart qiymat) qaytaradi.\n\nkeys(), values(), items() — lug‘at ustida aylanish uchun. Lug‘at ichida yana lug‘at bo‘lishi mumkin (nested).",
      en: "A dictionary (dict) stores data as key-value pairs. You reach a value by its key: student[\"name\"]. Keys must be unique. get() returns None (or a default) instead of raising an error when a key is missing.\n\nkeys(), values() and items() let you loop over a dictionary. A dictionary can contain other dictionaries (nested).",
      code: 'student = {\n    "name": "Max",\n    "level": "Beginner",\n    "language": "Python"\n}\n\nprint(student["name"])',
      lines: '1–5 — a dictionary with three keys: name, level, language.\n7 — look up the value stored under "name": Max',
      vocab: [V("Dictionary", "Lug‘at", "{}"), V("Key", "Kalit", '"name"'), V("Key-value pair", "Kalit-qiymat juftligi", '"name": "Max"')],
      notes: "• d[key] → KeyError if missing; d.get(key, default) is safe.\n• d[key] = value adds or updates.\n• for k, v in d.items():",
      questions: [Q('student.get("age", 0) when there is no "age" key?', "0"), Q("How do you remove a key?", 'del student["level"] or student.pop("level")')] }),
  ch(12, "c4", "Numeric Data Types, Booleans, and Sets",
    ["Integers", "Floats", "Numeric operations", "Mathematical functions", "Boolean logic", "Sets", "Unique values", "Set operations", "Type conversion"],
    { uz: "int — butun son, float — o‘nlik son. / bo‘lish har doim float beradi, // butun qismli bo‘lish, % qoldiq. Float hisoblar ba’zan kichik xatolik beradi (0.1 + 0.2).\n\nbool — True yoki False. set — takrorlanmaydigan elementlar to‘plami; birlashma (|), kesishma (&) va ayirma (-) amallari bor.",
      en: "int is a whole number, float a decimal one. / always gives a float, // is floor division, % is the remainder. Float arithmetic can be slightly imprecise (0.1 + 0.2).\n\nbool is True or False. A set holds unique items and supports union (|), intersection (&) and difference (-).",
      code: "a = {1, 2, 3}\nb = {3, 4}\n\nprint(a | b)\nprint(a & b)\nprint(7 // 2, 7 % 2)",
      lines: "1–2 — two sets.\n4 — union: {1, 2, 3, 4}\n5 — intersection: {3}\n6 — floor division and remainder: 3 1",
      vocab: [V("Set", "To‘plam", "{1, 2}"), V("Unique", "Noyob", "set(items)"), V("Duplicate", "Takroriy", "[1, 1]"), V("Remainder", "Qoldiq", "7 % 2")],
      notes: "• set(list) removes duplicates.\n• / → float, // → floor, % → remainder.\n• round(x, 2) to show 2 decimals.",
      questions: [Q("len(set([1, 1, 2]))?", "2"), Q("10 / 2 gives 5 or 5.0?", "5.0")] }),
  ch(13, "c4", "Advanced Data Types",
    ["Advanced sequence operations", "Nested structures", "Complex data organization", "Choosing suitable data structures", "Practical data manipulation"],
    { uz: "Haqiqiy ma’lumotlar ko‘pincha ichma-ich tuziladi: lug‘atlar ro‘yxati yoki ro‘yxatli lug‘at. To‘g‘ri tuzilmani tanlash: tartib muhim bo‘lsa — list, tez qidirish kalit bo‘yicha — dict, noyoblik — set, o‘zgarmaslik — tuple.",
      en: "Real data is often nested: a list of dictionaries, or a dictionary of lists. Choosing the structure: order matters → list, fast lookup by key → dict, uniqueness → set, fixed values → tuple.",
      code: 'students = [\n    {"name": "Max", "scores": [85, 90]},\n    {"name": "Ali", "scores": [70, 80]}\n]\n\nfor s in students:\n    print(s["name"], sum(s["scores"]) / len(s["scores"]))',
      lines: "1–4 — a list of dictionaries; each has a list of scores.\n6 — loop over the students.\n7 — print the name and the average score: Max 87.5, Ali 75.0",
      vocab: [V("Nested", "Ichma-ich", "[{...}, {...}]"), V("Structure", "Tuzilma", "list of dicts")],
      notes: "• Read nested data from the outside in: students[0][\"scores\"][1]\n• Choose the structure from how you will use the data.",
      questions: [Q('students[1]["scores"][0] in the example?', "70")] })
];

chapters.push(ch(14, "c5", "Cleaning Data",
  ["What is data cleaning?", "Messy datasets", "Duplicate values", "Missing (null) values", "Inconsistent formatting", "Prompt engineering for data cleaning", "Checking the AI's suggestions"],
  { uz: "Ma’lumotlarni tozalash (data cleaning) — tahlildan oldin ma’lumotdagi xatolarni topib, tuzatish. Haqiqiy ma’lumotlar ko‘pincha “iflos” bo‘ladi: bir xil yozuv ikki marta uchraydi (takroriy qiymatlar), ba’zi qiymatlar yo‘q (None — bo‘sh qiymat), bir xil narsa turlicha yozilgan (“Tashkent”, “ tashkent ”, “TASHKENT”).\n\nTozalash tartibi: avval muammolarni aniqlaymiz, keyin bo‘sh qiymatlarni filtrlaymiz yoki to‘ldiramiz, formatni bir xil qilamiz va takrorlarni olib tashlaymiz.\n\nGenerativ AI (chatbot) har bir qadamni tushuntirib, kod taklif qila oladi. Aniq so‘rov (prompt) yozish muhim: ma’lumot qanday ko‘rinishda, nima kerakligini aytamiz. AI javobini doim o‘zimiz tekshiramiz.",
    en: "Data cleaning means finding and fixing problems in data before you analyse it. Real data is often messy: the same record appears twice (duplicates), some values are missing (None / null), and the same thing is written in different ways (\"Tashkent\", \" tashkent \", \"TASHKENT\").\n\nA cleaning routine: first identify the problems, then filter out or fill missing values, make the formatting consistent, and remove duplicates.\n\nA generative-AI chatbot can explain each step and suggest code. Clear prompts matter: describe what the data looks like and what you need. Always check the AI's answer yourself.",
    code: 'records = [\n    {"name": "Ali", "city": " tashkent "},\n    {"name": "Ali", "city": "Tashkent"},\n    {"name": "Sara", "city": None},\n    {"name": "Max", "city": "TASHKENT"},\n]\n\nclean = []\nseen = set()\nfor r in records:\n    if r["city"] is None:              # 1. filter out missing values\n        continue\n    city = r["city"].strip().title()   # 2. consistent formatting\n    key = (r["name"], city)\n    if key in seen:                    # 3. skip duplicates\n        continue\n    seen.add(key)\n    clean.append({"name": r["name"], "city": city})\n\nprint(clean)',
    lines: "1–6 — a small messy dataset: extra spaces, different capitalisation, a missing city and a duplicate.\n8–9 — the cleaned list, and a set that remembers which records were already kept.\n11–12 — skip records whose city is missing (None).\n13 — strip() removes spaces, title() makes \"Tashkent\" from any capitalisation.\n14–16 — the same name + city is a duplicate: skip it.\n17–18 — remember the record and keep it.\n20 — prints [{'name': 'Ali', 'city': 'Tashkent'}, {'name': 'Max', 'city': 'Tashkent'}]",
    vocab: [V("Data cleaning", "Ma’lumotlarni tozalash", "remove duplicates"), V("Missing value", "Yetishmayotgan (bo‘sh) qiymat", "None"), V("Duplicate", "Takroriy", "the same record twice"), V("Consistent", "Bir xil (izchil)", "\"Tashkent\" everywhere"), V("Prompt", "So‘rov (prompt)", "\"Remove rows where city is empty\"")],
    notes: "• Clean before you analyse.\n• Order: find problems → missing values → formatting → duplicates.\n• strip() + lower()/title() fix most text formatting.\n• A set is a quick way to spot duplicates.\n• AI suggests — you verify.",
    questions: [Q("What does \" tashkent \".strip().title() return?", "\"Tashkent\""), Q("Why remove duplicates before counting?", "Otherwise the same record is counted twice and the result is wrong."), Q("What makes a good prompt for data cleaning?", "Describe the data (columns, examples of the problem) and say exactly what result you want.")] }));

/* ---------- projects ---------- */
const st = (prefix, arr) => arr.map((text, i) => ({ id: prefix + (i + 1), text, done: false }));
const project = (num, id, name, courseId, difficulty, description, objectives, concepts, folder, tasks, testing, checklist, extra = {}) =>
  Object.assign({ id, num, name, courseId, difficulty, description, objectives, concepts, folder, status: "not_started",
    tasks: st(id + "t", tasks), milestones: st(id + "m", ["Plan written", "First version runs", "All tests pass", "Reviewed and documented"]),
    testing: st(id + "x", testing), checklist: st(id + "c", checklist) }, extra);
const projects = [
  project(1, "p01", "Student Grade Tracker", "c1", "beginner", "A console program that stores students and their grades, then shows averages and who passed.",
    ["Use variables, lists and dictionaries", "Make decisions with if / elif / else", "Repeat work with loops"], ["Variables", "Lists", "Dictionaries", "Conditions", "Loops", "print()"],
    "grade-tracker/\n  main.py\n  README.md",
    ["Store three students and their grades in a dictionary", "Print every student with their grade", "Compute the class average", "Show “passed” or “failed” for each student (limit: 60)", "Find the highest and lowest grade", "Let the user add a new student with input()"],
    ["Average of 80, 90, 70 is 80.0", "A grade of exactly 60 counts as passed", "The program still works with one student"],
    ["Code runs without errors", "Variable names are clear", "Comments explain the tricky parts", "README explains how to run it"]),
  project(2, "p02", "User Registration and Validation System", "c2", "beginner", "Functions that validate a new user (name, email, password, age) and explain every error.",
    ["Write functions with parameters and return values", "Validate input and handle errors"], ["Functions", "Return values", "try / except", "raise", "String methods"],
    "registration/\n  validators.py\n  main.py\n  test_validators.py",
    ["Write validate_name(name)", "Write validate_email(email)", "Write validate_password(password) — at least 8 characters, one digit", "Write validate_age(age) — turn text into int safely", "Combine them in register(user) that returns a list of errors", "Ask the user for each field and show the errors"],
    ["Empty name is rejected", "\"max@\" is rejected", "\"abc12345\" is accepted as a password", "Age \"sixteen\" gives a clear error, not a crash"],
    ["Each function does one job", "No crash on bad input", "Error messages are clear"]),
  project(3, "p03", "Python Data Processing Application", "c3", "intermediate", "Read a list of records, clean them, filter them and print a summary report.",
    ["Use iterators, comprehensions and generators on real data"], ["enumerate", "zip", "Comprehensions", "Generators", "Functions"],
    "data-app/\n  data.py\n  process.py\n  report.py\n  main.py",
    ["Store sample records (name, city, score) as a list of dictionaries", "Remove records with missing values", "Filter with a comprehension", "Write a generator that yields one cleaned record at a time", "Print a numbered report with enumerate()", "Summarise: count, average, best record"],
    ["Empty input gives an empty report, not a crash", "The average matches a hand calculation"],
    ["Functions are small and named well", "No repeated code"]),
  project(4, "p04", "Student and Course Management System", "c4", "intermediate", "Manage students, courses and enrolments with nested data structures.",
    ["Model data with dicts, lists, sets and tuples", "Choose suitable structures"], ["Nested dictionaries", "Sets", "Tuples", "Dictionary iteration"],
    "school/\n  models.py\n  services.py\n  main.py",
    ["Design the data: students, courses, enrolments", "Add and remove students", "Enrol a student in a course (no duplicates — use a set)", "List every course with its students", "Show each student's courses", "Save and load the data as JSON"],
    ["A student cannot be enrolled twice", "Removing a student removes their enrolments"],
    ["Data structure choices are explained in README"]),
  project(5, "p05", "Python Capstone Application", "", "advanced", "A complete application of Max's choice that uses everything from Stages 01–05. Requirements are written by Max when Stage 04 is done.",
    ["Plan, build, test and document a complete program"], ["Everything from Courses 1–4"], "capstone/\n  (Max designs the structure)",
    ["Write the idea and the requirements", "Plan the folder structure", "Build the first working version", "Add tests", "Write the README", "Publish on GitHub"],
    ["Every requirement has a test"], ["Ready to show in a portfolio"]),
  project(0, "pbonus", "Creating Functions to Register App Users", "c2", "beginner", "DataCamp bonus project: create functions that validate new user registrations and catch errors.",
    ["Write validation functions", "Catch and report errors"], ["Functions", "Conditions", "Error handling"], "bonus-registration/\n  registration.py",
    ["Read the project brief on DataCamp", "Write a function that validates the username", "Write a function that validates the password", "Write a function that registers a user and catches errors", "Test every function with good and bad input", "Final review"],
    ["Valid users are registered", "Invalid input raises a clear error"], ["All DataCamp tasks completed (marked by Max)"], { bonus: true, source: "DataCamp bonus project" })
];

/* ---------- exercises (run in the browser; tests run after Max's code) ---------- */
const ex = (id, chapterId, title, difficulty, instructions, starter, o = {}) => Object.assign({ id, chapterId, title, difficulty, instructions, starter, hints: [], tests: [], stdin: "", expected: "" }, o);
const exercises = [
  ex("e0101", "ch01", "Introduce yourself", "beginner", "Create the variables name and age with your own values and print them on two lines.", "# create name and age\n\n",
    { hints: ["Strings need quotes: \"Max\"", "Use print() twice"], tests: [{ name: "name is a string", code: "assert isinstance(name, str) and name" }, { name: "age is an integer", code: "assert isinstance(age, int)" }], topic: "Variables" }),
  ex("e0102", "ch01", "Simple calculator", "beginner", "a = 12 and b = 5. Print their sum, difference and product, each on its own line.", "a = 12\nb = 5\n",
    { expected: "17\n7\n60", hints: ["+ - *"], topic: "Basic operations" }),
  ex("e0201", "ch02", "Types and conversion", "beginner", "Convert the text \"42\" to an integer, add 8 and print the result. Then print the type of the result.", 'text = "42"\n',
    { expected: "50\n<class 'int'>", hints: ["int(text)", "type(x)"], topic: "Type conversion" }),
  ex("e0202", "ch02", "Slicing a string", "beginner", "word = \"Programming\". Print the first 3 letters, the last 3 letters, and the word reversed.", 'word = "Programming"\n',
    { expected: "Pro\ning\ngnimmargorP", hints: ["word[:3]", "word[-3:]", "word[::-1]"], topic: "Slicing" }),
  ex("e0203", "ch02", "Remove duplicates", "beginner", "Create a variable unique that holds the numbers of `nums` without duplicates, as a sorted list.", "nums = [3, 1, 3, 2, 1]\n",
    { tests: [{ name: "unique is [1, 2, 3]", code: "assert unique == [1, 2, 3]" }], hints: ["set(nums)", "sorted(...)"], topic: "Sets" }),
  ex("e0301", "ch03", "Grade message", "beginner", "Given score, print \"A\" for 90+, \"B\" for 80–89, \"C\" for 70–79 and \"Keep practicing\" otherwise.", "score = 85\n",
    { expected: "B", hints: ["if / elif / else", "Check the highest grade first"], topic: "Conditional statements" }),
  ex("e0302", "ch03", "Sum with a loop", "beginner", "Use a for loop and range() to add the numbers 1 to 100. Print the total.", "total = 0\n",
    { expected: "5050", hints: ["range(1, 101)"], topic: "for loops" }),
  ex("e0303", "ch03", "Count down", "beginner", "Use a while loop to print 5, 4, 3, 2, 1 and then \"Go!\".", "n = 5\n",
    { expected: "5\n4\n3\n2\n1\nGo!", hints: ["while n > 0:", "n = n - 1"], topic: "while loops" }),
  ex("e0501", "ch05", "Greeting function", "beginner", "Write greet(name) that returns \"Hello, <name>!\".", "def greet(name):\n    pass\n",
    { tests: [{ name: "greet(\"Max\")", code: 'assert greet("Max") == "Hello, Max!"' }, { name: "greet(\"Ali\")", code: 'assert greet("Ali") == "Hello, Ali!"' }], hints: ["return f\"Hello, {name}!\""], topic: "Return values" }),
  ex("e0601", "ch06", "Safe number", "beginner", "Write to_number(text) that returns int(text), or None when the text is not a number.", "def to_number(text):\n    pass\n",
    { tests: [{ name: "\"7\" → 7", code: 'assert to_number("7") == 7' }, { name: "\"abc\" → None", code: 'assert to_number("abc") is None' }], hints: ["try: … except ValueError:"], topic: "Exception handling" }),
  ex("e0801", "ch08", "Even squares", "beginner", "Create evens: the squares of the even numbers from 0 to 10 (inclusive), using a list comprehension.", "",
    { tests: [{ name: "evens", code: "assert evens == [0, 4, 16, 36, 64, 100]" }], hints: ["[n ** 2 for n in range(11) if n % 2 == 0]"], topic: "List comprehensions" })
];

exercises.push(ex("e1401", "ch14", "Clean the city list", "beginner",
  "`cities` is messy. Create `clean`: the city names without missing values (None), with surrounding spaces removed, in Title Case, without duplicates, and **sorted**.",
  'cities = [" tashkent", "Samarkand ", None, "TASHKENT", "bukhara", "Samarkand"]\n',
  { tests: [{ name: "clean is ['Bukhara', 'Samarkand', 'Tashkent']", code: 'assert clean == ["Bukhara", "Samarkand", "Tashkent"]' }, { name: "cities itself is unchanged", code: "assert len(cities) == 6" }],
    hints: ["Skip a value with `if c is None: continue`", "c.strip().title()", "A set removes duplicates; sorted() returns a list"], topic: "Data cleaning" }));

/* ---------- Course 1 revision check (targets the gaps behind 100/200) ---------- */
const q = (id, type, chapterId, topic, prompt, answer, explanation, extra = {}) => Object.assign({ id, type, chapterId, topic, prompt, answer, explanation, points: 1, options: [], code: "" }, extra);
const assessments = [{
  id: "a01", title: "Course 1 — Revision Check", courseId: "c1",
  description: "Covers Chapters 1–3. Use it to find what to revise — retake it as often as you like.",
  questions: [
    q("q1", "mc", "ch01", "Assignment", "What does `x = 5` do?", "Stores 5 under the name x", "= is assignment: the value on the right is stored under the name on the left.", { options: ["Checks if x equals 5", "Stores 5 under the name x", "Prints 5", "Creates an error"] }),
    q("q2", "tf", "ch01", "Naming conventions", "`my-name = \"Max\"` is a valid variable name.", "False", "Hyphens are not allowed in names; use my_name.", { options: ["True", "False"] }),
    q("q3", "output", "ch01", "Basic operations", "What does this print?", "7", "Multiplication happens before addition: 1 + 6 = 7.", { code: "print(1 + 2 * 3)" }),
    q("q4", "output", "ch02", "type()", "What does this print?", "<class 'float'>", "Any number with a decimal point is a float.", { code: "print(type(2.0))" }),
    q("q5", "mc", "ch02", "Type conversion", "Which expression gives the number 10?", "int(\"5\") * 2", "int(\"5\") is 5; \"5\" * 2 would repeat the text: \"55\".", { options: ["\"5\" * 2", "int(\"5\") * 2", "str(5) + str(5)", "\"5\" + \"5\""] }),
    q("q6", "output", "ch02", "Slicing", "What does this print?", "yth", "The slice starts at index 1 and stops before index 4.", { code: 'print("Python"[1:4])' }),
    q("q7", "mc", "ch02", "Mutable and immutable objects", "Which type is immutable?", "tuple", "Tuples cannot be changed after they are created.", { options: ["list", "dict", "set", "tuple"] }),
    q("q8", "output", "ch02", "Dictionaries", "What does this print?", "Max", "A dictionary value is read by its key.", { code: 'd = {"name": "Max", "age": 16}\nprint(d["name"])' }),
    q("q9", "error", "ch02", "String operations", "Why does this fail?", "You cannot add a string and an integer", "\"Age: \" + 16 raises TypeError. Use str(16) or an f-string.", { code: 'print("Age: " + 16)', options: ["You cannot add a string and an integer", "print needs two arguments", "Strings cannot contain a colon", "16 is too large"] }),
    q("q10", "output", "ch03", "Comparison operators", "What does this print?", "True", "10 is not equal to 5, so != gives True.", { code: "print(10 != 5)" }),
    q("q11", "output", "ch03", "Logical operators", "What does this print?", "False", "and needs both sides True; 3 > 5 is False.", { code: "print(3 > 1 and 3 > 5)" }),
    q("q12", "output", "ch03", "range()", "What does this print?", "0 1 2", "range(3) gives 0, 1, 2 — it stops before 3.", { code: "for i in range(3):\n    print(i, end=\" \")" }),
    q("q13", "mc", "ch03", "break", "What does `break` do inside a loop?", "Stops the loop completely", "continue skips one round; break ends the loop.", { options: ["Skips to the next round", "Stops the loop completely", "Restarts the loop", "Pauses the program"] }),
    q("q14", "complete", "ch03", "if", "Complete the line so it prints \"adult\" when age is 18 or more:  ____ age >= 18: print(\"adult\")", "if", "A condition starts with if."),
    q("q15", "error", "ch03", "Conditional statements", "What is wrong with this code?", "= should be ==", "= assigns; comparison uses ==.", { code: 'if score = 100:\n    print("Perfect")', options: ["= should be ==", "score must be a string", "print needs parentheses removed", "Nothing is wrong"] })
  ]
}];

/* ---------- vocabulary (from the program) ---------- */
const W = (en, uz, category, definition, example, python, difficulty = "beginner") => ({ id: "v-" + en.replace(/[^a-z]+/gi, "-").toLowerCase(), en, uz, category, definition, example, python, difficulty, status: "new" });
const vocab = [
  W("variable", "o‘zgaruvchi", "Basics", "A name that stores a value.", "The variable name stores my name.", 'name = "Max"'),
  W("value", "qiymat", "Basics", "A piece of data, such as a number or text.", "16 is the value of age.", "age = 16"),
  W("data type", "ma’lumot turi", "Data types", "The kind of a value: text, whole number, decimal number…", "The data type of 1.75 is float.", "type(1.75)"),
  W("string", "matn", "Data types", "Text inside quotes.", "\"Max\" is a string.", 'greeting = "Hello"'),
  W("integer", "butun son", "Data types", "A whole number without a decimal point.", "16 is an integer.", "count = 16"),
  W("float", "o‘nlik son", "Data types", "A number with a decimal point.", "1.75 is a float.", "height = 1.75"),
  W("boolean", "mantiqiy qiymat", "Data types", "True or False.", "is_learning is a boolean.", "is_learning = True"),
  W("function", "funksiya", "Functions", "A named block of code that does a job.", "print() is a function.", "def greet(): ..."),
  W("method", "metod", "Functions", "A function that belongs to a value.", "upper() is a string method.", '"max".upper()'),
  W("output", "natija", "Basics", "What a program shows or returns.", "The output is Hello, Max!", 'print("Hello")'),
  W("input", "kiritish", "Basics", "Data the user gives to the program.", "input() reads what the user types.", 'name = input("Name: ")'),
  W("operator", "operator", "Basics", "A symbol that does an operation.", "+ is an operator.", "total = a + b"),
  W("list", "ro‘yxat", "Collections", "An ordered, changeable collection.", "names is a list of three strings.", 'names = ["Max", "Ali"]'),
  W("element", "element", "Collections", "One item inside a collection.", "\"Max\" is the first element.", "names[0]"),
  W("index", "indeks", "Collections", "The position of an element, starting at 0.", "The index of the first element is 0.", "names[1]"),
  W("dictionary", "lug‘at", "Collections", "A collection of key-value pairs.", "student is a dictionary.", 'student = {"name": "Max"}'),
  W("key", "kalit", "Collections", "The name used to find a value in a dictionary.", "\"name\" is a key.", 'student["name"]'),
  W("key-value pair", "kalit-qiymat juftligi", "Collections", "One key together with its value.", "\"name\": \"Max\" is a key-value pair.", '{"name": "Max"}'),
  W("set", "to‘plam", "Collections", "A collection of unique values.", "A set removes duplicates.", "set([1, 1, 2])"),
  W("tuple", "o‘zgarmas ketma-ketlik", "Collections", "An ordered collection that cannot change.", "(1, 2) is a tuple.", "point = (3, 4)"),
  W("unique", "noyob", "Collections", "Appearing only once.", "Set elements are unique.", "len(set(items))"),
  W("duplicate", "takroriy", "Collections", "Appearing more than once.", "The list has a duplicate 1.", "[1, 1, 2]"),
  W("condition", "shart", "Control flow", "An expression that is True or False.", "score >= 80 is a condition.", "if score >= 80:"),
  W("comparison", "taqqoslash", "Control flow", "Checking how two values relate.", "== is a comparison operator.", "a == b"),
  W("loop", "sikl", "Control flow", "Code that repeats.", "The loop runs three times.", "for i in range(3):"),
  W("iterate", "ketma-ket aylanish", "Control flow", "Go through items one by one.", "We iterate over the list.", "for name in names:"),
  W("range", "oraliq", "Control flow", "A sequence of numbers.", "range(3) gives 0, 1, 2.", "range(1, 11)"),
  W("debugging", "xatolarni topish va tuzatish", "Practice", "Finding and fixing mistakes in code.", "Debugging takes patience.", "print(value)  # check it"),
  W("syntax", "sintaksis", "Basics", "The rules for writing code correctly.", "A missing colon is a syntax error.", "if x > 1:"),
  W("script", "dastur kodi fayli", "Basics", "A file of Python code you run.", "main.py is a script.", "python main.py"),
  W("parameter", "parametr", "Functions", "A variable listed in a function definition.", "name is a parameter.", "def greet(name):"),
  W("argument", "argument", "Functions", "The value you pass when calling a function.", "\"Max\" is the argument.", 'greet("Max")'),
  W("return value", "qaytariladigan qiymat", "Functions", "The result a function gives back.", "The return value is stored in message.", "return total"),
  W("exception", "istisno / xatolik", "Errors", "An error that happens while the program runs.", "ValueError is an exception.", 'int("abc")', "intermediate"),
  W("iterator", "iterator", "Iteration", "An object that gives values one at a time.", "iter() creates an iterator.", "it = iter(names)", "intermediate"),
  W("generator", "generator", "Iteration", "A function or expression that yields values lazily.", "A generator saves memory.", "(n * 2 for n in nums)", "intermediate")
];

vocab.push(
  W("data cleaning", "ma’lumotlarni tozalash", "Data", "Finding and fixing problems in data before analysing it.", "Data cleaning comes before analysis.", 'name.strip().title()'),
  W("missing value", "yetishmayotgan qiymat", "Data", "A value that is empty or unknown (None in Python).", "Filter out rows with a missing value.", "if city is None:"),
  W("prompt", "so‘rov (prompt)", "AI", "The instruction you give to an AI model.", "A clear prompt gives a better answer.", '"Remove duplicate rows"')
);

/* ---------- starter snippets ---------- */
const sn = (id, category, title, code, output, uz, en, chapterId, difficulty = "beginner") => ({ id, category, title, code, output, uz, en, chapterId, difficulty, starter: true, description: en.split(". ")[0] + "." });
const snippets = [
  sn("s01", "Variables", "Create and print variables", 'name = "Max"\nage = 16\nprint(name, age)', "Max 16", "Ikki o‘zgaruvchi yaratiladi va bitta qatorda chiqariladi.", "Two variables are created and printed on one line.", "ch01"),
  sn("s02", "Data Types", "Check a type", "print(type(1.75))", "<class 'float'>", "type() qiymat turini ko‘rsatadi.", "type() shows the type of a value.", "ch02"),
  sn("s03", "Data Types", "Convert types", 'n = int("42")\nprint(n + 8)', "50", "int() matnni butun songa aylantiradi.", "int() turns text into an integer.", "ch02"),
  sn("s04", "Strings", "f-string", 'name = "Max"\nprint(f"Hello, {name}!")', "Hello, Max!", "f-satr ichiga o‘zgaruvchi qiymati qo‘yiladi.", "An f-string inserts variable values into text.", "ch02"),
  sn("s05", "Strings", "Useful string methods", 'text = "  Python  "\nprint(text.strip().upper())', "PYTHON", "strip() bo‘sh joylarni olib tashlaydi, upper() katta harfga o‘tkazadi.", "strip() removes surrounding spaces; upper() makes it uppercase.", "ch02"),
  sn("s06", "Lists", "Add and remove items", 'names = ["Max", "Ali"]\nnames.append("John")\nnames.remove("Ali")\nprint(names)', "['Max', 'John']", "append() oxiriga qo‘shadi, remove() qiymat bo‘yicha o‘chiradi.", "append() adds to the end; remove() deletes by value.", "ch02"),
  sn("s07", "Lists", "Slicing", "nums = [10, 20, 30, 40]\nprint(nums[1:3], nums[-1])", "[20, 30] 40", "Kesma oxirgi indeksni o‘z ichiga olmaydi; -1 oxirgi element.", "A slice stops before the end index; -1 is the last item.", "ch02"),
  sn("s08", "Tuples", "Unpack a tuple", "point = (3, 4)\nx, y = point\nprint(x + y)", "7", "Tuple qiymatlari alohida o‘zgaruvchilarga ochiladi.", "Tuple values are unpacked into separate variables.", "ch02"),
  sn("s09", "Dictionaries", "Read safely with get()", 'student = {"name": "Max"}\nprint(student.get("age", "unknown"))', "unknown", "get() kalit bo‘lmasa standart qiymatni qaytaradi.", "get() returns a default when the key is missing.", "ch11"),
  sn("s10", "Dictionaries", "Loop over items()", 'ages = {"Max": 16, "Ali": 17}\nfor name, age in ages.items():\n    print(name, age)', "Max 16\nAli 17", "items() kalit va qiymatni birga beradi.", "items() gives each key with its value.", "ch11"),
  sn("s11", "Sets", "Remove duplicates", "print(sorted(set([3, 1, 3, 2])))", "[1, 2, 3]", "set() takrorlarni olib tashlaydi, sorted() tartiblaydi.", "set() removes duplicates; sorted() orders them.", "ch12"),
  sn("s12", "Conditions", "if / elif / else", 'score = 85\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelse:\n    print("C")', "B", "Birinchi True bo‘lgan shart bajariladi.", "Only the first True branch runs.", "ch03"),
  sn("s13", "Loops", "for with range()", "for i in range(1, 4):\n    print(i)", "1\n2\n3", "range(1, 4) — 1, 2, 3.", "range(1, 4) gives 1, 2, 3.", "ch03"),
  sn("s14", "Loops", "while with break", "n = 0\nwhile True:\n    n += 1\n    if n == 3:\n        break\nprint(n)", "3", "break siklni to‘xtatadi.", "break stops the loop.", "ch03"),
  sn("s15", "Functions", "Default parameter", 'def greet(name="friend"):\n    return f"Hello, {name}!"\n\nprint(greet())\nprint(greet("Max"))', "Hello, friend!\nHello, Max!", "Argument berilmasa standart qiymat ishlatiladi.", "The default is used when no argument is given.", "ch05"),
  sn("s16", "Lambda", "Sort with a lambda", 'people = [("Max", 16), ("Ali", 15)]\nprint(sorted(people, key=lambda p: p[1]))', "[('Ali', 15), ('Max', 16)]", "lambda tartiblash kalitini belgilaydi.", "The lambda picks what to sort by.", "ch06", "intermediate"),
  sn("s17", "Error Handling", "try / except", 'try:\n    n = int("abc")\nexcept ValueError:\n    print("Not a number")', "Not a number", "Xato bo‘lsa dastur to‘xtamaydi, except bloki ishlaydi.", "On an error the except block runs instead of crashing.", "ch06"),
  sn("s18", "Iterators", "enumerate()", 'for i, name in enumerate(["Max", "Ali"], start=1):\n    print(i, name)', "1 Max\n2 Ali", "enumerate() tartib raqamini qo‘shadi.", "enumerate() adds a counter.", "ch07"),
  sn("s19", "Iterators", "zip()", 'for name, age in zip(["Max", "Ali"], [16, 17]):\n    print(name, age)', "Max 16\nAli 17", "zip() ikki ro‘yxatni juftlaydi.", "zip() pairs two lists.", "ch07"),
  sn("s20", "Comprehensions", "Filtered list comprehension", "print([n for n in range(10) if n % 2 == 0])", "[0, 2, 4, 6, 8]", "Shartli comprehension faqat juft sonlarni oladi.", "The condition keeps only even numbers.", "ch08"),
  sn("s21", "Generators", "Generator function", "def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nprint(list(countdown(3)))", "[3, 2, 1]", "yield qiymatni berib, funksiyani to‘xtatib turadi.", "yield hands out a value and pauses the function.", "ch08", "intermediate"),
  sn("s22", "Modules", "Import from a module", "from math import sqrt, pi\nprint(sqrt(16), round(pi, 2))", "4.0 3.14", "Moduldan kerakli funksiyalarni import qilish.", "Import only the names you need.", "ch04")
];

const resources = [
  { id: "r01", title: "The Python Tutorial (official)", url: "https://docs.python.org/3/tutorial/", kind: "documentation", notes: "The official beginner tutorial from python.org." },
  { id: "r02", title: "Built-in Functions (official reference)", url: "https://docs.python.org/3/library/functions.html", kind: "documentation", notes: "print, len, range, type, int, … — every built-in function." },
  { id: "r03", title: "PEP 8 — Style Guide for Python Code", url: "https://peps.python.org/pep-0008/", kind: "documentation", notes: "Naming conventions and code layout." }
];

const settings = {
  studyDays: ["mon", "tue", "wed", "thu", "fri", "sat"], dailyMinutes: 60, videosPerDay: 2, weeklyTarget: 360, reminders: false, reminderTime: "18:00",
  schedule: {
    mon: ["New lesson", "Video study", "Essential notes"], tue: ["New lesson", "Coding exercises"], wed: ["New lesson", "Practice"],
    thu: ["Review and coding"], fri: ["Revision", "Debugging", "Knowledge check"], sat: ["Project development"], sun: ["Weekly review or rest"]
  },
  currentCourseId: "c1"
};

module.exports = { VERSION, stages, courses, chapters, projects, exercises, assessments, vocab, snippets, resources, settings };
