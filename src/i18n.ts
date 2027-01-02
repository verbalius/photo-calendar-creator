/* Interface language: English or Ukrainian. (The language printed on the calendar is a separate
 * setting, `settings.lang`.)
 *
 * The English text is the key, so code and index.html stay readable. `t()` only accepts keys that
 * exist in UK, so a string without a translation does not compile. Fixed text in index.html is
 * translated in place by `translateStatic()`. */

const UK = {
  // top bar
  "Photo Calendar Creator": "Фотокалендар",
  "Open project": "Відкрити проєкт",
  "Save project": "Зберегти проєкт",
  "Theme": "Тема",
  "Light": "Світла",
  "Automatic": "Автоматична",
  "Dark": "Темна",
  "Interface language": "Мова інтерфейсу",
  "Preview zoom": "Масштаб перегляду",
  "Fit": "Вмістити",
  "Fit each page to the preview area": "Показувати сторінку повністю",
  "Print": "Друк",
  "Download PDF": "Завантажити PDF",
  "Image resolution of the downloaded PDF": "Роздільність зображень у завантаженому PDF",

  // phone layout
  "More": "Більше",
  "Settings": "Налаштування",
  "Export": "Експорт",
  "Done": "Готово",
  "Your pictures stay in this browser and are never uploaded.": "Ваші фото залишаються в цьому браузері й нікуди не завантажуються.",
  "Tap a frame in the calendar to choose its photo. While a frame is selected, drag to move the crop and pinch to zoom.":
    "Торкніться рамки в календарі, щоб вибрати для неї фото. Коли рамку вибрано, тягніть фото, щоб змінити кадрування, і зводьте чи розводьте пальці, щоб змінити масштаб.",
  "Tap to add a photo": "Торкніться, щоб додати фото",
  "Tap a photo to place it": "Торкніться фото, щоб вставити його",
  "Tap the frame to swap with": "Торкніться рамки, з якою поміняти",
  "First tap a frame in the calendar, then a photo.": "Спершу торкніться рамки в календарі, а потім фото.",
  "Waiting among the thumbnails: {n}. Your layout is unchanged — tap a frame to place them.":
    "Чекають серед мініатюр: {n}. Ваш макет не змінено — торкніться рамки, щоб їх розмістити.",
  "Remove this photo?": "Видалити це фото?",
  "Smaller": "Менше",
  "Larger": "Більше",
  "Reset": "Скинути",
  "Swap": "Обмін",
  "Clear": "Очистити",
  "Saved at {dpi} dpi, the most this device can render for this paper size.":
    "Збережено з роздільністю {dpi} dpi — це максимум, який цей пристрій може створити для такого формату паперу.",

  // photos
  "Calendar settings": "Налаштування календаря",
  "Photos": "Фото",
  "＋ Add photos": "＋ Додати фото",
  "＋ Folder": "＋ Папка",
  "Or drop pictures anywhere, or right onto a frame. They stay in this browser and are never uploaded.":
    "Або перетягніть фото будь-куди на сторінку чи одразу в рамку. Вони залишаються в цьому браузері й нікуди не завантажуються.",
  "↻ Auto-arrange": "↻ Розкласти авто",
  "Sample pictures": "Зразки фото",
  "Drag a thumbnail onto a frame, or click a frame then a thumbnail. Drag inside a frame to move the crop; select it and scroll (or pinch) to zoom; drag":
    "Перетягніть мініатюру на рамку або клацніть рамку, а потім мініатюру. Щоб змінити кадрування, тягніть фото всередині рамки; щоб змінити масштаб, виберіть рамку й прокручуйте (або зведіть пальці); тягніть",
  "to swap frames.": "щоб поміняти рамки.",
  "Remove all photos": "Видалити всі фото",
  "Drop onto a frame to place it there, or anywhere else to just add":
    "Відпустіть над рамкою, щоб вставити туди, або деінде, щоб просто додати",

  // calendar
  "Calendar": "Календар",
  "Year": "Рік",
  "Previous year": "Попередній рік",
  "Next year": "Наступний рік",
  "Country": "Країна",
  "Region": "Регіон",
  "Calendar language": "Мова календаря",
  "Ukrainian": "Українська",
  "English": "Англійська",
  "German": "Німецька",
  "French": "Французька",
  "Italian": "Італійська",
  "Spanish": "Іспанська",
  "Polish": "Польська",
  "Romanian": "Румунська",
  "Dutch": "Нідерландська",
  "Portuguese": "Португальська",
  "Week starts on": "Перший день тижня",
  "Monday": "Понеділок",
  "Sunday": "Неділя",
  "Holiday types": "Види свят",
  "Public": "Державні",
  "Bank": "Банківські",
  "School": "Шкільні",
  "Optional": "За вибором",
  "Observance": "Пам’ятні дні",
  "Europe": "Європа",
  "Other": "Інші",
  "— whole country —": "— уся країна —",

  // church
  "Christian holidays": "Християнські свята",
  "None": "Без свят",
  "Greek Catholic": "Греко-католицькі",
  "Orthodox (OCU)": "Православні (ПЦУ)",
  "Roman Catholic": "Римо-католицькі",
  "Show": "Показувати",
  "Great feasts only": "Лише великі свята",
  "Every day (saints)": "Щодня (святі)",
  "Colours": "Кольори",
  "16 matching colours · Tomorrow": "16 узгоджених кольорів · Tomorrow",
  "Public holiday": "Державне свято",
  "Church feast": "Церковне свято",
  "Fasting": "Піст",
  "Weekend": "Вихідний",
  "Red": "Червоний",
  "Orange": "Помаранчевий",
  "Yellow": "Жовтий",
  "Green": "Зелений",
  "Aqua": "Бірюзовий",
  "Blue": "Синій",
  "Purple": "Фіолетовий",
  "Brown": "Коричневий",
  "Pink": "Рожевий",
  "Plum": "Сливовий",
  "Leaf": "Колір листя",
  "Indigo": "Індиго",
  "Black": "Чорний",
  "Foreground": "Темно-сірий",
  "Comment": "Сірий",
  "Silver": "Сріблястий",

  // birthdays & events
  "Birthdays & events": "Дні народження та події",
  "Birthday": "День народження",
  "Event": "Подія",
  "Name": "Назва",
  "Name, e.g. Sofia": "Ім’я, напр. Софія",
  "Event, e.g. Wedding anniversary": "Подія, напр. річниця весілля",
  "Day": "День",
  "Month": "Місяць",
  "Birth year": "Рік народж.",
  "The birth year is optional; with it, the calendar shows the age.":
    "Рік народження необов’язковий; якщо його вказати, календар покаже вік.",
  "Leave the year empty to repeat the event every year.": "Залиште рік порожнім, щоб подія повторювалася щороку.",
  "Add": "Додати",
  "Save changes": "Зберегти зміни",
  "Cancel": "Скасувати",
  "birthday": "день народження",
  "every year": "щороку",
  "Delete": "Видалити",
  "Delete {name}": "Видалити: {name}",
  "This date does not exist.": "Такої дати не існує.",
  "Click to edit.": "Клацніть, щоб змінити.",
  "Not in this calendar's year, so it is not shown. Click to edit.":
    "Не припадає на рік цього календаря, тому не показується. Клацніть, щоб змінити.",
  "{colour} for birthdays and events": "{colour} — для днів народження та подій",

  // typography, layout, sections
  "Typography": "Шрифт",
  "Layout": "Макет",
  "Paper": "Папір",
  "A4 · 210×297 mm": "A4 · 210×297 мм",
  "A3 · 297×420 mm": "A3 · 297×420 мм",
  "A5 · 148×210 mm": "A5 · 148×210 мм",
  "Letter · 8.5×11 in": "Letter · 8,5×11 дюймів",
  "Legal · 8.5×14 in": "Legal · 8,5×14 дюймів",
  "Tabloid · 11×17 in": "Tabloid · 11×17 дюймів",
  "Photo area": "Площа фото",
  "Photo spacing": "Відстань між фото",
  "Corner radius": "Заокруглення кутів",
  "{n} mm": "{n} мм",
  "Sections": "Розділи",
  "Cover page": "Обкладинка",
  "Cover title": "Заголовок",
  "e.g. Родина Левів": "напр. Родина Левів",
  "Holiday names in days": "Назви свят у клітинках",
  "Room for binder": "Місце для пружини",
  "(holes & hanger)": "(отвори й підвіс)",
  "Moved days off": "Перенесені вихідні",
  "(перенесено)": "(зі свят у вихідні)",
  "Print gives the sharpest PDF: choose “Save as PDF” as the printer and margins “None”. Download PDF renders pages as images at the chosen dpi.":
    "Найчіткіший PDF дає «Друк»: виберіть принтер «Зберегти як PDF» і поля «Немає». «Завантажити PDF» перетворює сторінки на зображення з вибраною роздільністю (dpi).",
  "Free for noncommercial use ·": "Безкоштовно для некомерційного використання ·",
  "source code": "вихідний код",

  // photo tray and recommendation
  "taken": "знято",
  "file date": "дата файлу",
  "unused": "вільне",
  "Remove this photo": "Видалити це фото",
  "Select a frame first (click it), then a photo.": "Спершу клацніть рамку, а потім фото.",
  "No pictures yet — add {best} for the best result (or try the samples).":
    "Фото ще немає — для найкращого результату додайте {best} (або спробуйте зразки).",
  "Only {n} — some pictures are reused. Add {toMin} more for one per month, or {toBest} for the best result.":
    "Лише {n} — деякі фото повторюються. Додайте ще {toMin}, щоб було по одному на місяць, або {toBest} для найкращого результату.",
  "{n} is more than fits ({max}); {unused} unused — pick your favourites.":
    "{n} — більше, ніж вміщується ({max}); не використано: {unused}. Виберіть найкращі.",
  "{n} pictures — perfect: cover + 4 on every month.": "{n} фото — ідеально: обкладинка + по 4 на кожен місяць.",
  "{n} pictures — about {perMonth} per month. Add {toBest} more for 4 on every month.":
    "{n} фото — приблизно по {perMonth} на місяць. Додайте ще {toBest}, щоб було по 4 на кожен місяць.",
  "{unused} unused.": "Не використано: {unused}.",
  "Best:": "Найкраще:",
  "pictures — cover +": "фото — обкладинка + по",
  "per month. Minimum": "на місяць. Мінімум",
  "(1 per month).": "(по 1 на місяць).",

  // messages
  "Importing {i} / {n}…": "Імпорт {i} / {n}…",
  "Could not read: {names}": "Не вдалося прочитати: {names}",
  "Waiting among the thumbnails: {n}. Your layout is unchanged — drag them onto frames.":
    "Чекають серед мініатюр: {n}. Ваш макет не змінено — перетягніть їх на рамки.",
  "Creating sample pictures…": "Створення зразків…",
  "Sample {n}": "Зразок {n}",
  "Remove all photos from this browser?": "Видалити всі фото з цього браузера?",
  "Re-arrange all photos automatically? Your manual changes will be replaced.":
    "Розкласти всі фото автоматично? Ваші ручні зміни буде замінено.",
  "Rendering {i} / {n}…": "Обробка {i} / {n}…",
  "Saving…": "Збереження…",
  "PDF download failed: {error} — use Print → Save as PDF instead.":
    "Не вдалося створити PDF: {error}. Скористайтеся натомість «Друк» → «Зберегти як PDF».",
  "saving…": "збереження…",
  "saved": "збережено",
  "saved {name}": "збережено {name}",
  "packing project…": "пакування проєкту…",
  "could not save the project": "не вдалося зберегти проєкт",
  "opening project…": "відкриття проєкту…",
  "could not open the project": "не вдалося відкрити проєкт",
  "Could not open the project.": "Не вдалося відкрити проєкт.",
  "Open \"{name}\"?\n\nThis replaces the current calendar and its pictures in this browser. Save the current one first if you want to keep it.":
    "Відкрити «{name}»?\n\nЦе замінить поточний календар і його фото в цьому браузері. Якщо він вам потрібен, спершу збережіть його.",
  "This file is not a .zip archive.": "Цей файл не є архівом .zip.",
  "No project.json inside — this zip was not saved by Photo Calendar Creator.":
    "Усередині немає project.json — цей архів створено не у «Фотокалендарі».",
  "project.json is damaged.": "Файл project.json пошкоджено.",
  "project.json is not a Photo Calendar Creator project.": "Файл project.json не є проєктом «Фотокалендаря».",
  "This project was saved by a newer version of the app.": "Цей проєкт збережено в новішій версії застосунку.",
  "Failed to start: {error}": "Не вдалося запустити: {error}",
  "built with uncommitted changes": "зібрано з незафіксованими змінами",

  // page tools and frames
  "Cover": "Обкладинка",
  "· {n} photo": "· {n} фото",
  "· {n} photos": "· {n} фото",
  "layout ▶": "макет ▶",
  "+ frame": "+ рамка",
  "− frame": "− рамка",
  "fit": "підібрати",
  "Drop a photo here": "Перетягніть фото сюди",
  "Drag onto another frame to swap": "Перетягніть на іншу рамку, щоб поміняти місцями",
  "Zoom out": "Зменшити",
  "Zoom in": "Збільшити",
  "Reset crop": "Скинути кадрування",
  "Clear photo": "Прибрати фото",
  "Delete this frame": "Видалити цю рамку",
  "Binder area: punched holes and hanger cut-out": "Зона кріплення: отвори для пружини й виріз для підвісу",

  // tooltips
  "Official public holidays — days off for everyone. Shown in the holiday colour.":
    "Офіційні державні свята — вихідні для всіх. Позначаються кольором свят.",
  "Bank holidays — banks and some offices close; most people still work.":
    "Банківські вихідні — банки й деякі установи зачинені; більшість людей працює.",
  "School holidays — schools are closed; not a general day off.":
    "Шкільні канікули — школи не працюють; це не загальний вихідний.",
  "Optional holidays — employees may choose to take the day off.":
    "Свята за вибором — працівники можуть узяти вихідний за бажанням.",
  "Observances — commemorative days and notable dates; not days off.":
    "Пам’ятні дні та визначні дати; не вихідні.",
  "Click to hide.": "Клацніть, щоб приховати.",
  "Click to show.": "Клацніть, щоб показати.",
  "Choose picture files (JPEG, PNG, HEIC…). They stay in this browser and are never uploaded.":
    "Виберіть файли зображень (JPEG, PNG, HEIC…). Вони залишаються в цьому браузері й нікуди не завантажуються.",
  "Pick a whole folder; every picture in it is added.": "Виберіть цілу папку — буде додано всі фото з неї.",
  "Re-place all pictures automatically: each goes to the month it was taken, and frame shapes are chosen to crop as little as possible. Your manual changes are replaced.":
    "Розкласти всі фото автоматично: кожне потрапляє на місяць, коли його знято, а рамки підбираються так, щоб обрізати якнайменше. Ваші ручні зміни буде замінено.",
  "Add generated sample pictures to try the app without your own photos.":
    "Додати згенеровані зразки, щоб спробувати застосунок без власних фото.",
  "Remove every picture from this browser and empty all frames.": "Видалити всі фото з цього браузера й очистити всі рамки.",
  "Drag onto a frame to place it, or click a frame and then this picture. The badge shows how many times it is used; outlined = unused.":
    "Перетягніть на рамку або клацніть рамку, а потім це фото. Позначка показує, скільки разів його використано; обведене й «вільне» — ще не використано.",
  "Type a year (1900–2099) and press Enter.": "Введіть рік (1900–2099) і натисніть Enter.",
  "Whose public holidays to show. Ukraine uses the Labour Code (art. 73).":
    "Державні свята якої країни показувати. Для України — за Кодексом законів про працю (ст. 73).",
  "Some countries have extra holidays in a state or region.": "У деяких країнах окремі землі, штати чи регіони мають додаткові свята.",
  "Language of month names, weekdays and holiday names.": "Мова назв місяців, днів тижня та свят у календарі.",
  "Weeks start on Monday (ISO, most of Europe).": "Тиждень починається з понеділка (ISO, більшість країн Європи).",
  "Weeks start on Sunday (US style).": "Тиждень починається з неділі (як у США).",
  "Don't show church feasts or fasts.": "Не показувати церковні свята й пости.",
  "Ukrainian Greek Catholic calendar (new style since 2023): Eastern Easter, Great Lent and the other Byzantine fasts.":
    "Календар УГКЦ (новий стиль з 2023 року): східний Великдень, Великий піст та інші візантійські пости.",
  "Orthodox Church of Ukraine (new calendar since 2023): same Byzantine great feasts, Eastern Easter and fasts as the Greek Catholic calendar, Christmas on 25 December.":
    "Православна церква України (новий календар з 2023 року): ті самі великі візантійські свята, східний Великдень і пости, що й у греко-католицькому календарі; Різдво 25 грудня.",
  "Roman Catholic calendar: Western Easter, Lent and Advent.": "Римо-католицький календар: західний Великдень, Великий піст і Адвент.",
  "Only the great feasts (Easter, Christmas, Theophany, the twelve great feasts…).":
    "Лише великі свята (Великдень, Різдво, Богоявлення, дванадесяті свята…).",
  "Also a saint or commemoration on every day, in small text.": "Також святий або пам’ять на кожен день, дрібним шрифтом.",
  "{colour} for public holidays": "{colour} — для державних свят",
  "{colour} for church feasts": "{colour} — для церковних свят",
  "{colour} for fasting days": "{colour} — для днів посту",
  "{colour} for weekends": "{colour} — для вихідних",
  "Inter — clean modern sans-serif.": "Inter — чистий сучасний шрифт без зарубок.",
  "JetBrains Mono — monospaced, technical look.": "JetBrains Mono — моноширинний, «технічний» вигляд.",
  "Liberation Sans — Arial-compatible sans-serif.": "Liberation Sans — без зарубок, сумісний з Arial.",
  "Liberation Serif — Times-compatible serif.": "Liberation Serif — із зарубками, сумісний з Times.",
  "Liberation Mono — Courier-compatible monospace.": "Liberation Mono — моноширинний, сумісний з Courier.",
  "Page size for printing and PDF. Pages are portrait, one month per page.":
    "Розмір сторінки для друку й PDF. Сторінки вертикальні, один місяць на сторінку.",
  "How much of each page is photos; the rest is the month grid.": "Яку частину сторінки займають фото; решта — сітка місяця.",
  "Space between photos on the same page.": "Відстань між фото на одній сторінці.",
  "Rounding of photo corners.": "Заокруглення кутів фото.",
  "Add a cover page with one big photo and the year.": "Додати обкладинку з одним великим фото й роком.",
  "Text shown on the cover under the year (e.g. your family name).": "Напис на обкладинці під роком (наприклад, ваше прізвище).",
  "On: keep a 16 mm top margin for the printer's punched holes and the hanger cut-out, shown as grey holes in the preview (never printed). Off: no binder — photos start at the normal margin.":
    "Увімкнено: угорі лишається поле 16 мм для отворів під пружину й вирізу для підвісу; у перегляді їх показано сірим (вони не друкуються). Вимкнено: без пружини — фото починаються від звичайного поля.",
  "Binder area — the printer punches these holes for the wire binding and cuts the half-moon for the hanger. Shown only in the preview, not printed.":
    "Зона кріплення — у друкарні тут проб’ють отвори для пружини й виріжуть півмісяць для підвісу. Видно лише в перегляді, не друкується.",
  "Write holiday and feast names inside the day cells.": "Писати назви свят у клітинках днів.",
  "When a holiday falls on a weekend, show the moved day off (перенесено) on the next working day.":
    "Якщо свято припадає на вихідний, показувати перенесений вихідний у наступний робочий день.",
  "App version, the commit it was built from (opens on GitHub) and the build date.":
    "Версія застосунку, коміт, з якого його зібрано (відкривається на GitHub), і дата збірки.",
  "Light theme": "Світла тема",
  "Automatic — follow the system's light or dark setting": "Автоматично — як у налаштуваннях системи",
  "Dark theme. Calendar pages stay white, as they print.": "Темна тема. Сторінки календаря лишаються білими, як на друку.",
  "Interface language. The language printed on the calendar is set separately, under Calendar.":
    "Мова інтерфейсу. Мова самого календаря вибирається окремо, у розділі «Календар».",
  "Open a project .zip saved earlier. Replaces the current calendar and pictures in this browser.":
    "Відкрити збережений раніше проєкт .zip. Замінить поточний календар і фото в цьому браузері.",
  "Download the whole project — settings, layouts, crops and all pictures — as one .zip to continue later or on another computer.":
    "Завантажити весь проєкт — налаштування, макети, кадрування й усі фото — одним файлом .zip, щоб продовжити пізніше або на іншому комп’ютері.",
  "Fit a whole page into the preview (at most 100% — real size on big screens). Turns off when you drag the slider.":
    "Показувати сторінку повністю (не більше 100% — реальний розмір на великих екранах). Вимикається, коли рухаєте повзунок.",
  "Preview zoom (does not affect printing).": "Масштаб перегляду (не впливає на друк).",
  "Open the print dialog. Pick “Save as PDF” and margins “None” for the sharpest PDF.":
    "Відкрити вікно друку. Для найчіткішого PDF виберіть «Зберегти як PDF» і поля «Немає».",
  "Render every page to images and download one PDF file.": "Перетворити всі сторінки на зображення й завантажити одним файлом PDF.",
  "Resolution of Download PDF: higher is sharper but larger.": "Роздільність PDF: що більша, то чіткіше, але файл більший.",
  "Previous layout for this page's frames.": "Попередній макет рамок цієї сторінки.",
  "Next layout: change how the frames are arranged.": "Наступний макет: змінити розташування рамок.",
  "Add a frame to this page (up to 4).": "Додати рамку на цю сторінку (до 4).",
  "Remove the last frame from this page.": "Прибрати останню рамку з цієї сторінки.",
  "Pick the frame layout that crops these photos the least.": "Підібрати макет, який найменше обрізає ці фото.",
} as const;

export type Key = keyof typeof UK;
export type UiLang = "en" | "uk";

const STORE = "ui-lang";

/** The saved choice, else the first of the browser's languages that we have, else English. */
function initialLang(): UiLang {
  let saved: string | null = null;
  try { saved = localStorage.getItem(STORE); } catch { /* storage blocked */ }
  if (saved === "en" || saved === "uk") return saved;
  const known = navigator.languages.map(l => l.split("-")[0]).find(l => l === "en" || l === "uk");
  return known === "uk" ? "uk" : "en";
}

export let uiLang: UiLang = initialLang();

export function t(key: Key, vars: Record<string, string | number> = {}): string {
  const text: string = uiLang === "uk" ? UK[key] : key;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

// ------------------------------------------------------------------ fixed text in index.html

const ATTRS = ["title", "aria-label", "placeholder"];
const known = (s: string): s is Key => Object.hasOwn(UK, s);
let fixed: (() => void)[] | null = null;

/** Remember where each translatable text and attribute of index.html is (its English text is the key). */
function collect(): (() => void)[] {
  const out: (() => void)[] = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const node = n, raw = n.nodeValue || "", key = raw.trim();
    if (!known(key)) continue;
    const [before, after] = [/^\s*/.exec(raw)![0], /\s*$/.exec(raw)![0]];
    out.push(() => { node.nodeValue = before + t(key) + after; });
  }
  for (const el of document.body.querySelectorAll(ATTRS.map(a => `[${a}]`).join()))
    for (const a of ATTRS) {
      const key = el.getAttribute(a);
      if (key && known(key)) out.push(() => el.setAttribute(a, t(key)));
    }
  return out;
}

/** Translate index.html in place. First call must come before anything else is rendered into it. */
export function translateStatic() {
  fixed ??= collect();
  fixed.forEach(apply => apply());
  document.title = t("Photo Calendar Creator");
  document.documentElement.lang = uiLang;
}

export function setUiLang(lang: UiLang) {
  uiLang = lang;
  try { localStorage.setItem(STORE, lang); } catch { /* storage blocked */ }
  translateStatic();
}
