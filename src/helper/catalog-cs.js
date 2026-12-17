// Piraki's explanations for C# mistakes (English, Turkish, Persian).

export const CS_TIPS = {
  'parse-int': { en: 'Text from Console.ReadLine() must be turned into a number first: int.Parse(Console.ReadLine())', tr: 'Console.ReadLine() metni önce sayıya çevrilmeli: int.Parse(Console.ReadLine())', fa: 'متنی که از Console.ReadLine() می‌آید اول باید به عدد تبدیل شود: int.Parse(Console.ReadLine())' },
  'parse-double': { en: 'Turn the text into a number first: double.Parse(...)', tr: 'Önce metni sayıya çevir: double.Parse(...)', fa: 'اول متن را به عدد تبدیل کن: double.Parse(...)' },
  'cast-int': { en: 'A decimal number does not fit in an int. Use (int)value to cut off the decimals, or make the variable a double.', tr: 'Ondalıklı bir sayı int\'e sığmaz. Ondalıkları atmak için (int)deger kullan veya değişkeni double yap.', fa: 'عدد اعشاری در int جا نمی‌شود. برای حذف اعشار از (int)مقدار استفاده کن یا متغیر را double کن.' },
  'float-f': { en: 'In C#, 3.5 is a double. For a float, add f at the end: 3.5f', tr: 'C#\'ta 3.5 bir double\'dır. float için sonuna f ekle: 3.5f', fa: 'در C#، عدد 3.5 از نوع double است. برای float یک f به آخرش اضافه کن: 3.5f' },
  tostring: { en: 'Turn the number into text with .ToString()', tr: 'Sayıyı .ToString() ile metne çevir', fa: 'عدد را با ‎.ToString()‎ به متن تبدیل کن' },
  bool: { en: 'A condition must be true or false — use a comparison like x > 0 or x == 5.', tr: 'Koşul true veya false olmalı — x > 0 veya x == 5 gibi bir karşılaştırma kullan.', fa: 'شرط باید true یا false باشد — از مقایسه‌ای مثل x > 0 یا x == 5 استفاده کن.' },
  'char-quote': { en: 'A char uses single quotes: \'a\'. Text (string) uses double quotes: "abc".', tr: 'char tek tırnak kullanır: \'a\'. Metin (string) çift tırnak kullanır: "abc".', fa: 'char با گیومهٔ تکی نوشته می‌شود: \'a\'. متن (string) با گیومهٔ دوتایی: "abc".' },
  '': { en: 'Make both sides the same type, or convert the value first.', tr: 'İki tarafı aynı türe getir veya değeri önce dönüştür.', fa: 'دو طرف را هم‌نوع کن یا اول مقدار را تبدیل کن.' },
};

export const CS_CATALOG = {
  'cs-case': {
    en: { title: 'Capital letters matter: {suggestion}', why: 'C# is case-sensitive: "{name}" and "{suggestion}" are different words to the computer.', fix: 'Write it exactly like this: {suggestion}' },
    tr: { title: 'Büyük harf önemli: {suggestion}', why: 'C# büyük/küçük harfe duyarlıdır: "{name}" ve "{suggestion}" bilgisayar için farklı kelimelerdir.', fix: 'Tam olarak böyle yaz: {suggestion}' },
    fa: { title: 'حروف بزرگ مهم‌اند: {suggestion}', why: 'C# به حروف بزرگ و کوچک حساس است: "{name}" و "{suggestion}" برای کامپیوتر دو کلمهٔ متفاوت‌اند.', fix: 'دقیقاً این‌طور بنویس: {suggestion}' },
  },
  'cs-convert': {
    en: { title: 'Cannot put {from} into {to}', why: 'The value here is a {from}, but the place you put it expects a {to}. C# does not change types by itself.', fix: '{tip}' },
    tr: { title: '{from} bir {to} içine konamaz', why: 'Buradaki değer bir {from}, ama koyduğun yer bir {to} bekliyor. C# türleri kendiliğinden değiştirmez.', fix: '{tip}' },
    fa: { title: '{from} را نمی‌شود در {to} گذاشت', why: 'مقدار اینجا از نوع {from} است، ولی جایی که گذاشتی {to} می‌خواهد. C# خودش نوع‌ها را عوض نمی‌کند.', fix: '{tip}' },
  },
  'cs-unassigned': {
    en: { title: '{name} has no value yet', why: 'You created "{name}" but never gave it a value before using it. C# does not allow that.', fix: 'Give it a starting value when you create it, for example: int {name} = 0;' },
    tr: { title: '{name} henüz bir değere sahip değil', why: '"{name}" oluşturdun ama kullanmadan önce ona hiç değer vermedin. C# buna izin vermez.', fix: 'Oluştururken ona bir başlangıç değeri ver, örneğin: int {name} = 0;' },
    fa: { title: '{name} هنوز مقداری ندارد', why: '"{name}" را ساختی ولی قبل از استفاده هیچ مقداری به آن ندادی. C# این را قبول نمی‌کند.', fix: 'موقع ساختن یک مقدار اولیه به آن بده، مثلاً: int {name} = 0;' },
  },
  'cs-char-literal': {
    en: { title: 'Single quotes are for ONE character', why: "'{text}' has more than one character. In C#, ' ' holds one char only.", fix: 'For text, use double quotes and string: string s = "{text}";' },
    tr: { title: 'Tek tırnak TEK karakter içindir', why: "'{text}' birden fazla karakter içeriyor. C#'ta ' ' sadece bir char tutar.", fix: 'Metin için çift tırnak ve string kullan: string s = "{text}";' },
    fa: { title: 'گیومهٔ تکی فقط برای یک کاراکتر است', why: "'{text}' بیشتر از یک کاراکتر دارد. در C#، ' ' فقط یک char نگه می‌دارد.", fix: 'برای متن از گیومهٔ دوتایی و string استفاده کن: string s = "{text}";' },
  },
  'cs-static-instance': {
    en: { title: '{name} needs static', why: 'Main is static, so it can only use other things that are also static. "{name}" is not.', fix: 'Add the word static before it, for example: static void {name}()' },
    tr: { title: '{name} static olmalı', why: 'Main static\'tir, bu yüzden sadece static olan şeyleri kullanabilir. "{name}" static değil.', fix: 'Önüne static kelimesini ekle, örneğin: static void {name}()' },
    fa: { title: '{name} باید static باشد', why: 'Main از نوع static است و فقط می‌تواند چیزهای static را استفاده کند. "{name}" static نیست.', fix: 'کلمهٔ static را قبلش اضافه کن، مثلاً: static void {name}()' },
  },
  'cs-instance-static': {
    en: { title: '{name} belongs to an object', why: '"{name}" is not static, so you need an object made with new {type}(...) to use it.', fix: 'Create an object first: {type} x = new {type}(); then use x.{name}' },
    tr: { title: '{name} bir nesneye aittir', why: '"{name}" static değil, kullanmak için new {type}(...) ile yapılmış bir nesneye ihtiyacın var.', fix: 'Önce bir nesne oluştur: {type} x = new {type}(); sonra x.{name} kullan' },
    fa: { title: '{name} مال یک شیء است', why: '"{name}" از نوع static نیست، پس برای استفاده به شیئی که با new {type}(...) ساخته شده نیاز داری.', fix: 'اول یک شیء بساز: {type} x = new {type}(); بعد از x.{name} استفاده کن' },
  },
  'cs-switch-break': {
    en: { title: 'This case needs a break', why: 'In C#, every case must end with break; (or return). It cannot "fall through" into the next case.', fix: 'Add break; at the end of this case.' },
    tr: { title: 'Bu case bir break istiyor', why: 'C#\'ta her case break; (veya return) ile bitmelidir. Bir sonraki case\'e "düşemez".', fix: 'Bu case\'in sonuna break; ekle.' },
    fa: { title: 'این case به break نیاز دارد', why: 'در C# هر case باید با break; (یا return) تمام شود و نمی‌تواند وارد case بعدی شود.', fix: 'در آخر این case بنویس break;' },
  },
  'cs-operator': {
    en: { title: '{op} does not work here', why: 'You cannot use {op} between a {a} and a {b}.', fix: 'Make sure both sides are the right kind of value (for example, numbers for math, true/false for && and ||).' },
    tr: { title: '{op} burada çalışmaz', why: '{a} ile {b} arasında {op} kullanamazsın.', fix: 'Her iki tarafın doğru türde olduğundan emin ol (örneğin matematik için sayılar, && ve || için true/false).' },
    fa: { title: '{op} اینجا کار نمی‌کند', why: 'نمی‌توانی بین {a} و {b} از {op} استفاده کنی.', fix: 'مطمئن شو دو طرف نوع درستی دارند (مثلاً برای ریاضی عدد، برای && و || مقدار true/false).' },
  },
  'cs-not-bool': {
    en: { title: 'The {kw} needs true or false', why: 'The condition of {kw} must be true or false, but this is a {type}.', fix: 'Use a comparison, for example: x > 0 or x != 0' },
    tr: { title: '{kw} true veya false ister', why: '{kw} koşulu true veya false olmalı ama bu bir {type}.', fix: 'Bir karşılaştırma kullan, örneğin: x > 0 veya x != 0' },
    fa: { title: '{kw} به true یا false نیاز دارد', why: 'شرط {kw} باید true یا false باشد، ولی این یک {type} است.', fix: 'از یک مقایسه استفاده کن، مثلاً: x > 0 یا x != 0' },
  },
  'cs-format': {
    en: { title: 'That is not a number', why: '{target}.Parse tried to read "{value}" as a number, but it is not one.', fix: 'Type a number when the program asks. To avoid the crash, use int.TryParse(text, out int n).' },
    tr: { title: 'Bu bir sayı değil', why: '{target}.Parse, "{value}" değerini sayı olarak okumaya çalıştı ama bu bir sayı değil.', fix: 'Program sorduğunda bir sayı yaz. Çökmeyi önlemek için int.TryParse(metin, out int n) kullan.' },
    fa: { title: 'این عدد نیست', why: '{target}.Parse سعی کرد "{value}" را به عنوان عدد بخواند، ولی عدد نیست.', fix: 'وقتی برنامه می‌پرسد عدد تایپ کن. برای اینکه برنامه از کار نیفتد از int.TryParse(متن, out int n) استفاده کن.' },
  },
  'cs-index': {
    en: { title: 'Position {index} does not exist', why: 'This list/array has {length} items, so the positions go from 0 to {last}.', fix: 'Use a position between 0 and {last}. In loops, use i < length (not i <= length).' },
    tr: { title: '{index}. konum yok', why: 'Bu liste/dizi {length} eleman içeriyor, yani konumlar 0\'dan {last}\'e kadar.', fix: '0 ile {last} arasında bir konum kullan. Döngülerde i <= uzunluk değil i < uzunluk kullan.' },
    fa: { title: 'خانهٔ {index} وجود ندارد', why: 'این لیست/آرایه {length} عضو دارد، پس خانه‌ها از ۰ تا {last} هستند.', fix: 'از خانه‌ای بین ۰ و {last} استفاده کن. در حلقه‌ها از i < طول استفاده کن (نه i <= طول).' },
  },
  'cs-null': {
    en: { title: 'Using something that is empty (null)', why: 'You used a variable that has no object in it yet (it is null).', fix: 'Make sure it gets a value first, for example with new or by reading input.' },
    tr: { title: 'Boş (null) bir şeyi kullanma', why: 'İçinde henüz nesne olmayan (null) bir değişken kullandın.', fix: 'Önce ona bir değer verildiğinden emin ol, örneğin new ile veya girdi okuyarak.' },
    fa: { title: 'استفاده از چیزی که خالی (null) است', why: 'از متغیری استفاده کردی که هنوز هیچ شیئی داخلش نیست (null است).', fix: 'مطمئن شو اول مقدار می‌گیرد، مثلاً با new یا با خواندن ورودی.' },
  },
  'cs-overflow': {
    en: { title: 'Number too big', why: '"{value}" is too big (or too small) for an int.', fix: 'Use a smaller number, or use long instead of int.' },
    tr: { title: 'Sayı çok büyük', why: '"{value}" bir int için çok büyük (veya çok küçük).', fix: 'Daha küçük bir sayı kullan veya int yerine long kullan.' },
    fa: { title: 'عدد خیلی بزرگ است', why: '"{value}" برای int خیلی بزرگ (یا خیلی کوچک) است.', fix: 'از عدد کوچک‌تری استفاده کن یا به جای int از long استفاده کن.' },
  },
  'cs-exception': {
    en: { title: '{type}', why: 'The program stopped with: "{msg}"', fix: 'Look at the highlighted line. You can also catch it with try { ... } catch (Exception e) { ... }.' },
    tr: { title: '{type}', why: 'Program şu mesajla durdu: "{msg}"', fix: 'İşaretli satıra bak. try { ... } catch (Exception e) { ... } ile de yakalayabilirsin.' },
    fa: { title: '{type}', why: 'برنامه با این پیام متوقف شد: «{msg}»', fix: 'به خط مشخص‌شده نگاه کن. می‌توانی با try { ... } catch (Exception e) { ... } هم آن را بگیری.' },
  },
  'cs-no-main': {
    en: { title: 'No Main method', why: 'Every C# program starts from static void Main(). Piraki could not find it.', fix: 'Add it inside your class: static void Main() { ... }' },
    tr: { title: 'Main metodu yok', why: 'Her C# programı static void Main() ile başlar. Piraki onu bulamadı.', fix: 'Sınıfının içine ekle: static void Main() { ... }' },
    fa: { title: 'متد Main وجود ندارد', why: 'هر برنامهٔ C# از static void Main() شروع می‌شود. پیرکی آن را پیدا نکرد.', fix: 'داخل کلاست اضافه‌اش کن: static void Main() { ... }' },
  },
  'cs-main-static': {
    en: { title: 'Main must be static', why: 'The starting method of a C# program must be static.', fix: 'Write: static void Main()' },
    tr: { title: 'Main static olmalı', why: 'Bir C# programının başlangıç metodu static olmalıdır.', fix: 'Şöyle yaz: static void Main()' },
    fa: { title: 'Main باید static باشد', why: 'متد شروع برنامهٔ C# باید static باشد.', fix: 'بنویس: static void Main()' },
  },
  'cs-expected': {
    en: { title: 'Expected {what} here', why: 'C# expected {what} at this spot, but found "{got}".', fix: 'Check this spot and the line before it for a missing or extra symbol.' },
    tr: { title: 'Burada {what} bekleniyordu', why: 'C# bu noktada {what} bekliyordu ama "{got}" buldu.', fix: 'Bu noktayı ve önceki satırı eksik veya fazla bir sembol için kontrol et.' },
    fa: { title: 'اینجا {what} لازم است', why: 'C# اینجا {what} انتظار داشت ولی "{got}" پیدا کرد.', fix: 'این قسمت و خط قبلش را برای علامت جاافتاده یا اضافه بررسی کن.' },
  },
  'cs-keyword-name': {
    en: { title: '"{name}" is a reserved word', why: '"{name}" already means something in C#, so it cannot be used as a name.', fix: 'Choose another name, for example my{name}.' },
    tr: { title: '"{name}" ayrılmış bir kelime', why: '"{name}" C#\'ta zaten bir anlam taşır, bu yüzden isim olarak kullanılamaz.', fix: 'Başka bir isim seç, örneğin my{name}.' },
    fa: { title: '"{name}" یک کلمهٔ رزرو شده است', why: '"{name}" در C# معنای خاصی دارد و نمی‌شود از آن به عنوان اسم استفاده کرد.', fix: 'اسم دیگری انتخاب کن، مثلاً my{name}.' },
  },
  'cs-unsupported': {
    en: { title: 'Not supported here yet', why: 'Piraki\'s C# is made for beginner programs and does not support {what} yet.', fix: 'Try writing it in a simpler way.' },
    tr: { title: 'Burada henüz desteklenmiyor', why: 'Piraki\'nin C#\'ı başlangıç programları için yapıldı ve henüz {what} desteklemiyor.', fix: 'Daha basit bir şekilde yazmayı dene.' },
    fa: { title: 'اینجا هنوز پشتیبانی نمی‌شود', why: 'C#ِ پیرکی برای برنامه‌های مبتدی ساخته شده و هنوز از {what} پشتیبانی نمی‌کند.', fix: 'سعی کن به روشی ساده‌تر بنویسی.' },
  },
  'cs-outside-class': {
    en: { title: 'Code outside the class', why: 'This code is outside of any class. In C#, code must be inside a method inside a class.', fix: 'Move it inside Main, between its { and }.' },
    tr: { title: 'Sınıfın dışında kod', why: 'Bu kod hiçbir sınıfın içinde değil. C#\'ta kod, bir sınıfın içindeki bir metodun içinde olmalıdır.', fix: 'Onu Main\'in içine, { ve } arasına taşı.' },
    fa: { title: 'کد بیرون از کلاس', why: 'این کد داخل هیچ کلاسی نیست. در C# کد باید داخل یک متد و داخل یک کلاس باشد.', fix: 'آن را به داخل Main، بین { و } ببر.' },
  },
  'cs-extra-brace': {
    en: { title: 'Extra closing curly bracket', why: 'There is a } here that closes nothing.', fix: 'Remove this extra }.' },
    tr: { title: 'Fazladan kapanış süslü parantezi', why: 'Burada hiçbir şeyi kapatmayan bir } var.', fix: 'Bu fazla } işaretini sil.' },
    fa: { title: 'آکولاد بستهٔ اضافه', why: 'اینجا یک } هست که چیزی را نمی‌بندد.', fix: 'این } اضافه را پاک کن.' },
  },
  'cs-for-semicolons': {
    en: { title: 'for uses ; not ,', why: 'The three parts of a for loop are separated by semicolons: for (start; condition; step).', fix: 'Write it like: for (int i = 0; i < 5; i++)' },
    tr: { title: 'for , değil ; kullanır', why: 'for döngüsünün üç kısmı noktalı virgülle ayrılır: for (başlangıç; koşul; adım).', fix: 'Şöyle yaz: for (int i = 0; i < 5; i++)' },
    fa: { title: 'for از ; استفاده می‌کند نه ,', why: 'سه بخش حلقهٔ for با نقطه‌ویرگول جدا می‌شوند: for (شروع; شرط; گام).', fix: 'این‌طور بنویس: for (int i = 0; i < 5; i++)' },
  },
  'cs-embedded-decl': {
    en: { title: 'Use { } here', why: 'You cannot create a variable directly after if/else/while without curly brackets.', fix: 'Put the line inside { and }.' },
    tr: { title: 'Burada { } kullan', why: 'if/else/while\'dan hemen sonra süslü parantez olmadan değişken oluşturamazsın.', fix: 'Satırı { ve } içine koy.' },
    fa: { title: 'اینجا از { } استفاده کن', why: 'نمی‌توانی بلافاصله بعد از if/else/while بدون آکولاد متغیر بسازی.', fix: 'خط را داخل { و } بگذار.' },
  },
  'cs-not-statement': {
    en: { title: 'This line does not do anything', why: 'This line only calculates a value but does not use it. C# only allows lines that do something (like assign, call, or ++).', fix: 'Maybe you meant to store it: x = ...; or to print it: Console.WriteLine(...);' },
    tr: { title: 'Bu satır hiçbir şey yapmıyor', why: 'Bu satır sadece bir değer hesaplıyor ama onu kullanmıyor. C# sadece bir şey yapan satırlara izin verir (atama, çağırma veya ++ gibi).', fix: 'Belki kaydetmek istedin: x = ...; veya yazdırmak: Console.WriteLine(...);' },
    fa: { title: 'این خط کاری انجام نمی‌دهد', why: 'این خط فقط یک مقدار حساب می‌کند ولی از آن استفاده نمی‌کند. C# فقط خط‌هایی را قبول می‌کند که کاری انجام دهند (مثل مقداردهی، صدا زدن یا ++).', fix: 'شاید می‌خواستی ذخیره‌اش کنی: x = ...; یا چاپش کنی: Console.WriteLine(...);' },
  },
  'cs-comment': {
    en: { title: 'Comment is not closed', why: 'A comment that starts with /* must end with */.', fix: 'Add */ where the comment should end.' },
    tr: { title: 'Yorum kapatılmamış', why: '/* ile başlayan bir yorum */ ile bitmelidir.', fix: 'Yorumun bitmesi gereken yere */ ekle.' },
    fa: { title: 'توضیح (کامنت) بسته نشده', why: 'کامنتی که با /* شروع می‌شود باید با */ تمام شود.', fix: 'جایی که کامنت باید تمام شود */ بگذار.' },
  },
  'cs-escape': {
    en: { title: 'Unknown escape: {text}', why: 'Inside text, \\ starts a special code like \\n (new line) or \\t (tab). "{text}" is not one of them.', fix: 'To write a real backslash, use \\\\.' },
    tr: { title: 'Bilinmeyen kaçış kodu: {text}', why: 'Metin içinde \\ özel bir kod başlatır, örneğin \\n (yeni satır) veya \\t (tab). "{text}" bunlardan biri değil.', fix: 'Gerçek bir ters eğik çizgi yazmak için \\\\ kullan.' },
    fa: { title: 'کد ویژهٔ ناشناخته: {text}', why: 'داخل متن، \\ یک کد ویژه شروع می‌کند مثل \\n (خط جدید) یا \\t (تب). "{text}" یکی از آن‌ها نیست.', fix: 'برای نوشتن خودِ بک‌اسلش از \\\\ استفاده کن.' },
  },
  'unclosed-char': {
    en: { title: 'Character is not closed', why: "A char starts with ' and must end with another '.", fix: "Add the closing ' — for example 'a'." },
    tr: { title: 'Karakter kapatılmamış', why: "Bir char ' ile başlar ve başka bir ' ile bitmelidir.", fix: "Kapanış ' işaretini ekle — örneğin 'a'." },
    fa: { title: 'کاراکتر بسته نشده', why: "char با ' شروع می‌شود و باید با ' دیگری تمام شود.", fix: "' بسته را اضافه کن — مثلاً 'a'." },
  },
  'cs-bad-char': {
    en: { title: 'Strange character: {text}', why: 'This character is not allowed in C# code. Often it is a "smart quote" copied from a document.', fix: 'Delete it and type it again with your keyboard.' },
    tr: { title: 'Garip karakter: {text}', why: 'Bu karakter C# kodunda kullanılamaz. Çoğu zaman bir belgeden kopyalanmış "akıllı tırnak"tır.', fix: 'Sil ve klavyenle tekrar yaz.' },
    fa: { title: 'کاراکتر عجیب: {text}', why: 'این کاراکتر در کد C# مجاز نیست. معمولاً یک «گیومهٔ هوشمند» است که از یک سند کپی شده.', fix: 'پاکش کن و با کیبوردت دوباره بنویس.' },
  },
  'cs-unknown-type': {
    en: { title: 'Unknown type: {name}', why: 'C# does not know a type called "{name}".', fix: 'Common types: int, double, string, char, bool, List<int>.' },
    tr: { title: 'Bilinmeyen tür: {name}', why: 'C# "{name}" adında bir tür bilmiyor.', fix: 'Yaygın türler: int, double, string, char, bool, List<int>.' },
    fa: { title: 'نوع ناشناخته: {name}', why: 'C# نوعی به اسم "{name}" نمی‌شناسد.', fix: 'نوع‌های رایج: int، double، string، char، bool، List<int>.' },
  },
  'cs-var-null': {
    en: { title: 'var needs a starting value', why: 'With var, C# guesses the type from the value. "{name}" has no value, so C# cannot guess.', fix: 'Give it a value (var {name} = 0;) or write the type (int {name};).' },
    tr: { title: 'var bir başlangıç değeri ister', why: 'var ile C# türü değerden tahmin eder. "{name}" değersiz olduğu için C# tahmin edemez.', fix: 'Ona bir değer ver (var {name} = 0;) veya türü yaz (int {name};).' },
    fa: { title: 'var به مقدار اولیه نیاز دارد', why: 'با var، C# نوع را از روی مقدار حدس می‌زند. "{name}" مقداری ندارد، پس C# نمی‌تواند حدس بزند.', fix: 'یا مقدار بده (var {name} = 0;) یا نوع را بنویس (int {name};).' },
  },
  'cs-void-value': {
    en: { title: 'This gives back nothing', why: 'This method is void — it does a job but does not give back a value, so you cannot store or print its result.', fix: 'Just call it on its own line, or change the method to return a value.' },
    tr: { title: 'Bu hiçbir şey döndürmüyor', why: 'Bu metot void — bir iş yapar ama değer döndürmez, bu yüzden sonucunu kaydedemez veya yazdıramazsın.', fix: 'Onu kendi satırında çağır veya metodu bir değer döndürecek şekilde değiştir.' },
    fa: { title: 'این چیزی برنمی‌گرداند', why: 'این متد void است — کاری انجام می‌دهد ولی مقداری برنمی‌گرداند، پس نمی‌توانی نتیجه‌اش را ذخیره یا چاپ کنی.', fix: 'فقط در خط خودش صدایش بزن یا متد را طوری تغییر بده که مقدار برگرداند.' },
  },
  'cs-arrinit': {
    en: { title: '{ } list needs an array', why: 'A list of values in { } can only be put into an array, but this is a {type}.', fix: 'Make the variable an array, for example: int[] numbers = { 1, 2, 3 };' },
    tr: { title: '{ } listesi bir dizi ister', why: '{ } içindeki değer listesi sadece bir diziye konabilir ama bu bir {type}.', fix: 'Değişkeni dizi yap, örneğin: int[] sayilar = { 1, 2, 3 };' },
    fa: { title: 'لیست { } آرایه می‌خواهد', why: 'لیستی از مقدارها داخل { } فقط در آرایه جا می‌گیرد، ولی این یک {type} است.', fix: 'متغیر را آرایه کن، مثلاً: int[] numbers = { 1, 2, 3 };' },
  },
  'cs-type-as-value': {
    en: { title: '{name} is a type, not a value', why: '"{name}" is the name of a type. You probably wanted to use one of its methods.', fix: 'For example: {name}.WriteLine(...) or create a variable of this type.' },
    tr: { title: '{name} bir tür, değer değil', why: '"{name}" bir tür adıdır. Muhtemelen metotlarından birini kullanmak istedin.', fix: 'Örneğin: {name}.WriteLine(...) veya bu türde bir değişken oluştur.' },
    fa: { title: '{name} یک نوع است نه مقدار', why: '"{name}" اسم یک نوع است. احتمالاً می‌خواستی یکی از متدهایش را استفاده کنی.', fix: 'مثلاً: {name}.WriteLine(...) یا یک متغیر از این نوع بساز.' },
  },
  'cs-method-no-call': {
    en: { title: '{name} needs ( )', why: '"{name}" is a method. To run it, you need brackets after it.', fix: 'Write {name}() — put any values inside the brackets.' },
    tr: { title: '{name} ( ) ister', why: '"{name}" bir metottur. Çalıştırmak için arkasına parantez gerekir.', fix: '{name}() yaz — değerleri parantezin içine koy.' },
    fa: { title: '{name} به ( ) نیاز دارد', why: '"{name}" یک متد است. برای اجرا باید بعدش پرانتز بگذاری.', fix: 'بنویس {name}() — مقدارها را داخل پرانتز بگذار.' },
  },
  'cs-no-member': {
    en: { title: '{type} has no {name}', why: 'A {type} does not have anything called "{name}".', fix: 'Check the spelling.' },
    tr: { title: '{type} içinde {name} yok', why: 'Bir {type} içinde "{name}" adında bir şey yok.', fix: 'Yazımı kontrol et.' },
    fa: { title: '{type} چیزی به اسم {name} ندارد', why: 'یک {type} چیزی به اسم "{name}" ندارد.', fix: 'املایش را بررسی کن.' },
  },
  'cs-not-method': {
    en: { title: '{name} is not a method', why: '"{name}" is a variable, not a method, so it cannot be called with ( ).', fix: 'Remove the ( ) or check the name.' },
    tr: { title: '{name} bir metot değil', why: '"{name}" bir değişken, metot değil; bu yüzden ( ) ile çağrılamaz.', fix: '( ) işaretlerini kaldır veya ismi kontrol et.' },
    fa: { title: '{name} متد نیست', why: '"{name}" یک متغیر است نه متد، پس نمی‌شود با ( ) صدایش زد.', fix: '( ) را بردار یا اسم را بررسی کن.' },
  },
  'cs-foreach': {
    en: { title: 'Cannot loop over a {type}', why: 'foreach works on arrays, lists, strings and dictionaries — not on a {type}.', fix: 'For counting, use a for loop: for (int i = 0; i < n; i++)' },
    tr: { title: '{type} üzerinde döngü kurulamaz', why: 'foreach dizi, liste, metin ve sözlüklerde çalışır — {type} üzerinde değil.', fix: 'Saymak için for döngüsü kullan: for (int i = 0; i < n; i++)' },
    fa: { title: 'روی {type} نمی‌شود حلقه زد', why: 'foreach روی آرایه، لیست، متن و دیکشنری کار می‌کند — نه روی {type}.', fix: 'برای شمردن از حلقهٔ for استفاده کن: for (int i = 0; i < n; i++)' },
  },
  'cs-foreach-assign': {
    en: { title: 'Cannot change {name} in foreach', why: 'The variable of a foreach loop is read-only.', fix: 'Use a for loop with an index if you need to change items: arr[i] = ...' },
    tr: { title: 'foreach içinde {name} değiştirilemez', why: 'foreach döngüsünün değişkeni salt okunurdur.', fix: 'Elemanları değiştirmen gerekiyorsa indeksli bir for döngüsü kullan: dizi[i] = ...' },
    fa: { title: 'در foreach نمی‌شود {name} را تغییر داد', why: 'متغیر حلقهٔ foreach فقط‌خواندنی است.', fix: 'اگر باید عضوها را عوض کنی از حلقهٔ for با شماره استفاده کن: arr[i] = ...' },
  },
  'cs-not-assignable': {
    en: { title: 'Cannot store a value here', why: 'The left side of = must be a variable (or an array/list item).', fix: 'Put the variable on the left: x = 5; not 5 = x;' },
    tr: { title: 'Buraya değer kaydedilemez', why: '= işaretinin sol tarafı bir değişken (veya dizi/liste elemanı) olmalı.', fix: 'Değişkeni sola koy: x = 5; 5 = x; değil.' },
    fa: { title: 'اینجا نمی‌شود مقدار ذخیره کرد', why: 'سمت چپ = باید یک متغیر (یا عضو آرایه/لیست) باشد.', fix: 'متغیر را سمت چپ بگذار: x = 5; نه 5 = x;' },
  },
  'cs-no-index': {
    en: { title: 'Cannot use [ ] on a {type}', why: 'Only arrays, lists, strings and dictionaries can use [ ].', fix: 'Check the variable — maybe you wanted an array.' },
    tr: { title: '{type} üzerinde [ ] kullanılamaz', why: 'Sadece diziler, listeler, metinler ve sözlükler [ ] kullanabilir.', fix: 'Değişkeni kontrol et — belki bir dizi istiyordun.' },
    fa: { title: 'روی {type} نمی‌شود [ ] گذاشت', why: 'فقط آرایه، لیست، متن و دیکشنری می‌توانند از [ ] استفاده کنند.', fix: 'متغیر را بررسی کن — شاید آرایه می‌خواستی.' },
  },
  'cs-break-outside': {
    en: { title: '{kw} outside a loop', why: '{kw} can only be used inside a loop (or break inside a switch).', fix: 'Remove it, or move it inside the loop.' },
    tr: { title: 'Döngü dışında {kw}', why: '{kw} sadece bir döngü içinde (veya break bir switch içinde) kullanılabilir.', fix: 'Sil veya döngünün içine taşı.' },
    fa: { title: '{kw} بیرون از حلقه', why: '{kw} فقط داخل حلقه (یا break داخل switch) استفاده می‌شود.', fix: 'پاکش کن یا داخل حلقه ببرش.' },
  },
  'cs-return-missing': {
    en: { title: 'return needs a value', why: 'This method promises to give back a {type}, so return must have a value.', fix: 'Write return with a value, for example: return 0;' },
    tr: { title: 'return bir değer ister', why: 'Bu metot bir {type} döndüreceğine söz veriyor, bu yüzden return bir değer içermeli.', fix: 'return\'ü bir değerle yaz, örneğin: return 0;' },
    fa: { title: 'return به مقدار نیاز دارد', why: 'این متد قول می‌دهد یک {type} برگرداند، پس return باید مقدار داشته باشد.', fix: 'return را با مقدار بنویس، مثلاً: return 0;' },
  },
  'cs-return-void': {
    en: { title: '{name} cannot return a value', why: '{name} is void, which means it gives nothing back.', fix: 'Remove the value after return, or change void to a type like int.' },
    tr: { title: '{name} değer döndüremez', why: '{name} void\'dir, yani hiçbir şey döndürmez.', fix: 'return\'den sonraki değeri sil veya void\'i int gibi bir türe çevir.' },
    fa: { title: '{name} نمی‌تواند مقدار برگرداند', why: '{name} از نوع void است، یعنی چیزی برنمی‌گرداند.', fix: 'مقدار بعد از return را پاک کن یا void را به نوعی مثل int تغییر بده.' },
  },
  'cs-throw': {
    en: { title: 'Only exceptions can be thrown', why: 'throw needs an exception object, like new Exception("message").', fix: 'Write: throw new Exception("your message");' },
    tr: { title: 'Sadece exception fırlatılabilir', why: 'throw, new Exception("mesaj") gibi bir exception nesnesine ihtiyaç duyar.', fix: 'Şöyle yaz: throw new Exception("mesajın");' },
    fa: { title: 'فقط Exception را می‌شود throw کرد', why: 'throw به یک شیء Exception نیاز دارد، مثل new Exception("پیام").', fix: 'بنویس: throw new Exception("پیامت");' },
  },
  'cs-out-needed': {
    en: { title: '{func} needs out', why: 'The second value of {func} must have the word out before it, so it can be filled in.', fix: 'For example: int.TryParse(text, out int number)' },
    tr: { title: '{func} out ister', why: '{func} fonksiyonunun ikinci değeri, doldurulabilmesi için önünde out kelimesi olmalı.', fix: 'Örneğin: int.TryParse(metin, out int sayi)' },
    fa: { title: '{func} به out نیاز دارد', why: 'مقدار دوم {func} باید کلمهٔ out را قبلش داشته باشد تا پر شود.', fix: 'مثلاً: int.TryParse(text, out int number)' },
  },
  'cs-write-args': {
    en: { title: 'Too many values for {func}', why: 'To print several values, put them in one text with + or $"...".', fix: 'For example: Console.WriteLine("Age: " + age); or Console.WriteLine($"Age: {age}");' },
    tr: { title: '{func} için çok fazla değer', why: 'Birden fazla değer yazdırmak için onları + veya $"..." ile tek bir metinde birleştir.', fix: 'Örneğin: Console.WriteLine("Yaş: " + yas); veya Console.WriteLine($"Yaş: {yas}");' },
    fa: { title: 'مقدارهای زیاد برای {func}', why: 'برای چاپ چند مقدار، آن‌ها را با + یا $"..." در یک متن بگذار.', fix: 'مثلاً: Console.WriteLine("Age: " + age); یا Console.WriteLine($"Age: {age}");' },
  },
  'cs-base-ctor': {
    en: { title: 'Call the base constructor', why: '{name} has no empty constructor, so the child class must call it with : base(...).', fix: 'Add : base(values) after your constructor\'s brackets.' },
    tr: { title: 'Base yapıcısını çağır', why: '{name} boş bir yapıcıya sahip değil, bu yüzden alt sınıf onu : base(...) ile çağırmalı.', fix: 'Yapıcının parantezlerinden sonra : base(değerler) ekle.' },
    fa: { title: 'سازندهٔ base را صدا بزن', why: '{name} سازندهٔ خالی ندارد، پس کلاس فرزند باید با : base(...) صدایش بزند.', fix: 'بعد از پرانتز سازنده‌ات : base(مقدارها) اضافه کن.' },
  },
};
