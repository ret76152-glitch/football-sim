/* FOOTBALL SIM — интерфейс: загрузка, создание карьеры, главная, матчи, итоги */

(function (FS) {
  "use strict";
  const UI = FS.UI = {};
  let state = null;
  let tab = "home";
  let flow = null;
  let summary = null;
  let legend = null;
  let liveTimer = null;

  function $(id) { return document.getElementById(id); }
  function e(s) { return FS.esc(s); }
  function screenEl() { return $("screen"); }
  function ageAt(p, idx) { return FS.seasonYear(idx) - Number(String(p.dob).slice(0, 4)); }
  function avgRating(block) {
    return block && block.ratingCount ? Math.round((block.ratingSum / block.ratingCount) * 100) / 100 : null;
  }
  function initials(name) {
    return String(name || "?").split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase();
  }
  function avatarHTML(p, cls) {
    if (p.photo) return '<span class="avatar ' + (cls || "") + '"><img src="' + e(p.photo) + '" alt=""></span>';
    const bg = p.skin === "dark" ? "#8a5a3b" : p.skin === "medium" ? "#cf9a6a" : "#e8c9a8";
    const fg = p.skin === "fair" ? "#5a3b24" : "#ffffff";
    return '<span class="avatar ' + (cls || "") + '" style="background:' + bg + ';color:' + fg + '">' + e(initials(p.name)) + "</span>";
  }
  function teamName(id, isNat) { return isNat ? FS.nationName(id) : FS.clubName(id); }
  function teamCrest(id, isNat, cls) {
    if (isNat) {
      return '<span class="crest ' + (cls || "") + '" style="--c1:#eaf5ff;--c2:#ffffff;color:#0a2b4e;text-shadow:none">' + FS.nationFlag(id) + "</span>";
    }
    return FS.clubLogo(id, cls);
  }
  function eventLabel(ev) {
    if (!ev) return "";
    const comp = ev.compName || (ev.comp === "league" ? "Чемпионат" : (FS.COMPS[ev.comp] ? FS.COMPS[ev.comp].name : "Матч"));
    const stages = { r16: "1/8", qf: "1/4", sf: "1/2", final: "Финал", group: "Группа", league: "Тур" };
    if (ev.type === "league") return comp + " · тур " + (ev.round + 1);
    if (ev.type === "cup") return comp + " · " + (ev.stage || "");
    if (ev.type === "qual") return comp + " · тур " + (ev.round + 1);
    if (ev.stage === "final") return comp + " · Финал";
    if (ev.type === "tour" || ev.type === "intl") return comp + " · " + (stages[ev.stage] || "Матч");
    return comp;
  }
  function posBadge(pos) { return '<span class="pill navy tiny">' + e(pos) + "</span>"; }

  UI.h = {
    esc: e, avatarHTML: avatarHTML, teamName: teamName, teamCrest: teamCrest,
    eventLabel: eventLabel, ageAt: ageAt, avgRating: avgRating, initials: initials,
    eventHTML: function (ev) {
      const cls = ev.type === "goal" ? "goal" : ev.type === "yellow" ? "yellow" : ev.type === "red" ? "red" : ev.type === "sub" ? "sub" : ev.type === "var" ? "var" : "";
      return '<div class="tl-ev' + (ev.isUser ? " user-ev" : "") + '"><span class="tl-min">' + ev.min + "'</span>" +
        '<span class="tl-ic ' + cls + '">' + (ev.icon || "•") + '</span><span class="grow">' + e(ev.text) + "</span></div>";
    },
    statBar: function (label, a, b) {
      const total = Math.max(1, a + b);
      return '<div class="stat-bar-row"><div class="stat-bar-label"><span>' + a + "</span><span>" + e(label) + "</span><span>" + b + "</span></div>" +
        '<div class="stat-bar"><div class="h" style="width:' + (a / total * 100) + '%"></div><div class="a" style="width:' + (b / total * 100) + '%"></div></div></div>';
    }
  };

  UI.toast = function (text, kind) {
    const root = $("toast-root");
    if (!root) return;
    const div = document.createElement("div");
    div.className = "toast" + (kind ? " " + kind : "");
    div.textContent = text;
    root.appendChild(div);
    setTimeout(function () { if (div.parentNode) div.parentNode.removeChild(div); }, 3200);
  };

  UI.modal = function (html, opts) {
    opts = opts || {};
    const root = $("modal-root");
    root.innerHTML = '<div class="sheet-backdrop"><div class="sheet" role="dialog" aria-modal="true">' +
      '<div class="sheet-head"><h3>' + e(opts.title || "") + '</h3><button class="close-x" data-action="closeModal" aria-label="Закрыть">×</button></div>' +
      '<div class="sheet-body">' + html + "</div>" + (opts.actions || "") + "</div></div>";
  };
  UI.closeModal = function () { const root = $("modal-root"); if (root) root.innerHTML = ""; };

  UI.boot = function () {
    const saves = FS.Save.list();
    const auto = saves[0];
    const actions = $("boot-actions");
    if (!actions) return;
    actions.innerHTML =
      '<button class="btn primary big block" data-action="newCareer">Новая карьера</button>' +
      (auto.exists ? '<button class="btn block" data-action="continueCareer">Продолжить карьеру</button>' : "") +
      '<button class="btn ghost block" data-action="openSaves">Сохранения</button>' +
      '<div class="tiny muted center mt-10">40 лиг · 554 реальных игрока · 15 исторических сезонов</div>' +
      '<div class="tiny muted center">База курируемая и расширяемая. Полнота составов различается.</div>';
    $("boot").classList.remove("hidden");
    $("app").classList.add("hidden");
  };

  UI.showApp = function () {
    $("boot").classList.add("hidden");
    $("app").classList.remove("hidden");
    $("app").setAttribute("aria-hidden", "false");
    $("bottomnav").classList.remove("hidden");
    screenEl().classList.remove("no-nav");
  };
  UI.hideApp = function () {
    $("app").classList.add("hidden");
    $("boot").classList.remove("hidden");
    $("app").setAttribute("aria-hidden", "true");
  };

  UI.enter = function (st) {
    state = st;
    UI.state = st;
    UI.leagueTier = null;
    if (FS.Social) FS.Social.ensure(st);
    UI.showApp();
    tab = "home";
    render();
    FS.Save.autosave(st);
  };

  function render() {
    if (!state) return;
    if (FS.Social) FS.Social.ensure(state);
    $("season-chip").textContent = FS.seasonLabel(state.seasonIdx);
    document.querySelectorAll(".nav-item").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === tab);
    });
    if (state.mode === "coach") {
      screenEl().innerHTML = UI.coachHTML ? UI.coachHTML(tab) : "";
      return;
    }
    if (tab === "career") screenEl().innerHTML = UI.careerHTML ? UI.careerHTML() : "";
    else if (tab === "matches") screenEl().innerHTML = UI.matchesHTML ? UI.matchesHTML() : "";
    else if (tab === "tournaments") screenEl().innerHTML = UI.tournamentsHTML ? UI.tournamentsHTML() : "";
    else if (tab === "profile") screenEl().innerHTML = UI.profileHTML ? UI.profileHTML() : "";
    else screenEl().innerHTML = homeHTML();
  }
  UI.render = render;

  function homeHTML() {
    const p = state.player;
    const idx = state.seasonIdx;
    const age = ageAt(p, idx);
    const avg = avgRating(p.season);
    const table = FS.Career.leagueTable(state);
    const row = table.find(function (r) { return r.clubId === p.clubId; });
    
    const ev = FS.Career.peekEvent(state);
    const nat = FS.nationOf(p.nat);
    return '' +
      '<section class="player-hero fade-in">' +
        '<div class="player-main">' + avatarHTML(p) +
          '<div class="grow" style="min-width:0">' +
            '<div class="player-name">' + e(p.name) + '</div>' +
            '<div class="player-meta"><span class="flag">' + nat.flag + '</span> ' + e(nat.name) + ' · ' + age + ' лет</div>' +
            '<div class="player-meta">' + posBadge(p.pos) + (p.clubId ? ' ' + teamCrest(p.clubId) + ' ' + e(FS.clubName(p.clubId)) +
              (row && state.world.week > 0 ? ' · <b style="color:var(--navy)">' + row.pos + ' место</b>' : "") : ' · Свободный агент') + '</div>' +
          '</div>' +
          '<div class="ovr-badge"><b>' + p.ovr + '</b><span>OVR</span></div>' +
        '</div>' +
        '<div class="player-quick">' +
          '<div class="pq"><b>' + p.season.apps + '</b><span>матчи</span></div>' +
          '<div class="pq"><b>' + p.season.goals + '</b><span>голы</span></div>' +
          '<div class="pq"><b>' + p.season.assists + '</b><span>ассисты</span></div>' +
          '<div class="pq"><b>' + (avg == null ? "—" : avg.toFixed(2)) + '</b><span>оценка</span></div>' +
        '</div>' +
      '</section>' +
      '<div class="home-grid mt-16">' +
        '<div>' +
          '<div class="card">' + nextBlock(ev) + '</div>' +
          '<div class="card mt-16"><div class="card-head"><h3>Последние результаты</h3><button class="link-inline" data-action="tab:matches">Все</button></div>' + recentHTML(8) + '</div>' +
          '<div class="card mt-16"><div class="card-head"><h3>Новости карьеры</h3></div>' + newsHTML(6) + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="card">' +
            '<div class="card-head"><h3>Клуб</h3>' + (p.clubId ? '<button class="link-inline" data-action="openSquad">Состав</button>' : "") + '</div>' +
            (p.clubId ? clubCardHTML(p.clubId, row) : '<div class="muted small">Нет клуба. Ожидайте предложений.</div>') +
          '</div>' +
          '<div class="card mt-16"><div class="card-head"><h3>Сезон ' + e(FS.seasonLabel(idx)) + '</h3></div>' +
            '<div class="stat-grid">' +
              '<div class="stat blue"><b>' + (row && state.world.week > 0 ? row.pos : "—") + '</b><span>позиция</span></div>' +
              '<div class="stat"><b>' + p.season.starts + '</b><span>в старте</span></div>' +
              '<div class="stat"><b>' + p.season.motm + '</b><span>MVP</span></div>' +
              '<div class="stat green"><b>' + p.value.toFixed(0) + '</b><span>млн €</span></div>' +
            '</div>' +
            '<div class="progress mt-16"><i style="width:' + FS.clamp(p.form, 0, 100) + '%"></i></div>' +
            '<div class="between tiny muted mt-6"><span>Форма</span><span>' + Math.round(p.form) + '%</span></div>' +
          '</div>' +
          socialHomeCard() +
        '</div>' +
      '</div>';
  }

  function socialHomeCard() {
    if (!FS.Social || !state.social) return "";
    const so = state.social;
    const last = (so.posts || [])[0];
    return '<div class="card mt-16"><div class="card-head"><h3>Соцсети</h3><button class="link-inline" data-action="openSocial">Открыть</button></div>' +
      '<div class="row"><span class="pill blue">' + FS.Social.fmt(so.followers) + ' подписчиков</span>' +
      '<span class="pill ' + (so.sentiment >= 62 ? "green" : so.sentiment >= 45 ? "" : "red") + '">' + e(FS.Social.sentimentLabel(so.sentiment)) + '</span></div>' +
      (last ? '<div class="social-mini mt-10"><b>' + e(last.name) + '</b> <span class="tiny muted">' + e(last.handle) + '</span><div class="small mt-6">' + e(last.text) + '</div>' +
        '<div class="tiny muted mt-6">❤ ' + last.likes + ' · 💬 ' + last.comments + ' · 🔁 ' + last.reposts + '</div></div>' :
        '<div class="muted small mt-10">Пока нет публикаций. Сыграйте матч или опубликуйте первый пост.</div>') +
      '</div>';
  }

  function nextBlock(ev) {
    if (!ev || ev.type === "seasonEnd") {
      return '<div class="card-head"><h3>Сезон завершён</h3></div>' +
        '<p class="muted small">Подведите итоги сезона и примите решение о будущем.</p>' +
        '<button class="btn primary block big mt-16" data-action="continue">ИТОГИ СЕЗОНА</button>';
    }
    const isNat = ev.type === "intl" || ev.type === "qual";
    const home = teamName(ev.home, isNat), away = teamName(ev.away, isNat);
    const userIsHome = ev.home === (isNat ? state.player.nat : state.player.clubId);
    return '<div class="card-head"><h3>Следующий матч</h3><span class="pill blue">' + e(eventLabel(ev)) + '</span></div>' +
      '<div class="fixture">' +
        '<div class="fixture-team">' + teamCrest(ev.home, isNat) + '<span class="n">' + e(home) + '</span></div>' +
        '<div class="fixture-score vs">' + (ev.date ? e(ev.date) : "VS") + '</div>' +
        '<div class="fixture-team away"><span class="n">' + e(away) + '</span>' + teamCrest(ev.away, isNat) + '</div>' +
      '</div>' +
      '<div class="between mt-10 tiny muted"><span>' + (isNat ? "Сборная" : "Клубный матч") + '</span><span>' + (userIsHome ? "Дома" : "В гостях") + '</span></div>' +
      '<button class="btn primary block big mt-16" data-action="continue">ПРОДОЛЖИТЬ КАРЬЕРУ</button>';
  }

  function clubCardHTML(clubId, row) {
    const c = FS.CLUBS[clubId];
    const league = c && FS.leagueById[c.leagueId];
    const tier = c && state.world.leagueId === c.leagueId ? (state.world.leagueTier || 1) : (c.division || 1);
    const squad = FS.squadPlayers(clubId, state.seasonIdx);
    return '<div class="row">' + teamCrest(clubId) + '<div class="grow"><div style="font-weight:750">' + e(c ? c.name : clubId) + '</div>' +
      '<div class="tiny muted">' + e(league ? FS.divisionName(c.leagueId, tier) : "—") + " · база " + (c ? c.base : "—") + '</div></div>' +
      (tier === 2 ? '<span class="pill amber">2-й дивизион</span>' : '') +
      (row && state.world.week > 0 ? '<span class="pill navy">' + row.pos + ' место</span>' : "") + '</div>' +
      '<div class="tiny muted mt-10">Игроков с подтверждёнными данными: ' + squad.length + '</div>';
  }

  function recentHTML(limit) {
    const list = (state.world.recent || []).slice(0, limit);
    if (!list.length) return '<div class="empty"><b>Пока нет матчей</b>Сыграйте первый матч сезона.</div>';
    return '<div>' + list.map(function (r) {
      return '<div class="result-line"><span class="flag">' + (r.nt ? FS.nationFlag(r.home) : "") + '</span>' +
        '<span class="grow truncate">' + e(r.nt ? FS.nationName(r.home) : FS.clubName(r.home)) + " — " + e(r.nt ? FS.nationName(r.away) : FS.clubName(r.away)) + '</span>' +
        '<span class="tiny muted">' + e(r.compName || "") + '</span><span class="sc">' + r.hg + ":" + r.ag + (r.pens ? " (" + r.pens[0] + ":" + r.pens[1] + ")" : "") + '</span></div>';
    }).join("") + '</div>';
  }
  UI.recentHTML = recentHTML;

  function newsHTML(limit) {
    const list = (state.news || []).slice(0, limit);
    if (!list.length) return '<div class="muted small">Новостей пока нет.</div>';
    return '<div class="news-list">' + list.map(function (n) {
      return '<div class="news-item"><div class="news-date">' + e(n.season || "") + '</div><div class="grow">' + e(n.text) + '</div></div>';
    }).join("") + '</div>';
  }
  UI.newsHTML = newsHTML;

  /* ---------- навигация ---------- */
  UI.actions = UI.actions || {};
  const A = UI.actions;

  A.tab = function (t) {
    if (!state) return;
    UI.socialOpen = false;
    tab = t;
    UI.closeModal();
    $("bottomnav").classList.remove("hidden");
    screenEl().classList.remove("no-nav");
    render();
    window.scrollTo(0, 0);
  };
  A.tabHome = function () { tab = "home"; render(); };

  function beginNewCareer() {
    flow = {
      step: "season", seasonIdx: 0, mode: null,
      firstName: "", lastName: "", nat: "RUS", pos: "НП",
      dob: "1995-06-15", height: 180, weight: 75, number: 10,
      foot: "Правая", skin: "fair", hair: "Тёмные", photo: null, clubId: null
    };
    UI.setup.season();
  }
  A.newCareer = function () {
    if (FS.Save.exists("auto")) {
      UI.modal('<p class="muted small">У вас есть автосохранение текущей карьеры. Начало новой карьеры перезапишет автосейв. При необходимости сначала сохраните текущую карьеру в отдельный слот.</p>' +
        '<div class="sheet-actions" style="padding:14px 0 0;border:0"><button class="btn primary block" data-action="newCareerConfirmed">Начать новую карьеру</button>' +
        '<button class="btn ghost block" data-action="closeModal">Отмена</button></div>', { title: "Новая карьера" });
      return;
    }
    beginNewCareer();
  };
  A.newCareerConfirmed = function () { UI.closeModal(); beginNewCareer(); };
  A.openSocial = function () {
    if (!state) return;
    UI.socialReturnTab = tab;
    UI.socialOpen = true;
    $("bottomnav").classList.add("hidden");
    screenEl().classList.add("no-nav");
    screenEl().innerHTML = UI.socialHTML ? UI.socialHTML() : "";
    window.scrollTo(0, 0);
  };
  A.closeSocial = function () {
    UI.socialOpen = false;
    A.tab(UI.socialReturnTab || "home");
  };
  A.continueCareer = function () {
    const st = FS.Save.load("auto");
    if (!st) { UI.toast("Сохранение не найдено", "bad"); return; }
    UI.enter(st);
  };

  /* ---------- создание карьеры ---------- */
  function showSetup(html) {
    $("boot").classList.add("hidden");
    $("app").classList.remove("hidden");
    $("app").setAttribute("aria-hidden", "false");
    $("bottomnav").classList.add("hidden");
    screenEl().classList.add("no-nav");
    $("season-chip").textContent = flow ? FS.seasonLabel(flow.seasonIdx) : "FOOTBALL SIM";
    screenEl().innerHTML = html;
    window.scrollTo(0, 0);
  }
  UI.showSetup = showSetup;

  UI.setup = {};
  UI.setup.season = function () {
    const cards = FS.SEASONS.map(function (s, i) {
      return '<button class="season-card' + (flow.seasonIdx === i ? " on" : "") + '" data-action="season:' + i + '">' +
        "<b>" + s.label + "</b><span>Старт карьеры</span></button>";
    }).join("");
    showSetup(
      '<div class="wizard fade-in">' +
        '<div class="section-head"><div><h2>Новая карьера</h2><div class="tiny muted">Шаг 1 из 4 · сезон</div></div>' +
        '<button class="link-inline" data-action="backToBoot">Назад</button></div>' +
        '<div class="card"><div class="card-head"><h3>Выберите сезон</h3><span class="pill blue">2012/13 — 2026/27</span></div>' +
          '<div class="season-grid">' + cards + '</div>' +
          '<div class="notice mt-16"><b>Историческая база.</b> Составы привязаны к сезону; для каждого сезона доступны реальные клубы, лиги и трансферы. Полнота составов зависит от клубов.</div>' +
        '</div>' +
        '<button class="btn primary block big mt-16" data-action="toMode">Далее</button>' +
      '</div>'
    );
  };
  UI.setup.mode = function () {
    const modes = [
      ["academy", "🎓", "Академия", "Молодёжная академия реального клуба. Возраст 16–18 лет. Борьба за место в основе."],
      ["mid", "⚽", "Средний клуб", "Настоящий клуб среднего уровня. Возраст 18–21 год. Первые шаги в профессиональном футболе."],
      ["big", "🏟️", "Большой клуб", "Известный европейский клуб. Высокая конкуренция и борьба за трофеи."],
      ["free", "🧳", "Свободный агент", "Начало без клуба: предложения от клубов и переговоры о контракте."]
    ];
    showSetup(
      '<div class="wizard fade-in">' +
        '<div class="section-head"><div><h2>Новая карьера</h2><div class="tiny muted">Шаг 2 из 4 · вариант старта</div></div>' +
        '<button class="link-inline" data-action="toSeason">Назад</button></div>' +
        '<div class="choice-grid">' + modes.map(function (m) {
          return '<button class="choice' + (flow.mode === m[0] ? " on" : "") + '" data-action="mode:' + m[0] + '">' +
            '<span class="em">' + m[1] + '</span><b>' + m[2] + '</b><span>' + m[3] + '</span></button>';
        }).join("") + '</div>' +
        '<div class="notice mt-16">Стартовый рейтинг персонажа — <b>73 OVR</b>. Дальнейший рост зависит от тренировок, игрового времени и формы.</div>' +
        '<button class="btn primary block big mt-16" data-action="toDetails"' + (flow.mode ? "" : " disabled") + '>Далее</button>' +
      '</div>'
    );
  };
  UI.setup.details = function () {
    const nations = FS.nationsForCreation();
    const opts = nations.map(function (n) {
      return '<option value="' + n + '"' + (flow.nat === n ? " selected" : "") + '>' + FS.nationFlag(n) + " " + e(FS.nationName(n)) + "</option>";
    }).join("");
    const positions = ["ВР", "ЦЗ", "ПЗ", "ЛЗ", "ЦОП", "ЦП", "ЦАП", "ПВ", "ЛВ", "НП"];
    const age = flow.dob ? FS.seasonYear(flow.seasonIdx) - Number(flow.dob.slice(0, 4)) : 18;
    showSetup(
      '<div class="wizard fade-in">' +
        '<div class="section-head"><div><h2>Новая карьера</h2><div class="tiny muted">Шаг 3 из 4 · футболист</div></div>' +
        '<button class="link-inline" data-action="toMode">Назад</button></div>' +
        '<div class="card">' +
          '<div class="field-row">' +
            '<div class="field"><label for="w-first">Имя</label><input id="w-first" type="text" maxlength="24" value="' + e(flow.firstName) + '" placeholder="Например, Александр"></div>' +
            '<div class="field"><label for="w-last">Фамилия</label><input id="w-last" type="text" maxlength="24" value="' + e(flow.lastName) + '" placeholder="Например, Петров"></div>' +
          '</div>' +
          '<div class="field"><label for="w-nat">Страна / национальность</label><select id="w-nat">' + opts + '</select></div>' +
          '<div class="field"><label>Позиция</label><div class="role-grid">' + positions.map(function (p) {
            return '<button class="role-card' + (flow.pos === p ? " on" : "") + '" data-action="pos:' + p + '">' + p + '</button>';
          }).join("") + '</div></div>' +
          '<div class="field-row">' +
            '<div class="field"><label for="w-dob">Дата рождения</label><input id="w-dob" type="date" value="' + e(flow.dob) + '"><div class="hint">Возраст на старте: ' + (isNaN(age) ? "—" : age) + ' лет</div></div>' +
            '<div class="field"><label for="w-number">Игровой номер</label><input id="w-number" type="number" min="1" max="99" value="' + flow.number + '"></div>' +
          '</div>' +
          '<div class="field-row">' +
            '<div class="field"><label for="w-height">Рост, см</label><input id="w-height" type="number" min="150" max="215" value="' + flow.height + '"></div>' +
            '<div class="field"><label for="w-weight">Вес, кг</label><input id="w-weight" type="number" min="50" max="115" value="' + flow.weight + '"></div>' +
          '</div>' +
          '<div class="field-row">' +
            '<div class="field"><label for="w-foot">Рабочая нога</label><select id="w-foot"><option' + (flow.foot === "Правая" ? " selected" : "") + '>Правая</option><option' + (flow.foot === "Левая" ? " selected" : "") + '>Левая</option><option' + (flow.foot === "Обе" ? " selected" : "") + '>Обе</option></select></div>' +
            '<div class="field"><label for="w-skin">Цвет кожи</label><select id="w-skin"><option value="fair"' + (flow.skin === "fair" ? " selected" : "") + '>Светлый</option><option value="medium"' + (flow.skin === "medium" ? " selected" : "") + '>Средний</option><option value="dark"' + (flow.skin === "dark" ? " selected" : "") + '>Тёмный</option></select></div>' +
          '</div>' +
          '<div class="field"><label>Фотография</label>' +
            '<div class="row"><input id="photo-input" type="file" accept="image/*" style="flex:1">' +
            (flow.photo ? '<span class="avatar sm"><img src="' + e(flow.photo) + '" alt=""></span>' : "") + '</div>' +
            '<div class="hint">Фото сжимается до 240×240 и хранится в сохранении.</div>' +
          '</div>' +
          '<div class="field"><label for="w-hair">Причёска</label><select id="w-hair">' +
            ["Короткие", "Тёмные", "Светлые", "Кудри", "Бритая голова"].map(function (x) { return '<option' + (flow.hair === x ? " selected" : "") + '>' + x + '</option>'; }).join("") +
          '</select></div>' +
        '</div>' +
        '<button class="btn primary block big mt-16" data-action="toClub">Далее</button>' +
      '</div>'
    );
  };
  UI.setup.club = function () {
    const ranges = { academy: [60, 80], mid: [68, 82], big: [83, 99], free: [64, 80] };
    const r = ranges[flow.mode] || [60, 99];
    let clubs = [];
    FS.LEAGUES.forEach(function (l) {
      FS.clubsOfLeague(l.id, flow.seasonIdx).forEach(function (c) {
        if (c.base >= r[0] && c.base <= r[1]) clubs.push({ id: c.id, name: c.name, base: c.base, league: l.name, leagueId: l.id, tier: 1, count: FS.squadPlayers(c.id, flow.seasonIdx).length });
      });
      (FS.SECOND_CLUBS[l.id] || []).forEach(function (c) {
        if (c.base >= r[0] && c.base <= r[1]) clubs.push({ id: c.id, name: c.name, base: c.base, league: FS.divisionName(l.id, 2), leagueId: l.id, tier: 2, count: FS.squadPlayers(c.id, flow.seasonIdx).length });
      });
    });
    clubs.sort(function (a, b) { return b.count - a.count || b.base - a.base; });
    const top = clubs;
    const selected = flow.clubId ? FS.CLUBS[flow.clubId] : null;
    const list = top.map(function (c) {
      return '<button class="list-row club-row' + (flow.clubId === c.id ? " on" : "") + '" data-action="pickClub:' + c.id + '" data-search="' + e((c.name + " " + c.league).toLowerCase()) + '">' +
        teamCrest(c.id) + '<span class="grow" style="min-width:0"><span class="truncate" style="display:block;font-weight:700">' + e(c.name) + '</span><span class="tiny muted">' + e(c.league) + '</span></span>' +
        '<span class="pill ' + (c.count >= 5 ? "green" : c.count ? "blue" : "") + '">' + c.count + ' чел.</span></button>';
    }).join("");
    showSetup(
      '<div class="wizard fade-in">' +
        '<div class="section-head"><div><h2>Новая карьера</h2><div class="tiny muted">Шаг 4 из 4 · клуб</div></div>' +
        '<button class="link-inline" data-action="toDetails">Назад</button></div>' +
        '<div class="card">' +
          '<div class="card-head"><h3>' + (flow.mode === "free" ? "Предложения клубов" : "Выберите клуб") + '</h3><span class="pill">' + top.length + '</span></div>' +
          '<input class="field" id="club-search" data-list="club-list" type="text" placeholder="Поиск клуба или лиги" style="width:100%;min-height:44px;border:1px solid var(--line);border-radius:13px;padding:0 12px;margin-bottom:10px">' +
          '<div id="club-list" class="list" style="max-height:46vh;overflow:auto">' + list + '</div>' +
          '<div class="tiny muted mt-10">Число — подтверждённые реальные игроки клуба в выбранном сезоне. Чем больше, тем детальнее состав в матчах.</div>' +
          (selected ? '<div class="notice mt-16">Выбран клуб: <b>' + e(selected.name) + '</b> · ' + e(FS.divisionName(selected.leagueId, selected.division === 2 ? 2 : 1)) + ' · база ' + selected.base + '</div>' : '') +
          '<button class="btn primary block big mt-16" data-action="startCareer"' + (flow.clubId ? "" : " disabled") + '>НАЧАТЬ КАРЬЕРУ</button>' +
        '</div>' +
      '</div>'
    );
  };

  A.backToBoot = function () { flow = null; UI.boot(); };
  A.season = function (arg) {
    flow.seasonIdx = Number(arg) || 0;
    flow.clubId = null;
    const ageDefaults = { academy: 17, mid: 19, big: 21, free: 20 };
    if (flow.mode) flow.dob = (FS.seasonYear(flow.seasonIdx) - ageDefaults[flow.mode]) + "-06-15";
    UI.setup.season();
  };
  A.toSeason = function () { UI.setup.season(); };
  A.toMode = function () { UI.setup.mode(); };
  A.mode = function (m) {
    flow.mode = m;
    flow.clubId = null;
    const ageDefaults = { academy: 17, mid: 19, big: 21, free: 20 };
    flow.dob = (FS.seasonYear(flow.seasonIdx) - ageDefaults[m]) + "-06-15";
    UI.setup.mode();
  };
  A.pos = function (p) { flow.pos = p; readDetails(); UI.setup.details(); };
  A.toDetails = function () {
    if (!flow.mode) { UI.toast("Выберите вариант старта", "bad"); return; }
    UI.setup.details();
  };
  A.toClub = function () {
    readDetails();
    if (!flow.firstName.trim() || !flow.lastName.trim()) { UI.toast("Введите имя и фамилию", "bad"); return; }
    if (!flow.dob || isNaN(new Date(flow.dob).getTime())) { UI.toast("Укажите дату рождения", "bad"); return; }
    const age = FS.seasonYear(flow.seasonIdx) - Number(flow.dob.slice(0, 4));
    const ranges = { academy: [16, 18], mid: [18, 21], big: [18, 23], free: [18, 24] };
    const r = ranges[flow.mode] || [16, 24];
    if (age < r[0] || age > r[1]) {
      UI.toast("Для этого варианта возраст должен быть " + r[0] + "–" + r[1] + " лет (сейчас " + age + ")", "bad");
      return;
    }
    UI.setup.club();
  };
  A.pickClub = function (id) { flow.clubId = id; readDetails(); UI.setup.club(); };
  A.backToSeason = function () { UI.setup.season(); };

  function readDetails() {
    const val = function (id) { const el = $(id); return el ? el.value : ""; };
    if ($("w-first")) flow.firstName = val("w-first").trim();
    if ($("w-last")) flow.lastName = val("w-last").trim();
    if ($("w-nat")) flow.nat = val("w-nat");
    if ($("w-dob")) flow.dob = val("w-dob");
    if ($("w-number")) flow.number = Number(val("w-number")) || 10;
    if ($("w-height")) flow.height = Number(val("w-height")) || 180;
    if ($("w-weight")) flow.weight = Number(val("w-weight")) || 75;
    if ($("w-foot")) flow.foot = val("w-foot");
    if ($("w-skin")) flow.skin = val("w-skin");
    if ($("w-hair")) flow.hair = val("w-hair");
  }

  A.startCareer = function () {
    if (!flow.clubId) { UI.toast("Выберите клуб", "bad"); return; }
    readDetails();
    const seasonIdx = flow.seasonIdx;
    const age = FS.seasonYear(seasonIdx) - Number(flow.dob.slice(0, 4));
    const potentials = { academy: 93, mid: 88, big: 91, free: 89 };
    const st = FS.Career.newState({
      seasonIdx: seasonIdx, mode: flow.mode,
      firstName: flow.firstName, lastName: flow.lastName, nat: flow.nat, pos: flow.pos,
      number: flow.number, foot: flow.foot, height: flow.height, weight: flow.weight,
      dob: flow.dob, age: age, potential: potentials[flow.mode] || 88,
      photo: flow.photo, skin: flow.skin, clubId: flow.clubId
    });
    st.player.skin = flow.skin;
    st.player.hair = flow.hair;
    UI.enter(st);
    UI.toast("Карьера началась: " + FS.seasonLabel(seasonIdx), "good");
  };

  /* ---------- продолжение ---------- */
  A.continue = function () {
    if (!state) return;
    const ev = FS.Career.nextEvent(state);
    FS.Save.autosave(state);
    if (!ev) return;
    if (ev.type === "seasonEnd") { UI.showSummary(ev.summary); return; }
    if (ev.type === "retired") { UI.showLegend(); return; }
    if (ev.type === "window") { UI.showWindow(ev.window); return; }
    UI.openMatch(ev);
  };
  A.quickNext = function () {
    if (!state) return;
    const ev = FS.Career.nextEvent(state);
    if (!ev) return;
    if (ev.type === "seasonEnd") { UI.showSummary(ev.summary); return; }
    if (ev.type === "retired") { UI.showLegend(); return; }
    UI.openMatch(ev);
    startPlay("quick");
  };

  /* ---------- матч ---------- */
  UI.openMatch = function (ev) {
    UI.match = { ev: ev, result: null, mode: null, wasInjured: FS.Career.isInjured(state) };
    $("bottomnav").classList.add("hidden");
    screenEl().classList.add("no-nav");
    renderMatchPre();
    window.scrollTo(0, 0);
  };

  function renderMatchPre() {
    const ev = UI.match.ev;
    const isNat = ev.type === "intl" || ev.type === "qual";
    const userTeam = isNat ? state.player.nat : state.player.clubId;
    const home = teamName(ev.home, isNat), away = teamName(ev.away, isNat);
    const injured = UI.match.wasInjured;
    screenEl().innerHTML =
      '<div class="match-screen fade-in">' +
        '<div class="card-head"><button class="link-inline" data-action="backHome">← Назад</button><span class="pill navy">' + e(eventLabel(ev)) + '</span></div>' +
        '<div class="scoreboard">' +
          '<div class="sb-comp">' + e(ev.compName || FS.leagueName(state.world.leagueId)) + '</div>' +
          '<div class="sb-main">' +
            '<div class="sb-team">' + teamCrest(ev.home, isNat) + '<span class="nm">' + e(home) + '</span></div>' +
            '<div class="sb-score">VS<small>' + e(ev.date || "") + '</small></div>' +
            '<div class="sb-team">' + teamCrest(ev.away, isNat) + '<span class="nm">' + e(away) + '</span></div>' +
          '</div>' +
          '<div class="sb-pens">' + (ev.home === userTeam ? "Вы — хозяева" : "Вы — гости") + '</div>' +
        '</div>' +
        '<div class="card mt-16">' +
          '<div class="card-head"><h3>Перед матчем</h3><span class="pill ' + (injured ? "red" : "green") + '">' + (injured ? "Травма" : "Готов к игре") + '</span></div>' +
          (injured ? '<div class="notice warn"><b>Вы травмированы.</b> Матч будет сыгран без вас: ' + e(state.player.injury ? state.player.injury.type : "") + '</div>' :
            '<p class="muted small">Выберите режим матча. Результат зависит от составов, силы команд, формы и домашнего поля.</p>') +
          '<div class="grid mt-16" style="grid-template-columns:1fr">' +
            '<button class="btn primary big block" data-action="playQuick">Быстрая симуляция</button>' +
            '<button class="btn soft block" data-action="playText">Текстовая трансляция</button>' +
            '<button class="btn soft block" data-action="playLive">Трансляция по минутам</button>' +
          '</div>' +
        '</div>' +
        '<div class="card mt-16"><div class="card-head"><h3>Заметка</h3></div><div class="tiny muted">В составах отображаются реальные футболисты, доступные в базе на этот сезон. Если данных о некоторых игроках нет, позиции заполняются безымянными игроками состава — вымышленные имена не создаются.</div></div>' +
      '</div>';
  }

  A.backHome = function () {
    UI.match = null;
    $("bottomnav").classList.remove("hidden");
    screenEl().classList.remove("no-nav");
    tab = "home";
    render();
  };

  function startPlay(mode) {
    if (!state || !UI.match) return;
    const res = FS.Career.playPending(state);
    if (!res) { UI.toast("Не удалось провести матч", "bad"); return; }
    UI.match.result = res;
    UI.match.mode = mode;
    FS.Save.autosave(state);
    renderMatchResult();
  }
  A.playQuick = function () { startPlay("quick"); };
  A.playText = function () { startPlay("text"); };
  A.playLive = function () { startPlay("live"); };

  function renderMatchResult() {
    const m = UI.match.result.match;
    const ev = UI.match.ev;
    const isNat = ev.type === "intl" || ev.type === "qual";
    const userTeam = isNat ? state.player.nat : state.player.clubId;
    const home = teamName(ev.home, isNat), away = teamName(ev.away, isNat);
    const us = m.user;
    let userNote;
    if (us && us.minutes > 0) {
      userNote = '<div class="stat-grid mt-10">' +
        '<div class="stat blue"><b>' + us.minutes + "'</b><span>минут</span></div>" +
        '<div class="stat"><b>' + us.goals + '</b><span>голы</span></div>' +
        '<div class="stat"><b>' + us.assists + '</b><span>ассисты</span></div>' +
        '<div class="stat gold"><b>' + (us.rating == null ? "—" : us.rating.toFixed(1)) + '</b><span>оценка</span></div>' +
        '</div>' + (us.motm ? '<div class="notice mt-10"><b>Лучший игрок матча.</b> Отличная игра.</div>' : "");
    } else if (UI.match.wasInjured) {
      userNote = '<div class="notice warn mt-10">Вы пропустили матч из-за травмы.</div>';
    } else {
      userNote = '<div class="notice mt-10">Вы не вышли на поле в этом матче.</div>';
    }
    const live = UI.match.mode === "live";
    const events = live ? "" : m.events.map(FS.UI.h.eventHTML).join("");
    screenEl().innerHTML =
      '<div class="match-screen fade-in">' +
        '<div class="scoreboard">' +
          '<div class="sb-comp">' + e(eventLabel(ev)) + '</div>' +
          '<div class="sb-main">' +
            '<div class="sb-team">' + teamCrest(ev.home, isNat) + '<span class="nm">' + e(home) + '</span></div>' +
            '<div class="sb-score" id="live-score">' + m.hg + ' : ' + m.ag + '</div>' +
            '<div class="sb-team">' + teamCrest(ev.away, isNat) + '<span class="nm">' + e(away) + '</span></div>' +
          '</div>' +
          (m.pens ? '<div class="sb-pens">Пенальти: ' + m.pens[0] + ' : ' + m.pens[1] + '</div>' : "") +
          (m.aet ? '<div class="sb-pens">Дополнительное время</div>' : "") +
        '</div>' +
        '<div class="card mt-16"><div class="card-head"><h3>Ваша игра</h3><span class="pill ' + (us && us.minutes > 0 ? "green" : "amber") + '">' + (us && us.minutes > 0 ? (us.motm ? "MVP" : "Сыграно") : "Без участия") + '</span></div>' + userNote + '</div>' +
        '<div class="card mt-16"><div class="card-head"><h3>Статистика</h3></div>' +
          FS.UI.h.statBar("Владение, %", m.stats.possession[0], m.stats.possession[1]) +
          FS.UI.h.statBar("Удары", m.stats.shots[0], m.stats.shots[1]) +
          FS.UI.h.statBar("В створ", m.stats.onTarget[0], m.stats.onTarget[1]) +
          FS.UI.h.statBar("Угловые", m.stats.corners[0], m.stats.corners[1]) +
          FS.UI.h.statBar("Фолы", m.stats.fouls[0], m.stats.fouls[1]) +
        '</div>' +
        '<div class="card mt-16"><div class="card-head"><h3>Ход матча</h3>' + (live ? '<button class="link-inline" data-action="skipLive">Показать всё</button>' : "") + '</div>' +
          '<div class="timeline" id="live-events">' + events + '</div>' +
        '</div>' +
        '<div class="row mt-16"><button class="btn soft grow" data-action="shareCareer">Поделиться</button>' +
        '<button class="btn primary grow" data-action="afterMatch">ПРОДОЛЖИТЬ</button></div>' +
      '</div>';
    if (live) {
      const box = $("live-events");
      if (box) box.innerHTML = "";
      const scoreEl = $("live-score");
      if (scoreEl) scoreEl.textContent = "0 : 0";
      animateLive(m, box, scoreEl);
    }
  }

  function animateLive(m, box, scoreEl) {
    if (!box) return;
    let i = 0, hg = 0, ag = 0;
    const total = m.events.length;
    function step() {
      if (i >= total) {
        if (scoreEl) scoreEl.textContent = m.hg + " : " + m.ag;
        UI.liveTimer = null;
        return;
      }
      const ev = m.events[i++];
      if (ev.type === "goal") {
        if (ev.side === "home") hg++; else ag++;
        if (scoreEl) scoreEl.textContent = hg + " : " + ag;
      }
      box.insertAdjacentHTML("beforeend", FS.UI.h.eventHTML(ev));
      box.scrollTop = box.scrollHeight;
      UI.liveTimer = setTimeout(step, 230);
    }
    step();
  }
  A.skipLive = function () {
    if (UI.liveTimer) { clearTimeout(UI.liveTimer); UI.liveTimer = null; }
    if (!UI.match || !UI.match.result) return;
    const m = UI.match.result.match;
    const box = $("live-events"), scoreEl = $("live-score");
    if (box) box.innerHTML = m.events.map(FS.UI.h.eventHTML).join("");
    if (scoreEl) scoreEl.textContent = m.hg + " : " + m.ag;
  };
  A.afterMatch = function () {
    if (UI.liveTimer) clearTimeout(UI.liveTimer);
    UI.match = null;
    $("bottomnav").classList.remove("hidden");
    screenEl().classList.remove("no-nav");
    tab = "home";
    render();
    window.scrollTo(0, 0);
    FS.Save.autosave(state);
  };

  /* ---------- итоги сезона ---------- */
  UI.showSummary = function (sum) {
    summary = sum || state.summary;
    if (!summary) {
      const r = FS.Career.finishSeason(state);
      summary = r.summary;
    }
    if (!summary) { UI.toast("Не удалось сформировать итоги", "bad"); return; }
    $("bottomnav").classList.add("hidden");
    screenEl().classList.add("no-nav");
    renderSummary();
    window.scrollTo(0, 0);
  };

  function renderSummary() {
    const s = summary;
    const p = state.player;
    const offers = state.offers || [];
    screenEl().innerHTML =
      '<div class="fade-in">' +
        '<div class="section-head"><div><h2>Итоги ' + e(s.season) + '</h2><div class="tiny muted">' + e(s.club ? s.club.name : "Без клуба") + " · " + e(s.division || s.league || "") + '</div></div>' +
          '<span class="pill navy">' + s.position + ' место</span></div>' +
        '<div class="stat-grid summary-stats">' +
          '<div class="stat blue"><b>' + s.apps + '</b><span>матчи</span></div>' +
          '<div class="stat"><b>' + s.goals + '</b><span>голы</span></div>' +
          '<div class="stat"><b>' + s.assists + '</b><span>ассисты</span></div>' +
          '<div class="stat gold"><b>' + (s.avgRating ? s.avgRating.toFixed(2) : "—") + '</b><span>средняя</span></div>' +
          '<div class="stat"><b>' + s.ovr + '</b><span>OVR</span></div>' +
          '<div class="stat green"><b>' + Math.round(s.value) + '</b><span>млн €</span></div>' +
        '</div>' +
        '<div class="between mt-10 tiny muted"><span>Победы над топ-соперниками</span><span>' + (s.bigWins || 0) + '</span></div>' +
        (s.divisionUpdate && s.divisionUpdate.movement === "relegated" ? '<div class="notice warn mt-10"><b>Вылет.</b> ' + e(s.club ? s.club.name : "Клуб") + ' переходит в ' + e(FS.divisionName(S().world.leagueId, 2)) + '.</div>' : '') +
        (s.divisionUpdate && s.divisionUpdate.movement === "promoted" ? '<div class="notice mt-10"><b>Повышение!</b> ' + e(s.club ? s.club.name : "Клуб") + ' выходит в ' + e(FS.divisionName(S().world.leagueId, 1)) + '.</div>' : '') +
        '<div class="grid cols-2 mt-16">' +
          '<div class="card"><div class="card-head"><h3>Достижения</h3></div>' +
            (s.trophies.length ? s.trophies.map(function (t) { return '<div class="award-card mb-8"><span class="ic">🏆</span><span class="grow">' + e(t.name) + '</span></div>'; }).join("") : '<div class="muted small">Трофеев в этом сезоне нет.</div>') +
            '<div class="tiny muted mt-10 mb-8">Награды сезона</div>' +
            (s.awards.length ? s.awards.map(function (a) {
              return '<div class="result-line"><span class="grow">' + e(a.name) + '</span>' +
                (a.isUser ? '<span class="pill gold">' + e(a.winner) + '</span>' : '<span class="tiny muted">' + e(a.winner) + '</span>') + '</div>';
            }).join("") : '<div class="muted small">—</div>') +
          '</div>' +
          '<div class="card"><div class="card-head"><h3>Таблица</h3></div>' +
            s.tableTop.map(function (r) { return '<div class="result-line"><span class="grow">' + e(FS.clubName(r.clubId)) + '</span><span class="tiny muted">' + r.pts + ' очк.</span></div>'; }).join("") +
            (s.userRow && s.userRow.pos > 5 ? '<div class="result-line"><span class="grow"><b>' + e(FS.clubName(s.userRow.clubId)) + '</b></span><span class="sc">' + s.userRow.pos + ' · ' + s.userRow.pts + ' очк.</span></div>' : "") +
            (s.divisionTier === 2 && s.tier1Top && s.tier1Top[0] ? '<div class="notice mt-10">Высший дивизион: <b>' + e(FS.clubName(s.tier1Top[0].clubId)) + '</b></div>' : "") +
            (s.divisionTier === 1 && s.divisionUpdate && s.divisionUpdate.tier2Champion ? '<div class="notice mt-10">Второй дивизион: <b>' + e(FS.clubName(s.divisionUpdate.tier2Champion)) + '</b></div>' : "") +
            (s.compWinners && s.compWinners.ucl ? '<div class="notice mt-10">ЛЧ: <b>' + e(FS.clubName(s.compWinners.ucl)) + '</b></div>' : "") +
            (s.cup ? '<div class="notice mt-10">' + e(s.cup.name) + ': <b>' + e(FS.clubName(s.cup.winner)) + '</b></div>' : "") +
          '</div>' +
        '</div>' +
        '<div class="card mt-16"><div class="card-head"><h3>Контракты и предложения</h3><span class="pill">' + offers.length + '</span></div>' +
          '<div class="between tiny muted mb-10"><span>Агент: <b style="color:var(--navy)">' + e(p.agent ? p.agent.name : "нет") + '</b>' + (p.agent ? " · " + p.agent.rep + " реп. · " + Math.round(p.agent.feePct * 100) + "%" : "") + '</span><button class="link-inline" data-action="openAgentPicker">Сменить</button></div>' +
          (s.loan ? '<div class="notice mt-10"><b>Аренда.</b> ' + e(FS.clubName(s.loan.loanClub)) + ' (из ' + e(FS.clubName(s.loan.parentClub)) + ') до сезона ' + s.loan.untilSeason + '.</div>' : "") +
          (offers.length ? '<div class="grid">' + offers.map(function (o, i) {
            if (o.withdrawn) {
              return '<div class="list-row" style="opacity:.6"><span class="crest" style="--c1:' + FS.CLUBS[o.clubId].c1 + ';--c2:' + FS.CLUBS[o.clubId].c2 + '">' + FS.esc(FS.CLUBS[o.clubId].short) + '</span><span class="grow"><b>' + e(FS.clubName(o.clubId)) + '</b><span class="tiny muted" style="display:block">Предложение отозвано</span></span></div>';
            }
            const isLoan = o.type === "loan";
            return '<div class="list-row" style="flex-wrap:wrap;gap:8px"><span class="crest" style="--c1:' + FS.CLUBS[o.clubId].c1 + ';--c2:' + FS.CLUBS[o.clubId].c2 + '">' + FS.esc(FS.CLUBS[o.clubId].short) + '</span>' +
              '<span class="grow" style="min-width:150px"><span style="display:block;font-weight:700">' + e(FS.clubName(o.clubId)) + (o.preAgreed ? ' <span class="pill green">согласовано</span>' : '') + (isLoan ? ' <span class="pill amber">аренда</span>' : '') + '</span>' +
              '<span class="tiny muted">' + e(FS.divisionName(o.leagueId, o.tier || 1)) + " · " + e(o.role) + " · " + o.wage + " млн €/год" + (isLoan ? "" : " · " + o.years + " г.") + (o.fee ? " · трансфер " + FS.fmtMoney(o.fee) : "") + (o.agentFee ? " · агенту " + FS.fmtMoney(o.agentFee) : "") + '</span></span>' +
              (isLoan
                ? '<button class="btn sm primary" data-action="acceptLoan:' + i + '">Аренда</button>'
                : '<button class="btn sm soft" data-action="negotiateOffer:' + i + '"' + (o.negotiated ? " disabled" : "") + '>Переговоры</button><button class="btn sm primary" data-action="acceptOffer:' + i + '">Выбрать</button>') +
              '</div>';
          }).join("") + '</div>' : '<div class="muted small">Предложений нет.</div>') +
          '<button class="btn block mt-16" data-action="stayClub">Остаться в клубе</button>' +
          (FS.Career.canRetire(state) ? '<button class="btn ghost block mt-10" data-action="askRetire">Завершить карьеру</button>' : "") +
        '</div>' +
        '<div class="notice mt-16">Следующий сезон начнётся после выбора клуба. Контракт, зарплата и роль влияют на карьеру.</div>' +
      '</div>';
  }

  A.acceptOffer = function (arg) {
    const offer = state.offers[Number(arg)];
    if (!offer) return;
    UI.startNextSeason(offer);
  };
  A.stayClub = function () { UI.startNextSeason(null); };
  A.negotiateOffer = function (arg) {
    const offer = state.offers[Number(arg)];
    if (!offer) return;
    const r = FS.Career.negotiateOffer(state, offer);
    UI.toast(r.msg, r.ok ? "good" : "bad");
    if (r.withdrawn) state.offers.splice(Number(arg), 1);
    FS.Save.autosave(state);
    UI.showSummary(summary);
  };
  A.acceptLoan = function (arg) {
    const offer = state.offers[Number(arg)];
    if (!offer) return;
    if (!FS.Career.acceptLoan(state, offer)) { UI.toast("Аренда недоступна", "bad"); return; }
    FS.Save.autosave(state);
    UI.startNextSeason(null);
  };
  A.openAgentPicker = function () {
    const list = (FS.AGENTS || []).map(function (a) {
      return '<button class="list-row" data-action="hireAgent:' + a.id + '"><span class="grow"><span style="display:block;font-weight:700">' + e(a.name) + '</span><span class="tiny muted">' + e(a.agency) + " · репутация " + a.rep + " · комиссия " + Math.round(a.feePct * 100) + '%</span></span><span class="pill">' + a.rep + '</span></button>';
    }).join("");
    UI.modal('<div class="list">' + list + '</div><div class="tiny muted mt-10">Агент влияет на количество и качество предложений, а также на успех переговоров. Комиссия удерживается при трансфере.</div>', { title: "Выбор агента" });
  };
  A.hireAgent = function (id) {
    if (!FS.Career.hireAgent(state, id)) { UI.toast("Агент недоступен", "bad"); return; }
    UI.closeModal();
    FS.Save.autosave(state);
    UI.toast("Агент нанят", "good");
    if (summary && state.seasonOver) UI.showSummary(summary); else render();
  };

  UI.startNextSeason = function (choice) {
    UI.leagueTier = null;
    FS.Career.rollover(state, choice);
    FS.Save.autosave(state);
    summary = null;
    $("bottomnav").classList.remove("hidden");
    screenEl().classList.remove("no-nav");
    tab = "home";
    render();
    window.scrollTo(0, 0);
    UI.toast("Новый сезон: " + FS.seasonLabel(state.seasonIdx), "good");
  };

  A.askRetire = function () {
    UI.modal('<p class="muted small">Завершить карьеру футболиста? После этого откроется тренерская карьера.</p>' +
      '<div class="sheet-actions" style="padding:14px 0 0;border:0"><button class="btn primary block" data-action="confirmRetire">Завершить</button>' +
      '<button class="btn ghost block" data-action="closeModal">Отмена</button></div>', { title: "Завершение карьеры" });
  };
  A.confirmRetire = function () {
    UI.closeModal();
    FS.Career.retire(state);
    FS.Save.autosave(state);
    legend = state.legend;
    UI.showLegend();
  };

  UI.showLegend = function () {
    legend = state.legend || {
      name: state.player.name, seasons: state.player.career.seasons.length,
      apps: state.player.career.apps, goals: state.player.career.goals, assists: state.player.career.assists,
      trophies: state.player.trophies, awards: state.player.awards,
      ntCaps: state.player.nt.caps, ntGoals: state.player.nt.goals,
      rating: state.player.career.ratingCount ? Math.round((state.player.career.ratingSum / state.player.career.ratingCount) * 100) / 100 : 0,
      ovr: state.player.ovr
    };
    $("bottomnav").classList.add("hidden");
    screenEl().classList.add("no-nav");
    screenEl().innerHTML =
      '<div class="fade-in">' +
        '<div class="player-hero"><div class="player-main">' + avatarHTML(state.player) +
          '<div class="grow"><div class="player-name">' + e(legend.name) + '</div><div class="player-meta">Легенда футбола · ' + legend.seasons + ' сезонов</div>' +
          '<div class="player-meta">Карьера завершена</div></div><div class="ovr-badge"><b>' + legend.ovr + '</b><span>OVR</span></div></div></div>' +
        '<div class="stat-grid mt-16">' +
          '<div class="stat blue"><b>' + legend.apps + '</b><span>матчи</span></div>' +
          '<div class="stat"><b>' + legend.goals + '</b><span>голы</span></div>' +
          '<div class="stat"><b>' + legend.assists + '</b><span>ассисты</span></div>' +
          '<div class="stat gold"><b>' + (legend.rating || "—") + '</b><span>оценка</span></div>' +
          '<div class="stat green"><b>' + legend.ntCaps + '</b><span>игры за сборную</span></div>' +
          '<div class="stat"><b>' + legend.ntGoals + '</b><span>голы за сборную</span></div>' +
        '</div>' +
        '<div class="grid cols-2 mt-16">' +
          '<div class="card"><div class="card-head"><h3>Трофеи</h3></div>' + (legend.trophies.length ? legend.trophies.map(function (t) { return '<div class="award-card mb-8"><span class="ic">🏆</span><span class="grow">' + e(t.name) + ' · ' + e(t.season) + '</span></div>'; }).join("") : '<div class="muted small">Трофеев нет.</div>') + '</div>' +
          '<div class="card"><div class="card-head"><h3>Награды</h3></div>' + (legend.awards.length ? legend.awards.map(function (a) { return '<div class="award-card mb-8"><span class="ic">⭐</span><span class="grow">' + e(a.name) + ' · ' + e(a.season) + '</span></div>'; }).join("") : '<div class="muted small">Наград нет.</div>') + '</div>' +
        '</div>' +
        '<div class="card mt-16"><div class="card-head"><h3>Продолжить вселенную</h3></div>' +
          '<p class="muted small">Станьте главным тренером любого клуба из 40 лиг. Выберите клуб и начните новую главу.</p>' +
          '<button class="btn primary block big mt-16" data-action="coachPicker">СТАТЬ ТРЕНЕРОМ</button>' +
          '<button class="btn soft block mt-10" data-action="shareCareer">ПОДЕЛИТЬСЯ КАРЬЕРОЙ</button>' +
          '<button class="btn ghost block mt-10" data-action="mainMenu">В главное меню</button>' +
        '</div>' +
      '</div>';
    window.scrollTo(0, 0);
  };

  A.mainMenu = function () {
    state = null; UI.state = null;
    tab = "home";
    UI.hideApp();
    UI.boot();
  };

  /* ---------- глобальные обработчики ---------- */
  document.addEventListener("click", function (ev) {
    const el = ev.target.closest("[data-action]");
    if (!el) return;
    const action = el.getAttribute("data-action");
    if (!action) return;
    const parts = action.split(":");
    const fn = UI.actions[parts[0]];
    if (fn) {
      ev.preventDefault();
      try { fn(parts[1], el); } catch (err) {
        console.error(err);
        UI.toast("Ошибка: " + (err && err.message ? err.message : "неизвестная"), "bad");
      }
    }
  });
  document.addEventListener("click", function (ev) {
    const backdrop = ev.target.classList && ev.target.classList.contains("sheet-backdrop");
    if (backdrop) UI.closeModal();
  });
  document.addEventListener("input", function (ev) {
    const t = ev.target;
    if (!t || !t.id) return;
    if (t.id === "club-search" || t.id === "coach-search" || t.id === "transfer-search" || t.id === "league-search") {
      const listId = t.getAttribute("data-list");
      const q = String(t.value || "").toLowerCase().trim();
      const rows = document.querySelectorAll("#" + listId + " [data-search]");
      rows.forEach(function (row) {
        const hay = row.getAttribute("data-search") || "";
        row.classList.toggle("hidden", q !== "" && hay.indexOf(q) === -1);
      });
    }
  });
  document.addEventListener("change", function (ev) {
    const t = ev.target;
    if (!t) return;
    if (t.id === "photo-input" && t.files && t.files[0]) {
      const file = t.files[0];
      if (!/^image\//.test(file.type)) { UI.toast("Нужно изображение", "bad"); return; }
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          const c = document.createElement("canvas");
          c.width = 240; c.height = 240;
          const ctx = c.getContext("2d");
          const s = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 240, 240);
          flow.photo = c.toDataURL("image/jpeg", 0.84);
          readDetails();
          UI.setup.details();
          UI.toast("Фото добавлено", "good");
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
    if (t.id === "import-input" && t.files && t.files[0]) {
      FS.Save.importState(t.files[0], function (st, err) {
        if (err) { UI.toast(err, "bad"); return; }
        UI.enter(st);
        FS.Save.autosave(st);
        UI.closeModal();
        UI.toast("Сохранение импортировано", "good");
      });
    }
  });

  UI.ageAt = ageAt;
})(window.FS = window.FS || {});
