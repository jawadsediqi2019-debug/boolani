// Piraki — the panda helper.
// Piraki runs fully offline: it reads the problems Piraki's brain found, can describe
// what the student's code does, and answers common questions about Boolani.
import { explain } from './helper/catalog.js';
import { t, num } from './i18n.js';
import { understand, wantsMore, detectLang, TALK } from './piraki/brain.js';

// Piraki — a cute panda bear with brown eyes and thin whiskers, always shown inside a
// glowing blue frame (an "AI agent" look).
// The colors are added to the page once (shared by every Piraki picture).
export const BEAR_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defsBody('pk')}</defs></svg>`;

function defsBody(id) {
  return `
  <radialGradient id="${id}-fur" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#f1f3f8"/><stop offset="1" stop-color="#d9dde8"/></radialGradient>
  <radialGradient id="${id}-patch" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#3a3d48"/><stop offset="1" stop-color="#16171d"/></radialGradient>
  <radialGradient id="${id}-iris" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e0a565"/><stop offset=".55" stop-color="#a5652e"/><stop offset="1" stop-color="#5a3214"/></radialGradient>
  <radialGradient id="${id}-bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#16285c"/><stop offset=".6" stop-color="#0b1431"/><stop offset="1" stop-color="#060a1a"/></radialGradient>
  <linearGradient id="${id}-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cf0ff"/><stop offset=".5" stop-color="#3b9dff"/><stop offset="1" stop-color="#7c5cff"/></linearGradient>`;
}

function bearBody(id) {
  return `
  <circle cx="27" cy="37" r="15" fill="url(#${id}-patch)" stroke="#6b7080" stroke-width="1.2"/><circle cx="93" cy="37" r="15" fill="url(#${id}-patch)" stroke="#6b7080" stroke-width="1.2"/>
  <circle cx="27" cy="38" r="7" fill="#4a4d5a"/><circle cx="93" cy="38" r="7" fill="#4a4d5a"/>
  <ellipse cx="60" cy="69" rx="44" ry="40" fill="url(#${id}-fur)" stroke="#c9cfdc" stroke-width="1"/>
  <ellipse cx="41" cy="62" rx="11.5" ry="14" transform="rotate(28 41 62)" fill="url(#${id}-patch)"/>
  <ellipse cx="79" cy="62" rx="11.5" ry="14" transform="rotate(-28 79 62)" fill="url(#${id}-patch)"/>
  <g class="bear-eyes">
    <circle cx="42.5" cy="61.5" r="6.2" fill="#fff"/><circle cx="77.5" cy="61.5" r="6.2" fill="#fff"/>
    <circle cx="43" cy="62" r="4.6" fill="url(#${id}-iris)"/><circle cx="77" cy="62" r="4.6" fill="url(#${id}-iris)"/>
    <circle cx="43" cy="62.3" r="2.2" fill="#1a0f08"/><circle cx="77" cy="62.3" r="2.2" fill="#1a0f08"/>
    <circle cx="44.8" cy="59.8" r="1.7" fill="#fff"/><circle cx="78.8" cy="59.8" r="1.7" fill="#fff"/>
  </g>
  <ellipse cx="31" cy="81" rx="6.5" ry="4" fill="#ffa3b6" opacity=".45"/><ellipse cx="89" cy="81" rx="6.5" ry="4" fill="#ffa3b6" opacity=".45"/>
  <ellipse cx="60" cy="84" rx="18" ry="13" fill="#ffffff" opacity=".9"/>
  <path d="M54.5 75.5 Q60 72 65.5 75.5 Q64.5 80.5 60 81.5 Q55.5 80.5 54.5 75.5 Z" fill="#1f2128"/>
  <ellipse cx="58" cy="75.6" rx="2" ry="1" fill="#fff" opacity=".6"/>
  <path d="M60 81.5 V84.5 M53.5 85 Q56.8 89 60 85 Q63.2 89 66.5 85" stroke="#1f2128" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g class="bear-stache" stroke="#7d8496" stroke-width=".7" stroke-linecap="round" opacity=".55">
    <path d="M43 79 L22 75.5"/><path d="M43 83 L20 83"/><path d="M43 87 L22 90.5"/>
    <path d="M77 79 L98 75.5"/><path d="M77 83 L100 83"/><path d="M77 87 L98 90.5"/>
  </g>`;
}

// The glowing frame around Piraki (part of every Piraki picture).
function framed(id) {
  return `
  <rect x="5" y="5" width="110" height="110" rx="30" fill="url(#${id}-bg)"/>
  <path d="M14 46 V30 Q14 14 30 14 H46 M74 14 H90 Q106 14 106 30 V46 M106 74 V90 Q106 106 90 106 H74 M46 106 H30 Q14 106 14 90 V74" fill="none" stroke="#7cf0ff" stroke-opacity=".28" stroke-width="1.2"/>
  <rect x="5" y="5" width="110" height="110" rx="30" fill="none" stroke="url(#${id}-rim)" stroke-width="3"/>
  <g transform="translate(60 66) scale(.74) translate(-60 -66)">${bearBody(id)}</g>`;
}

export const BEAR_SVG = `<svg class="bear" viewBox="0 0 120 120" aria-hidden="true">${framed('pk')}</svg>`;

// A stand-alone copy (with its own colors) for small icons and the browser tab.
export const BEAR_STANDALONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs>${defsBody('s')}</defs>${framed('s')}</svg>`;
export const ICON = '<i class="pk-ico" aria-hidden="true"></i>';

// ---------------- How Piraki talks ----------------
const LEAD = {
  en: ['Good question!', 'Sure — let me show you.', 'Okay, here is how it works.', 'Happy to help with that!', 'Ah, nice one. So…'],
  tr: ['Güzel soru!', 'Tabii — göstereyim.', 'Tamam, şöyle çalışıyor.', 'Bunda seve seve yardım ederim!', 'Ah, güzel. Şöyle…'],
  fa: ['سؤال خوبی است!', 'حتماً — نشانت می‌دهم.', 'خب، این‌طوری کار می‌کند.', 'با کمال میل کمک می‌کنم!', 'آه، خوب پرسیدی. ببین…'],
};
const LEAD_MISTAKE = {
  en: ['Let me look at your code… found it.', 'Okay, I checked your code. Here is what I see:', 'Hmm, I looked closely. This is the problem:'],
  tr: ['Koduna bakayım… buldum.', 'Tamam, kodunu kontrol ettim. Gördüğüm şu:', 'Hmm, dikkatlice baktım. Sorun şu:'],
  fa: ['بگذار کدت را ببینم… پیدایش کردم.', 'خب، کدت را بررسی کردم. این را می‌بینم:', 'هوم، با دقت نگاه کردم. مشکل این است:'],
};
const LEAD_TOUR = {
  en: ['I read your code from top to bottom. Here it is, step by step:', 'Okay, let me walk you through your code:'],
  tr: ['Kodunu baştan sona okudum. Adım adım:', 'Tamam, kodunu birlikte gezelim:'],
  fa: ['کدت را از اول تا آخر خواندم. قدم به قدم:', 'خب، بیا با هم کدت را مرور کنیم:'],
};
const FOLLOW = {
  en: ['Does that make sense? Ask me anything else.', 'Want me to explain any part again?', 'Try it in your code — I will check it when you press Run.'],
  tr: ['Anlaşıldı mı? Başka bir şey sorabilirsin.', 'Bir kısmını tekrar açıklayayım mı?', 'Kodunda dene — Çalıştır\'a basınca kontrol ederim.'],
  fa: ['روشن شد؟ هر چیز دیگری بپرس.', 'می‌خواهی بخشی را دوباره توضیح بدهم؟', 'در کدت امتحانش کن — وقتی اجرا را بزنی بررسی می‌کنم.'],
};

// ---------------- What Piraki knows (offline answers) ----------------
const SNIPPETS = {
  input: {
    c: 'scanf("%d", &number);',
    cpp: 'cin >> number;',
    python: 'number = int(input("Number: "))',
    js: 'let number = Number(prompt("Number:"));',
    csharp: 'int number = int.Parse(Console.ReadLine());',
    java: 'Scanner scanner = new Scanner(System.in); // import java.util.Scanner; at the top\nint number = scanner.nextInt();',
  },
  print: {
    c: 'printf("Hello %d\\n", number);',
    cpp: 'cout << "Hello " << number << endl;',
    python: 'print("Hello", number)',
    js: 'console.log("Hello " + number);',
    csharp: 'Console.WriteLine("Hello " + number);',
    java: 'System.out.println("Hello " + number);',
  },
  if: {
    c: 'if (age >= 18) {\n    printf("adult\\n");\n} else {\n    printf("young\\n");\n}',
    cpp: 'if (age >= 18) {\n    cout << "adult" << endl;\n} else {\n    cout << "young" << endl;\n}',
    python: 'if age >= 18:\n    print("adult")\nelse:\n    print("young")',
    js: 'if (age >= 18) {\n  console.log("adult");\n} else {\n  console.log("young");\n}',
    csharp: 'if (age >= 18)\n{\n    Console.WriteLine("adult");\n}\nelse\n{\n    Console.WriteLine("young");\n}',
    java: 'if (age >= 18) {\n    System.out.println("adult");\n} else {\n    System.out.println("young");\n}',
  },
  variable: {
    c: "int age = 20;\nfloat price = 9.5;\nchar letter = 'A';",
    cpp: 'int age = 20;\ndouble price = 9.5;\nstring name = "Javad";',
    python: 'age = 20\nprice = 9.5\nname = "Javad"',
    js: 'let age = 20;\nconst name = "Javad";',
    csharp: 'int age = 20;\ndouble price = 9.5;\nstring name = "Javad";\nbool ready = true;',
    java: 'int age = 20;\ndouble price = 9.5;\nString name = "Javad";\nboolean ready = true;',
  },
  array: {
    c: 'int numbers[5] = {1, 2, 3, 4, 5};\nprintf("%d", numbers[0]); // first one',
    cpp: 'int numbers[5] = {1, 2, 3, 4, 5};\ncout << numbers[0]; // first one',
    python: 'numbers = [1, 2, 3, 4, 5]\nprint(numbers[0])  # first one',
    js: 'let numbers = [1, 2, 3, 4, 5];\nconsole.log(numbers[0]); // first one',
    csharp: 'int[] numbers = { 1, 2, 3, 4, 5 };\nConsole.WriteLine(numbers[0]); // first one',
    java: 'int[] numbers = { 1, 2, 3, 4, 5 };\nSystem.out.println(numbers[0]); // first one',
  },
  loop: {
    c: 'for (int i = 0; i < 5; i++) {\n    printf("%d\\n", i);\n}',
    cpp: 'for (int i = 0; i < 5; i++) {\n    cout << i << endl;\n}',
    python: 'for i in range(5):\n    print(i)',
    js: 'for (let i = 0; i < 5; i++) {\n  console.log(i);\n}',
    csharp: 'for (int i = 0; i < 5; i++)\n{\n    Console.WriteLine(i);\n}',
    java: 'for (int i = 0; i < 5; i++) {\n    System.out.println(i);\n}',
  },
};

const ANSWERS = {
  hello: {
    en: 'Hi! I am Piraki. Write some code, press Run, and I will help with any mistakes. You can also ask me things like "explain my code".',
    tr: 'Merhaba! Ben Piraki. Biraz kod yaz, Çalıştır\'a bas, hatalarında sana yardım edeyim. Bana "kodumu açıkla" gibi şeyler de sorabilirsin.',
    fa: 'سلام! من پیرکی هستم. کد بنویس، اجرا را بزن، و من در اشتباه‌ها کمکت می‌کنم. می‌توانی چیزهایی مثل «کدم را توضیح بده» هم از من بپرسی.',
  },
  who: {
    en: "I am Piraki, Boolani's panda. Boolani was made by Javad Sediqi. I live right here in your browser, so I work even without internet. I find mistakes, explain them simply, and help you learn.",
    tr: "Ben Piraki, Boolani'nin pandasıyım. Boolani'yi Javad Sediqi yaptı. Tam burada, tarayıcında yaşıyorum; internet olmadan bile çalışırım. Hataları bulur, basitçe açıklar ve öğrenmene yardım ederim.",
    fa: 'من پیرکی هستم، پاندای Boolani. Boolani را جواد صدیقی ساخته است. همین‌جا در مرورگرت زندگی می‌کنم، پس حتی بدون اینترنت هم کار می‌کنم. اشتباه‌ها را پیدا می‌کنم، ساده توضیح می‌دهم و کمکت می‌کنم یاد بگیری.',
  },
  thanks: {
    en: 'Anytime! Keep going, you are doing great 💪',
    tr: 'Ne zaman istersen! Devam et, harika gidiyorsun 💪',
    fa: 'خواهش می‌کنم! ادامه بده، عالی پیش می‌روی 💪',
  },
  run: {
    en: 'Just press the big ▶ Run button (or Ctrl + Enter). No commands needed — the terminal opens by itself.',
    tr: 'Sadece büyük ▶ Çalıştır düğmesine bas (veya Ctrl + Enter). Komut gerekmez — terminal kendiliğinden açılır.',
    fa: 'فقط دکمهٔ بزرگ ▶ اجرا را بزن (یا Ctrl + Enter). هیچ دستوری لازم نیست — ترمینال خودش باز می‌شود.',
  },
  stop: {
    en: 'Press the ■ Stop button at the top. If your program runs forever, I stop it automatically after a few seconds.',
    tr: 'Üstteki ■ Durdur düğmesine bas. Programın sonsuza kadar çalışırsa birkaç saniye sonra onu otomatik durdururum.',
    fa: 'دکمهٔ ■ توقف را در بالا بزن. اگر برنامه‌ات تا ابد اجرا شود، بعد از چند ثانیه خودم متوقفش می‌کنم.',
  },
  'ui-lang': {
    en: 'Use the EN · TR · FA switch at the top right. Everything changes at once — even my explanations!',
    tr: 'Sağ üstteki EN · TR · FA düğmesini kullan. Her şey bir anda değişir — benim açıklamalarım bile!',
    fa: 'از کلید EN · TR · FA بالای صفحه استفاده کن. همه چیز یک‌باره عوض می‌شود — حتی توضیح‌های من!',
  },
  save: {
    en: 'Your code is saved automatically in this browser for each language. Close the tab and come back — it will still be here.',
    tr: 'Kodun her dil için bu tarayıcıda otomatik kaydedilir. Sekmeyi kapatıp geri gel — hâlâ burada olacak.',
    fa: 'کدت برای هر زبان به‌طور خودکار در همین مرورگر ذخیره می‌شود. تب را ببند و برگرد — هنوز اینجاست.',
  },
  csharp: {
    en: 'C# works here! It runs on Piraki\'s own C# engine, made for beginner programs: Console, variables, if, loops, arrays, List, Dictionary, methods and simple classes.',
    tr: 'C# burada çalışıyor! Piraki\'nin başlangıç programları için yapılmış kendi C# motoruyla çalışır: Console, değişkenler, if, döngüler, diziler, List, Dictionary, metotlar ve basit sınıflar.',
    fa: 'C# اینجا کار می‌کند! با موتور C#ِ خودِ پیرکی اجرا می‌شود که برای برنامه‌های مبتدی ساخته شده: Console، متغیرها، if، حلقه‌ها، آرایه، List، Dictionary، متدها و کلاس‌های ساده.',
  },
  semicolon: {
    en: 'In C, C++, C# and Java almost every line ends with ; — it means "this instruction is done". Lines like if (...) { or for (...) { do NOT get one. Python does not use ; at all.',
    tr: 'C, C++ ve C#\'ta neredeyse her satır ; ile biter — "bu komut bitti" demektir. if (...) { veya for (...) { gibi satırlara konmaz. Python ise ; kullanmaz.',
    fa: 'در C، C++ و C# تقریباً هر خط با ; تمام می‌شود — یعنی «این دستور تمام شد». خط‌هایی مثل if (...) { یا for (...) { نقطه‌ویرگول نمی‌گیرند. پایتون اصلاً ; ندارد.',
  },
  input: {
    en: 'To ask the user something in {lang}, use:',
    tr: '{lang} dilinde kullanıcıya bir şey sormak için:',
    fa: 'برای پرسیدن چیزی از کاربر در {lang}:',
    after: {
      en: 'When you press Run, the terminal will wait for you — just type the answer and press Enter.',
      tr: "Çalıştır'a bastığında terminal seni bekler — cevabı yaz ve Enter'a bas.",
      fa: 'وقتی اجرا را بزنی ترمینال منتظرت می‌ماند — فقط جواب را تایپ کن و Enter بزن.',
    },
  },
  print: {
    en: 'To show something in the terminal in {lang}:',
    tr: '{lang} dilinde terminalde bir şey göstermek için:',
    fa: 'برای نشان دادن چیزی در ترمینال در {lang}:',
  },
  if: {
    en: 'An if lets your program choose. Example in {lang}:',
    tr: 'if programının seçim yapmasını sağlar. {lang} örneği:',
    fa: 'if به برنامه‌ات اجازه می‌دهد انتخاب کند. مثال در {lang}:',
  },
  variable: {
    en: 'A variable is a named box that keeps a value. In {lang}:',
    tr: 'Değişken, bir değeri tutan isimli bir kutudur. {lang} dilinde:',
    fa: 'متغیر یک جعبهٔ اسم‌دار است که مقداری را نگه می‌دارد. در {lang}:',
  },
  array: {
    en: 'An array (list) keeps many values in a row. Positions start at 0! In {lang}:',
    tr: "Dizi (liste) birçok değeri sırayla tutar. Konumlar 0'dan başlar! {lang} dilinde:",
    fa: 'آرایه (لیست) چند مقدار را پشت سر هم نگه می‌دارد. شماره‌ها از ۰ شروع می‌شوند! در {lang}:',
  },
  loop: {
    en: 'A loop repeats code. Make sure something changes each round (like i++), or it never ends. In {lang}:',
    tr: 'Döngü kodu tekrarlar. Her turda bir şeyin değiştiğinden emin ol (i++ gibi), yoksa hiç bitmez. {lang} dilinde:',
    fa: 'حلقه کد را تکرار می‌کند. مطمئن شو در هر دور چیزی تغییر می‌کند (مثل i++)، وگرنه هیچ‌وقت تمام نمی‌شود. در {lang}:',
  },
  mistakesNone: {
    en: "I do not see any mistakes right now 🎉 Press Run and let's see what happens!",
    tr: "Şu an hiç hata görmüyorum 🎉 Çalıştır'a bas, bakalım ne olacak!",
    fa: 'الان هیچ اشتباهی نمی‌بینم 🎉 اجرا را بزن ببینیم چه می‌شود!',
  },
  unknown: {
    en: 'Hmm, I am a small offline panda and I did not understand that. I can explain your code, your mistakes, and how Boolani works. Try a button below!',
    tr: "Hmm, ben küçük, çevrimdışı bir pandayım ve bunu anlayamadım. Kodunu, hatalarını ve Boolani'nin nasıl çalıştığını açıklayabilirim. Aşağıdaki bir düğmeyi dene!",
    fa: 'هوم، من یک پاندای کوچولوی آفلاین هستم و این را نفهمیدم می‌توانم کدت، اشتباه‌هایت و طرز کار Boolani را توضیح بدهم. یکی از دکمه‌های پایین را امتحان کن!',
  },
};

const CHIPS = [
  { intent: 'explain-code', en: 'Explain my code', tr: 'Kodumu açıkla', fa: 'کدم را توضیح بده' },
  { intent: 'mistakes', en: 'My mistakes', tr: 'Hatalarım', fa: 'اشتباه‌هایم' },
  { intent: 'input', en: 'How do I ask for input?', tr: 'Nasıl girdi alırım?', fa: 'چطور ورودی بگیرم؟' },
  { intent: 'loop', en: 'Loops', tr: 'Döngüler', fa: 'حلقه‌ها' },
  { intent: 'ui-lang', en: 'Change language', tr: 'Dili değiştir', fa: 'تغییر زبان' },
];

const LANG_LABEL = { c: 'C', cpp: 'C++', python: 'Python', js: 'JavaScript', csharp: 'C#', java: 'Java' };

// A short tour of what the student's code does.
function codeTour(code, codeLang, ui) {
  const lines = code.split('\n');
  const find = (re) => lines.map((l, i) => (re.test(l.replace(/\/\/.*|#(?!include).*$/, '')) ? i + 1 : 0)).filter(Boolean);
  const pats = {
    input: { java: /\.(nextInt|nextLine|nextDouble|next|nextLong|nextBoolean)\s*\(/, csharp: /\bConsole\.Read(Line|Key)?\s*\(/, c: /\bscanf\s*\(|\bgets\s*\(|\bfgets\s*\(/, cpp: /\bcin\s*>>|\bgetline\s*\(|\bscanf\s*\(/, python: /\binput\s*\(/, js: /\bprompt\s*\(/ },
    output: { java: /\bSystem\.out\.(println|print|printf)\s*\(/, csharp: /\bConsole\.Write(Line)?\s*\(/, c: /\bprintf\s*\(|\bputs\s*\(/, cpp: /\bcout\s*<<|\bprintf\s*\(/, python: /\bprint\s*\(/, js: /\bconsole\.log\s*\(/ },
    loop: /\b(for|while)\b/,
    cond: /\bif\b/,
  };
  const inputs = find(pats.input[codeLang] || /$^/);
  const outputs = find(pats.output[codeLang] || /$^/);
  const loops = find(pats.loop);
  const conds = find(pats.cond);
  const L = (arr) =>
    arr
      .slice(0, 6)
      .map((n) => num(n, ui))
      .join(', ') + (arr.length > 6 ? '…' : '');
  const T = {
    en: {
      intro: `Here is what your ${LANG_LABEL[codeLang]} program does:`,
      in: (a) => `📥 Asks the user for input ${a.length} time(s) — line ${L(a)}`,
      out: (a) => `📤 Prints to the terminal on line ${L(a)}`,
      loop: (a) => `🔁 Repeats code with a loop — line ${L(a)}`,
      cond: (a) => `🔀 Makes a decision with if — line ${L(a)}`,
      none: 'It does not print anything yet. Try adding an output line!',
      end: 'Press ▶ Run to watch it happen.',
    },
    tr: {
      intro: `${LANG_LABEL[codeLang]} programın şunları yapıyor:`,
      in: (a) => `📥 Kullanıcıdan ${num(a.length, ui)} kez girdi istiyor — satır ${L(a)}`,
      out: (a) => `📤 Terminale yazdırıyor — satır ${L(a)}`,
      loop: (a) => `🔁 Bir döngüyle kodu tekrarlıyor — satır ${L(a)}`,
      cond: (a) => `🔀 if ile karar veriyor — satır ${L(a)}`,
      none: 'Henüz hiçbir şey yazdırmıyor. Bir çıktı satırı eklemeyi dene!',
      end: "Olanları görmek için ▶ Çalıştır'a bas.",
    },
    fa: {
      intro: `برنامهٔ ${LANG_LABEL[codeLang]} تو این کارها را می‌کند:`,
      in: (a) => `📥 ${num(a.length, ui)} بار از کاربر ورودی می‌گیرد — خط ${L(a)}`,
      out: (a) => `📤 در ترمینال چاپ می‌کند — خط ${L(a)}`,
      loop: (a) => `🔁 با یک حلقه کد را تکرار می‌کند — خط ${L(a)}`,
      cond: (a) => `🔀 با if تصمیم می‌گیرد — خط ${L(a)}`,
      none: 'هنوز چیزی چاپ نمی‌کند. یک خط خروجی اضافه کن!',
      end: 'برای دیدنش ▶ اجرا را بزن.',
    },
  }[ui];
  const parts = [];
  if (inputs.length) parts.push(T.in(inputs));
  if (outputs.length) parts.push(T.out(outputs));
  else parts.push(T.none);
  if (loops.length) parts.push(T.loop(loops));
  if (conds.length) parts.push(T.cond(conds));
  return `<p>${T.intro}</p><ul>${parts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul><p class="muted">${T.end}</p>`;
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

// ---------------- The panel ----------------
export function createBoo(root, { getUi, getCodeLang, getCode, getLine, applyFix, reveal }) {
  const fab = document.createElement('button');
  fab.className = 'boo-fab';
  fab.innerHTML = `${BEAR_SVG}<span class="boo-badge" hidden></span>`;
  root.appendChild(fab);

  const panel = document.createElement('section');
  panel.className = 'boo-panel';
  panel.innerHTML = `
    <header class="boo-head">
      <div class="boo-avatar">${BEAR_SVG}</div>
      <div><div class="boo-name"></div><div class="boo-sub"></div></div>
      <button class="icon-btn boo-close" aria-label="close">✕</button>
    </header>
    <div class="boo-msgs"></div>
    <div class="boo-chips"></div>
    <form class="boo-form"><input class="boo-text" autocomplete="off"><button class="boo-send" type="submit">➤</button></form>`;
  root.appendChild(panel);

  const msgsEl = panel.querySelector('.boo-msgs');
  const chipsEl = panel.querySelector('.boo-chips');
  const form = panel.querySelector('.boo-form');
  const input = panel.querySelector('.boo-text');

  let problems = [];
  let messages = [{ type: 'talk', intent: 'hello', v: 0 }];
  let isOpen = false;

  function open() {
    isOpen = true;
    panel.classList.add('open');
    fab.classList.add('active');
    render();
  }
  function close() {
    isOpen = false;
    panel.classList.remove('open');
    fab.classList.remove('active');
  }
  fab.onclick = () => (isOpen ? close() : open());
  panel.querySelector('.boo-close').onclick = close;

  form.onsubmit = (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    if (busy) return;
    messages.push({ type: 'user', text });
    // Piraki answers in the language you write in (English, Turkish or Persian).
    const lang = detectLang(text, getUi());
    const intent = wantsMore(text) && lastIntent && TALK[lastIntent] ? lastIntent : understand(text).intent;
    think(text, () => respond(intent, lang, true));
  };

  // Piraki "thinks" before answering: • • • — a longer question gets a longer think.
  let busy = false;
  function think(text, then) {
    busy = true;
    form.classList.add('busy');
    messages.push({ type: 'thinking' });
    render();
    const ms = Math.min(3600, 700 + String(text).length * 24 + Math.random() * 350);
    setTimeout(() => {
      messages = messages.filter((m) => m.type !== 'thinking');
      busy = false;
      form.classList.remove('busy');
      then();
    }, ms);
  }
  let chat = 0;
  const pick = (list, ui) => { const l = list[ui] || list.en; return l[chat % l.length]; };

  const turns = {}; // how many times each talk answer was used (to vary the reply)
  let lastIntent = null;
  function respond(intent, lang = null, asked = false) {
    lastIntent = intent;
    const before = messages.length;
    if (intent === 'mistakes') {
      if (problems.length) messages.push({ type: 'problem', index: 0 });
      else messages.push({ type: 'answer', intent: 'mistakesNone', lang });
    } else if (intent === 'explain-code') {
      messages.push({ type: 'tour', lang });
    } else if (ANSWERS[intent] && !TALK[intent]) {
      messages.push({ type: 'answer', intent, lang });
    } else {
      const k = TALK[intent] ? intent : 'unknown';
      turns[k] = (turns[k] || 0) + 1;
      messages.push({ type: 'talk', intent: k, v: turns[k] - 1, lang });
    }
    // Talk like a person: a short opening, and an invitation to keep going.
    const m = messages[before];
    if (asked && m && m.type !== 'talk') {
      const L = lang || getUi();
      chat++;
      m.lead = pick(m.type === 'problem' ? LEAD_MISTAKE : m.type === 'tour' ? LEAD_TOUR : LEAD, L);
      if (m.type === 'answer' && intent !== 'mistakesNone') m.follow = pick(FOLLOW, L);
    }
    render();
  }

  function answerHtml(intent, ui) {
    const a = ANSWERS[intent];
    if (!a) return `<p>${esc((TALK.unknown[ui] || TALK.unknown.en)[0])}</p>`;
    const codeLang = getCodeLang();
    let html = `<p>${esc((a[ui] || a.en).replace('{lang}', LANG_LABEL[codeLang]))}</p>`;
    const snipKey = intent;
    if (SNIPPETS[snipKey] && SNIPPETS[snipKey][codeLang]) html += `<pre class="boo-code" dir="ltr">${esc(SNIPPETS[snipKey][codeLang])}</pre>`;
    if (a.after) html += `<p>${esc(a.after[ui] || a.after.en)}</p>`;
    return html;
  }

  function problemHtml(index, ui) {
    const p = problems[index];
    if (!p) return `<p>${esc(ANSWERS.mistakesNone[ui])}</p>`;
    const ex = explain(p, ui);
    const kind = p.severity === 'warning' ? 'warn' : 'err';
    const lineText = getLine(p.line);
    // Two small boxes: "Wrong" (the line as written, mistake in red) and "Right" (the fixed line, fix in green).
    let codeLine = '';
    if (lineText) {
      const trim = lineText.length - lineText.trimStart().length; // drop the indentation, it only takes space
      const fix = p.fix && p.fix.line === p.line && p.fix.endLine === p.line ? p.fix : null;
      let c0 = Math.max(0, (fix ? fix.col : p.col) - 1);
      let c1 = Math.max(c0, (fix ? fix.endCol : p.endCol || p.col + 1) - 1);
      const lineNo = `<span class="ln">${num(p.line, 'en')}</span>`;
      const cut = (a, b) => esc(lineText.slice(Math.max(trim, a), b));
      // A missing piece has nothing to color, so mark the character just before it.
      let wc0 = c0, wc1 = c1;
      if (wc1 === wc0) { if (wc0 > trim) wc0 -= 1; else wc1 += 1; }
      const wrong = `${cut(0, wc0)}<span class="mini-bad">${cut(wc0, wc1) || '&nbsp;'}</span>${cut(wc1, lineText.length)}`;
      codeLine = `<div class="fixbox bad"><div class="fixbox-label">✖ ${t(ui, 'wrongLabel')}</div><pre class="boo-code line" dir="ltr">${lineNo}${wrong}</pre></div>`;
      if (fix) {
        const removedOnly = !fix.text;
        const right = removedOnly
          ? `${cut(0, c0)}${cut(c1, lineText.length)}`
          : `${cut(0, c0)}<span class="mini-good">${esc(fix.text)}</span>${cut(c1, lineText.length)}`;
        codeLine += `<div class="fixbox good"><div class="fixbox-label">✔ ${t(ui, 'rightLabel')}</div><pre class="boo-code line" dir="ltr">${lineNo}${right}</pre></div>`;
      }
    }
    const nav =
      problems.length > 1
        ? `<div class="boo-nav"><button data-nav="${index - 1}" ${index === 0 ? 'disabled' : ''}>‹ ${t(ui, 'prevMistake')}</button><span>${num(index + 1, ui)} / ${num(problems.length, ui)}</span><button data-nav="${index + 1}" ${index >= problems.length - 1 ? 'disabled' : ''}>${t(ui, 'nextMistake')} ›</button></div>`
        : '';
    return `
      <div class="pcard ${kind}">
        <div class="pcard-top"><span class="pill ${kind}">${t(ui, kind === 'warn' ? 'warning' : 'error')}</span><button class="pill line-pill" data-reveal="${index}">${t(ui, 'lineN', { n: p.line })}</button></div>
        <h4>${esc(ex.title)}</h4>
        ${codeLine}
        <p><b>${t(ui, 'whyHappens')}:</b> ${esc(ex.why)}</p>
        <p><b>${t(ui, 'howFix')}:</b> ${esc(ex.fix)}</p>
        ${p.fix ? `<button class="btn-fix" data-fix="${index}">✨ ${t(ui, 'showFix')}</button>` : ''}
        ${nav}
      </div>`;
  }

  function render() {
    const ui = getUi();
    panel.querySelector('.boo-name').textContent = t(ui, 'booName');
    panel.querySelector('.boo-sub').textContent = t(ui, 'booSub');
    input.placeholder = t(ui, 'askBoo');
    chipsEl.innerHTML = CHIPS.map((c) => `<button data-intent="${c.intent}">${esc(c[ui] || c.en)}</button>`).join('');
    msgsEl.innerHTML = messages
      .slice(-30)
      .map((m) => {
        if (m.type === 'user') return `<div class="msg user" dir="auto">${esc(m.text)}</div>`;
        if (m.type === 'thinking') return `<div class="msg boo thinking"><div class="msg-av">${BEAR_SVG}</div><div class="msg-body" aria-label="Piraki is thinking"><i></i><i></i><i></i></div></div>`;
        let body = '';
        const L = m.lang || ui;
        if (m.type === 'answer') body = answerHtml(m.intent, L);
        else if (m.type === 'talk') {
          const list = TALK[m.intent][L] || TALK[m.intent].en;
          body = `<p>${esc(list[m.v % list.length])}</p>`;
        }
        else if (m.type === 'problem') body = problemHtml(m.index, ui);
        else if (m.type === 'tour') body = codeTour(getCode(), getCodeLang(), L);
        else if (m.type === 'note') body = `<p>${esc(t(ui, m.key))}</p>`;
        if (m.lead) body = `<p class="lead">${esc(m.lead)}</p>` + body;
        if (m.follow) body += `<p class="follow">${esc(m.follow)}</p>`;
        return `<div class="msg boo"><div class="msg-av">${BEAR_SVG}</div><div class="msg-body" dir="auto">${body}</div></div>`;
      })
      .join('');
    // Show a mistake card from its top (so the Wrong/Right boxes are visible); otherwise scroll to the newest message.
    const last = msgsEl.lastElementChild;
    const lastMsg = messages[messages.length - 1];
    if (last && lastMsg && lastMsg.type === 'problem') msgsEl.scrollTop = last.offsetTop - msgsEl.offsetTop - 8;
    else msgsEl.scrollTop = msgsEl.scrollHeight;
    // badge
    const badge = fab.querySelector('.boo-badge');
    const errs = problems.length;
    badge.hidden = errs === 0;
    badge.textContent = num(errs, ui);
    fab.classList.toggle(
      'alert',
      problems.some((p) => p.severity === 'error'),
    );
  }

  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.intent) {
      if (busy) return;
      messages.push({ type: 'user', text: b.textContent });
      think(b.textContent, () => respond(b.dataset.intent, null, true));
    } else if (b.dataset.nav !== undefined) {
      showProblem(+b.dataset.nav);
    } else if (b.dataset.reveal !== undefined) {
      const p = problems[+b.dataset.reveal];
      if (p) reveal(p);
    } else if (b.dataset.fix !== undefined) {
      const p = problems[+b.dataset.fix];
      if (p && applyFix(p)) {
        messages.push({ type: 'note', key: 'fixApplied' });
        render();
      }
    }
  });

  function showProblem(index) {
    if (!problems[index]) return;
    // Replace the last problem card instead of stacking many.
    const last = messages[messages.length - 1];
    if (last && last.type === 'problem') last.index = index;
    else messages.push({ type: 'problem', index });
    reveal(problems[index]);
    open();
  }

  return {
    open,
    close,
    render,
    showProblem,
    setProblems(list) {
      problems = list;
      // Cards pointing at problems that no longer exist become a "no mistakes" note.
      messages = messages.map((m) => (m.type === 'problem' && !problems[m.index] ? { type: 'answer', intent: 'mistakesNone' } : m));
      render();
    },
    get isOpen() {
      return isOpen;
    },
  };
}
