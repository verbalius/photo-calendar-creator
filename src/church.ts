/* Major Christian feasts and fasting periods.
 *
 * - "roman": Roman Catholic (Gregorian calendar, Western Easter).
 * - "greek": Greek Catholic, "new calendar" as adopted by the Ukrainian Greek
 *   Catholic Church in 2023: fixed feasts on Gregorian dates (Christmas 25 Dec),
 *   while Easter and everything that depends on it follows the Eastern Paschalion.
 * - "orthodox": Orthodox Church of Ukraine (OCU), which moved to the same New Julian
 *   calendar on 1 Sept 2023: the same Byzantine great feasts, fasts and Paschalion.
 */

export type Rite = "none" | "roman" | "greek" | "orthodox";
export interface Feast { date: string; name: string; kind: "feast" | "fast_day" | "saint" }
export interface Fast { start: string; end: string; name: string }
export interface ChurchCalendar { easter: string | null; feasts: Feast[]; fasts: Fast[] }

/** Dates are handled as UTC midnight to avoid DST surprises. */
const D = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const add = (d: Date, days: number) => new Date(d.getTime() + days * 86400000);
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export function westernEaster(year: number): Date {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return D(year, Math.floor(n / 31), (n % 31) + 1);
}

/** Orthodox / Eastern Easter expressed as a Gregorian date (Meeus' Julian algorithm). */
export function easternEaster(year: number): Date {
  const a = year % 4, b = year % 7, c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const n = d + e + 114;
  const julian = D(year, Math.floor(n / 31), (n % 31) + 1);
  const offset = Math.floor(year / 100) - Math.floor(year / 400) - 2; // Julian -> Gregorian (13 days in 1900-2099)
  return add(julian, offset);
}

// key: [english, ukrainian, polish]
const NAMES: Record<string, [string, string, string]> = {
  easter: ["Easter", "Великдень", "Wielkanoc"],
  easter_monday: ["Easter Monday", "Світлий понеділок", "Poniedziałek Wielkanocny"],
  palm: ["Palm Sunday", "Квітна неділя", "Niedziela Palmowa"],
  good_friday: ["Good Friday", "Страсна п'ятниця", "Wielki Piątek"],
  holy_thursday: ["Holy Thursday", "Великий четвер", "Wielki Czwartek"],
  ascension: ["Ascension", "Вознесіння", "Wniebowstąpienie"],
  pentecost: ["Pentecost", "Зіслання Святого Духа", "Zesłanie Ducha Świętego"],
  christmas_eve: ["Christmas Eve", "Святвечір", "Wigilia"],
  christmas: ["Christmas", "Різдво Христове", "Boże Narodzenie"],
  annunciation: ["Annunciation", "Благовіщення", "Zwiastowanie Pańskie"],
  transfiguration: ["Transfiguration", "Преображення", "Przemienienie Pańskie"],
  nativity_mary: ["Nativity of Mary", "Різдво Богородиці", "Narodzenie NMP"],
  exaltation: ["Exaltation of the Cross", "Воздвиження Хреста", "Podwyższenie Krzyża"],
  peter_paul: ["Sts Peter & Paul", "Петра і Павла", "Śś. Piotra i Pawła"],
  john_nativity: ["Nativity of St John", "Різдво Івана Хрестителя", "Narodzenie Jana Chrzciciela"],
  presentation: ["Presentation of the Lord", "Стрітення Господнє", "Ofiarowanie Pańskie"],
  mary_mother: ["Mary, Mother of God", "Пресвятої Богородиці", "Świętej Bożej Rodzicielki"],
  epiphany: ["Epiphany", "Богоявлення", "Objawienie Pańskie"],
  ash_wednesday: ["Ash Wednesday", "Попільна середа", "Środa Popielcowa"],
  st_joseph: ["St Joseph", "Св. Йосифа", "Św. Józefa"],
  divine_mercy: ["Divine Mercy Sunday", "Неділя Божого Милосердя", "Niedziela Miłosierdzia"],
  trinity: ["Holy Trinity", "Пресвятої Трійці", "Trójcy Przenajświętszej"],
  corpus_christi: ["Corpus Christi", "Пресвятих Тіла і Крові", "Boże Ciało"],
  sacred_heart: ["Sacred Heart", "Пресвятого Серця Ісуса", "Najśw. Serca Pana Jezusa"],
  assumption: ["Assumption of Mary", "Успіння Богородиці", "Wniebowzięcie NMP"],
  all_saints: ["All Saints", "Всіх Святих", "Wszystkich Świętych"],
  all_souls: ["All Souls", "Задушний день", "Dzień Zaduszny"],
  christ_king: ["Christ the King", "Христа Царя", "Chrystusa Króla"],
  advent1: ["1st Sunday of Advent", "1-ша неділя Адвенту", "I Niedziela Adwentu"],
  immaculate: ["Immaculate Conception", "Непорочне Зачаття", "Niepokalane Poczęcie"],
  st_stephen: ["St Stephen", "Св. Стефана", "Św. Szczepana"],
  circumcision: ["Circumcision · St Basil", "Обрізання Господнє · св. Василія", "Obrzezanie · św. Bazylego"],
  theophany_eve: ["Theophany Eve", "Йорданський Святвечір", "Wigilia Jordanu"],
  theophany: ["Theophany", "Богоявлення (Йордан)", "Teofania (Jordan)"],
  pascha: ["Pascha", "Великдень", "Pascha"],
  bright_monday: ["Bright Monday", "Світлий понеділок", "Jasny Poniedziałek"],
  great_friday: ["Great Friday", "Страсна п'ятниця", "Wielki Piątek"],
  spirit_monday: ["Holy Spirit Monday", "Святого Духа", "Poniedziałek Ducha Świętego"],
  trinity_east: ["Holy Trinity", "Трійця", "Trójca Święta"],
  dormition: ["Dormition", "Успіння Богородиці", "Zaśnięcie Bogurodzicy"],
  beheading: ["Beheading of St John", "Усікновення глави Івана", "Ścięcie Jana Chrzciciela"],
  protection: ["Protection of the Theotokos", "Покрова Богородиці", "Pokrow Bogurodzicy"],
  entry: ["Entry of the Theotokos", "Введення в храм Богородиці", "Wprowadzenie Bogurodzicy"],
  st_nicholas: ["St Nicholas", "Св. Миколая", "Św. Mikołaja"],
  clean_monday: ["Clean Monday", "Чистий понеділок", "Czysty Poniedziałek"],
  f_lent: ["Lent", "Великий піст", "Wielki Post"],
  f_advent: ["Advent", "Адвент", "Adwent"],
  f_great_lent: ["Great Lent", "Великий піст", "Wielki Post"],
  f_apostles: ["Apostles' Fast", "Петрівський піст", "Post Apostolski"],
  f_dormition: ["Dormition Fast", "Успенський піст", "Post Zaśnięcia"],
  f_nativity: ["Nativity Fast", "Пилипівський піст", "Post Bożonarodzeniowy"],
};
const LANG_INDEX: Record<string, number> = { en: 0, uk: 1, pl: 2 };
const nameOf = (key: string, lang: string) => NAMES[key][LANG_INDEX[lang.slice(0, 2)] ?? 0];

type Raw = [Date, string, Feast["kind"]];

function roman(year: number): [Raw[], [Date, Date, string][]] {
  const E = westernEaster(year);
  const d = (m: number, dd: number) => D(year, m, dd);
  const christmas = d(12, 25);
  // 1st Sunday of Advent: 4th Sunday before Christmas.
  const back = christmas.getUTCDay() || 7; // days back to the previous Sunday (strictly before)
  const advent1 = add(christmas, -back - 21);
  // Annunciation moves to the Monday after Divine Mercy Sunday when in Holy Week / Easter octave.
  let annunciation = d(3, 25);
  if (annunciation >= add(E, -7) && annunciation <= add(E, 7)) annunciation = add(E, 8);
  // St Joseph moves out of Holy Week (to the Saturday before Palm Sunday).
  let joseph = d(3, 19);
  if (joseph >= add(E, -7) && joseph <= E) joseph = add(E, -8);

  const feasts: Raw[] = [
    [d(1, 1), "mary_mother", "feast"], [d(1, 6), "epiphany", "feast"], [d(2, 2), "presentation", "feast"],
    [add(E, -46), "ash_wednesday", "fast_day"], [joseph, "st_joseph", "feast"], [annunciation, "annunciation", "feast"],
    [add(E, -7), "palm", "feast"], [add(E, -3), "holy_thursday", "feast"], [add(E, -2), "good_friday", "fast_day"],
    [E, "easter", "feast"], [add(E, 1), "easter_monday", "feast"], [add(E, 7), "divine_mercy", "feast"],
    [add(E, 39), "ascension", "feast"], [add(E, 49), "pentecost", "feast"], [add(E, 56), "trinity", "feast"],
    [add(E, 60), "corpus_christi", "feast"], [add(E, 68), "sacred_heart", "feast"],
    [d(6, 24), "john_nativity", "feast"], [d(6, 29), "peter_paul", "feast"], [d(8, 6), "transfiguration", "feast"],
    [d(8, 15), "assumption", "feast"], [d(9, 8), "nativity_mary", "feast"], [d(9, 14), "exaltation", "feast"],
    [d(11, 1), "all_saints", "feast"], [d(11, 2), "all_souls", "feast"], [add(advent1, -7), "christ_king", "feast"],
    [advent1, "advent1", "feast"], [d(12, 8), "immaculate", "feast"], [d(12, 24), "christmas_eve", "feast"],
    [christmas, "christmas", "feast"], [d(12, 26), "st_stephen", "feast"],
  ];
  return [feasts, [[add(E, -46), add(E, -1), "f_lent"], [advent1, d(12, 24), "f_advent"]]];
}

function greek(year: number): [Raw[], [Date, Date, string][]] {
  const P = easternEaster(year);
  const d = (m: number, dd: number) => D(year, m, dd);
  const feasts: Raw[] = [
    [d(1, 1), "circumcision", "feast"], [d(1, 5), "theophany_eve", "fast_day"], [d(1, 6), "theophany", "feast"],
    [d(2, 2), "presentation", "feast"], [d(3, 25), "annunciation", "feast"],
    [add(P, -48), "clean_monday", "fast_day"], [add(P, -7), "palm", "feast"], [add(P, -2), "great_friday", "fast_day"],
    [P, "pascha", "feast"], [add(P, 1), "bright_monday", "feast"], [add(P, 39), "ascension", "feast"],
    [add(P, 49), "trinity_east", "feast"], [add(P, 50), "spirit_monday", "feast"],
    [d(6, 24), "john_nativity", "feast"], [d(6, 29), "peter_paul", "feast"], [d(8, 6), "transfiguration", "feast"],
    [d(8, 15), "dormition", "feast"], [d(8, 29), "beheading", "fast_day"], [d(9, 8), "nativity_mary", "feast"],
    [d(9, 14), "exaltation", "fast_day"], [d(10, 1), "protection", "feast"], [d(11, 21), "entry", "feast"],
    [d(12, 6), "st_nicholas", "feast"], [d(12, 24), "christmas_eve", "fast_day"], [d(12, 25), "christmas", "feast"],
  ];
  const fasts: [Date, Date, string][] = [
    [add(P, -48), add(P, -1), "f_great_lent"],
    [add(P, 57), d(6, 28), "f_apostles"], // Monday after All Saints Sunday until 28 June (may be empty)
    [d(8, 1), d(8, 14), "f_dormition"],
    [d(11, 15), d(12, 24), "f_nativity"],
  ];
  return [feasts, fasts];
}

export function churchCalendar(year: number, rite: Rite, lang = "en"): ChurchCalendar {
  if (rite === "none") return { easter: null, feasts: [], fasts: [] };
  const [feasts, fasts] = rite === "roman" ? roman(year) : greek(year); // greek + orthodox share the Byzantine calendar
  return {
    easter: isoDate(rite === "roman" ? westernEaster(year) : easternEaster(year)),
    feasts: feasts
      .sort((a, b) => a[0].getTime() - b[0].getTime())
      .map(([dt, k, kind]) => ({ date: isoDate(dt), name: nameOf(k, lang), kind })),
    fasts: fasts
      .filter(([s, e]) => s <= e)
      .map(([s, e, k]) => ({ start: isoDate(s), end: isoDate(e), name: nameOf(k, lang) })),
  };
}
