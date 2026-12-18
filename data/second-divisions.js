/* FOOTBALL SIM — реальные клубы вторых дивизионов (для обмена между дивизионами).
   Формат: [id, название, аббревиатура, цвет1, цвет2, рейтинг].
   Клубы участвуют в системе повышения/понижения и в национальных кубках. */

(function (FS) {
  "use strict";
  FS.RAW_SECOND = {
    eng: [
      ["sd-sunderland", "Sunderland", "SUN", "#EB172B", "#FFFFFF", 70],
      ["sd-sheffield", "Sheffield United", "SHU", "#EE2737", "#000000", 71],
      ["sd-norwich", "Norwich City", "NOR", "#FFF200", "#00A650", 70],
      ["sd-watford", "Watford", "WAT", "#FFD700", "#000000", 71],
      ["sd-westbrom", "West Bromwich Albion", "WBA", "#122F67", "#FFFFFF", 70],
      ["sd-middlesbrough", "Middlesbrough", "MID", "#E11B22", "#FFFFFF", 70]
    ],
    esp: [
      ["sd-deportivo", "Deportivo La Coruña", "DEP", "#005CA9", "#FFFFFF", 68],
      ["sd-sporting", "Sporting Gijón", "SPG", "#C8102E", "#FFFFFF", 68],
      ["sd-zaragoza", "Real Zaragoza", "ZAR", "#005CA9", "#FFFFFF", 68],
      ["sd-racing", "Racing Santander", "RAC", "#008040", "#FFFFFF", 66],
      ["sd-almeria", "Almería", "ALM", "#C8102E", "#FFFFFF", 69],
      ["sd-granada", "Granada", "GRA", "#C8102E", "#FFFFFF", 68]
    ],
    ger: [
      ["sd-hamburg", "Hamburger SV", "HSV", "#005CA9", "#000000", 72],
      ["sd-hannover", "Hannover 96", "H96", "#C8102E", "#000000", 70],
      ["sd-nurnberg", "1. FC Nürnberg", "FCN", "#8B1A1A", "#FFFFFF", 69],
      ["sd-dusseldorf", "Fortuna Düsseldorf", "F95", "#C8102E", "#FFFFFF", 68],
      ["sd-paderborn", "SC Paderborn", "SCP", "#005CA9", "#FFFFFF", 67],
      ["sd-darmstadt", "SV Darmstadt 98", "SVD", "#005CA9", "#FFFFFF", 67]
    ],
    ita: [
      ["sd-spezia", "Spezia", "SPE", "#FFFFFF", "#000000", 69],
      ["sd-salernitana", "Salernitana", "SAL", "#8B1A1A", "#FFFFFF", 70],
      ["sd-venezia", "Venezia", "VEN", "#000000", "#FF6A00", 69],
      ["sd-bari", "Bari", "BAR", "#C8102E", "#FFFFFF", 68],
      ["sd-cremonese", "Cremonese", "CRE", "#C8102E", "#808080", 69],
      ["sd-pisa", "Pisa", "PIS", "#005CA9", "#000000", 68]
    ],
    fra: [
      ["sd-bordeaux", "Bordeaux", "BOR", "#005CA9", "#FFFFFF", 70],
      ["sd-metz", "Metz", "MET", "#8B1A1A", "#FFFFFF", 69],
      ["sd-lorient", "Lorient", "FCL", "#FF6A00", "#000000", 70],
      ["sd-guingamp", "Guingamp", "EAG", "#C8102E", "#000000", 67],
      ["sd-caen", "Caen", "SMC", "#005CA9", "#C8102E", 66],
      ["sd-ajaccio", "Ajaccio", "ACA", "#C8102E", "#FFFFFF", 66]
    ],
    por: [
      ["sd-academica", "Académica", "ACA", "#000000", "#FFFFFF", 65],
      ["sd-leixoes", "Leixões", "LEI", "#C8102E", "#FFFFFF", 64],
      ["sd-penafiel", "Penafiel", "PEN", "#C8102E", "#FFFFFF", 63],
      ["sd-chaves", "Chaves", "CHA", "#C8102E", "#005CA9", 66],
      ["sd-nacional", "Nacional", "NAC", "#000000", "#FFFFFF", 65],
      ["sd-torreense", "Torreense", "TOR", "#005CA9", "#FFFFFF", 62]
    ],
    ned: [
      ["sd-nac", "NAC Breda", "NAC", "#FFD700", "#000000", 67],
      ["sd-emmen", "FC Emmen", "EMM", "#C8102E", "#FFFFFF", 66],
      ["sd-cambuur", "SC Cambuur", "CAM", "#FFD700", "#005CA9", 67],
      ["sd-excelsior", "Excelsior", "EXC", "#C8102E", "#000000", 66],
      ["sd-graafschap", "De Graafschap", "GRA", "#005CA9", "#FFFFFF", 64],
      ["sd-dordrecht", "Dordrecht", "DOR", "#C8102E", "#FFFFFF", 63]
    ],
    bel: [
      ["sd-zulte", "Zulte Waregem", "ZUL", "#C8102E", "#FFFFFF", 68],
      ["sd-oostende", "KV Oostende", "KVO", "#FFD700", "#C8102E", 67],
      ["sd-rwdm", "RWDM", "RWD", "#C8102E", "#000000", 65],
      ["sd-lommel", "Lommel", "LOM", "#008040", "#FFFFFF", 64],
      ["sd-beveren", "Beveren", "BEV", "#FFD700", "#005CA9", 63],
      ["sd-seraing", "Seraing", "SER", "#C8102E", "#000000", 63]
    ],
    ukr: [
      ["sd-metalurh", "Metalurh Zaporizhzhia", "MET", "#005CA9", "#FFFFFF", 62],
      ["sd-obolon", "Obolon", "OBL", "#008040", "#FFFFFF", 63],
      ["sd-polissya", "Polissya", "POL", "#008040", "#FFD700", 65],
      ["sd-inhulets", "Inhulets", "INH", "#C8102E", "#FFFFFF", 62],
      ["sd-chernihiv", "Chernihiv", "CHR", "#005CA9", "#FFFFFF", 60],
      ["sd-ahrobiznes", "Ahrobiznes", "AHR", "#008040", "#FFFFFF", 60]
    ],
    tur: [
      ["sd-kocaelispor", "Kocaelispor", "KOC", "#008040", "#FFFFFF", 66],
      ["sd-erzurumspor", "Erzurumspor", "ERZ", "#005CA9", "#FFFFFF", 65],
      ["sd-boluspor", "Boluspor", "BOL", "#C8102E", "#FFFFFF", 64],
      ["sd-sakaryaspor", "Sakaryaspor", "SAK", "#008040", "#FFFFFF", 64],
      ["sd-manisa", "Manisa FK", "MAN", "#FFD700", "#000000", 63],
      ["sd-umraniye", "Ümraniyespor", "UMR", "#C8102E", "#FFFFFF", 63]
    ],
    sco: [
      ["sd-dunfermline", "Dunfermline Athletic", "DA", "#000000", "#FFFFFF", 62],
      ["sd-falkirk", "Falkirk", "FAL", "#005CA9", "#FFFFFF", 63],
      ["sd-queenspark", "Queen’s Park", "QP", "#000000", "#FFFFFF", 62],
      ["sd-ayr", "Ayr United", "AYR", "#000000", "#FFFFFF", 61],
      ["sd-livingston", "Livingston", "LIV", "#FFD700", "#000000", 64],
      ["sd-raith", "Raith Rovers", "RAI", "#005CA9", "#FFFFFF", 62]
    ],
    aut: [
      ["sd-lustenau", "Austria Lustenau", "AUL", "#008040", "#FFFFFF", 63],
      ["sd-stpolten", "St. Pölten", "STP", "#005CA9", "#FFFFFF", 64],
      ["sd-leoben", "Leoben", "LEO", "#008040", "#FFFFFF", 61],
      ["sd-stripfing", "Stripfing", "STR", "#005CA9", "#FFFFFF", 60],
      ["sd-vienna", "Vienna", "VIE", "#005CA9", "#FFFFFF", 61],
      ["sd-horn", "Horn", "HOR", "#C8102E", "#FFFFFF", 60]
    ],
    sui: [
      ["sd-aarau", "Aarau", "AAR", "#C8102E", "#FFFFFF", 65],
      ["sd-thun", "Thun", "THU", "#C8102E", "#FFFFFF", 66],
      ["sd-vaduz", "Vaduz", "VAD", "#005CA9", "#C8102E", 63],
      ["sd-bellinzona", "Bellinzona", "BEL", "#005CA9", "#FFFFFF", 62],
      ["sd-schaffhausen", "Schaffhausen", "SHA", "#000000", "#FFD700", 64],
      ["sd-wil", "Wil", "WIL", "#C8102E", "#FFFFFF", 63]
    ],
    gre: [
      ["sd-panachaiki", "Panachaiki", "PAN", "#C8102E", "#FFFFFF", 60],
      ["sd-kalamata", "Kalamata", "KAL", "#000000", "#FFFFFF", 61],
      ["sd-ionikos", "Ionikos", "ION", "#005CA9", "#FFFFFF", 62],
      ["sd-larissa", "Larissa", "LAR", "#C8102E", "#FFFFFF", 63],
      ["sd-chania", "Chania", "CHA", "#005CA9", "#FFFFFF", 60],
      ["sd-diagoras", "Diagoras", "DIA", "#005CA9", "#FFFFFF", 60]
    ],
    rus: [
      ["sd-torpedo", "Torpedo Moscow", "TOR", "#000000", "#FFFFFF", 65],
      ["sd-rodina", "Rodina", "ROD", "#005CA9", "#FFFFFF", 63],
      ["sd-arsenaltula", "Arsenal Tula", "ARS", "#FFD700", "#005CA9", 64],
      ["sd-chaika", "Chaika", "CHA", "#005CA9", "#FFFFFF", 62],
      ["sd-yenisey", "Yenisey", "YEN", "#C8102E", "#FFFFFF", 63],
      ["sd-ska", "SKA-Khabarovsk", "SKA", "#005CA9", "#FFFFFF", 61]
    ],
    pol: [
      ["sd-plock", "Wisła Płock", "WPL", "#005CA9", "#FFFFFF", 63],
      ["sd-arka", "Arka Gdynia", "ARK", "#FFD700", "#005CA9", 64],
      ["sd-lechia", "Lechia Gdańsk", "LGD", "#008040", "#FFFFFF", 66],
      ["sd-znicz", "Znicz Pruszków", "ZNI", "#FFD700", "#C8102E", 60],
      ["sd-stal", "Stal Rzeszów", "STA", "#005CA9", "#FFFFFF", 61],
      ["sd-chrobry", "Chrobry Głogów", "CHR", "#C8102E", "#FFFFFF", 60]
    ],
    cze: [
      ["sd-zizkov", "Viktoria Žižkov", "ZIZ", "#C8102E", "#FFFFFF", 60],
      ["sd-vysocina", "Vysočina", "VYS", "#005CA9", "#FFFFFF", 61],
      ["sd-chrudim", "Chrudim", "CHR", "#C8102E", "#FFFFFF", 60],
      ["sd-opava", "Opava", "OPA", "#FFD700", "#005CA9", 61],
      ["sd-lisen", "Líšeň", "LIS", "#005CA9", "#FFFFFF", 59],
      ["sd-taborsko", "Táborsko", "TAB", "#005CA9", "#FFFFFF", 59]
    ],
    cro: [
      ["sd-vukovar", "Vukovar 1991", "VUK", "#005CA9", "#FFFFFF", 59],
      ["sd-jarun", "Jarun", "JAR", "#C8102E", "#FFFFFF", 58],
      ["sd-dubrava", "Dubrava", "DUB", "#005CA9", "#FFFFFF", 58],
      ["sd-orijent", "Orijent", "ORI", "#C8102E", "#FFFFFF", 57],
      ["sd-dugopolje", "Dugopolje", "DUG", "#005CA9", "#FFFFFF", 58],
      ["sd-sesvete", "Sesvete", "SES", "#005CA9", "#FFFFFF", 57]
    ],
    srb: [
      ["sd-radnicki", "Radnički Beograd", "RAD", "#C8102E", "#FFFFFF", 60],
      ["sd-graficar", "Grafičar", "GRA", "#005CA9", "#FFFFFF", 59],
      ["sd-indjija", "Inđija", "IND", "#C8102E", "#FFFFFF", 58],
      ["sd-macva", "Mačva", "MAC", "#C8102E", "#FFFFFF", 58],
      ["sd-kolubara", "Kolubara", "KOL", "#008040", "#FFFFFF", 59],
      ["sd-dubocica", "Dubočica", "DUB", "#005CA9", "#FFFFFF", 57]
    ],
    den: [
      ["sd-esbjerg", "Esbjerg", "EFB", "#005CA9", "#FFFFFF", 63],
      ["sd-kolding", "Kolding", "KOL", "#C8102E", "#FFFFFF", 62],
      ["sd-hobro", "Hobro", "HOB", "#C8102E", "#FFFFFF", 62],
      ["sd-hillerod", "Hillerød", "HIL", "#005CA9", "#FFFFFF", 60],
      ["sd-b93", "B93", "B93", "#FFFFFF", "#000000", 60],
      ["sd-fredericia", "Fredericia", "FRE", "#C8102E", "#FFFFFF", 61]
    ],
    swe: [
      ["sd-ostersund", "Östersunds FK", "ÖFK", "#C8102E", "#FFFFFF", 63],
      ["sd-orgryte", "Örgryte", "ÖIS", "#C8102E", "#FFFFFF", 62],
      ["sd-landskrona", "Landskrona", "LAN", "#005CA9", "#FFFFFF", 62],
      ["sd-brage", "IK Brage", "BRA", "#008040", "#FFFFFF", 61],
      ["sd-trelleborg", "Trelleborg", "TRE", "#005CA9", "#FFFFFF", 60],
      ["sd-utsikten", "Utsikten", "UTS", "#005CA9", "#FFFFFF", 59]
    ],
    nor: [
      ["sd-aalesund", "Aalesund", "AAL", "#005CA9", "#FFFFFF", 64],
      ["sd-start", "Start", "STA", "#FFD700", "#000000", 62],
      ["sd-sandnes", "Sandnes Ulf", "SUF", "#005CA9", "#FFFFFF", 62],
      ["sd-ranheim", "Ranheim", "RAN", "#005CA9", "#FFFFFF", 61],
      ["sd-mjondalen", "Mjøndalen", "MJØ", "#C8102E", "#FFFFFF", 60],
      ["sd-levanger", "Levanger", "LEV", "#C8102E", "#FFFFFF", 59]
    ],
    fin: [
      ["sd-tps", "TPS", "TPS", "#000000", "#FFFFFF", 61],
      ["sd-jaro", "Jaro", "JAR", "#C8102E", "#FFFFFF", 60],
      ["sd-gnistan", "Gnistan", "GNI", "#FFD700", "#000000", 60],
      ["sd-japs", "JäPS", "JÄP", "#005CA9", "#FFFFFF", 58],
      ["sd-salpa", "SalPa", "SAL", "#005CA9", "#FFFFFF", 58],
      ["sd-ekenas", "Ekenäs IF", "EIF", "#FFD700", "#005CA9", 57]
    ],
    rou: [
      ["sd-politehnica", "Politehnica Iași", "POL", "#005CA9", "#FFFFFF", 62],
      ["sd-steaua", "CSA Steaua", "STE", "#C8102E", "#005CA9", 61],
      ["sd-csikszereda", "Csikszereda", "CSI", "#C8102E", "#FFFFFF", 60],
      ["sd-corvinul", "Corvinul", "COR", "#8B1A1A", "#FFFFFF", 59],
      ["sd-selimbăr", "Șelimbăr", "SEL", "#005CA9", "#FFFFFF", 59],
      ["sd-slatina", "Slatina", "SLA", "#005CA9", "#FFFFFF", 58]
    ],
    bul: [
      ["sd-cska1948", "CSKA 1948", "CSK", "#C8102E", "#FFFFFF", 63],
      ["sd-sportist", "Sportist", "SPO", "#008040", "#FFFFFF", 58],
      ["sd-yantra", "Yantra", "YAN", "#008040", "#FFFFFF", 59],
      ["sd-nesebar", "Nesebar", "NES", "#005CA9", "#FFFFFF", 58],
      ["sd-marek", "Marek", "MAR", "#005CA9", "#FFFFFF", 57],
      ["sd-dobrudzha", "Dobrudzha", "DOB", "#005CA9", "#FFFFFF", 58]
    ],
    hun: [
      ["sd-gyirmot", "Gyirmót", "GYI", "#FFD700", "#008040", 60],
      ["sd-szeged", "Szeged", "SZE", "#005CA9", "#FFFFFF", 59],
      ["sd-kozarmisleny", "Kozármisleny", "KOZ", "#008040", "#FFFFFF", 58],
      ["sd-ajka", "Ajka", "AJK", "#C8102E", "#FFFFFF", 58],
      ["sd-soroksar", "Soroksár", "SOR", "#005CA9", "#FFFFFF", 57],
      ["sd-siofok", "Siófok", "SIO", "#C8102E", "#FFFFFF", 57]
    ],
    svk: [
      ["sd-komarno", "Komárno", "KOM", "#FFD700", "#005CA9", 60],
      ["sd-liptov", "Liptovský Mikuláš", "LIP", "#005CA9", "#FFFFFF", 60],
      ["sd-puchov", "Púchov", "PUC", "#C8102E", "#FFFFFF", 58],
      ["sd-pohronie", "Pohronie", "POH", "#005CA9", "#FFFFFF", 59],
      ["sd-samorin", "Šamorín", "SAM", "#FFD700", "#005CA9", 59],
      ["sd-humenne", "Humenné", "HUM", "#005CA9", "#FFFFFF", 58]
    ],
    svn: [
      ["sd-nafta", "Nafta", "NAF", "#008040", "#FFFFFF", 59],
      ["sd-triglav", "Triglav", "TRI", "#005CA9", "#FFFFFF", 59],
      ["sd-krka", "Krka", "KRK", "#008040", "#FFFFFF", 58],
      ["sd-beltinci", "Beltinci", "BEL", "#FFD700", "#000000", 57],
      ["sd-tolmin", "Tolmin", "TOL", "#005CA9", "#FFFFFF", 56],
      ["sd-bistrica", "Bistrica", "BIS", "#C8102E", "#FFFFFF", 56]
    ],
    cyp: [
      ["sd-omonia-arad", "Omonia Aradippou", "OMA", "#008040", "#FFFFFF", 58],
      ["sd-paeek", "PAEEK", "PAE", "#FFD700", "#005CA9", 58],
      ["sd-asil", "ASIL", "ASI", "#005CA9", "#FFFFFF", 57],
      ["sd-ayianapa", "Ayia Napa", "AYA", "#005CA9", "#FFFFFF", 57],
      ["sd-digenis", "Digenis", "DIG", "#C8102E", "#FFFFFF", 56],
      ["sd-akritas", "Akritas", "AKR", "#008040", "#FFFFFF", 56]
    ],
    irl: [
      ["sd-galway", "Galway United", "GAL", "#8B1A1A", "#FFFFFF", 62],
      ["sd-cobh", "Cobh Ramblers", "COB", "#005CA9", "#FFFFFF", 60],
      ["sd-treaty", "Treaty United", "TRE", "#005CA9", "#FFFFFF", 59],
      ["sd-bray", "Bray Wanderers", "BRA", "#008040", "#FFFFFF", 60],
      ["sd-longford", "Longford Town", "LON", "#C8102E", "#000000", 58],
      ["sd-wexford", "Wexford", "WEX", "#C8102E", "#FFFFFF", 58]
    ],
    wal: [
      ["sd-airbus", "Airbus UK", "AIR", "#005CA9", "#FFFFFF", 55],
      ["sd-llandudno", "Llandudno", "LLA", "#000000", "#FFFFFF", 54],
      ["sd-holywell", "Holywell", "HOL", "#008040", "#FFFFFF", 53],
      ["sd-caerau", "Caerau Ely", "CAE", "#C8102E", "#FFFFFF", 52],
      ["sd-pontypridd", "Pontypridd", "PON", "#000000", "#FFFFFF", 52],
      ["sd-ruthin", "Ruthin", "RUT", "#005CA9", "#FFFFFF", 51]
    ],
    bra: [
      ["sd-ceara", "Ceará", "CEA", "#000000", "#FFFFFF", 72],
      ["sd-americamg", "América Mineiro", "AMG", "#008040", "#FFFFFF", 71],
      ["sd-novorizontino", "Novorizontino", "NOV", "#FFD700", "#000000", 70],
      ["sd-mirassol", "Mirassol", "MIR", "#FFD700", "#008040", 70],
      ["sd-operario", "Operário", "OPE", "#000000", "#FFFFFF", 68],
      ["sd-paysandu", "Paysandu", "PAY", "#005CA9", "#FFFFFF", 68]
    ],
    arg: [
      ["sd-chacarita", "Chacarita Juniors", "CHA", "#C8102E", "#FFFFFF", 68],
      ["sd-quilmes", "Quilmes", "QUI", "#FFFFFF", "#005CA9", 68],
      ["sd-sanmartin", "San Martín Tucumán", "SMT", "#005CA9", "#FFFFFF", 67],
      ["sd-gimnasia", "Gimnasia Mendoza", "GIM", "#000000", "#FFFFFF", 66],
      ["sd-madryn", "Deportivo Madryn", "MAD", "#FFD700", "#000000", 66],
      ["sd-almagro", "Almagro", "ALM", "#005CA9", "#FFFFFF", 65]
    ],
    jpn: [
      ["sd-kofu", "Ventforet Kofu", "KOF", "#005CA9", "#FFFFFF", 68],
      ["sd-iwata", "Júbilo Iwata", "IWATA", "#6CACE4", "#FFFFFF", 69],
      ["sd-oita", "Oita Trinita", "OIT", "#005CA9", "#FFD700", 68],
      ["sd-yamagata", "Montedio Yamagata", "MON", "#005CA9", "#FFFFFF", 67],
      ["sd-okayama", "Fagiano Okayama", "FAJ", "#C8102E", "#FFFFFF", 67],
      ["sd-tokushima", "Tokushima Vortis", "TOK", "#005CA9", "#FFFFFF", 66]
    ],
    kor: [
      ["sd-busan", "Busan IPark", "BUS", "#C8102E", "#FFFFFF", 66],
      ["sd-gimpo", "Gimpo", "GIM", "#005CA9", "#FFFFFF", 65],
      ["sd-chungnam", "Chungnam Asan", "CHA", "#005CA9", "#FFFFFF", 64],
      ["sd-ansan", "Ansan Greeners", "ANS", "#008040", "#FFFFFF", 63],
      ["sd-seoulland", "Seoul E-Land", "SEL", "#005CA9", "#FFFFFF", 64],
      ["sd-cheonan", "Cheonan City", "CHE", "#C8102E", "#FFFFFF", 63]
    ],
    ksa: [
      ["sd-adalah", "Al Adalah", "ADA", "#008040", "#FFFFFF", 65],
      ["sd-jabalain", "Al Jabalain", "JAB", "#005CA9", "#FFFFFF", 64],
      ["sd-arabi", "Al Arabi", "ARA", "#C8102E", "#FFFFFF", 64],
      ["sd-kholood", "Al Kholood", "KHO", "#005CA9", "#FFFFFF", 65],
      ["sd-najma", "Al Najma", "NAJ", "#008040", "#FFFFFF", 63],
      ["sd-safa", "Al Safa", "SAF", "#FFD700", "#000000", 62]
    ],
    uae: [
      ["sd-dibba", "Dibba Al-Hisn", "DIB", "#005CA9", "#FFFFFF", 62],
      ["sd-urooba", "Al Urooba", "URO", "#FFD700", "#005CA9", 61],
      ["sd-masfout", "Masfout", "MAS", "#008040", "#FFFFFF", 60],
      ["sd-hatta", "Hatta", "HAT", "#C8102E", "#FFFFFF", 61],
      ["sd-hamriyah", "Al Hamriyah", "HAM", "#005CA9", "#FFFFFF", 60],
      ["sd-taawon", "Al Taawon", "TAA", "#008040", "#FFFFFF", 60]
    ]
  };
})(window.FS = window.FS || {});
