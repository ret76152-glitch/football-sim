/* FOOTBALL SIM — страны, лиги, сезоны, национальности
   Данные: структурированные записи, совместимые с JSON.
   Историческая точность: названия лиг и структура сезонов — реальные (2012/13–2026/27).
   Количество клубов в базе может быть меньше реального размера лиги — см. README. */

(function (FS) {
  "use strict";

  FS.SEASONS = [
    { id: "2012/13", start: 2012, end: 2013, label: "2012/13" },
    { id: "2013/14", start: 2013, end: 2014, label: "2013/14" },
    { id: "2014/15", start: 2014, end: 2015, label: "2014/15" },
    { id: "2015/16", start: 2015, end: 2016, label: "2015/16" },
    { id: "2016/17", start: 2016, end: 2017, label: "2016/17" },
    { id: "2017/18", start: 2017, end: 2018, label: "2017/18" },
    { id: "2018/19", start: 2018, end: 2019, label: "2018/19" },
    { id: "2019/20", start: 2019, end: 2020, label: "2019/20" },
    { id: "2020/21", start: 2020, end: 2021, label: "2020/21" },
    { id: "2021/22", start: 2021, end: 2022, label: "2021/22" },
    { id: "2022/23", start: 2022, end: 2023, label: "2022/23" },
    { id: "2023/24", start: 2023, end: 2024, label: "2023/24" },
    { id: "2024/25", start: 2024, end: 2025, label: "2024/25" },
    { id: "2025/26", start: 2025, end: 2026, label: "2025/26" },
    { id: "2026/27", start: 2026, end: 2027, label: "2026/27" }
  ];

  /* 40 национальных лиг.
     ucl/uel/uecl — ориентировочные слоты еврокубков, rel — зона вылета,
     cal — календарь: autumn (август—май) или spring (календарный год). */
  FS.LEAGUES = [
    { id: "eng", country: "Англия", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", name: "Премьер-лига", short: "АПЛ", teams: 20, ucl: 4, uel: 2, uecl: 1, rel: 3, pro: 0, cal: "autumn", strength: 92, tier2: "Чемпионшип" },
    { id: "esp", country: "Испания", flag: "🇪🇸", name: "Ла Лига", short: "Ла Лига", teams: 20, ucl: 4, uel: 2, uecl: 1, rel: 3, pro: 0, cal: "autumn", strength: 90, tier2: "Сегунда" },
    { id: "ger", country: "Германия", flag: "🇩🇪", name: "Бундеслига", short: "Бундеслига", teams: 18, ucl: 4, uel: 2, uecl: 1, rel: 2, pro: 1, cal: "autumn", strength: 89, tier2: "2. Бундеслига" },
    { id: "ita", country: "Италия", flag: "🇮🇹", name: "Серия A", short: "Серия A", teams: 20, ucl: 4, uel: 2, uecl: 1, rel: 3, pro: 0, cal: "autumn", strength: 89, tier2: "Серия B" },
    { id: "fra", country: "Франция", flag: "🇫🇷", name: "Лига 1", short: "Лига 1", teams: 18, ucl: 3, uel: 2, uecl: 1, rel: 2, pro: 1, cal: "autumn", strength: 86, tier2: "Лига 2" },
    { id: "por", country: "Португалия", flag: "🇵🇹", name: "Примейра-лига", short: "Примейра", teams: 18, ucl: 2, uel: 2, uecl: 1, rel: 2, pro: 1, cal: "autumn", strength: 82, tier2: "Лига 2" },
    { id: "ned", country: "Нидерланды", flag: "🇳🇱", name: "Эредивизи", short: "Эредивизи", teams: 18, ucl: 2, uel: 2, uecl: 2, rel: 2, pro: 1, cal: "autumn", strength: 81, tier2: "Эрсте Дивизи" },
    { id: "bel", country: "Бельгия", flag: "🇧🇪", name: "Про-лига", short: "Про-лига", teams: 16, ucl: 1, uel: 2, uecl: 2, rel: 2, pro: 1, cal: "autumn", strength: 79, tier2: "Челленджер Про-лига" },
    { id: "ukr", country: "Украина", flag: "🇺🇦", name: "Украинская Премьер-лига", short: "УПЛ", teams: 16, ucl: 1, uel: 1, uecl: 2, rel: 2, pro: 0, cal: "autumn", strength: 75, tier2: "Первая лига" },
    { id: "tur", country: "Турция", flag: "🇹🇷", name: "Суперлига", short: "Суперлига", teams: 20, ucl: 1, uel: 2, uecl: 2, rel: 3, pro: 1, cal: "autumn", strength: 80, tier2: "Первая лига" },
    { id: "sco", country: "Шотландия", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", name: "Премьершип", short: "Премьершип", teams: 12, ucl: 1, uel: 1, uecl: 2, rel: 1, pro: 1, cal: "autumn", strength: 74, tier2: "Чемпионшип" },
    { id: "aut", country: "Австрия", flag: "🇦🇹", name: "Бундеслига Австрии", short: "Бундеслига", teams: 12, ucl: 1, uel: 1, uecl: 2, rel: 1, pro: 1, cal: "autumn", strength: 75, tier2: "2. Лига" },
    { id: "sui", country: "Швейцария", flag: "🇨🇭", name: "Суперлига Швейцарии", short: "Суперлига", teams: 12, ucl: 1, uel: 1, uecl: 2, rel: 1, pro: 1, cal: "autumn", strength: 76, tier2: "Челлендж-лига" },
    { id: "gre", country: "Греция", flag: "🇬🇷", name: "Суперлига Греции", short: "Суперлига", teams: 14, ucl: 1, uel: 1, uecl: 2, rel: 2, pro: 0, cal: "autumn", strength: 75, tier2: "Суперлига 2" },
    { id: "rus", country: "Россия", flag: "🇷🇺", name: "Российская Премьер-лига", short: "РПЛ", teams: 16, ucl: 0, uel: 0, uecl: 0, rel: 2, pro: 2, cal: "autumn", strength: 77, tier2: "Первая лига" },
    { id: "pol", country: "Польша", flag: "🇵🇱", name: "Экстракласса", short: "Экстракласса", teams: 18, ucl: 1, uel: 1, uecl: 2, rel: 3, pro: 0, cal: "autumn", strength: 73, tier2: "Первая лига" },
    { id: "cze", country: "Чехия", flag: "🇨🇿", name: "Фортуна Лига", short: "Фортуна Лига", teams: 16, ucl: 1, uel: 1, uecl: 2, rel: 2, pro: 1, cal: "autumn", strength: 72, tier2: "2. Лига" },
    { id: "cro", country: "Хорватия", flag: "🇭🇷", name: "HNL", short: "HNL", teams: 10, ucl: 1, uel: 1, uecl: 2, rel: 1, pro: 0, cal: "autumn", strength: 73, tier2: "Первая лига" },
    { id: "srb", country: "Сербия", flag: "🇷🇸", name: "Суперлига Сербии", short: "Суперлига", teams: 16, ucl: 1, uel: 1, uecl: 1, rel: 2, pro: 0, cal: "autumn", strength: 71, tier2: "Первая лига" },
    { id: "den", country: "Дания", flag: "🇩🇰", name: "Суперлига Дании", short: "Суперлига", teams: 12, ucl: 1, uel: 1, uecl: 2, rel: 1, pro: 1, cal: "autumn", strength: 73, tier2: "1-й дивизион" },
    { id: "swe", country: "Швеция", flag: "🇸🇪", name: "Аллсвенскан", short: "Аллсвенскан", teams: 16, ucl: 1, uel: 1, uecl: 2, rel: 2, pro: 1, cal: "spring", strength: 71, tier2: "Суперэттан" },
    { id: "nor", country: "Норвегия", flag: "🇳🇴", name: "Элитсерия", short: "Элитсерия", teams: 16, ucl: 1, uel: 1, uecl: 2, rel: 2, pro: 0, cal: "spring", strength: 72, tier2: "ОБОС-лига" },
    { id: "fin", country: "Финляндия", flag: "🇫🇮", name: "Вейккауслига", short: "Вейккауслига", teams: 12, ucl: 1, uel: 1, uecl: 1, rel: 1, pro: 1, cal: "spring", strength: 66, tier2: "Юккёнен" },
    { id: "rou", country: "Румыния", flag: "🇷🇴", name: "Лига I", short: "Лига I", teams: 16, ucl: 1, uel: 1, uecl: 1, rel: 2, pro: 0, cal: "autumn", strength: 69, tier2: "Лига II" },
    { id: "bul", country: "Болгария", flag: "🇧🇬", name: "Первая лига", short: "Первая лига", teams: 16, ucl: 1, uel: 1, uecl: 1, rel: 2, pro: 1, cal: "autumn", strength: 67, tier2: "Вторая лига" },
    { id: "hun", country: "Венгрия", flag: "🇭🇺", name: "NB I", short: "NB I", teams: 12, ucl: 1, uel: 1, uecl: 1, rel: 1, pro: 1, cal: "autumn", strength: 68, tier2: "NB II" },
    { id: "svk", country: "Словакия", flag: "🇸🇰", name: "Фортуна Лига Словакии", short: "Фортуна Лига", teams: 12, ucl: 1, uel: 1, uecl: 2, rel: 1, pro: 1, cal: "autumn", strength: 67, tier2: "2. Лига" },
    { id: "svn", country: "Словения", flag: "🇸🇮", name: "Прва Лига", short: "Прва Лига", teams: 10, ucl: 1, uel: 1, uecl: 2, rel: 1, pro: 0, cal: "autumn", strength: 66, tier2: "2. СНЛ" },
    { id: "cyp", country: "Кипр", flag: "🇨🇾", name: "Первый дивизион", short: "Первый дивизион", teams: 14, ucl: 1, uel: 1, uecl: 1, rel: 2, pro: 0, cal: "autumn", strength: 65, tier2: "Второй дивизион" },
    { id: "irl", country: "Ирландия", flag: "🇮🇪", name: "Премьер-дивизион", short: "Премьер-дивизион", teams: 10, ucl: 1, uel: 1, uecl: 1, rel: 1, pro: 1, cal: "spring", strength: 64, tier2: "Первый дивизион" },
    { id: "wal", country: "Уэльс", flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿", name: "Кимру Премьер", short: "Кимру Премьер", teams: 12, ucl: 1, uel: 1, uecl: 1, rel: 1, pro: 1, cal: "autumn", strength: 58, tier2: "Кимру Норт/Саут" },
    { id: "usa", country: "США", flag: "🇺🇸", name: "MLS", short: "MLS", teams: 16, ucl: 0, uel: 0, uecl: 0, rel: 0, pro: 0, cal: "spring", strength: 74, tier2: "" },
    { id: "bra", country: "Бразилия", flag: "🇧🇷", name: "Серия A", short: "Серия A", teams: 20, ucl: 0, uel: 0, uecl: 0, rel: 4, pro: 0, cal: "spring", strength: 83, tier2: "Серия B" },
    { id: "arg", country: "Аргентина", flag: "🇦🇷", name: "Примера Дивисьон", short: "Примера", teams: 20, ucl: 0, uel: 0, uecl: 0, rel: 2, pro: 0, cal: "spring", strength: 80, tier2: "Примера Насьональ" },
    { id: "mex", country: "Мексика", flag: "🇲🇽", name: "Лига MX", short: "Лига MX", teams: 18, ucl: 0, uel: 0, uecl: 0, rel: 0, pro: 0, cal: "spring", strength: 77, tier2: "Ассенсо MX" },
    { id: "jpn", country: "Япония", flag: "🇯🇵", name: "J1 Лига", short: "J1", teams: 16, ucl: 0, uel: 0, uecl: 0, rel: 2, pro: 0, cal: "spring", strength: 75, tier2: "J2" },
    { id: "kor", country: "Южная Корея", flag: "🇰🇷", name: "K Лига 1", short: "K Лига 1", teams: 12, ucl: 0, uel: 0, uecl: 0, rel: 1, pro: 1, cal: "spring", strength: 73, tier2: "K Лига 2" },
    { id: "ksa", country: "Саудовская Аравия", flag: "🇸🇦", name: "Саудовская Про-лига", short: "Про-лига", teams: 16, ucl: 0, uel: 0, uecl: 0, rel: 2, pro: 0, cal: "autumn", strength: 79, tier2: "Первый дивизион" },
    { id: "aus", country: "Австралия", flag: "🇦🇺", name: "A-Лига", short: "A-Лига", teams: 12, ucl: 0, uel: 0, uecl: 0, rel: 0, pro: 0, cal: "spring", strength: 71, tier2: "" },
    { id: "uae", country: "ОАЭ", flag: "🇦🇪", name: "Про-лига ОАЭ", short: "Про-лига", teams: 12, ucl: 0, uel: 0, uecl: 0, rel: 1, pro: 0, cal: "autumn", strength: 70, tier2: "Первый дивизион" }
  ];

  FS.leagueById = {};
  FS.LEAGUES.forEach(function (l) { FS.leagueById[l.id] = l; });

  /* Национальности игроков (код → страна, флаг). */
  FS.NATIONS = {
    ARM: { name: "Армения", flag: "🇦🇲" }, ARG: { name: "Аргентина", flag: "🇦🇷" }, POR: { name: "Португалия", flag: "🇵🇹" },
    BRA: { name: "Бразилия", flag: "🇧🇷" }, FRA: { name: "Франция", flag: "🇫🇷" },
    NOR: { name: "Норвегия", flag: "🇳🇴" }, EGY: { name: "Египет", flag: "🇪🇬" },
    CRO: { name: "Хорватия", flag: "🇭🇷" }, GER: { name: "Германия", flag: "🇩🇪" },
    BEL: { name: "Бельгия", flag: "🇧🇪" }, POL: { name: "Польша", flag: "🇵🇱" },
    ESP: { name: "Испания", flag: "🇪🇸" }, URU: { name: "Уругвай", flag: "🇺🇾" },
    NED: { name: "Нидерланды", flag: "🇳🇱" }, SWE: { name: "Швеция", flag: "🇸🇪" },
    ITA: { name: "Италия", flag: "🇮🇹" }, SVN: { name: "Словения", flag: "🇸🇮" },
    CRC: { name: "Коста-Рика", flag: "🇨🇷" }, NGA: { name: "Нигерия", flag: "🇳🇬" },
    USA: { name: "США", flag: "🇺🇸" }, TUR: { name: "Турция", flag: "🇹🇷" },
    GEO: { name: "Грузия", flag: "🇬🇪" }, MAR: { name: "Марокко", flag: "🇲🇦" },
    ALG: { name: "Алжир", flag: "🇩🇿" }, SEN: { name: "Сенегал", flag: "🇸🇳" },
    GHA: { name: "Гана", flag: "🇬🇭" }, CIV: { name: "Кот-д’Ивуар", flag: "🇨🇮" },
    CMR: { name: "Камерун", flag: "🇨🇲" }, GUI: { name: "Гвинея", flag: "🇬🇳" },
    MLI: { name: "Мали", flag: "🇲🇱" }, DEN: { name: "Дания", flag: "🇩🇰" },
    SUI: { name: "Швейцария", flag: "🇨🇭" }, AUT: { name: "Австрия", flag: "🇦🇹" },
    CZE: { name: "Чехия", flag: "🇨🇿" }, SVK: { name: "Словакия", flag: "🇸🇰" },
    SRB: { name: "Сербия", flag: "🇷🇸" }, HUN: { name: "Венгрия", flag: "🇭🇺" },
    ROU: { name: "Румыния", flag: "🇷🇴" }, BUL: { name: "Болгария", flag: "🇧🇬" },
    UKR: { name: "Украина", flag: "🇺🇦" }, RUS: { name: "Россия", flag: "🇷🇺" },
    GRE: { name: "Греция", flag: "🇬🇷" }, SCO: { name: "Шотландия", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
    WAL: { name: "Уэльс", flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿" }, NIR: { name: "Северная Ирландия", flag: "🇬🇧" },
    IRL: { name: "Ирландия", flag: "🇮🇪" }, FIN: { name: "Финляндия", flag: "🇫🇮" },
    JPN: { name: "Япония", flag: "🇯🇵" }, KOR: { name: "Южная Корея", flag: "🇰🇷" },
    AUS: { name: "Австралия", flag: "🇦🇺" }, IRN: { name: "Иран", flag: "🇮🇷" },
    KSA: { name: "Саудовская Аравия", flag: "🇸🇦" }, UAE: { name: "ОАЭ", flag: "🇦🇪" },
    QAT: { name: "Катар", flag: "🇶🇦" }, MEX: { name: "Мексика", flag: "🇲🇽" },
    COL: { name: "Колумбия", flag: "🇨🇴" }, CHI: { name: "Чили", flag: "🇨🇱" },
    ECU: { name: "Эквадор", flag: "🇪🇨" }, PAR: { name: "Парагвай", flag: "🇵🇾" },
    PER: { name: "Перу", flag: "🇵🇪" }, CAN: { name: "Канада", flag: "🇨🇦" },
    JAM: { name: "Ямайка", flag: "🇯🇲" }, BIH: { name: "Босния и Герцеговина", flag: "🇧🇦" },
    MKD: { name: "Северная Македония", flag: "🇲🇰" }, ALB: { name: "Албания", flag: "🇦🇱" },
    MNE: { name: "Черногория", flag: "🇲🇪" }, ISR: { name: "Израиль", flag: "🇮🇱" },
    CYP: { name: "Кипр", flag: "🇨🇾" }, BLR: { name: "Беларусь", flag: "🇧🇾" },
    KAZ: { name: "Казахстан", flag: "🇰🇿" }, UZB: { name: "Узбекистан", flag: "🇺🇿" },
    ANG: { name: "Ангола", flag: "🇦🇴" }, ZAM: { name: "Замбия", flag: "🇿🇲" },
    RSA: { name: "ЮАР", flag: "🇿🇦" }, TUN: { name: "Тунис", flag: "🇹🇳" },
    GAB: { name: "Габон", flag: "🇬🇦" }, BFA: { name: "Буркина-Фасо", flag: "🇧🇫" },
    COD: { name: "ДР Конго", flag: "🇨🇩" }, CPV: { name: "Кабо-Верде", flag: "🇨🇻" },
    NZL: { name: "Новая Зеландия", flag: "🇳🇿" }, IDN: { name: "Индонезия", flag: "🇮🇩" },
    THA: { name: "Таиланд", flag: "🇹🇭" }, CHN: { name: "Китай", flag: "🇨🇳" },
    ENG: { name: "Англия", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" }
  };

  /* Ориентировочная сила сборных (по уровню Эло/рейтинга FIFA, 2020-е).
     Используется как нижняя опора, если реальных игроков в базе мало. */
  FS.NATION_BASE = {
    ARG: 92, BRA: 91, FRA: 91, ESP: 90, ENG: 89, GER: 88, POR: 88, NED: 87, ITA: 87, BEL: 85,
    CRO: 85, URU: 85, COL: 84, MAR: 83, SEN: 82, MEX: 81, USA: 80, SUI: 81, DEN: 82, AUT: 80,
    TUR: 80, UKR: 79, POL: 79, SRB: 79, SWE: 78, NOR: 80, CZE: 77, HUN: 77, SCO: 77, WAL: 76,
    IRL: 74, GRE: 77, RUS: 78, FIN: 73, ROU: 74, BUL: 71, SVK: 74, SVN: 74, ALB: 73, BIH: 74,
    MKD: 71, MNE: 69, ISR: 72, CYP: 68, KAZ: 69, UZB: 70, JPN: 81, KOR: 79, AUS: 74, IRN: 78,
    KSA: 75, UAE: 70, QAT: 71, EGY: 76, NGA: 80, GHA: 77, CIV: 78, CMR: 77, ALG: 79, TUN: 74,
    MLI: 74, GUI: 71, GAB: 70, BFA: 71, COD: 72, RSA: 71, CPV: 69, CAN: 76, CRC: 72, JAM: 70,
    ECU: 79, CHI: 78, PER: 74, PAR: 75, ARM: 67, NZL: 68, IDN: 66, THA: 64, CHN: 64
  };

  FS.nationOf = function (code) {
    return FS.NATIONS[code] || { name: code || "—", flag: "🏳️" };
  };
})(window.FS = window.FS || {});

/* Конфедерации для отборочных циклов */
(function (FS) {
  FS.CONFEDERATIONS = {
    UEFA: ["ALB", "ARM", "AUT", "BLR", "BEL", "BIH", "BUL", "CRO", "CYP", "CZE", "DEN", "ENG", "FIN", "FRA", "GEO", "GER", "GRE", "HUN", "ISR", "ITA", "KAZ", "MNE", "NED", "MKD", "NIR", "NOR", "POL", "POR", "IRL", "ROU", "RUS", "SCO", "SRB", "SVK", "SVN", "ESP", "SWE", "SUI", "TUR", "UKR", "WAL"],
    CONMEBOL: ["ARG", "BRA", "URU", "COL", "CHI", "ECU", "PAR", "PER"],
    CONCACAF: ["USA", "MEX", "CAN", "CRC", "JAM"],
    AFC: ["JPN", "KOR", "AUS", "IRN", "KSA", "UAE", "QAT", "UZB", "CHN", "THA", "IDN"],
    CAF: ["EGY", "NGA", "GHA", "CIV", "CMR", "SEN", "MLI", "GUI", "GAB", "BFA", "COD", "RSA", "TUN", "ALG", "MAR", "ANG", "ZAM", "CPV"]
  };
  FS.confederationOf = function (nat) {
    const c = FS.CONFEDERATIONS;
    for (const k in c) if (c[k].indexOf(nat) !== -1) return k;
    return "OTHER";
  };
})(window.FS = window.FS || {});
