// Piraki's explanations for Java. Java mistakes reuse the C# explanations (the two languages are very
// close), with the C# words swapped for Java words. A few mistakes have their own Java text.

const SWAPS = [
  [/int\.TryParse\(text, out int n\)/g, 'scanner.hasNextInt()'],
  [/int\.Parse\(Console\.ReadLine\(\)\)/g, 'scanner.nextInt()'],
  [/Console\.ReadLine\(\)/g, 'scanner.nextLine()'],
  [/Console\.WriteLine/g, 'System.out.println'],
  [/Console\.Write\b/g, 'System.out.print'],
  [/\$"Age: \{age\}"/g, '"Age: " + age'],
  [/ or \$"\.\.\."/g, ''],
  [/\{target\}\.Parse/g, 'Integer.parseInt'],
  [/int\.Parse/g, 'Integer.parseInt'],
  [/double\.Parse/g, 'Double.parseDouble'],
  [/\.ToString\(\)/g, 'String.valueOf(...)'],
  [/static void Main\(\)/g, 'public static void main(String[] args)'],
  [/string s =/g, 'String s ='],
  [/\bMain\b/g, 'main'],
  [/C#/g, 'Java'],
];
export function javaize(text) {
  let s = text;
  for (const [re, to] of SWAPS) s = s.replace(re, to);
  return s;
}

export const JAVA_CATALOG = {
  'java-string-equals': {
    en: { title: 'Compare text with .equals()', why: 'In Java, == checks if two texts are the very same object in memory, not if they have the same letters. It can say false even when the words look equal.', fix: 'Write a.equals(b) instead of a == b (and !a.equals(b) instead of a != b).' },
    tr: { title: 'Metinleri .equals() ile karşılaştır', why: 'Java\'da == iki metnin aynı harflere sahip olup olmadığına değil, bellekte aynı nesne olup olmadığına bakar. Kelimeler aynı görünse bile false diyebilir.', fix: 'a == b yerine a.equals(b) yaz (a != b yerine de !a.equals(b)).' },
    fa: { title: 'متن‌ها را با ‎.equals()‎ مقایسه کن', why: 'در Java علامت == بررسی می‌کند که دو متن دقیقاً یک شیء در حافظه باشند، نه این‌که حروفشان یکی باشد. حتی وقتی کلمه‌ها یکی به نظر می‌رسند ممکن است false بدهد.', fix: 'به‌جای a == b بنویس a.equals(b) (و به‌جای a != b بنویس !a.equals(b)).' },
  },
  'java-no-input': {
    en: { title: 'The program wanted more input', why: 'The Scanner tried to read something, but there was nothing left to read.', fix: 'Type an answer in the terminal when the program asks. You can check first with scanner.hasNext().' },
    tr: { title: 'Program daha fazla girdi bekliyordu', why: 'Scanner bir şey okumaya çalıştı ama okunacak bir şey kalmamıştı.', fix: 'Program sorduğunda terminale bir cevap yaz. Önce scanner.hasNext() ile kontrol edebilirsin.' },
    fa: { title: 'برنامه ورودی بیشتری می‌خواست', why: 'Scanner خواست چیزی بخواند، ولی چیزی برای خواندن باقی نمانده بود.', fix: 'وقتی برنامه سؤال می‌پرسد در ترمینال جواب بنویس. می‌توانی اول با scanner.hasNext() بررسی کنی.' },
  },
  'java-scanner-in': {
    en: { title: 'Scanner needs System.in', why: 'To read what the user types, the Scanner must be connected to the keyboard, which is System.in.', fix: 'Write: Scanner scanner = new Scanner(System.in);' },
    tr: { title: 'Scanner için System.in gerekli', why: 'Kullanıcının yazdığını okumak için Scanner klavyeye, yani System.in\'e bağlanmalı.', fix: 'Şöyle yaz: Scanner scanner = new Scanner(System.in);' },
    fa: { title: 'Scanner به System.in نیاز دارد', why: 'برای خواندن چیزی که کاربر تایپ می‌کند، Scanner باید به صفحه‌کلید یعنی System.in وصل باشد.', fix: 'بنویس: Scanner scanner = new Scanner(System.in);' },
  },
  'java-import-top': {
    en: { title: 'import goes at the very top', why: 'In Java, import lines must come first, before the class.', fix: 'Move this line to the top of the file, for example: import java.util.Scanner;' },
    tr: { title: 'import en üste yazılır', why: 'Java\'da import satırları sınıftan önce, en başta olmalı.', fix: 'Bu satırı dosyanın en üstüne taşı, örneğin: import java.util.Scanner;' },
    fa: { title: 'import باید بالای فایل باشد', why: 'در Java خط‌های import باید اول و قبل از class بیایند.', fix: 'این خط را به بالای فایل ببر، مثلاً: import java.util.Scanner;' },
  },
  'cs-format': {
    en: { title: 'That is not a number', why: 'The program tried to read "{value}" as a number, but it is not one.', fix: 'Type a number when the program asks. To avoid the crash, check first with scanner.hasNextInt().' },
    tr: { title: 'Bu bir sayı değil', why: 'Program "{value}" değerini sayı olarak okumaya çalıştı ama bu bir sayı değil.', fix: 'Program sorduğunda bir sayı yaz. Çökmeyi önlemek için önce scanner.hasNextInt() ile kontrol et.' },
    fa: { title: 'این عدد نیست', why: 'برنامه خواست "{value}" را به‌عنوان عدد بخواند، ولی عدد نیست.', fix: 'وقتی برنامه می‌پرسد یک عدد بنویس. برای جلوگیری از خطا اول با scanner.hasNextInt() بررسی کن.' },
  },
  'cs-no-main': {
    en: { title: 'No main method', why: 'Every Java program starts from public static void main(String[] args). Piraki could not find it.', fix: 'Add it inside your class: public static void main(String[] args) { ... }' },
    tr: { title: 'main metodu yok', why: 'Her Java programı public static void main(String[] args) ile başlar. Piraki onu bulamadı.', fix: 'Sınıfının içine ekle: public static void main(String[] args) { ... }' },
    fa: { title: 'متد main پیدا نشد', why: 'هر برنامهٔ Java از public static void main(String[] args) شروع می‌شود. پیرکی آن را پیدا نکرد.', fix: 'داخل کلاس اضافه‌اش کن: public static void main(String[] args) { ... }' },
  },
  'cs-main-static': {
    en: { title: 'main must be static', why: 'The starting method of a Java program must be static.', fix: 'Write: public static void main(String[] args)' },
    tr: { title: 'main static olmalı', why: 'Bir Java programının başlangıç metodu static olmalıdır.', fix: 'Şöyle yaz: public static void main(String[] args)' },
    fa: { title: 'main باید static باشد', why: 'متد شروع برنامهٔ Java باید static باشد.', fix: 'بنویس: public static void main(String[] args)' },
  },
  'cs-write-args': {
    en: { title: 'Too many values for {func}', why: '{func} prints only one value. To print several, join them into one text with +.', fix: 'For example: System.out.println("Age: " + age);  or use System.out.printf("Age: %d%n", age);' },
    tr: { title: '{func} için çok fazla değer', why: '{func} yalnızca bir değer yazdırır. Birkaç tane yazdırmak için + ile tek metinde birleştir.', fix: 'Örneğin: System.out.println("Yaş: " + age);  veya System.out.printf("Yaş: %d%n", age);' },
    fa: { title: 'مقدارهای زیادی برای {func}', why: '{func} فقط یک مقدار چاپ می‌کند. برای چاپ چند مقدار، آن‌ها را با + در یک متن بچسبان.', fix: 'مثلاً: System.out.println("Age: " + age);  یا System.out.printf("Age: %d%n", age);' },
  },
};

const I = (c) => '\u2066' + c + '\u2069';
export const JAVA_TIPS = {
  'parse-int': { en: `Turn the text into a number first: ${I('Integer.parseInt(text)')} — or read a number directly with ${I('scanner.nextInt()')}`, tr: `Önce metni sayıya çevir: ${I('Integer.parseInt(metin)')} — ya da sayıyı doğrudan ${I('scanner.nextInt()')} ile oku`, fa: `اول متن را به عدد تبدیل کن: ${I('Integer.parseInt(text)')} — یا عدد را مستقیم با ${I('scanner.nextInt()')} بخوان` },
  'parse-double': { en: `Turn the text into a number first: ${I('Double.parseDouble(text)')}`, tr: `Önce metni sayıya çevir: ${I('Double.parseDouble(metin)')}`, fa: `اول متن را به عدد تبدیل کن: ${I('Double.parseDouble(text)')}` },
  tostring: { en: `Turn the number into text with ${I('String.valueOf(number)')}`, tr: `Sayıyı ${I('String.valueOf(sayi)')} ile metne çevir`, fa: `عدد را با ${I('String.valueOf(number)')} به متن تبدیل کن` },
  'float-f': { en: `In Java, 3.5 is a double. For a float, add f at the end: ${I('3.5f')}`, tr: `Java'da 3.5 bir double'dır. float için sonuna f ekle: ${I('3.5f')}`, fa: `در Java، عدد 3.5 از نوع double است. برای float یک f به آخرش اضافه کن: ${I('3.5f')}` },
};
