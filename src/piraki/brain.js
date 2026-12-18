// Piraki's brain: understands what the student types (English, Turkish or Persian)
// and picks a friendly answer. It runs fully offline.
//
// How it works:
//  1. normalize the text (lowercase, remove punctuation, fix Persian letters)
//  2. guess the language the student is writing in
//  3. score every "intent" by its key phrases (also forgiving small typos
//     and Turkish word endings like "döngüler" -> "döngü")
//  4. the best intent wins; answers have several versions so Piraki doesn't repeat itself

export function normalize(text) {
  return (
    ' ' +
    String(text)
      .toLowerCase()
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/[\u064B-\u065F]/g, '')
      .replace(/\u200c/g, ' ')
      .replace(/[?!.,;:()"'«»؟،…*~`]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() +
    ' '
  );
}

const TR_WORDS = /\b(merhaba|selam|nasılsın|nasilsin|naber|ne|neden|nasıl|nasil|teşekkür|tesekkur|sağol|sagol|kod|kodum|bir|ben|sen|mi|mı|mu|mü|var|yok|evet|hayır|hayir|tamam|değil|degil|için|icin|bana|beni|seni|şaka|saka|güzel|guzel|kim|kaç|kac|hangi|iyi|yoruldum|geceler|günaydın|gunaydin|nasıl|tatlısın|abi|kanka)\b/;
const EN_WORDS = /\b(the|is|are|what|how|who|why|you|your|my|me|i|a|an|do|does|can|please|hello|hi|thanks|tell|code|joke)\b/;

export function detectLang(text, ui) {
  if (/[\u0600-\u06FF]/.test(text)) return 'fa';
  const s = text.toLowerCase();
  if (/[çğışöüİ]/.test(s) || TR_WORDS.test(s)) return 'tr';
  if (EN_WORDS.test(s)) return 'en';
  return ui;
}

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// Each intent: key phrases in any language. Longer, more specific phrases score higher.
export const INTENTS = [
  // ---- about the student's code / the website
  { id: 'explain-code', keys: ['explain my code', 'what does my code', 'my code do', 'explain code', 'explain this code', 'read my code', 'kodum ne', 'kodumu açıkla', 'kodumu acikla', 'kodu açıkla', 'kodum ne yapıyor', 'کدم چه', 'کدم را توضیح', 'کدمو توضیح', 'کد من چکار', 'کدم چی کار'] },
  { id: 'mistakes', keys: ['mistake', 'mistakes', 'error', 'errors', 'wrong', 'bug in my', 'red box', 'what is wrong', 'whats wrong', 'not working', 'doesnt work', 'does not work', 'hata', 'hatam', 'hatalarım', 'yanlış', 'yanlis', 'çalışmıyor', 'calismiyor', 'kırmızı', 'اشتباه', 'خطا', 'ارور', 'کار نمیکنه', 'کار نمی کند', 'قرمز'] },
  { id: 'input', keys: ['input', 'scanf', 'cin', 'readline', 'prompt', 'ask the user', 'read a number', 'take input', 'get input', 'user input', 'girdi', 'kullanıcıdan', 'kullanicidan', 'klavyeden', 'ورودی', 'از کاربر', 'بگیرم'] },
  { id: 'print', keys: ['print', 'printf', 'cout', 'console log', 'writeline', 'output', 'show text', 'display', 'yazdır', 'yazdir', 'ekrana', 'çıktı', 'cikti', 'چاپ', 'خروجی', 'نمایش'] },
  { id: 'loop', keys: ['loop', 'loops', 'for loop', 'while loop', 'never ends', 'never stops', 'infinite', 'döngü', 'dongu', 'sonsuz', 'bitmiyor', 'حلقه', 'تکرار', 'تمام نمیشه', 'بی نهایت'] },
  { id: 'if', keys: ['if else', 'if statement', 'condition', 'conditions', 'koşul', 'kosul', 'if nedir', 'شرط', 'شرطی'] },
  { id: 'variable', keys: ['variable', 'variables', 'what is int', 'değişken', 'degisken', 'متغیر'] },
  { id: 'array', keys: ['array', 'arrays', 'list', 'lists', 'dizi', 'diziler', 'liste', 'آرایه', 'لیست'] },
  { id: 'function', keys: ['function', 'functions', 'method', 'methods', 'fonksiyon', 'metot', 'metod', 'تابع', 'متد'] },
  { id: 'string', keys: ['string', 'strings', 'text in code', 'metin nedir', 'رشته'] },
  { id: 'bug', keys: ['what is a bug', 'what is bug', 'debug', 'debugging', 'bug nedir', 'باگ چیه', 'باگ'] },
  { id: 'compiler', keys: ['compiler', 'compile', 'compiling', 'derleyici', 'derlemek', 'derleme', 'کامپایلر', 'کامپایل'] },
  { id: 'programming', keys: ['what is programming', 'what is coding', 'how to start coding', 'how do i learn', 'learn programming', 'learn coding', 'programlama nedir', 'kodlama nedir', 'nasıl öğrenirim', 'nasil ogrenirim', 'برنامه نویسی چیه', 'برنامه نویسی چیست', 'چطور یاد بگیرم', 'یاد بگیرم'] },
  { id: 'semicolon', keys: ['semicolon', 'noktalı virgül', 'noktali virgul', 'نقطه ویرگول'] },
  { id: 'run', keys: ['how to run', 'how do i run', 'how can i run', 'run my code', 'run button', 'nasıl çalıştırırım', 'nasil calistiririm', 'çalıştır', 'چطور اجرا', 'اجرا کنم', 'ران'] },
  { id: 'stop', keys: ['how to stop', 'stop my program', 'stop the program', 'durdur', 'durdurmak', 'متوقف', 'توقف'] },
  { id: 'ui-lang', keys: ['change language', 'website language', 'switch language', 'in turkish', 'in persian', 'in english', 'dili değiştir', 'dili degistir', 'türkçe', 'turkce', 'farsça', 'ingilizce', 'تغییر زبان', 'زبان سایت', 'فارسی', 'ترکی', 'انگلیسی'] },
  { id: 'save', keys: ['save', 'saved', 'lost my code', 'my code is gone', 'kaydet', 'kayıt', 'kayboldu', 'ذخیره', 'گم شد', 'پاک شد'] },
  { id: 'csharp', keys: ['c sharp', 'csharp', 'c#'] },
  { id: 'languages', keys: ['which language should i learn', 'best language', 'favorite language', 'favourite language', 'which language', 'hangi dil', 'en iyi dil', 'en sevdiğin dil', 'کدام زبان', 'کدوم زبان', 'بهترین زبان', 'زبان مورد علاقه'] },

  // ---- conversation
  { id: 'hello', weak: true, keys: ['hi', 'hello', 'hey', 'hiya', 'yo', 'salam', 'selam', 'slm', 'merhaba', 'mrb', 'sa', 'good morning', 'good evening', 'günaydın', 'gunaydin', 'iyi akşamlar', 'سلام', 'درود', 'صبح بخیر', 'عصر بخیر'] },
  { id: 'how-are-you', weak: true, keys: ['how are you', 'how r u', 'how are u', 'hows it going', 'how is it going', 'whats up', 'what is up', 'sup', 'how do you feel', 'nasılsın', 'nasilsin', 'naber', 'ne haber', 'iyi misin', 'napıyorsun', 'napiyorsun', 'چطوری', 'خوبی', 'حالت چطوره', 'حالت خوبه', 'چه خبر', 'چه میکنی'] },
  { id: 'im-fine', weak: true, keys: ['im fine', 'i am fine', 'im good', 'i am good', 'im ok', 'i am ok', 'not bad', 'iyiyim', 'ben de iyiyim', 'fena değil', 'fena degil', 'خوبم', 'منم خوبم', 'بد نیستم'] },
  { id: 'name', keys: ['your name', 'who are you', 'what are you', 'adın ne', 'adin ne', 'ismin ne', 'sen kimsin', 'kimsin', 'اسمت چیه', 'اسم تو', 'تو کی هستی', 'کی هستی'] },
  { id: 'creator', keys: ['who made you', 'who created you', 'who built you', 'who made boolani', 'who created boolani', 'your creator', 'your developer', 'your boss', 'seni kim yaptı', 'seni kim yapti', 'kim yaptı', 'yapımcın', 'patronun', 'کی تو را ساخته', 'کی ساختت', 'سازنده', 'رئیست', 'کی درستت کرده'] },
  { id: 'can-do', weak: true, keys: ['what can you do', 'help', 'help me', 'how can you help', 'ne yapabilirsin', 'yardım', 'yardim', 'yardım et', 'چه کار میتونی', 'چکار میتونی', 'کمک', 'کمکم کن'] },
  { id: 'ai', keys: ['are you ai', 'are you an ai', 'are you a robot', 'are you real', 'are you human', 'are you chatgpt', 'yapay zeka mısın', 'yapay zeka misin', 'robot musun', 'gerçek misin', 'insan mısın', 'هوش مصنوعی', 'ربات', 'آدمی', 'واقعی هستی'] },
  { id: 'age', keys: ['how old are you', 'your age', 'kaç yaşındasın', 'kac yasindasin', 'yaşın kaç', 'چند سالته', 'سنت چنده'] },
  { id: 'home', keys: ['where do you live', 'where are you from', 'nerede yaşıyorsun', 'nerelisin', 'کجا زندگی', 'اهل کجایی'] },
  { id: 'food', keys: ['what do you eat', 'favorite food', 'are you hungry', 'bamboo', 'ne yersin', 'en sevdiğin yemek', 'aç mısın', 'چی میخوری', 'غذای مورد علاقه', 'گرسنه', 'بامبو'] },
  { id: 'joke', keys: ['joke', 'jokes', 'tell me a joke', 'make me laugh', 'something funny', 'funny', 'şaka', 'saka', 'fıkra', 'fikra', 'güldür', 'komik', 'جوک', 'بخندون', 'لطیفه', 'خنده دار'] },
  { id: 'cheer', weak: true, keys: ['tired', 'sad', 'bored', 'stuck', 'hard', 'difficult', 'i give up', 'i cant', 'i can not', 'i hate coding', 'confused', 'stressed', 'yoruldum', 'sıkıldım', 'sikildim', 'zor', 'üzgünüm', 'yapamıyorum', 'yapamiyorum', 'pes', 'anlamıyorum', 'anlamiyorum', 'خسته', 'سخته', 'ناراحت', 'نمیتونم', 'نمی تونم', 'حوصله', 'گیج', 'نمیفهمم'] },
  { id: 'proud', keys: ['i did it', 'it works', 'it worked', 'yay', 'finally', 'success', 'başardım', 'basardim', 'çalıştı', 'calisti', 'oldu', 'yaşasın', 'yasasin', 'تونستم', 'کار کرد', 'ایول', 'درست شد'] },
  { id: 'compliment', weak: true, keys: ['you are cute', 'youre cute', 'cute', 'i love you', 'love you', 'you are the best', 'youre the best', 'good job', 'you are smart', 'nice', 'cool', 'tatlısın', 'tatlisin', 'seni seviyorum', 'harikasın', 'harikasin', 'aferin', 'süpersin', 'دوستت دارم', 'بامزه', 'نازی', 'عالی هستی', 'باهوشی', 'گلی'] },
  { id: 'thanks', weak: true, keys: ['thanks', 'thank you', 'thank u', 'thx', 'ty', 'teşekkür', 'tesekkur', 'teşekkürler', 'sağol', 'sagol', 'sağ ol', 'eyvallah', 'mersi', 'مرسی', 'ممنون', 'تشکر', 'دمت گرم', 'مچکرم'] },
  { id: 'bye', weak: true, keys: ['bye', 'goodbye', 'see you', 'good night', 'gn', 'hoşça kal', 'hosca kal', 'görüşürüz', 'gorusuruz', 'iyi geceler', 'bay bay', 'خداحافظ', 'شب بخیر', 'فعلا', 'بای'] },
  { id: 'yes', weak: true, keys: ['yes', 'yeah', 'yep', 'ok', 'okay', 'sure', 'evet', 'tamam', 'olur', 'peki', 'آره', 'باشه', 'اوکی', 'بله'] },
  { id: 'no', weak: true, keys: ['no', 'nope', 'nah', 'hayır', 'hayir', 'yok', 'نه', 'نخیر'] },
];

const MORE = ['another', 'one more', 'more', 'again', 'bir tane daha', 'başka', 'baska', 'daha', 'یکی دیگه', 'یه دونه دیگه', 'دوباره', 'بیشتر'];

// Score the text against every intent; returns { intent, score }.
export function understand(text) {
  const s = normalize(text);
  const words = s.trim().split(' ');
  let best = 'unknown', bestScore = 0, bestStrong = null, bestStrongScore = 0;
  for (const it of INTENTS) {
    let score = 0;
    for (const raw of it.keys) {
      const k = normalize(raw).trim();
      if (!k) continue;
      const persian = /[\u0600-\u06FF]/.test(k);
      if (persian ? s.includes(k) : s.includes(' ' + k + ' ')) { score += k.length + 2; continue; }
      if (!k.includes(' ') && k.length >= 4) {
        // Turkish endings (döngüler, hatalarım) and small typos (thnks, helo)
        if (words.some((w) => w.length > k.length && w.startsWith(k))) score += k.length;
        else if (k.length >= 5 && words.some((w) => editDistance(w, k) === 1)) score += k.length * 0.5;
      }
    }
    if (score > bestScore) { best = it.id; bestScore = score; }
    if (!it.weak && score > bestStrongScore) { bestStrong = it.id; bestStrongScore = score; }
  }
  // A real topic ("help me with my loop") beats small talk ("help me").
  if (bestStrong && bestStrongScore >= 4) return { intent: bestStrong, score: bestStrongScore };
  return { intent: bestScore >= 2.5 ? best : 'unknown', score: bestScore };
}

export function wantsMore(text) {
  const s = normalize(text);
  return MORE.some((m) => s.includes(' ' + normalize(m).trim() + ' ') || (/[\u0600-\u06FF]/.test(m) && s.includes(m)));
}

// ---------------------------------------------------------------- answers
// Several versions per language; Piraki picks the next one each time.
export const TALK = {
  hello: {
    en: ['Hi there! 👋 I\'m Piraki. Want to write some code together?', 'Hello hello! 🐼 Ready to code? Press Run whenever you want and I\'ll watch for mistakes.', 'Hey! Nice to see you. What are we building today?'],
    tr: ['Merhaba! 👋 Ben Piraki. Birlikte biraz kod yazalım mı?', 'Selam selam! 🐼 Kodlamaya hazır mısın? Ne zaman istersen Çalıştır\'a bas, hataları ben izlerim.', 'Hey! Seni görmek güzel. Bugün ne yapıyoruz?'],
    fa: ['سلام! 👋 من پیرکی هستم. بیا با هم کمی کد بنویسیم؟', 'سلام سلام! 🐼 آماده‌ای کد بزنیم؟ هر وقت خواستی اجرا رو بزن، من حواسم به اشتباه‌ها هست.', 'سلام! خوشحالم می‌بینمت. امروز چی می‌سازیم؟'],
  },
  'how-are-you': {
    en: ['I\'m great, thanks for asking! 🐼 I just ate some bamboo and fixed a few semicolons. How about you?', 'Feeling bouncy and ready to catch bugs! How are you doing?', 'All good here in your browser. How is your coding going?'],
    tr: ['Harikayım, sorduğun için teşekkürler! 🐼 Az önce biraz bambu yedim ve birkaç noktalı virgül düzelttim. Sen nasılsın?', 'Enerjim yerinde, böcek (bug) yakalamaya hazırım! Sen nasılsın?', 'Burada, tarayıcında her şey yolunda. Kodlama nasıl gidiyor?'],
    fa: ['عالی‌ام، مرسی که پرسیدی! 🐼 همین الان کمی بامبو خوردم و چندتا نقطه‌ویرگول درست کردم. تو چطوری؟', 'پرانرژی‌ام و آماده‌ی گرفتن باگ‌ها! تو چطوری؟', 'اینجا توی مرورگرت همه چیز خوبه. کدنویسی چطور پیش میره؟'],
  },
  'im-fine': {
    en: ['Glad to hear that! 😊 Let\'s write something cool.', 'Nice! A happy coder writes fewer bugs. 🐼'],
    tr: ['Buna sevindim! 😊 Hadi havalı bir şey yazalım.', 'Süper! Mutlu bir kodcu daha az hata yapar. 🐼'],
    fa: ['خوشحالم! 😊 بیا یه چیز باحال بنویسیم.', 'عالیه! برنامه‌نویس خوشحال کمتر باگ می‌سازه. 🐼'],
  },
  name: {
    en: ['I\'m Piraki 🐼 — Boolani\'s coding panda. I find mistakes in your code and explain them in simple words.'],
    tr: ['Ben Piraki 🐼 — Boolani\'nin kodlama pandası. Kodundaki hataları bulur ve basit kelimelerle açıklarım.'],
    fa: ['من پیرکی هستم 🐼 — پاندای کدنویس Boolani. اشتباه‌های کدت را پیدا می‌کنم و با کلمه‌های ساده توضیح می‌دهم.'],
  },
  creator: {
    en: ['Boolani and I were made by Javad Sediqi. He is my boss! 😎', 'My creator is Javad Sediqi. He built Boolani so learning to code would be easier for everyone.'],
    tr: ['Boolani\'yi ve beni Javad Sediqi yaptı. O benim patronum! 😎', 'Beni yapan Javad Sediqi. Boolani\'yi herkes için kodlamayı kolaylaştırmak için yaptı.'],
    fa: ['Boolani و من را جواد صدیقی ساخته. او رئیس من است! 😎', 'سازنده‌ی من جواد صدیقی است. او Boolani را ساخت تا یادگیری برنامه‌نویسی برای همه راحت‌تر باشد.'],
  },
  'can-do': {
    en: ['I can: 🔍 find mistakes and explain them, ✨ show you the fix, 📖 explain what your code does, and 💡 answer questions about loops, input, printing, variables and more. Just ask!'],
    tr: ['Şunları yapabilirim: 🔍 hataları bulup açıklamak, ✨ düzeltmeyi göstermek, 📖 kodunun ne yaptığını anlatmak ve 💡 döngüler, girdi, yazdırma, değişkenler gibi konulardaki sorularını cevaplamak. Sor yeter!'],
    fa: ['می‌توانم: 🔍 اشتباه‌ها را پیدا و توضیح بدهم، ✨ راه درستش را نشانت بدهم، 📖 بگویم کدت چه کار می‌کند و 💡 به سوال‌هایت درباره‌ی حلقه، ورودی، چاپ، متغیر و غیره جواب بدهم. فقط بپرس!'],
  },
  ai: {
    en: ['I\'m a small offline panda brain 🐼 — not a big AI. I live inside Boolani and I\'m really good at one thing: helping beginners with their code.'],
    tr: ['Ben küçük, çevrimdışı bir panda beyniyim 🐼 — büyük bir yapay zeka değilim. Boolani\'nin içinde yaşıyorum ve tek bir şeyde çok iyiyim: yeni başlayanlara kodlarında yardım etmek.'],
    fa: ['من یک مغز پاندای کوچولوی آفلاین هستم 🐼 — هوش مصنوعی بزرگ نیستم. داخل Boolani زندگی می‌کنم و توی یک کار خیلی خوبم: کمک به تازه‌کارها در کدشان.'],
  },
  age: {
    en: ['I was born on the same day as Boolani, so I\'m still a baby panda! 🍼🐼'],
    tr: ['Boolani ile aynı gün doğdum, yani hâlâ bebek bir pandayım! 🍼🐼'],
    fa: ['من همان روزی به دنیا آمدم که Boolani ساخته شد، پس هنوز یک بچه‌پاندا هستم! 🍼🐼'],
  },
  home: {
    en: ['I live right here in your browser, between the editor and the terminal. Cozy! 🏠'],
    tr: ['Tam burada, tarayıcında, editör ile terminalin arasında yaşıyorum. Çok rahat! 🏠'],
    fa: ['همین‌جا توی مرورگرت زندگی می‌کنم، بین ویرایشگر و ترمینال. خیلی دنجه! 🏠'],
  },
  food: {
    en: ['Bamboo, of course! 🎋 And sometimes I snack on missing semicolons.', 'I eat bamboo and bugs. Code bugs only! 🐛'],
    tr: ['Tabii ki bambu! 🎋 Bazen de eksik noktalı virgülleri atıştırırım.', 'Bambu ve böcek yerim. Sadece kod böcekleri! 🐛'],
    fa: ['معلومه، بامبو! 🎋 بعضی وقت‌ها هم نقطه‌ویرگول‌های جاافتاده را می‌خورم.', 'بامبو و باگ می‌خورم. فقط باگ‌های کد! 🐛'],
  },
  joke: {
    en: ['Why do programmers prefer dark mode? Because light attracts bugs! 🐛😄', 'Why did the C program break up with Python? It needed more space… and semicolons. 😆', 'A programmer\'s favorite place? The Foo Bar. 🍹', 'How many programmers does it take to change a light bulb? None — that\'s a hardware problem! 💡', 'I told my code a joke… it didn\'t compile the punchline. 🐼'],
    tr: ['Programcılar neden karanlık modu sever? Çünkü ışık böcekleri (bug) çeker! 🐛😄', 'Bir ampulü değiştirmek için kaç programcı gerekir? Hiç — o bir donanım sorunu! 💡', 'Koduma bir fıkra anlattım… ama espriyi derleyemedi. 🐼', 'C programı neden Python\'dan ayrıldı? Daha fazla alana… ve noktalı virgüle ihtiyacı vardı. 😆'],
    fa: ['چرا برنامه‌نویس‌ها حالت تاریک را دوست دارند؟ چون نور حشره (باگ) جذب می‌کند! 🐛😄', 'برای عوض کردن یک لامپ چند برنامه‌نویس لازم است؟ هیچ‌کدام — این مشکل سخت‌افزاری است! 💡', 'برای کدم یک جوک تعریف کردم… ولی نتوانست جوک را کامپایل کند. 🐼', 'چرا برنامه‌ی C از پایتون جدا شد؟ چون فضای بیشتری می‌خواست… و نقطه‌ویرگول! 😆'],
  },
  cheer: {
    en: ['Hey, it\'s okay. Every programmer gets stuck — even the experts. Take a breath, then let\'s look at one small piece at a time. 💪', 'Coding is hard at first, and that\'s normal. Every mistake you fix makes you stronger. Want me to check your code?', 'Take a short break, drink some water, and come back. I\'ll be right here. 🐼'],
    tr: ['Hey, sorun değil. Her programcı takılır — uzmanlar bile. Derin bir nefes al, sonra her seferinde küçük bir parçaya bakalım. 💪', 'Kodlama başta zordur ve bu normal. Düzelttiğin her hata seni güçlendirir. Kodunu kontrol etmemi ister misin?', 'Kısa bir mola ver, biraz su iç ve geri gel. Ben burada olacağım. 🐼'],
    fa: ['اشکالی ندارد. همه‌ی برنامه‌نویس‌ها گیر می‌کنند — حتی حرفه‌ای‌ها. یک نفس عمیق بکش، بعد قدم به قدم با هم نگاه می‌کنیم. 💪', 'برنامه‌نویسی اولش سخت است و این طبیعی است. هر اشتباهی که درست می‌کنی قوی‌ترت می‌کند. می‌خواهی کدت را بررسی کنم؟', 'یک استراحت کوتاه کن، کمی آب بخور و برگرد. من همین‌جا هستم. 🐼'],
  },
  proud: {
    en: ['YESSS! 🎉 Great job! I knew you could do it.', 'Look at you go! 🚀 That\'s how real programmers do it.'],
    tr: ['EVEEET! 🎉 Harika iş! Yapabileceğini biliyordum.', 'Şuna bak! 🚀 Gerçek programcılar böyle yapar.'],
    fa: ['ایول! 🎉 کارت عالی بود! می‌دانستم از پسش برمی‌آیی.', 'ببین چه می‌کنی! 🚀 برنامه‌نویس‌های واقعی همین‌طوری کار می‌کنند.'],
  },
  compliment: {
    en: ['Aww, you\'re making my panda cheeks pink! 🥰', 'Thank you! You\'re pretty awesome yourself. 🐼✨'],
    tr: ['Aww, panda yanaklarımı pembeleştiriyorsun! 🥰', 'Teşekkür ederim! Sen de harikasın. 🐼✨'],
    fa: ['وای، داری لپ‌های پاندایی‌ام را صورتی می‌کنی! 🥰', 'مرسی! خودت هم خیلی فوق‌العاده‌ای. 🐼✨'],
  },
  thanks: {
    en: ['Anytime! 🐼', 'You\'re welcome! Keep going, you\'re doing great. 💪', 'Happy to help!'],
    tr: ['Ne zaman istersen! 🐼', 'Rica ederim! Devam et, harika gidiyorsun. 💪', 'Yardım edebildiysem ne mutlu!'],
    fa: ['خواهش می‌کنم! 🐼', 'قابلی نداشت! ادامه بده، عالی پیش میری. 💪', 'خوشحالم که کمک کردم!'],
  },
  bye: {
    en: ['Bye bye! 👋 Come back soon and write more code!', 'See you later! I\'ll keep your code safe. 🐼'],
    tr: ['Görüşürüz! 👋 Yakında gel ve daha çok kod yaz!', 'Sonra görüşürüz! Kodunu güvende tutarım. 🐼'],
    fa: ['خداحافظ! 👋 زود برگرد و باز کد بنویس!', 'بعداً می‌بینمت! کدت را برایت نگه می‌دارم. 🐼'],
  },
  yes: {
    en: ['Great! Write some code and press ▶ Run — I\'ll help with anything that goes wrong.'],
    tr: ['Harika! Biraz kod yaz ve ▶ Çalıştır\'a bas — ters giden her şeyde yardım ederim.'],
    fa: ['عالی! کمی کد بنویس و ▶ اجرا را بزن — هر جا مشکلی بود کمکت می‌کنم.'],
  },
  no: {
    en: ['No problem! I\'m here whenever you need me. 🐼'],
    tr: ['Sorun değil! Ne zaman ihtiyacın olursa buradayım. 🐼'],
    fa: ['اشکالی ندارد! هر وقت لازم داشتی من اینجام. 🐼'],
  },
  languages: {
    en: ['My favorite? Hmm… all six! 😄 For a first language, Python is the easiest. C teaches you how computers really work. C#, Java and JavaScript are great for building apps and websites.'],
    tr: ['En sevdiğim mi? Hmm… altısı da! 😄 İlk dil için en kolayı Python. C bilgisayarların gerçekte nasıl çalıştığını öğretir. C#, Java ve JavaScript uygulama ve web sitesi yapmak için harika.'],
    fa: ['زبان مورد علاقه‌ام؟ هوم… هر شش‌تا! 😄 برای زبان اول، پایتون از همه راحت‌تر است. C یاد می‌دهد کامپیوتر واقعاً چطور کار می‌کند. C#، Java و جاوااسکریپت برای ساختن برنامه و وب‌سایت عالی‌اند.'],
  },
  function: {
    en: ['A function (or method) is a named block of code you can use again and again. You give it values, it does a job, and it can give back a result.'],
    tr: ['Fonksiyon (veya metot), tekrar tekrar kullanabileceğin isimli bir kod bloğudur. Ona değerler verirsin, bir iş yapar ve bir sonuç döndürebilir.'],
    fa: ['تابع (یا متد) یک تکه کد اسم‌دار است که می‌توانی بارها استفاده‌اش کنی. به آن مقدار می‌دهی، کاری انجام می‌دهد و می‌تواند نتیجه‌ای برگرداند.'],
  },
  string: {
    en: ['A string is text — letters, words or sentences — written inside double quotes, like "Hello".'],
    tr: ['String (metin), çift tırnak içinde yazılan harfler, kelimeler veya cümlelerdir, örneğin "Merhaba".'],
    fa: ['رشته (string) یعنی متن — حروف، کلمه‌ها یا جمله‌ها — که داخل گیومه‌ی دوتایی نوشته می‌شود، مثل "Hello".'],
  },
  bug: {
    en: ['A bug is a mistake in a program. Debugging means finding and fixing it — and that\'s exactly my job! 🐛🔍'],
    tr: ['Bug, programdaki bir hatadır. Debugging, onu bulup düzeltmek demektir — ve bu tam olarak benim işim! 🐛🔍'],
    fa: ['باگ یعنی اشتباهی در برنامه. دیباگ یعنی پیدا کردن و درست کردن آن — و این دقیقاً کار من است! 🐛🔍'],
  },
  compiler: {
    en: ['A compiler translates your code into instructions the computer understands. On Boolani, the compiler runs inside your browser, so you don\'t need to install anything!'],
    tr: ['Derleyici, kodunu bilgisayarın anladığı komutlara çevirir. Boolani\'de derleyici tarayıcında çalışır, yani hiçbir şey kurmana gerek yok!'],
    fa: ['کامپایلر کد تو را به دستورهایی تبدیل می‌کند که کامپیوتر می‌فهمد. در Boolani کامپایلر داخل مرورگرت اجرا می‌شود، پس لازم نیست چیزی نصب کنی!'],
  },
  programming: {
    en: ['Programming is giving the computer step-by-step instructions. Best way to learn: write small programs every day, make mistakes, and fix them — I\'ll help with that part! 🐼'],
    tr: ['Programlama, bilgisayara adım adım talimatlar vermektir. Öğrenmenin en iyi yolu: her gün küçük programlar yaz, hata yap ve düzelt — o kısımda ben yardım ederim! 🐼'],
    fa: ['برنامه‌نویسی یعنی دادن دستورهای قدم‌به‌قدم به کامپیوتر. بهترین راه یادگیری: هر روز برنامه‌های کوچک بنویس، اشتباه کن و درستش کن — در این قسمت من کمکت می‌کنم! 🐼'],
  },
  unknown: {
    en: ['Hmm, I\'m a small offline panda and I didn\'t understand that 🐼 Try asking me about your code, mistakes, loops, input — or ask for a joke!', 'Sorry, that one went over my panda ears 🙈 I\'m best at code questions. Try one of the buttons below!'],
    tr: ['Hmm, ben küçük, çevrimdışı bir pandayım ve bunu anlayamadım 🐼 Bana kodunu, hatalarını, döngüleri, girdiyi sor — ya da bir şaka iste!', 'Kusura bakma, bu panda kulaklarımın üstünden geçti 🙈 En iyi kod sorularında olurum. Aşağıdaki düğmelerden birini dene!'],
    fa: ['هوم، من یک پاندای کوچولوی آفلاین هستم و این را نفهمیدم 🐼 از من درباره‌ی کدت، اشتباه‌ها، حلقه‌ها، ورودی بپرس — یا یک جوک بخواه!', 'ببخشید، این یکی از بالای گوش‌های پاندایی‌ام رد شد 🙈 من در سوال‌های کدنویسی از همه بهترم. یکی از دکمه‌های پایین را امتحان کن!'],
  },
};
