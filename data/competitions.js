/* FOOTBALL SIM — турниры, форматы и награды */

(function (FS) {
  "use strict";

  FS.COMPS = {
    ucl: { id: "ucl", name: "Лига чемпионов УЕФА", short: "ЛЧ", type: "club", color: "#0b84f3", icon: "🏆" },
    uel: { id: "uel", name: "Лига Европы УЕФА", short: "ЛЕ", type: "club", color: "#e8a317", icon: "🥈" },
    uecl: { id: "uecl", name: "Лига конференций УЕФА", short: "ЛК", type: "club", color: "#0f9d58", icon: "🥉" },
    wc: { id: "wc", name: "Чемпионат мира FIFA", short: "ЧМ", type: "national", color: "#0a2b4e", icon: "🌍" },
    euro: { id: "euro", name: "Чемпионат Европы UEFA", short: "EURO", type: "national", color: "#0b84f3", icon: "🇪🇺" },
    nl: { id: "nl", name: "Лига наций UEFA", short: "ЛН", type: "national", color: "#7a5af8", icon: "🎖" }
  };

  /* Формат Лиги чемпионов: общий этап с 36 командами — с сезона 2024/25. */
  FS.UCL_SWISS_FROM = 2024;

  /* Годы международных турниров (год начала сезона, турнир — следующим летом). */
  FS.INTL_YEARS = {
    wc: [2013, 2017, 2021, 2025],
    euro: [2015, 2019, 2023],
    nl: [2018, 2020, 2022, 2024, 2026]
  };

  FS.AWARDS = [
    { id: "ballon", name: "Золотой мяч", icon: "🏆" },
    { id: "golden_boot", name: "Золотая бутса", icon: "👟" },
    { id: "poty", name: "Игрок года", icon: "⭐" },
    { id: "young", name: "Молодой игрок года", icon: "🌱" },
    { id: "season", name: "Игрок сезона", icon: "📈" },
    { id: "toty", name: "Команда года", icon: "🎽" },
    { id: "ucl_best", name: "Лучший игрок Лиги чемпионов", icon: "🏅" },
    { id: "wc_best", name: "Лучший игрок чемпионата мира", icon: "🌍" },
    { id: "top_scorer", name: "Лучший бомбардир", icon: "⚽" },
    { id: "giant", name: "Гроза авторитетов", icon: "💥" }
  ];

  FS.awardById = {};
  FS.AWARDS.forEach(function (a) { FS.awardById[a.id] = a; });
})(window.FS = window.FS || {});

/* Национальные кубки — реальные названия для 40 лиг */
(function (FS) {
  FS.CUP_NAMES = {
    eng: "Кубок Англии (FA Cup)", esp: "Кубок Испании (Copa del Rey)", ger: "Кубок Германии (DFB-Pokal)",
    ita: "Кубок Италии (Coppa Italia)", fra: "Кубок Франции (Coupe de France)", por: "Кубок Португалии (Taça de Portugal)",
    ned: "Кубок Нидерландов (KNVB Beker)", bel: "Кубок Бельгии", ukr: "Кубок Украины", tur: "Кубок Турции",
    sco: "Кубок Шотландии", aut: "Кубок Австрии", sui: "Кубок Швейцарии", gre: "Кубок Греции",
    rus: "Кубок России", pol: "Кубок Польши", cze: "Кубок Чехии", cro: "Кубок Хорватии",
    srb: "Кубок Сербии", den: "Кубок Дании", swe: "Кубок Швеции", nor: "Кубок Норвегии",
    fin: "Кубок Финляндии", rou: "Кубок Румынии", bul: "Кубок Болгарии", hun: "Кубок Венгрии",
    svk: "Кубок Словакии", svn: "Кубок Словении", cyp: "Кубок Кипра", irl: "Кубок Ирландии",
    wal: "Кубок Уэльса", usa: "Открытый кубок США (US Open Cup)", bra: "Кубок Бразилии",
    arg: "Кубок Аргентины", mex: "Кубок Мексики", jpn: "Кубок Императора", kor: "Кубок Южной Кореи",
    ksa: "Кубок короля", aus: "Кубок Австралии", uae: "Кубок Президента ОАЭ"
  };
  FS.cupNameFor = function (leagueId) { return FS.CUP_NAMES[leagueId] || "Национальный кубок"; };
})(window.FS = window.FS || {});

/* Реальные футбольные агенты (публичные представители) — для переговоров в карьере.
   Репутация и комиссия — игровые параметры, не официальные данные. */
(function (FS) {
  FS.AGENTS = [
    { id: "mendes", name: "Jorge Mendes", agency: "Gestifute", rep: 92, feePct: 0.10 },
    { id: "barnett", name: "Jonathan Barnett", agency: "Stellar", rep: 84, feePct: 0.08 },
    { id: "pimenta", name: "Rafaela Pimenta", agency: "Pimenta Sport", rep: 86, feePct: 0.09 },
    { id: "zahavi", name: "Pini Zahavi", agency: "Zahavi", rep: 82, feePct: 0.07 }
  ];
  FS.agentById = {};
  FS.AGENTS.forEach(function (a) { FS.agentById[a.id] = a; });
})(window.FS = window.FS || {});

/* Пресс-конференции тренера: вопросы и варианты ответов */
(function (FS) {
  FS.PRESS_QUESTIONS = [
    { q: "Как оцениваете готовность команды к сезону?", options: [
      { text: "Мы готовы бороться за максимум", morale: 6, rep: 2, fans: 4 },
      { text: "Нужно время, чтобы набрать форму", morale: 2, rep: 0, fans: -1 },
      { text: "Всё решат трансферы", morale: -3, rep: -1, fans: -2 }
    ]},
    { q: "Что для вас важнее — результат или игра?", options: [
      { text: "Результат всегда первичен", morale: 2, rep: 1, fans: 2 },
      { text: "Игра и развитие важнее", morale: 3, rep: 2, fans: 0 },
      { text: "Мне безразлично мнение со стороны", morale: -2, rep: -2, fans: -4 }
    ]},
    { q: "Как относитесь к давлению со стороны болельщиков?", options: [
      { text: "Понимаю их и разделяю амбиции", morale: 3, rep: 2, fans: 5 },
      { text: "Критика — часть работы", morale: 1, rep: 1, fans: 1 },
      { text: "Болельщики не разбираются в футболе", morale: -4, rep: -3, fans: -8 }
    ]},
    { q: "Ваш главный конкурент в борьбе за высокие места?", options: [
      { text: "Смотрим только на себя", morale: 3, rep: 2, fans: 2 },
      { text: "Уважаем соперников, но не боимся", morale: 2, rep: 1, fans: 2 },
      { text: "Мы сильнее любого конкурента", morale: 1, rep: 1, fans: 3 }
    ]}
  ];
})(window.FS = window.FS || {});
