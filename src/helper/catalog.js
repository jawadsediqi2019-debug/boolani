import { CS_CATALOG, CS_TIPS } from './catalog-cs.js';
import { JAVA_CATALOG, JAVA_TIPS, javaize } from './catalog-java.js';

// Piraki's explanation library.
// Every mistake Piraki understands has a short title, a "why", and a "how to fix",
// written in English (en), Turkish (tr) and Persian (fa).
// {name}, {func}, {header}... are filled in with details from the student's code.

export const CATALOG = {
  // ---------------- shared / C / C++ ----------------
  'missing-semicolon': {
    en: {
      title: 'Missing semicolon',
      why: 'In {lang}, every statement must end with a semicolon ( ; ). It tells the computer "this instruction is finished".',
      fix: 'Add ; at the end of this line.',
    },
    tr: {
      title: 'Noktalı virgül eksik',
      why: '{lang} dilinde her komut noktalı virgül ( ; ) ile bitmelidir. Bilgisayara "bu komut bitti" demektir.',
      fix: 'Bu satırın sonuna ; ekle.',
    },
    fa: {
      title: 'نقطه‌ویرگول جا افتاده',
      why: 'در {lang} هر دستور باید با نقطه‌ویرگول ( ; ) تمام شود. این به کامپیوتر می‌گوید «این دستور تمام شد».',
      fix: 'در آخر این خط ; بگذار.',
    },
  },
  'missing-comma': {
    en: {
      title: 'Missing comma',
      why: 'When you give a function more than one thing, each one must be separated by a comma. Here the text "{text}" and the next part are stuck together.',
      fix: 'Put a comma ( , ) between them.',
    },
    tr: {
      title: 'Virgül eksik',
      why: 'Bir fonksiyona birden fazla şey verdiğinde, her biri virgülle ayrılmalıdır. Burada "{text}" ve sonraki kısım birbirine yapışık.',
      fix: 'Aralarına virgül ( , ) koy.',
    },
    fa: {
      title: 'ویرگول جا افتاده',
      why: 'وقتی به یک تابع بیشتر از یک چیز می‌دهی، باید با ویرگول از هم جدا شوند. اینجا متن "{text}" و بخش بعدی به هم چسبیده‌اند.',
      fix: 'بینشان یک ویرگول ( , ) بگذار.',
    },
  },
  'missing-paren': {
    en: {
      title: 'Missing closing bracket',
      why: 'You opened a bracket ( but the computer could not find where it closes.',
      fix: 'Add the missing ) in the right place.',
    },
    tr: {
      title: 'Kapanış parantezi eksik',
      why: 'Bir parantez ( açtın ama bilgisayar nerede kapandığını bulamadı.',
      fix: 'Eksik ) işaretini doğru yere ekle.',
    },
    fa: { title: 'پرانتز بسته جا افتاده', why: 'یک پرانتز ( باز کردی ولی کامپیوتر جای بسته شدنش را پیدا نکرد.', fix: 'پرانتز ) را در جای درست اضافه کن.' },
  },
  'missing-brace': {
    en: {
      title: 'Missing closing curly bracket',
      why: 'A block that starts with { must end with }. One of your blocks (maybe a function, loop or if) is never closed.',
      fix: 'Add the missing } at the end of the block.',
    },
    tr: {
      title: 'Kapanış süslü parantezi eksik',
      why: '{ ile başlayan bir blok } ile bitmelidir. Bloklarından biri (fonksiyon, döngü veya if olabilir) hiç kapanmamış.',
      fix: 'Bloğun sonuna eksik } işaretini ekle.',
    },
    fa: {
      title: 'آکولاد بسته جا افتاده',
      why: 'بلوکی که با { شروع می‌شود باید با } تمام شود. یکی از بلوک‌هایت (شاید تابع، حلقه یا if) هیچ‌وقت بسته نشده.',
      fix: 'در آخر بلوک } را اضافه کن.',
    },
  },
  'expected-expression': {
    en: {
      title: 'Something is missing here',
      why: 'The computer expected a value or a calculation here, but found nothing (or a symbol that does not belong).',
      fix: 'Check this spot: maybe a number, variable or bracket is missing, or there is an extra symbol.',
    },
    tr: {
      title: 'Burada bir şey eksik',
      why: 'Bilgisayar burada bir değer veya hesaplama bekliyordu ama hiçbir şey (ya da yanlış bir sembol) buldu.',
      fix: 'Burayı kontrol et: bir sayı, değişken veya parantez eksik olabilir ya da fazladan bir sembol var.',
    },
    fa: {
      title: 'اینجا چیزی کم است',
      why: 'کامپیوتر اینجا یک مقدار یا محاسبه انتظار داشت، ولی چیزی پیدا نکرد (یا علامتی که جایش اینجا نیست).',
      fix: 'اینجا را بررسی کن: شاید یک عدد، متغیر یا پرانتز کم است، یا یک علامت اضافه است.',
    },
  },
  'unclosed-string': {
    en: {
      title: 'Text is not closed',
      why: 'Text (a string) starts with " and must end with another ". This one never ends.',
      fix: 'Add the closing " at the end of the text.',
    },
    tr: {
      title: 'Metin kapatılmamış',
      why: 'Metin (string) " ile başlar ve başka bir " ile bitmelidir. Bu metin hiç bitmiyor.',
      fix: 'Metnin sonuna kapanış " işaretini ekle.',
    },
    fa: {
      title: 'متن بسته نشده',
      why: 'متن (رشته) با " شروع می‌شود و باید با " دیگری تمام شود. این یکی هیچ‌وقت تمام نمی‌شود.',
      fix: 'در آخر متن " بسته را اضافه کن.',
    },
  },
  'undeclared-variable': {
    en: {
      title: 'Unknown name: {name}',
      why: 'You used "{name}", but you never created it. The computer does not know what it is.',
      fix: 'Create it first (for example: int {name};) or check the spelling.',
    },
    tr: {
      title: 'Bilinmeyen isim: {name}',
      why: '"{name}" kullandın ama onu hiç oluşturmadın. Bilgisayar ne olduğunu bilmiyor.',
      fix: 'Önce oluştur (örneğin: int {name};) veya yazımını kontrol et.',
    },
    fa: {
      title: 'نام ناشناخته: {name}',
      why: '"{name}" را استفاده کردی ولی هیچ‌وقت آن را نساختی. کامپیوتر نمی‌داند چیست.',
      fix: 'اول آن را بساز (مثلاً: int {name};) یا املایش را بررسی کن.',
    },
  },
  'typo-suggestion': {
    en: {
      title: 'Did you mean {suggestion}?',
      why: 'There is no "{name}", but there is something very similar: "{suggestion}". Probably a small typo.',
      fix: 'Change "{name}" to "{suggestion}".',
    },
    tr: {
      title: '{suggestion} mı demek istedin?',
      why: '"{name}" diye bir şey yok ama çok benzeri var: "{suggestion}". Muhtemelen küçük bir yazım hatası.',
      fix: '"{name}" yerine "{suggestion}" yaz.',
    },
    fa: {
      title: 'منظورت {suggestion} بود؟',
      why: 'چیزی به اسم "{name}" وجود ندارد، ولی چیزی خیلی شبیه هست: "{suggestion}". احتمالاً یک غلط تایپی کوچک است.',
      fix: '"{name}" را به "{suggestion}" تغییر بده.',
    },
  },
  'missing-include': {
    en: {
      title: 'Missing #include {header}',
      why: '"{func}" lives in the library {header}. You need to include that library at the top of your file before using it.',
      fix: 'Add #include {header} at the very top of your code.',
    },
    tr: {
      title: '#include {header} eksik',
      why: '"{func}" fonksiyonu {header} kütüphanesindedir. Kullanmadan önce bu kütüphaneyi dosyanın en üstüne eklemelisin.',
      fix: 'Kodunun en üstüne #include {header} ekle.',
    },
    fa: {
      title: '#include {header} جا افتاده',
      why: '"{func}" در کتابخانهٔ {header} است. قبل از استفاده باید این کتابخانه را بالای فایل اضافه کنی.',
      fix: 'در بالای کدت #include {header} را اضافه کن.',
    },
  },
  'undeclared-function': {
    en: {
      title: 'Unknown function: {name}',
      why: 'You called "{name}(...)", but no function with that name exists (yet).',
      fix: 'Check the spelling, or write the function before you use it.',
    },
    tr: {
      title: 'Bilinmeyen fonksiyon: {name}',
      why: '"{name}(...)" çağırdın ama bu isimde bir fonksiyon (henüz) yok.',
      fix: 'Yazımı kontrol et veya fonksiyonu kullanmadan önce yaz.',
    },
    fa: {
      title: 'تابع ناشناخته: {name}',
      why: '"{name}(...)" را صدا زدی ولی تابعی با این نام (هنوز) وجود ندارد.',
      fix: 'املایش را بررسی کن یا قبل از استفاده تابع را بنویس.',
    },
  },
  'scanf-missing-amp': {
    en: {
      title: 'scanf needs & here',
      why: 'scanf has to know WHERE to store the number, so it needs the address of the variable. The & sign gives that address.',
      fix: 'Write {ampName} instead of {name}.',
    },
    tr: {
      title: 'scanf burada & ister',
      why: 'scanf sayıyı NEREYE kaydedeceğini bilmeli, bu yüzden değişkenin adresine ihtiyaç duyar. & işareti bu adresi verir.',
      fix: '{name} yerine {ampName} yaz.',
    },
    fa: {
      title: 'scanf اینجا & لازم دارد',
      why: 'scanf باید بداند عدد را کجا ذخیره کند، پس آدرس متغیر را لازم دارد. علامت & این آدرس را می‌دهد.',
      fix: 'به جای {name} بنویس {ampName}.',
    },
  },
  'scanf-trailing-space': {
    en: {
      title: 'Extra space at the end of scanf',
      why: 'A space (or \\n) at the end of the scanf text tells scanf: "skip all spaces and Enters, and wait for the NEXT real input". That is why it asks you to type twice.',
      fix: 'Remove the space so it is just "{fmt}".',
    },
    tr: {
      title: 'scanf sonunda fazladan boşluk',
      why: 'scanf metninin sonundaki boşluk (veya \\n) scanf\'e şunu söyler: "tüm boşlukları ve Enter\'ları atla, SONRAKİ gerçek girdiyi bekle". Bu yüzden iki kez yazmanı ister.',
      fix: 'Boşluğu sil, sadece "{fmt}" kalsın.',
    },
    fa: {
      title: 'فاصلهٔ اضافه در آخر scanf',
      why: 'یک فاصله (یا \\n) در آخر متن scanf به آن می‌گوید: «همهٔ فاصله‌ها و Enterها را رد کن و منتظر ورودی واقعی بعدی بمان». برای همین دو بار از تو ورودی می‌خواهد.',
      fix: 'فاصله را پاک کن تا فقط "{fmt}" بماند.',
    },
  },
  'scanf-string-amp': {
    en: {
      title: 'No & for text (strings)',
      why: 'A char array like {name} is already an address, so scanf("%s", ...) does not need &.',
      fix: 'Remove the & before {name}.',
    },
    tr: {
      title: 'Metin (string) için & gerekmez',
      why: '{name} gibi bir char dizisi zaten bir adrestir, bu yüzden scanf("%s", ...) için & gerekmez.',
      fix: '{name} önündeki & işaretini sil.',
    },
    fa: {
      title: 'برای متن (رشته) & لازم نیست',
      why: 'آرایهٔ char مثل {name} خودش یک آدرس است، پس scanf("%s", ...) به & نیازی ندارد.',
      fix: '& قبل از {name} را پاک کن.',
    },
  },
  'wrong-format': {
    en: {
      title: 'Wrong format code',
      why: 'The code {spec} expects a value of type {expected}, but you gave it a {got}.',
      fix: 'Use the right code: %d for int, %f for float/double (%lf in scanf), %c for char, %s for text.',
    },
    tr: {
      title: 'Yanlış format kodu',
      why: '{spec} kodu {expected} türünde bir değer bekler ama ona {got} verdin.',
      fix: "Doğru kodu kullan: int için %d, float/double için %f (scanf'te %lf), char için %c, metin için %s.",
    },
    fa: {
      title: 'کد قالب اشتباه',
      why: 'کد {spec} یک مقدار از نوع {expected} انتظار دارد، ولی به آن {got} دادی.',
      fix: 'کد درست را استفاده کن: %d برای int، %f برای float/double (در scanf از %lf)، %c برای char، %s برای متن.',
    },
  },
  'format-missing-arg': {
    en: {
      title: 'A value is missing',
      why: 'Your text has more % codes than values after it. Each % code needs its own value.',
      fix: 'Add the missing value after the text, separated by a comma.',
    },
    tr: {
      title: 'Bir değer eksik',
      why: 'Metninde, arkasından gelen değerlerden daha fazla % kodu var. Her % kodunun kendi değeri olmalı.',
      fix: 'Eksik değeri metinden sonra virgülle ayırarak ekle.',
    },
    fa: {
      title: 'یک مقدار کم است',
      why: 'تعداد کدهای % در متنت بیشتر از مقدارهای بعد از آن است. هر کد % مقدار خودش را لازم دارد.',
      fix: 'مقدار جاافتاده را بعد از متن با ویرگول اضافه کن.',
    },
  },
  'format-extra-arg': {
    en: {
      title: 'An extra value',
      why: 'You gave more values than there are % codes in the text, so one value is never used.',
      fix: 'Add a % code for it in the text, or remove the extra value.',
    },
    tr: {
      title: 'Fazladan bir değer',
      why: 'Metindeki % kodlarından daha fazla değer verdin, yani bir değer hiç kullanılmıyor.',
      fix: 'Metne onun için bir % kodu ekle veya fazla değeri sil.',
    },
    fa: {
      title: 'یک مقدار اضافه',
      why: 'بیشتر از کدهای % داخل متن مقدار دادی، پس یک مقدار هیچ‌وقت استفاده نمی‌شود.',
      fix: 'برایش یک کد % در متن بگذار یا مقدار اضافه را پاک کن.',
    },
  },
  'assign-in-condition': {
    en: {
      title: '= instead of ==',
      why: 'One = means "put this value inside". Two == means "are these equal?". Inside an if or a loop you almost always want ==.',
      fix: 'Change = to ==.',
    },
    tr: {
      title: '== yerine =',
      why: 'Tek = "bu değeri içine koy" demektir. Çift == "bunlar eşit mi?" demektir. if veya döngü içinde neredeyse her zaman == istersin.',
      fix: '= işaretini == yap.',
    },
    fa: {
      title: '= به جای ==',
      why: 'یک = یعنی «این مقدار را داخلش بگذار». دو == یعنی «آیا مساوی‌اند؟». داخل if یا حلقه تقریباً همیشه == می‌خواهی.',
      fix: '= را به == تغییر بده.',
    },
  },
  'comparison-unused': {
    en: { title: '== instead of =', why: 'Two == only compares, it does not change anything. To store a value, use one =.', fix: 'Change == to =.' },
    tr: {
      title: '= yerine ==',
      why: 'Çift == sadece karşılaştırır, hiçbir şeyi değiştirmez. Bir değer kaydetmek için tek = kullan.',
      fix: '== işaretini = yap.',
    },
    fa: { title: '== به جای =', why: 'دو == فقط مقایسه می‌کند و چیزی را تغییر نمی‌دهد. برای ذخیرهٔ مقدار از یک = استفاده کن.', fix: '== را به = تغییر بده.' },
  },
  'empty-body': {
    en: {
      title: 'Extra semicolon after {kw}',
      why: 'The ; right after {kw}(...) ends it immediately, so the block below it is NOT part of the {kw}.',
      fix: 'Remove the ; after the closing bracket.',
    },
    tr: {
      title: '{kw} sonrasında fazladan noktalı virgül',
      why: '{kw}(...) hemen arkasındaki ; onu anında bitirir, yani altındaki blok {kw} ifadesine ait DEĞİLDİR.',
      fix: 'Kapanış parantezinden sonraki ; işaretini sil.',
    },
    fa: {
      title: 'نقطه‌ویرگول اضافه بعد از {kw}',
      why: '; درست بعد از {kw}(...) آن را همان‌جا تمام می‌کند، پس بلوک زیرش جزو {kw} نیست.',
      fix: '; بعد از پرانتز بسته را پاک کن.',
    },
  },
  uninitialized: {
    en: {
      title: '{name} has no value yet',
      why: 'You are using "{name}" before giving it a value, so it contains random garbage.',
      fix: 'Give it a starting value, for example: {name} = 0;',
    },
    tr: {
      title: '{name} henüz bir değere sahip değil',
      why: '"{name}" değişkenini ona bir değer vermeden kullanıyorsun, bu yüzden içinde rastgele bir şey var.',
      fix: 'Ona bir başlangıç değeri ver, örneğin: {name} = 0;',
    },
    fa: {
      title: '{name} هنوز مقداری ندارد',
      why: '"{name}" را قبل از اینکه مقداری به آن بدهی استفاده می‌کنی، پس داخلش مقدار تصادفی است.',
      fix: 'یک مقدار اولیه به آن بده، مثلاً: {name} = 0;',
    },
  },
  'missing-return': {
    en: {
      title: 'The function does not return a value',
      why: 'This function promises to give back a value, but there is a way to reach its end without a return.',
      fix: 'Add a return statement (for example: return 0;) at the end.',
    },
    tr: {
      title: 'Fonksiyon bir değer döndürmüyor',
      why: 'Bu fonksiyon bir değer geri vereceğine söz veriyor ama return olmadan sonuna ulaşmanın bir yolu var.',
      fix: 'Sonuna bir return ifadesi ekle (örneğin: return 0;).',
    },
    fa: {
      title: 'تابع مقداری برنمی‌گرداند',
      why: 'این تابع قول می‌دهد مقداری برگرداند، ولی راهی هست که بدون return به آخرش برسد.',
      fix: 'در آخر یک return اضافه کن (مثلاً: return 0;).',
    },
  },
  'main-return-int': {
    en: {
      title: 'main must return int',
      why: 'The main function must be written as int main(), not void main().',
      fix: 'Change void main to int main and add return 0; at the end.',
    },
    tr: {
      title: 'main int döndürmeli',
      why: 'main fonksiyonu void main() değil, int main() olarak yazılmalıdır.',
      fix: 'void main yerine int main yaz ve sonuna return 0; ekle.',
    },
    fa: {
      title: 'main باید int برگرداند',
      why: 'تابع main باید به شکل int main() نوشته شود، نه void main().',
      fix: 'void main را به int main تغییر بده و در آخر return 0; بگذار.',
    },
  },
  'array-out-of-range': {
    en: {
      title: 'Outside the array',
      why: 'An array with {size} boxes has positions 0 to {last}. Position {index} does not exist.',
      fix: 'Use a position between 0 and {last}, or make the array bigger.',
    },
    tr: {
      title: 'Dizinin dışında',
      why: "{size} kutulu bir dizinin konumları 0'dan {last}'e kadardır. {index}. konum yok.",
      fix: '0 ile {last} arasında bir konum kullan veya diziyi büyüt.',
    },
    fa: {
      title: 'بیرون از آرایه',
      why: 'آرایه‌ای با {size} خانه، خانه‌های ۰ تا {last} دارد. خانهٔ {index} وجود ندارد.',
      fix: 'از خانه‌ای بین ۰ و {last} استفاده کن یا آرایه را بزرگ‌تر کن.',
    },
  },
  'string-assign': {
    en: {
      title: 'Text cannot be copied with =',
      why: 'In C, you cannot put text into a char array with =.',
      fix: 'Use strcpy(destination, "text"); and add #include <string.h>.',
    },
    tr: {
      title: 'Metin = ile kopyalanamaz',
      why: 'C dilinde bir char dizisine = ile metin koyamazsın.',
      fix: 'strcpy(hedef, "metin"); kullan ve #include <string.h> ekle.',
    },
    fa: {
      title: 'متن را نمی‌شود با = کپی کرد',
      why: 'در C نمی‌توانی با = متن را داخل آرایهٔ char بگذاری.',
      fix: 'از strcpy(مقصد, "متن"); استفاده کن و #include <string.h> را اضافه کن.',
    },
  },
  'string-compare': {
    en: {
      title: 'Text cannot be compared with ==',
      why: 'In C, == compares addresses, not the letters inside the text.',
      fix: 'Use strcmp(a, b) == 0 and add #include <string.h>.',
    },
    tr: {
      title: 'Metin == ile karşılaştırılamaz',
      why: 'C dilinde == metnin içindeki harfleri değil, adresleri karşılaştırır.',
      fix: 'strcmp(a, b) == 0 kullan ve #include <string.h> ekle.',
    },
    fa: {
      title: 'متن را نمی‌شود با == مقایسه کرد',
      why: 'در C، == آدرس‌ها را مقایسه می‌کند، نه حروف داخل متن را.',
      fix: 'از strcmp(a, b) == 0 استفاده کن و #include <string.h> را اضافه کن.',
    },
  },
  'too-few-args': {
    en: {
      title: 'Not enough values for {func}',
      why: 'This function needs more values (arguments) than you gave it.',
      fix: 'Check what {func} needs and add the missing values.',
    },
    tr: {
      title: '{func} için yeterli değer yok',
      why: 'Bu fonksiyon, verdiğinden daha fazla değere (argümana) ihtiyaç duyuyor.',
      fix: '{func} fonksiyonunun neye ihtiyacı olduğuna bak ve eksik değerleri ekle.',
    },
    fa: {
      title: 'مقدار کافی برای {func} نیست',
      why: 'این تابع مقدار (آرگومان) بیشتری از آنچه دادی لازم دارد.',
      fix: 'ببین {func} چه چیزهایی لازم دارد و مقدارهای جاافتاده را اضافه کن.',
    },
  },
  'too-many-args': {
    en: { title: 'Too many values for {func}', why: 'You gave this function more values (arguments) than it accepts.', fix: 'Remove the extra values.' },
    tr: { title: '{func} için çok fazla değer', why: 'Bu fonksiyona kabul ettiğinden daha fazla değer (argüman) verdin.', fix: 'Fazla değerleri sil.' },
    fa: { title: 'مقدارهای زیادی برای {func}', why: 'به این تابع بیشتر از آنچه قبول می‌کند مقدار (آرگومان) دادی.', fix: 'مقدارهای اضافه را پاک کن.' },
  },
  redefinition: {
    en: {
      title: '{name} is created twice',
      why: 'You created "{name}" two times. A name can only be created once in the same place.',
      fix: 'Remove the second creation, or give it a different name.',
    },
    tr: {
      title: '{name} iki kez oluşturulmuş',
      why: '"{name}" iki kez oluşturdun. Bir isim aynı yerde yalnızca bir kez oluşturulabilir.',
      fix: 'İkinci oluşturmayı sil veya farklı bir isim ver.',
    },
    fa: {
      title: '{name} دو بار ساخته شده',
      why: '"{name}" را دو بار ساختی. یک نام در یک جا فقط یک بار ساخته می‌شود.',
      fix: 'دومی را پاک کن یا اسم دیگری بده.',
    },
  },
  'stray-else': {
    en: {
      title: 'else without if',
      why: 'Every else must come right after an if block. Maybe a } is missing or there is an extra ; before else.',
      fix: 'Check the if above: its block must close with } right before else.',
    },
    tr: {
      title: 'if olmadan else',
      why: "Her else bir if bloğundan hemen sonra gelmelidir. Belki bir } eksik ya da else'den önce fazladan ; var.",
      fix: "Yukarıdaki if'i kontrol et: bloğu else'den hemen önce } ile kapanmalı.",
    },
    fa: {
      title: 'else بدون if',
      why: 'هر else باید درست بعد از بلوک if بیاید. شاید یک } کم است یا قبل از else یک ; اضافه است.',
      fix: 'if بالایی را بررسی کن: بلوکش باید درست قبل از else با } بسته شود.',
    },
  },
  'file-not-found': {
    en: {
      title: 'Library {header} not found',
      why: 'There is no library called {header} for {lang}. Maybe it belongs to another language or has a typo.',
      fix: 'For C use <stdio.h>, <string.h>, <math.h>, <stdlib.h>. For C++ use <iostream>, <string>, <vector>.',
    },
    tr: {
      title: '{header} kütüphanesi bulunamadı',
      why: '{lang} için {header} adında bir kütüphane yok. Başka bir dile ait olabilir veya yazım hatası vardır.',
      fix: 'C için <stdio.h>, <string.h>, <math.h>, <stdlib.h> kullan. C++ için <iostream>, <string>, <vector> kullan.',
    },
    fa: {
      title: 'کتابخانهٔ {header} پیدا نشد',
      why: 'کتابخانه‌ای به نام {header} برای {lang} وجود ندارد. شاید مال زبان دیگری است یا غلط تایپی دارد.',
      fix: 'برای C از <stdio.h>، <string.h>، <math.h>، <stdlib.h> و برای C++ از <iostream>، <string>، <vector> استفاده کن.',
    },
  },
  'cpp-std': {
    en: {
      title: '{name} needs std::',
      why: '"{name}" lives inside the std family in C++.',
      fix: 'Write std::{name}, or add using namespace std; under your #include lines.',
    },
    tr: {
      title: '{name} için std:: gerekli',
      why: '"{name}", C++\'ta std ailesinin içindedir.',
      fix: 'std::{name} yaz veya #include satırlarının altına using namespace std; ekle.',
    },
    fa: {
      title: '{name} به std:: نیاز دارد',
      why: '"{name}" در C++ داخل خانوادهٔ std است.',
      fix: 'بنویس std::{name} یا زیر خط‌های #include بنویس using namespace std;',
    },
  },
  'class-semicolon': {
    en: {
      title: 'Missing ; after class/struct',
      why: 'In C++ (and C structs), the closing } of a class or struct must be followed by ;',
      fix: 'Add ; right after the closing }.',
    },
    tr: {
      title: 'class/struct sonrasında ; eksik',
      why: "C++'ta (ve C struct'larında) bir class veya struct'ın kapanış } işaretinden sonra ; gelmelidir.",
      fix: 'Kapanış } işaretinin hemen arkasına ; ekle.',
    },
    fa: {
      title: '; بعد از class/struct جا افتاده',
      why: 'در C++ (و struct در C) بعد از } بستهٔ class یا struct باید ; بیاید.',
      fix: 'درست بعد از } بسته ; بگذار.',
    },
  },
  'type-mismatch': {
    en: {
      title: 'Types do not match',
      why: 'You are mixing two kinds of values that do not fit together here ({detail}).',
      fix: 'Make sure both sides are the same kind (number with number, text with text).',
    },
    tr: {
      title: 'Türler uyuşmuyor',
      why: 'Burada birbirine uymayan iki tür değeri karıştırıyorsun ({detail}).',
      fix: 'Her iki tarafın da aynı türde olduğundan emin ol (sayı ile sayı, metin ile metin).',
    },
    fa: {
      title: 'نوع‌ها با هم جور نیستند',
      why: 'اینجا دو نوع مقدار را قاطی کرده‌ای که با هم جور نیستند ({detail}).',
      fix: 'مطمئن شو دو طرف از یک نوع‌اند (عدد با عدد، متن با متن).',
    },
  },
  'division-by-zero-warn': {
    en: { title: 'Dividing by zero', why: 'Nothing can be divided by zero — the program would crash.', fix: 'Make sure the number you divide by is not 0.' },
    tr: { title: 'Sıfıra bölme', why: 'Hiçbir şey sıfıra bölünemez — program çöker.', fix: 'Böldüğün sayının 0 olmadığından emin ol.' },
    fa: { title: 'تقسیم بر صفر', why: 'هیچ چیزی را نمی‌شود بر صفر تقسیم کرد — برنامه از کار می‌افتد.', fix: 'مطمئن شو عددی که بر آن تقسیم می‌کنی ۰ نیست.' },
  },
  unknown: {
    en: {
      title: 'Something is wrong here',
      why: 'The compiler says: "{raw}". Piraki is still learning this one.',
      fix: 'Look closely at the highlighted spot and the line just above it — the real mistake is often one line earlier.',
    },
    tr: {
      title: 'Burada bir sorun var',
      why: 'Derleyici şöyle diyor: "{raw}". Piraki bunu hâlâ öğreniyor.',
      fix: 'İşaretli yere ve hemen üstündeki satıra dikkatlice bak — asıl hata çoğu zaman bir satır yukarıdadır.',
    },
    fa: {
      title: 'اینجا یک مشکلی هست',
      why: 'کامپایلر می‌گوید: «{raw}». پیرکی هنوز دارد این یکی را یاد می‌گیرد.',
      fix: 'جای مشخص‌شده و خط بالای آن را با دقت نگاه کن — اشتباه اصلی معمولاً یک خط بالاتر است.',
    },
  },

  // ---------------- runtime (any language) ----------------
  'infinite-loop': {
    en: {
      title: 'Your program never stops',
      why: 'It ran for {secs} seconds without finishing. Usually a loop whose condition never becomes false (for example, forgetting i++).',
      fix: 'Check your loop: does the variable in the condition change every round?',
    },
    tr: {
      title: 'Programın hiç durmuyor',
      why: '{secs} saniye boyunca bitmeden çalıştı. Genellikle koşulu hiç yanlış olmayan bir döngüdür (örneğin i++ unutmak).',
      fix: 'Döngünü kontrol et: koşuldaki değişken her turda değişiyor mu?',
    },
    fa: {
      title: 'برنامه‌ات هیچ‌وقت تمام نمی‌شود',
      why: '{secs} ثانیه اجرا شد و تمام نشد. معمولاً حلقه‌ای است که شرطش هیچ‌وقت نادرست نمی‌شود (مثلاً i++ فراموش شده).',
      fix: 'حلقه‌ات را بررسی کن: آیا متغیر داخل شرط در هر دور تغییر می‌کند؟',
    },
  },
  'runtime-div-zero': {
    en: {
      title: 'Divided by zero',
      why: 'While running, your program tried to divide by 0, which is impossible, so it crashed.',
      fix: 'Before dividing, check that the number is not 0 (for example with an if).',
    },
    tr: {
      title: 'Sıfıra bölündü',
      why: "Programın çalışırken 0'a bölmeye çalıştı; bu imkânsız olduğu için çöktü.",
      fix: 'Bölmeden önce sayının 0 olmadığını kontrol et (örneğin bir if ile).',
    },
    fa: {
      title: 'تقسیم بر صفر شد',
      why: 'برنامه‌ات هنگام اجرا سعی کرد بر ۰ تقسیم کند که غیرممکن است، پس از کار افتاد.',
      fix: 'قبل از تقسیم بررسی کن عدد ۰ نباشد (مثلاً با یک if).',
    },
  },
  'runtime-memory': {
    en: {
      title: 'Used memory that is not yours',
      why: 'Your program reached outside an array or used a pointer that points nowhere.',
      fix: 'Check your array positions (they start at 0 and end at size - 1) and your pointers.',
    },
    tr: {
      title: 'Sana ait olmayan bellek kullanıldı',
      why: 'Programın bir dizinin dışına çıktı veya hiçbir yeri göstermeyen bir işaretçi kullandı.',
      fix: "Dizi konumlarını (0'dan başlar, boyut - 1'de biter) ve işaretçilerini kontrol et.",
    },
    fa: {
      title: 'از حافظه‌ای استفاده شد که مال تو نیست',
      why: 'برنامه‌ات از آرایه بیرون رفت یا از اشاره‌گری استفاده کرد که به جایی اشاره نمی‌کند.',
      fix: 'خانه‌های آرایه (از ۰ شروع و به اندازه منهای ۱ ختم می‌شوند) و اشاره‌گرهایت را بررسی کن.',
    },
  },
  'runtime-recursion': {
    en: {
      title: 'A function calls itself forever',
      why: 'A function kept calling itself until there was no room left.',
      fix: 'Make sure your function has a stopping case (a condition where it does not call itself).',
    },
    tr: {
      title: 'Bir fonksiyon kendini sonsuza kadar çağırıyor',
      why: 'Bir fonksiyon yer kalmayana kadar kendini çağırmaya devam etti.',
      fix: 'Fonksiyonunun bir durma koşulu olduğundan emin ol (kendini çağırmadığı bir durum).',
    },
    fa: {
      title: 'یک تابع تا ابد خودش را صدا می‌زند',
      why: 'یک تابع آن‌قدر خودش را صدا زد که جایی باقی نماند.',
      fix: 'مطمئن شو تابعت یک حالت توقف دارد (شرطی که در آن خودش را صدا نزند).',
    },
  },
  'runtime-abort': {
    en: {
      title: 'The program crashed',
      why: 'Something went wrong while running ({raw}).',
      fix: 'Look at what your program printed last — the problem is just after that point.',
    },
    tr: {
      title: 'Program çöktü',
      why: 'Çalışırken bir şeyler ters gitti ({raw}).',
      fix: 'Programının en son yazdırdığı şeye bak — sorun tam o noktadan sonradır.',
    },
    fa: { title: 'برنامه از کار افتاد', why: 'هنگام اجرا مشکلی پیش آمد ({raw}).', fix: 'ببین برنامه‌ات آخرین بار چه چاپ کرد — مشکل درست بعد از آنجاست.' },
  },

  // ---------------- Python ----------------
  'py-missing-colon': {
    en: {
      title: 'Missing colon',
      why: 'Lines that start a block (if, else, for, while, def) must end with a colon ( : ).',
      fix: 'Add : at the end of this line.',
    },
    tr: {
      title: 'İki nokta eksik',
      why: 'Blok başlatan satırlar (if, else, for, while, def) iki nokta ( : ) ile bitmelidir.',
      fix: 'Bu satırın sonuna : ekle.',
    },
    fa: {
      title: 'دونقطه جا افتاده',
      why: 'خط‌هایی که یک بلوک را شروع می‌کنند (if، else، for، while، def) باید با دونقطه ( : ) تمام شوند.',
      fix: 'در آخر این خط : بگذار.',
    },
  },
  'py-indent-expected': {
    en: {
      title: 'This line must be pushed in',
      why: 'After a line ending with :, the next lines must be indented (pushed to the right) to belong to that block.',
      fix: 'Press Tab (or 4 spaces) at the start of this line.',
    },
    tr: {
      title: 'Bu satır içeri itilmeli',
      why: ': ile biten bir satırdan sonraki satırlar o bloğa ait olmak için girintili (sağa itilmiş) olmalıdır.',
      fix: 'Bu satırın başına Tab (veya 4 boşluk) koy.',
    },
    fa: {
      title: 'این خط باید تورفتگی داشته باشد',
      why: 'بعد از خطی که با : تمام می‌شود، خط‌های بعدی باید تورفتگی داشته باشند تا جزو آن بلوک باشند.',
      fix: 'اول این خط Tab (یا ۴ فاصله) بزن.',
    },
  },
  'py-unexpected-indent': {
    en: {
      title: 'Extra space at the start',
      why: 'This line is pushed in, but it is not inside any block (no line ending with : above it).',
      fix: 'Remove the spaces at the start of this line.',
    },
    tr: {
      title: 'Başta fazladan boşluk',
      why: 'Bu satır içeri itilmiş ama herhangi bir bloğun içinde değil (üstünde : ile biten bir satır yok).',
      fix: 'Bu satırın başındaki boşlukları sil.',
    },
    fa: {
      title: 'فاصلهٔ اضافه در شروع خط',
      why: 'این خط تورفتگی دارد ولی داخل هیچ بلوکی نیست (بالایش خطی که با : تمام شود نیست).',
      fix: 'فاصله‌های اول این خط را پاک کن.',
    },
  },
  'py-indent-mismatch': {
    en: {
      title: 'Spaces do not line up',
      why: 'This line is pushed in by a different amount than the lines around it.',
      fix: 'Make it line up exactly with the other lines of the same block (use 4 spaces per level).',
    },
    tr: {
      title: 'Boşluklar hizalı değil',
      why: 'Bu satır, etrafındaki satırlardan farklı miktarda içeri itilmiş.',
      fix: 'Aynı bloktaki diğer satırlarla tam hizala (her seviye için 4 boşluk kullan).',
    },
    fa: {
      title: 'فاصله‌ها هم‌تراز نیستند',
      why: 'تورفتگی این خط با خط‌های اطرافش فرق دارد.',
      fix: 'دقیقاً با بقیهٔ خط‌های همان بلوک هم‌ترازش کن (برای هر سطح ۴ فاصله).',
    },
  },
  'py-print-parens': {
    en: {
      title: 'print needs brackets',
      why: 'In Python 3, print is a function, so it needs brackets: print("hello").',
      fix: 'Put the text inside print( ... ).',
    },
    tr: {
      title: 'print parantez ister',
      why: 'Python 3\'te print bir fonksiyondur, bu yüzden parantez ister: print("merhaba").',
      fix: 'Metni print( ... ) içine koy.',
    },
    fa: { title: 'print پرانتز لازم دارد', why: 'در پایتون ۳، print یک تابع است، پس پرانتز لازم دارد: print("سلام").', fix: 'متن را داخل print( ... ) بگذار.' },
  },
  'py-invalid-char': {
    en: {
      title: 'Strange character',
      why: 'This character is not allowed in Python code. Often it is a "smart quote" copied from a document.',
      fix: 'Delete it and type it again using your keyboard (use " or \').',
    },
    tr: {
      title: 'Garip karakter',
      why: 'Bu karakter Python kodunda kullanılamaz. Çoğu zaman bir belgeden kopyalanmış "akıllı tırnak"tır.',
      fix: 'Sil ve klavyenle tekrar yaz (" veya \' kullan).',
    },
    fa: {
      title: 'کاراکتر عجیب',
      why: 'این کاراکتر در کد پایتون مجاز نیست. معمولاً یک «گیومهٔ هوشمند» است که از یک سند کپی شده.',
      fix: 'پاکش کن و با کیبوردت دوباره بنویس (از " یا \' استفاده کن).',
    },
  },
  'py-unmatched': {
    en: {
      title: 'Extra closing bracket',
      why: 'There is a closing bracket here that was never opened.',
      fix: 'Remove it, or add the matching opening bracket.',
    },
    tr: { title: 'Fazladan kapanış parantezi', why: 'Burada hiç açılmamış bir kapanış parantezi var.', fix: 'Sil veya eşleşen açılış parantezini ekle.' },
    fa: { title: 'پرانتز بستهٔ اضافه', why: 'اینجا یک پرانتز بسته هست که هیچ‌وقت باز نشده.', fix: 'پاکش کن یا پرانتز باز متناظرش را اضافه کن.' },
  },
  'py-syntax': {
    en: { title: 'Python cannot read this line', why: 'Python says: "{raw}".', fix: 'Check the highlighted spot for a missing or extra symbol.' },
    tr: {
      title: 'Python bu satırı okuyamıyor',
      why: 'Python şöyle diyor: "{raw}".',
      fix: 'İşaretli yerde eksik veya fazla bir sembol olup olmadığını kontrol et.',
    },
    fa: { title: 'پایتون نمی‌تواند این خط را بخواند', why: 'پایتون می‌گوید: «{raw}».', fix: 'جای مشخص‌شده را برای علامت جاافتاده یا اضافه بررسی کن.' },
  },
  'py-name-error': {
    en: {
      title: 'Unknown name: {name}',
      why: 'Python does not know "{name}". You may not have created it yet, or the spelling is different (capital letters matter!).',
      fix: 'Create "{name}" before this line, or fix the spelling.{hint}',
    },
    tr: {
      title: 'Bilinmeyen isim: {name}',
      why: 'Python "{name}" ismini bilmiyor. Henüz oluşturmamış olabilirsin veya yazımı farklı (büyük harfler önemli!).',
      fix: '"{name}" ismini bu satırdan önce oluştur veya yazımını düzelt.{hint}',
    },
    fa: {
      title: 'نام ناشناخته: {name}',
      why: 'پایتون "{name}" را نمی‌شناسد. شاید هنوز آن را نساخته‌ای یا املایش فرق دارد (حروف بزرگ مهم‌اند!).',
      fix: 'قبل از این خط "{name}" را بساز یا املایش را درست کن.{hint}',
    },
  },
  'py-input-is-text': {
    en: {
      title: 'Mixing text and numbers',
      why: 'input() always gives you TEXT, even if the user types a number. Text and numbers cannot be added together.',
      fix: 'Convert it first: int(input(...)) for whole numbers, float(input(...)) for decimals.',
    },
    tr: {
      title: 'Metin ve sayıları karıştırma',
      why: 'input() kullanıcı sayı yazsa bile her zaman METİN verir. Metin ve sayılar toplanamaz.',
      fix: 'Önce dönüştür: tam sayılar için int(input(...)), ondalıklılar için float(input(...)).',
    },
    fa: {
      title: 'قاطی کردن متن و عدد',
      why: 'input() همیشه متن می‌دهد، حتی اگر کاربر عدد تایپ کند. متن و عدد را نمی‌شود با هم جمع کرد.',
      fix: 'اول تبدیلش کن: int(input(...)) برای عدد صحیح، float(input(...)) برای عدد اعشاری.',
    },
  },
  'py-str-concat': {
    en: {
      title: 'Cannot join text with a number',
      why: 'With + you can join text to text, but not text to a number.',
      fix: 'Use str(number) inside the +, or use print("text", number) with a comma.',
    },
    tr: {
      title: 'Metin bir sayıyla birleştirilemez',
      why: '+ ile metni metinle birleştirebilirsin ama metni sayıyla birleştiremezsin.',
      fix: '+ içinde str(sayı) kullan veya virgülle print("metin", sayı) yaz.',
    },
    fa: {
      title: 'متن را نمی‌شود به عدد چسباند',
      why: 'با + می‌توانی متن را به متن بچسبانی، ولی نه متن را به عدد.',
      fix: 'داخل + از str(عدد) استفاده کن یا با ویرگول بنویس print("متن", عدد).',
    },
  },
  'py-int-convert': {
    en: {
      title: 'That is not a number',
      why: 'int() tried to turn "{value}" into a number, but it is not a whole number.',
      fix: 'Type a whole number when the program asks (like 42). For decimals use float().',
    },
    tr: {
      title: 'Bu bir sayı değil',
      why: 'int(), "{value}" değerini sayıya çevirmeye çalıştı ama bu bir tam sayı değil.',
      fix: 'Program sorduğunda bir tam sayı yaz (örneğin 42). Ondalıklı sayılar için float() kullan.',
    },
    fa: {
      title: 'این عدد نیست',
      why: 'int() سعی کرد "{value}" را به عدد تبدیل کند، ولی این یک عدد صحیح نیست.',
      fix: 'وقتی برنامه می‌پرسد یک عدد صحیح تایپ کن (مثل ۴۲). برای اعشار از float() استفاده کن.',
    },
  },
  'py-index': {
    en: {
      title: 'Position does not exist',
      why: 'You asked for a position that is not in the list. Lists start at position 0 and end at len(list) - 1.',
      fix: 'Use a smaller position, or check the length with len().',
    },
    tr: {
      title: 'Böyle bir konum yok',
      why: "Listede olmayan bir konum istedin. Listeler 0. konumdan başlar ve len(liste) - 1'de biter.",
      fix: 'Daha küçük bir konum kullan veya len() ile uzunluğu kontrol et.',
    },
    fa: {
      title: 'این خانه وجود ندارد',
      why: 'خانه‌ای خواستی که در لیست نیست. لیست‌ها از خانهٔ ۰ شروع و به len(لیست) - 1 ختم می‌شوند.',
      fix: 'خانهٔ کوچک‌تری استفاده کن یا طول را با len() بررسی کن.',
    },
  },
  'py-key': {
    en: { title: 'Key not found: {name}', why: 'The dictionary has no key called {name}.', fix: 'Check the spelling, or add that key first.' },
    tr: { title: 'Anahtar bulunamadı: {name}', why: 'Sözlükte {name} adında bir anahtar yok.', fix: 'Yazımı kontrol et veya önce o anahtarı ekle.' },
    fa: { title: 'کلید پیدا نشد: {name}', why: 'دیکشنری کلیدی به نام {name} ندارد.', fix: 'املایش را بررسی کن یا اول آن کلید را اضافه کن.' },
  },
  'py-type': {
    en: {
      title: 'Wrong kind of value',
      why: 'Python says: "{raw}". You used a value in a way that does not fit its type.',
      fix: 'Check what kind of value each variable holds (number, text, list...).',
    },
    tr: {
      title: 'Yanlış türde değer',
      why: 'Python şöyle diyor: "{raw}". Bir değeri türüne uymayan bir şekilde kullandın.',
      fix: 'Her değişkenin ne tür bir değer tuttuğunu kontrol et (sayı, metin, liste...).',
    },
    fa: {
      title: 'نوع مقدار اشتباه است',
      why: 'پایتون می‌گوید: «{raw}». از یک مقدار طوری استفاده کردی که با نوعش جور نیست.',
      fix: 'بررسی کن هر متغیر چه نوع مقداری دارد (عدد، متن، لیست...).',
    },
  },
  'py-runtime': {
    en: { title: '{type} while running', why: 'Python stopped with: "{raw}".', fix: 'Look at the highlighted line and the values it uses.' },
    tr: { title: 'Çalışırken {type}', why: 'Python şu hatayla durdu: "{raw}".', fix: 'İşaretli satıra ve kullandığı değerlere bak.' },
    fa: { title: '{type} هنگام اجرا', why: 'پایتون با این پیام متوقف شد: «{raw}».', fix: 'به خط مشخص‌شده و مقدارهایی که استفاده می‌کند نگاه کن.' },
  },

  // ---------------- JavaScript ----------------
  'js-not-defined': {
    en: {
      title: 'Unknown name: {name}',
      why: '"{name}" was never created. In JavaScript you create variables with let or const.',
      fix: 'Add let {name} = ...; before you use it, or fix the spelling.',
    },
    tr: {
      title: 'Bilinmeyen isim: {name}',
      why: '"{name}" hiç oluşturulmamış. JavaScript\'te değişkenleri let veya const ile oluşturursun.',
      fix: 'Kullanmadan önce let {name} = ...; ekle veya yazımını düzelt.',
    },
    fa: {
      title: 'نام ناشناخته: {name}',
      why: '"{name}" هیچ‌وقت ساخته نشده. در جاوااسکریپت متغیرها را با let یا const می‌سازی.',
      fix: 'قبل از استفاده بنویس let {name} = ...; یا املایش را درست کن.',
    },
  },
  'js-not-function': {
    en: {
      title: '{name} is not a function',
      why: 'You used ( ) after "{name}", but it is not a function. Maybe a typo?',
      fix: 'Check the spelling (for example console.log, not console.Log).',
    },
    tr: {
      title: '{name} bir fonksiyon değil',
      why: '"{name}" sonrasında ( ) kullandın ama o bir fonksiyon değil. Yazım hatası olabilir mi?',
      fix: 'Yazımı kontrol et (örneğin console.Log değil console.log).',
    },
    fa: {
      title: '{name} تابع نیست',
      why: 'بعد از "{name}" از ( ) استفاده کردی ولی آن تابع نیست. شاید غلط تایپی است؟',
      fix: 'املایش را بررسی کن (مثلاً console.log نه console.Log).',
    },
  },
  'js-undefined-prop': {
    en: {
      title: 'Reading from nothing',
      why: 'You tried to read "{name}" from something that is undefined or null (it has no value).',
      fix: 'Make sure the variable before the dot has a value first.',
    },
    tr: {
      title: 'Hiçlikten okuma',
      why: 'undefined veya null olan (değeri olmayan) bir şeyden "{name}" okumaya çalıştın.',
      fix: 'Noktadan önceki değişkenin önce bir değeri olduğundan emin ol.',
    },
    fa: {
      title: 'خواندن از هیچ',
      why: 'سعی کردی "{name}" را از چیزی بخوانی که undefined یا null است (مقداری ندارد).',
      fix: 'مطمئن شو متغیر قبل از نقطه اول مقدار دارد.',
    },
  },
  'js-const': {
    en: {
      title: 'A const cannot change',
      why: 'You made this variable with const, which means it can never be changed.',
      fix: 'Use let instead of const if the value needs to change.',
    },
    tr: {
      title: 'const değiştirilemez',
      why: 'Bu değişkeni const ile oluşturdun, yani asla değiştirilemez.',
      fix: 'Değerin değişmesi gerekiyorsa const yerine let kullan.',
    },
    fa: {
      title: 'const تغییر نمی‌کند',
      why: 'این متغیر را با const ساختی، یعنی هیچ‌وقت نمی‌شود تغییرش داد.',
      fix: 'اگر مقدار باید تغییر کند به جای const از let استفاده کن.',
    },
  },
  'js-syntax': {
    en: {
      title: 'JavaScript cannot read this',
      why: 'JavaScript says: "{raw}". Often a bracket or quote is missing or extra.',
      fix: 'Check the highlighted spot and the line before it.',
    },
    tr: {
      title: 'JavaScript bunu okuyamıyor',
      why: 'JavaScript şöyle diyor: "{raw}". Çoğu zaman bir parantez veya tırnak eksik ya da fazladır.',
      fix: 'İşaretli yeri ve ondan önceki satırı kontrol et.',
    },
    fa: {
      title: 'جاوااسکریپت این را نمی‌فهمد',
      why: 'جاوااسکریپت می‌گوید: «{raw}». معمولاً یک پرانتز یا گیومه کم یا زیاد است.',
      fix: 'جای مشخص‌شده و خط قبلش را بررسی کن.',
    },
  },
  'js-runtime': {
    en: { title: '{type} while running', why: 'JavaScript stopped with: "{raw}".', fix: 'Look at the highlighted line and the values it uses.' },
    tr: { title: 'Çalışırken {type}', why: 'JavaScript şu hatayla durdu: "{raw}".', fix: 'İşaretli satıra ve kullandığı değerlere bak.' },
    fa: { title: '{type} هنگام اجرا', why: 'جاوااسکریپت با این پیام متوقف شد: «{raw}».', fix: 'به خط مشخص‌شده و مقدارهایی که استفاده می‌کند نگاه کن.' },
  },
};

Object.assign(CATALOG, CS_CATALOG);

export const LANG_NAMES = { c: 'C', cpp: 'C++', csharp: 'C#', python: 'Python', js: 'JavaScript', java: 'Java' };

export function explain(problem, uiLang) {
  const isJava = problem.lang === 'java';
  const entry = (isJava && JAVA_CATALOG[problem.id]) || CATALOG[problem.id] || CATALOG.unknown;
  const t0 = entry[uiLang] || entry.en;
  // Java reuses the C# texts with Java words.
  const t = isJava && !JAVA_CATALOG[problem.id] ? { title: javaize(t0.title), why: javaize(t0.why), fix: javaize(t0.fix) } : t0;
  const params = { lang: LANG_NAMES[problem.lang] || '', raw: problem.raw || '', hint: '', ...problem.params };
  if (problem.id === 'py-name-error' && params.suggestion) {
    params.hint =
      { en: ` Did you mean "${params.suggestion}"?`, tr: ` "${params.suggestion}" mı demek istedin?`, fa: ` منظورت "${params.suggestion}" بود؟` }[uiLang] || '';
  }
  // Code pieces are wrapped in "isolate" marks so they stay left-to-right inside Persian text.
  const iso = (v) => (v === '' || v == null ? '' : '\u2066' + v + '\u2069');
  if (problem.id === 'cs-convert') params.tip = (CS_TIPS[params.hint || ''] || CS_TIPS[''])[uiLang] || CS_TIPS[''].en;
  if (problem.id === 'cs-convert' && isJava) params.tip = JAVA_TIPS[params.hint || ''] ? JAVA_TIPS[params.hint][uiLang] || JAVA_TIPS[params.hint].en : javaize(params.tip);
  const fill = (s) => s.replace(/\{(\w+)\}/g, (_, k) => (k === 'hint' || k === 'lang' || k === 'raw' || k === 'tip' || k === 'msg' ? (params[k] ?? '') : iso(params[k])));
  return { title: fill(t.title), why: fill(t.why), fix: fill(t.fix) };
}
