/* FOOTBALL SIM — экраны карьеры, матчей, турниров, профиля, сохранений и тренера */

(function (FS) {
  "use strict";
  const UI = FS.UI;
  const e = FS.esc;
  const h = UI.h;
  function S() { return UI.state; }
  function pct(v) { return FS.clamp(Math.round(v), 0, 100); }
  function avgOf(block) {
    return block && block.ratingCount ? (block.ratingSum / block.ratingCount) : null;
  }
  function fmtAvg(block) {
    const a = avgOf(block);
    return a == null ? "—" : a.toFixed(2);
  }
  function pointsWord(n) {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return "очко";
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return "очка";
    return "очков";
  }
  function statBoxes(block) {
    return '<div class="stat-grid">' +
      '<div class="stat blue"><b>' + (block.apps || 0) + '</b><span>матчи</span></div>' +
      '<div class="stat"><b>' + (block.starts || 0) + '</b><span>в старте</span></div>' +
      '<div class="stat"><b>' + (block.goals || 0) + '</b><span>голы</span></div>' +
      '<div class="stat"><b>' + (block.assists || 0) + '</b><span>ассисты</span></div>' +
      '<div class="stat gold"><b>' + fmtAvg(block) + '</b><span>средняя</span></div>' +
      '<div class="stat"><b>' + (block.motm || 0) + '</b><span>MVP</span></div>' +
      '</div>';
  }
  function tableHTML(rows, league, userClubId, opts) {
    opts = opts || {};
    if (!rows || !rows.length) return '<div class="empty"><b>Таблица пуста</b>Матчи ещё не сыграны.</div>';
    const total = rows.length;
    return '<div class="table-wrap"><table class="tbl standings"><thead><tr>' +
      '<th>#</th><th style="text-align:left">Клуб</th><th>М</th><th>В</th><th>Н</th><th>П</th><th>ЗМ</th><th>ПМ</th><th>РМ</th><th>О</th>' +
      '</tr></thead><tbody>' + rows.map(function (r) {
        const zone = !opts.noZones && league ? FS.League.zoneOf(r.pos, total, league, opts.tier) : "";
        return '<tr class="' + (r.clubId === userClubId ? "me" : "") + '">' +
          '<td class="num">' + r.pos + '</td>' +
          '<td class="team ' + zone + '">' + FS.clubLogo(r.clubId, "sm") + ' <span class="truncate">' + e(FS.clubName(r.clubId)) + '</span></td>' +
          '<td>' + r.p + '</td><td>' + r.w + '</td><td>' + r.d + '</td><td>' + r.l + '</td>' +
          '<td class="num">' + r.gf + '</td><td class="num">' + r.ga + '</td><td class="num">' + (r.gd > 0 ? "+" + r.gd : r.gd) + '</td>' +
          '<td class="pts">' + r.pts + '</td></tr>';
      }).join("") + '</tbody></table></div>' +
      (opts.legend === false ? "" : opts.tier === 2
        ? '<div class="legend"><span><i style="background:#7a5af8"></i>Повышение</span><span><i style="background:#e14b4b"></i>Вылет</span></div>'
        : '<div class="legend">' +
          '<span><i style="background:#0b84f3"></i>Лига чемпионов</span>' +
          '<span><i style="background:#e8a317"></i>Лига Европы</span>' +
          '<span><i style="background:#0f9d58"></i>Лига конференций</span>' +
          '<span><i style="background:#e14b4b"></i>Вылет</span></div>');
  }

  /* ======================= КАРЬЕРА ======================= */
  UI.careerHTML = function () {
    const s = S(); if (!s) return "";
    const p = s.player;
    const idx = s.seasonIdx;
    const age = h.ageAt(p, idx);
    const posRow = FS.Career.leagueTable(s).find(function (r) { return r.clubId === p.clubId; });
    const attrs = FS.Career.ATTRS.map(function (a) {
      const key = a[0], label = a[1];
      const v = p.attrs[key] || 50;
      return '<div class="attr-row"><span class="nm">' + e(label) + '</span><span class="attr-bar"><i style="width:' + pct(v) + '%"></i></span>' +
        '<span class="val">' + v + '</span>' +
        (p.trainingPoints >= 4 ? '<button class="btn sm soft" data-action="train:' + key + '">+</button>' : "") + '</div>';
    }).join("");
    return '<div class="fade-in">' +
      '<div class="section-head"><div><h2>Карьера</h2><div class="tiny muted">' + e(FS.seasonLabel(idx)) + ' · ' + age + ' лет · ' + e(FS.nationName(p.nat)) + '</div></div>' +
      '<span class="pill blue">' + p.ovr + ' OVR</span></div>' +
      '<div class="card"><div class="card-head"><h3>Развитие</h3><span class="pill ' + (p.trainingPoints >= 4 ? "green" : "") + '">' + p.trainingPoints + ' ' + pointsWord(p.trainingPoints) + ' тренировок</span></div>' +
        '<div class="between tiny muted"><span>Форма</span><span>' + Math.round(p.form) + '%</span></div><div class="progress"><i style="width:' + pct(p.form) + '%"></i></div>' +
        '<div class="between tiny muted mt-10"><span>Мораль</span><span>' + Math.round(p.morale) + '%</span></div><div class="progress"><i style="width:' + pct(p.morale) + '%"></i></div>' +
        '<div class="between tiny muted mt-10"><span>Усталость</span><span>' + Math.round(p.fatigue) + '%</span></div><div class="progress"><i style="width:' + pct(p.fatigue) + '%;background:linear-gradient(90deg,#ffb84d,#e14b4b)"></i></div>' +
        (p.injury ? '<div class="notice warn mt-10"><b>Травма:</b> ' + e(p.injury.type) + ' · ещё ' + p.injury.weeks + ' нед.</div>' : "") +
        '<div class="between mt-16"><span class="small muted">Потенциал</span><span class="pill ' + (p.ovr >= p.potential ? "gold" : "blue") + '">' + p.ovr + ' / ' + p.potential + '</span></div>' +
        '<div class="row mt-10"><button class="btn sm soft" data-action="rest">Отдых (2 очка)</button><span class="tiny muted">Тренировка +1 навык = 4 очка. Рост ограничен потенциалом.</span></div>' +
        '<div class="mt-16">' + attrs + '</div>' +
      '</div>' +
      '<div class="grid cols-2 mt-16">' +
        '<div class="card"><div class="card-head"><h3>Сезон</h3><span class="pill">' + e(FS.seasonLabel(idx)) + '</span></div>' + statBoxes(p.season) + '<div class="result-line mt-10"><span class="grow">Победы над топ-соперниками</span><span>' + (p.season.bigWins || 0) + '</span></div></div>' +
        '<div class="card"><div class="card-head"><h3>Вся карьера</h3></div>' + statBoxes(p.career) + '<div class="result-line mt-10"><span class="grow">Победы над топ-соперниками</span><span>' + (p.career.bigWins || 0) + '</span></div></div>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Контракт</h3><span class="pill navy">' + (p.clubId ? e(FS.clubName(p.clubId)) : "Свободный агент") + '</span></div>' +
        '<div class="stat-grid">' +
          '<div class="stat"><b>' + (p.clubId && s.world.week > 0 ? (posRow ? posRow.pos : "—") : "—") + '</b><span>место</span></div>' +
          '<div class="stat"><b>' + (p.contract ? p.contract.wage : "—") + '</b><span>млн €/год</span></div>' +
          '<div class="stat"><b>' + (p.contract ? p.contract.until : "—") + '</b><span>до года</span></div>' +
          '<div class="stat green"><b>' + Math.round(p.value) + '</b><span>млн €</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Агент</h3><button class="link-inline" data-action="openAgentPicker">Сменить</button></div>' +
        (p.agent ? '<div class="row"><span class="pill blue">' + e(p.agent.name) + '</span><span class="tiny muted">' + e(p.agent.agency) + ' · репутация ' + p.agent.rep + ' · комиссия ' + Math.round(p.agent.feePct * 100) + '%</span></div>' : '<div class="muted small">Агент не выбран.</div>') +
        '<div class="tiny muted mt-8">Выплачено агенту за карьеру: ' + FS.fmtMoney(p.career.agentFees || 0) + '</div>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Статистика по турнирам</h3></div>' +
        (Object.keys(p.season.byComp || {}).length ? Object.keys(p.season.byComp).map(function (k) {
          const b = p.season.byComp[k];
          return '<div class="result-line"><span class="grow">' + e(k) + '</span><span class="tiny muted">' + b.apps + ' м · ' + b.goals + ' г · ' + b.assists + ' а</span></div>';
        }).join("") : '<div class="muted small">Ещё нет матчей в этом сезоне.</div>') +
      '</div>' +
      '<div class="grid cols-2 mt-16">' +
        '<div class="card"><div class="card-head"><h3>Трофеи</h3></div>' +
          (p.trophies.length ? p.trophies.slice().reverse().slice(0, 8).map(function (t) {
            return '<div class="award-card mb-8"><span class="ic">🏆</span><span class="grow">' + e(t.name) + ' <span class="tiny muted">' + e(t.season) + '</span></span></div>';
          }).join("") : '<div class="muted small">Пока без трофеев.</div>') + '</div>' +
        '<div class="card"><div class="card-head"><h3>Награды</h3></div>' +
          (p.awards.length ? p.awards.slice().reverse().slice(0, 8).map(function (t) {
            return '<div class="award-card mb-8"><span class="ic">⭐</span><span class="grow">' + e(t.name) + ' <span class="tiny muted">' + e(t.season) + '</span></span></div>';
          }).join("") : '<div class="muted small">Пока без наград.</div>') + '</div>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>История сезонов</h3></div>' +
        (p.career.seasons.length ? '<div class="table-wrap"><table class="tbl" style="min-width:520px"><thead><tr><th>Сезон</th><th style="text-align:left">Клуб</th><th>М</th><th>Г</th><th>А</th><th>Оценка</th><th>Место</th></tr></thead><tbody>' +
          p.career.seasons.slice().reverse().map(function (x) {
            return '<tr><td>' + e(x.season) + '</td><td class="team">' + (x.clubId ? FS.clubLogo(x.clubId, "sm") + " " + e(FS.clubName(x.clubId)) : "—") + '</td><td>' + x.apps + '</td><td>' + x.goals + '</td><td>' + x.assists + '</td><td>' + (x.rating || "—") + '</td><td>' + (x.position || "—") + '</td></tr>';
          }).join("") + '</tbody></table></div>' : '<div class="muted small">Сезоны появятся после первого завершённого года.</div>') +
      '</div>' +
      (FS.Career.canRetire(s) ? '<button class="btn ghost block mt-16" data-action="askRetire">Завершить карьеру</button>' : "") +
      '<div class="tiny muted mt-10">Данные можно экспортировать и исправить в JSON через раздел «Профиль».</div>' +
      '</div>';
  };

  /* ======================= МАТЧИ ======================= */
  UI.matchesHTML = function () {
    const s = S();
    const ev = FS.Career.peekEvent(s);
    const isNat = ev && ev.type === "intl";
    let nextHTML = '<div class="empty"><b>Сезон завершён</b>Перейдите к итогам сезона.</div>';
    if (ev && ev.type !== "seasonEnd") {
      const home = h.teamName(ev.home, isNat), away = h.teamName(ev.away, isNat);
      nextHTML = '<div class="fixture"><div class="fixture-team">' + h.teamCrest(ev.home, isNat) + '<span class="n">' + e(home) + '</span></div>' +
        '<div class="fixture-score vs">' + e(ev.date || "VS") + '</div>' +
        '<div class="fixture-team away"><span class="n">' + e(away) + '</span>' + h.teamCrest(ev.away, isNat) + '</div></div>' +
        '<div class="between mt-10"><span class="pill blue">' + e(h.eventLabel(ev)) + '</span>' +
        '<button class="btn primary" data-action="continue">Играть</button></div>';
    }
    const upcoming = [];
    if (s.world.structure) {
      const clubId = s.player.clubId;
      s.world.structure.fixtures.forEach(function (f) {
        if (f.round >= s.world.week && clubId && (f.home === clubId || f.away === clubId)) {
          upcoming.push(f);
        }
      });
      upcoming.sort(function (a, b) { return a.round - b.round; });
    }
    return '<div class="fade-in">' +
      '<div class="section-head"><div><h2>Матчи</h2><div class="tiny muted">' + e(FS.seasonLabel(s.seasonIdx)) + '</div></div><span class="pill">' + s.world.week + ' / ' + (s.world.structure ? s.world.structure.rounds : 0) + ' туров</span></div>' +
      '<div class="card"><div class="card-head"><h3>Следующий матч</h3>' + (ev && ev.type !== "seasonEnd" ? '<span class="pill blue">' + e(ev.compName || "") + '</span>' : "") + '</div>' + nextHTML + '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Календарь</h3></div>' +
        (upcoming.length ? upcoming.slice(0, 8).map(function (f) {
          const isHome = f.home === s.player.clubId;
          return '<div class="result-line"><span class="tiny muted" style="width:36px">Т' + (f.round + 1) + '</span>' +
            '<span class="grow truncate">' + e(FS.clubName(isHome ? f.away : f.home)) + '</span>' +
            '<span class="pill ' + (isHome ? "green" : "") + '">' + (isHome ? "Д" : "Г") + '</span></div>';
        }).join("") : '<div class="muted small">Календарь недоступен.</div>') +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Результаты</h3><button class="link-inline" data-action="tab:home">Главная</button></div>' + UI.recentHTML(30) + '</div>' +
      '</div>';
  };

  /* ======================= ТУРНИРЫ ======================= */
  UI.tourTab = UI.tourTab || "league";

  function groupTableHTML(rows) {
    return '<div class="table-wrap"><table class="tbl" style="min-width:420px"><thead><tr><th>#</th><th style="text-align:left">Команда</th><th>М</th><th>В</th><th>Н</th><th>П</th><th>Мячи</th><th>О</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td class="num">' + r.pos + '</td><td class="team">' + FS.clubLogo(r.clubId, "sm") + " " + e(FS.clubName(r.clubId)) + '</td><td>' + r.p + '</td><td>' + r.w + '</td><td>' + r.d + '</td><td>' + r.l + '</td><td class="num">' + r.gf + ":" + r.ga + '</td><td class="pts">' + r.pts + '</td></tr>';
      }).join("") + '</tbody></table></div>';
  }

  function tournamentHTML(compId) {
    const s = S();
    const comp = FS.COMPS[compId];
    const tour = s.world.comps[compId];
    if (!tour) {
      const winner = s.world.compWinners[compId];
      const teams = (s.world.compTeams && s.world.compTeams[compId]) || [];
      return '<div class="card"><div class="card-head"><h3>' + e(comp.name) + '</h3><span class="pill">' + comp.short + '</span></div>' +
        '<div class="muted small">Ваш клуб не участвует в этом турнире в сезоне ' + e(FS.seasonLabel(s.seasonIdx)) + '.</div>' +
        (winner ? '<div class="notice mt-10">Победитель сезона: <b>' + e(FS.clubName(winner)) + '</b></div>' : "") +
        (teams.length ? '<div class="tiny muted mt-16 mb-8">Участники (' + teams.length + ')</div><div class="grid cols-2">' +
          teams.slice(0, 36).map(function (id) {
            return '<div class="mini-player"><span class="grow"><span class="nm">' + e(FS.clubName(id)) + '</span><span class="cl">' + e(FS.leagueName(FS.CLUBS[id] ? FS.CLUBS[id].leagueId : "")) + '</span></span></div>';
          }).join("") + '</div>' : '<div class="tiny muted mt-10">Турнир не связан с вашей лигой (вне UEFA).</div>') +
        (s.world.history && s.world.history.some(function (x) { return !!x[compId]; }) ? '<div class="tiny muted mt-16 mb-8">Победители прошлых лет</div>' +
          s.world.history.filter(function (x) { return !!x[compId]; }).slice(0, 5).map(function (x) {
            return '<div class="result-line"><span class="grow">' + e(x.season) + '</span><span class="tiny muted">' + e(FS.clubName(x[compId])) + '</span></div>';
          }).join("") : "") +
        '</div>';
    }
    let chanceNote = "";
    if (tour.userTeam) {
      const key = s.seasonIdx + ":" + compId + ":" + tour.userTeam;
      if (!UI.tourChanceCache || UI.tourChanceCache.key !== key) {
        const pct = FS.Tournament.winProbability(compId, s.seasonIdx, tour.teams, tour.userTeam, 100);
        UI.tourChanceCache = { key: key, pct: pct };
      }
      let label;
      if (tour.champion) label = tour.champion === tour.userTeam ? "100%" : "0%";
      else {
        const pct = UI.tourChanceCache.pct;
        label = pct > 0 && pct < 0.01 ? "<1%" : Math.round(pct * 100) + "%";
      }
      chanceNote = '<div class="notice mb-8">Оценка шанса на трофей: <b>' + label + '</b> · Монте-Карло по силам команд (100 симуляций).</div>';
    }
    let groups = "";
    if (tour.format === "swiss") {
      groups = '<div class="card"><div class="card-head"><h3>Общий этап</h3><span class="pill blue">' + tour.teams.length + ' команд</span></div>' +
        groupTableHTML(FS.Tournament.leagueTable(tour)) + '</div>';
    } else {
      groups = '<div class="card"><div class="card-head"><h3>Групповой этап</h3></div><div class="grid">' +
        tour.groups.map(function (g, i) {
          return '<div><div class="tiny muted mb-8">Группа ' + String.fromCharCode(65 + i) + '</div>' + groupTableHTML(FS.Tournament.groupTable(tour, i)) + '</div>';
        }).join("") + '</div></div>';
    }
    let ko = "";
    if (tour.knockout) {
      const stages = [];
      let k = tour.knockout;
      while (k) { stages.unshift(k); k = k.previous; }
      ko = '<div class="card mt-16"><div class="card-head"><h3>Плей-офф</h3><span class="pill blue">' + FS.Tournament.stageLabel(tour.knockout.stage) + '</span></div>' +
        stages.slice().reverse().map(function (st) {
          return '<div class="tiny muted mt-10">' + FS.Tournament.stageLabel(st.stage) + '</div>' +
            st.ties.map(function (t) {
              return '<div class="result-line"><span class="grow truncate">' + e(FS.clubName(t.home)) + " — " + e(FS.clubName(t.away)) + '</span>' +
                '<span class="sc">' + (t.result ? t.result[0] + ":" + t.result[1] : "—") + (t.pens ? " (" + t.pens[0] + ":" + t.pens[1] + ")" : "") + '</span></div>';
            }).join("");
        }).join("") + '</div>';
    }
    const hist = (s.world.history || []).filter(function (x) { return !!x[compId]; }).slice(0, 5);
    return chanceNote + groups + ko +
      (hist.length ? '<div class="card mt-16"><div class="card-head"><h3>Победители прошлых лет</h3></div>' + hist.map(function (x) {
        return '<div class="result-line"><span class="grow">' + e(x.season) + '</span><span class="tiny muted">' + e(FS.clubName(x[compId])) + '</span></div>';
      }).join('') + '</div>' : '') +
      '<div class="notice mt-16">Плей-офф в игре проводится одним матчем (упрощение относительно двухраундовых пар). Формат общего этапа УЕФА действует с сезона 2024/25.</div>';
  }

  function intlHTML() {
    const s = S();
    const p = s.player;
    const nat = p.nat;
    const sq = FS.nationSquad(nat, s.seasonIdx);
    const tour = s.world.intl;
    let t = "";
    if (tour) {
      t = '<div class="card mt-16"><div class="card-head"><h3>' + e(FS.COMPS[tour.comp].name) + '</h3><span class="pill blue">' + FS.Tournament.stageLabel(tour.knockout ? tour.knockout.stage : tour.format === "swiss" ? "league" : "group") + '</span></div>';
      if (tour.knockout) {
        t += tour.knockout.ties.map(function (x) {
          return '<div class="result-line"><span class="grow truncate">' + e(FS.nationName(x.home)) + " — " + e(FS.nationName(x.away)) + '</span><span class="sc">' + (x.result ? x.result[0] + ":" + x.result[1] : "—") + '</span></div>';
        }).join("");
      } else {
        t += '<div class="tiny muted">Групповой этап. Матчи сборной доступны после завершения клубного сезона.</div>';
      }
      t += '</div>';
    } else if (s.world.intlResult) {
      t = '<div class="notice mt-16">' + e(FS.COMPS[s.world.intlResult.comp].name) + ': победитель — <b>' + e(FS.nationName(s.world.intlResult.champion)) + '</b></div>';
    }
    let qHTML = "";
    const q = s.world.qual;
    if (q) {
      const rows = FS.Career.qualTable(s) || [];
      const qStatus = q.done ? (q.userQualified ? "Вы квалифицировались" : "Не квалифицировались") : "Тур " + Math.min(q.currentRound + 1, q.totalRounds) + " / " + q.totalRounds;
      const qClass = q.done ? (q.userQualified ? "green" : "red") : "blue";
      const userFixtures = q.fixtures.filter(function (f) { return f.home === nat || f.away === nat; });
      qHTML = '<div class="card mt-16"><div class="card-head"><h3>Отбор · ' + e(FS.COMPS[q.comp].name) + '</h3><span class="pill ' + qClass + '">' + e(qStatus) + '</span></div>' +
        '<div class="table-wrap"><table class="tbl" style="min-width:380px"><thead><tr><th>#</th><th style="text-align:left">Сборная</th><th>И</th><th>О</th><th>РМ</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr class="' + (r.nation === nat ? 'me' : '') + '"><td>' + r.pos + '</td><td class="team"><span class="flag">' + FS.nationFlag(r.nation) + '</span> ' + e(FS.nationName(r.nation)) + '</td><td>' + (q.done ? 6 : '—') + '</td><td class="pts">' + r.pts + '</td><td>' + (r.gd > 0 ? '+' + r.gd : r.gd) + '</td></tr>';
        }).join("") + '</tbody></table></div>' +
        '<div class="tiny muted mt-10">Топ-2 группы выходят в финальную стадию. Матчи отбора проходят в международные окна.</div>' +
        (userFixtures.length ? '<div class="tiny muted mt-10 mb-8">Матчи вашей сборной</div>' + userFixtures.map(function (f, i) {
          const res = q.results[q.fixtures.indexOf(f)];
          return '<div class="result-line"><span class="grow truncate">' + e(FS.nationName(f.home)) + ' — ' + e(FS.nationName(f.away)) + '</span><span class="sc">' + (res ? res[0] + ':' + res[1] : '—') + '</span></div>';
        }).join('') : '') +
        '</div>';
    }
    return '<div class="card"><div class="card-head"><h3>Сборная ' + e(FS.nationName(nat)) + '</h3><span class="flag" style="font-size:26px">' + FS.nationFlag(nat) + '</span></div>' +
      '<div class="stat-grid">' +
        '<div class="stat blue"><b>' + p.nt.caps + '</b><span>матчи</span></div>' +
        '<div class="stat"><b>' + p.nt.goals + '</b><span>голы</span></div>' +
        '<div class="stat"><b>' + FS.nationRating(nat, s.seasonIdx) + '</b><span>рейтинг</span></div>' +
        '<div class="stat"><b>' + sq.length + '</b><span>игроков в базе</span></div>' +
      '</div>' +
      '<div class="tiny muted mt-10">Вызов в сборную зависит от рейтинга, формы и конкуренции. Матчи сборной — отборочные турниры и финальные стадии ЧМ, EURO и Лиги наций.</div>' +
      '</div>' + qHTML + t;
  }


  function cupHTML() {
    const s = S();
    const cup = s.world.cup;
    if (!cup) {
      return '<div class="card"><div class="card-head"><h3>Национальный кубок</h3></div><div class="muted small">Кубок недоступен для вашей лиги.</div></div>';
    }
    const league = FS.leagueById[cup.leagueId];
    const userClub = s.player.clubId;
    const key = s.seasonIdx + ":" + cup.leagueId + ":" + userClub + ":" + cup.currentRound;
    if (!UI.cupChanceCache || UI.cupChanceCache.key !== key) {
      const teams = cup.teams.slice();
      const pct = FS.Cup.winProbability(cup.leagueId, s.seasonIdx, userClub, teams, 120);
      UI.cupChanceCache = { key: key, pct: pct };
    }
    const chance = UI.cupChanceCache.pct;
    let alive = false;
    let status = "Выбыли из кубка";
    let statusClass = "amber";
    if (cup.champion) {
      if (cup.champion === userClub) { status = "Кубок выигран!"; statusClass = "gold"; }
      else status = "Победитель: " + FS.clubName(cup.champion);
    } else {
      const r = cup.rounds[cup.currentRound];
      alive = !!(r && r.ties.some(function (t) {
        return (t.home === userClub || t.away === userClub) && (!t.winner || t.winner === userClub);
      }));
      if (alive) { status = "Вы в " + r.name; statusClass = "green"; }
    }
    let chanceLabel;
    if (cup.champion) chanceLabel = cup.champion === userClub ? "100%" : "0%";
    else if (!alive) chanceLabel = "0%";
    else chanceLabel = (chance > 0 && chance < 0.01) ? "<1%" : Math.round(chance * 100) + "%";
    let bracket = "";
    cup.rounds.forEach(function (r, ri) {
      bracket += '<div class="tiny muted mt-10">' + e(r.name) + '</div>' +
        r.ties.map(function (t) {
          const isUser = t.home === userClub || t.away === userClub;
          if (!t.away) {
            return '<div class="result-line' + (isUser ? ' me' : '') + '"><span class="grow">' + e(FS.clubName(t.home)) + '</span><span class="pill green">проходит</span></div>';
          }
          return '<div class="result-line"><span class="grow truncate">' + e(FS.clubName(t.home)) + " — " + e(FS.clubName(t.away)) + '</span>' +
            '<span class="' + (isUser ? 'pill blue' : 'tiny muted') + '">' + (t.result ? t.result[0] + ":" + t.result[1] : "—") + (t.pens ? " (" + t.pens[0] + ":" + t.pens[1] + ")" : "") + '</span></div>';
        }).join("");
    });
    const hist = (s.world.history || []).filter(function (x) { return !!x.cup; }).slice(0, 5);
    return '<div class="card"><div class="card-head"><h3>' + e(cup.name) + '</h3><span class="pill ' + statusClass + '">' + e(status) + '</span></div>' +
      '<div class="tiny muted mb-8">' + (league ? e(league.flag) + " " + e(league.name) : "") + ' · сезон ' + e(FS.seasonLabel(s.seasonIdx)) + '</div>' +
      '<div class="stat-grid"><div class="stat blue"><b>' + chanceLabel + '</b><span>шанс на трофей</span></div>' +
        '<div class="stat"><b>' + cup.teams.length + '</b><span>команд</span></div>' +
        '<div class="stat"><b>' + (cup.currentRound + 1) + '</b><span>раунд</span></div>' +
        '<div class="stat gold"><b>' + Math.round(cup.totalRounds) + '</b><span>всего раундов</span></div></div>' +
      '<div class="notice mt-10">Шанс рассчитан Монте-Карло по силе клубов (120 симуляций). Кубок непредсказуем: у андердогов есть реальные шансы. После вылета шанс равен 0%.</div>' +
      '<div class="mt-16">' + bracket + '</div>' +
      (hist.length ? '<div class="tiny muted mt-16 mb-8">Победители прошлых лет</div>' + hist.map(function (x) {
        return '<div class="result-line"><span class="grow">' + e(x.season) + '</span><span class="tiny muted">' + e(FS.clubName(x.cup)) + '</span></div>';
      }).join("") : "") +
      '</div>';
  }

  UI.tournamentsHTML = function () {
    const s = S();
    const tabs = [["league", "Чемпионат"], ["cup", "Кубок"], ["ucl", "ЛЧ"], ["uel", "ЛЕ"], ["uecl", "ЛК"], ["intl", "Сборная"], ["transfers", "Трансферы"]];
    let body = "";
    if (UI.tourTab === "league") {
      const currentTier = s.world.leagueTier || 1;
      const tier = UI.leagueTier || currentTier;
      const view = FS.Career.leagueView(s, s.world.leagueId || "eng", tier);
      const hasSecond = ((FS.SECOND_CLUBS[s.world.leagueId] || []).length > 0);
      body = '<div class="card"><div class="card-head"><h3>' + e(view.division || (view.league ? view.league.name : "Лига")) + '</h3>' +
        '<div class="row">' + (hasSecond ? '<button class="link-inline" data-action="toggleDivision">' + (tier === 1 ? 'Второй дивизион' : 'Высший дивизион') + '</button>' : '') +
        '<button class="link-inline" data-action="openLeaguePicker">Другие лиги</button></div></div>' +
        '<div class="tiny muted mb-8">' + e(view.league ? view.league.country : "") + ' · ' + e(view.season) + ' · ' + (tier === 2 ? '2-й дивизион' : 'высший дивизион') + '</div>' +
        tableHTML(view.table, view.league, s.player.clubId, { tier: tier }) +
        '<div class="notice mt-10">Клубный состав лиги для ранних сезонов может быть приближён к современному; сезонная принадлежность игроков задана отдельно.</div>' +
        (function () {
          const hist = (s.world.history || []).filter(function (x) { return x.leagueId === (s.world.leagueId); }).slice(0, 5);
          return hist.length ? '<div class="tiny muted mt-16 mb-8">Чемпионы прошлых лет</div>' + hist.map(function (x) {
            return '<div class="result-line"><span class="grow">' + e(x.season) + '</span><span class="tiny muted">' + (x.leagueChampion ? e(FS.clubName(x.leagueChampion)) : '—') + '</span></div>';
          }).join('') : '';
        })() + '</div>';
    } else if (UI.tourTab === "cup") {
      body = cupHTML();
    } else if (UI.tourTab === "intl") {
      body = intlHTML();
    } else if (UI.tourTab === "transfers") {
      const list = FS.TRANSFERS.filter(function (t) { return t.season === s.seasonIdx; }).slice(0, 12);
      body = '<div class="card"><div class="card-head"><h3>Трансферы сезона</h3><button class="link-inline" data-action="openTransfers">Вся история</button></div>' +
        (list.length ? list.map(function (t) {
          return '<div class="result-line"><span class="grow truncate">' + e(t.name) + '</span><span class="tiny muted">' + e(FS.clubName(t.from || "")) + " → " + e(FS.clubName(t.to)) + '</span><span class="pill ' + (t.type === "free" ? "green" : t.type === "loan" ? "amber" : "blue") + '">' + e(FS.transferTypeLabel(t)) + '</span></div>';
        }).join("") : '<div class="muted small">В этом сезоне нет записей.</div>') + '</div>';
    } else {
      body = tournamentHTML(UI.tourTab);
    }
    return '<div class="fade-in">' +
      '<div class="section-head"><div><h2>Турниры</h2><div class="tiny muted">' + e(FS.seasonLabel(s.seasonIdx)) + '</div></div><span class="pill">' + e(FS.divisionName(s.world.leagueId || "", s.world.leagueTier || 1)) + '</span></div>' +
      '<div class="tabs-inline">' + tabs.map(function (t) {
        return '<button class="tab-chip' + (UI.tourTab === t[0] ? " on" : "") + '" data-action="tourTab:' + t[0] + '">' + t[1] + '</button>';
      }).join("") + '</div>' + body + '</div>';
  };

  /* ======================= ПРОФИЛЬ ======================= */
  UI.profileHTML = function () {
    const s = S();
    const p = s.player;
    const age = h.ageAt(p, s.seasonIdx);
    const nation = FS.nationOf(p.nat);
    return '<div class="fade-in">' +
      '<div class="section-head"><div><h2>Профиль</h2><span class="tiny muted">Карьера с ' + e(FS.seasonLabel(p.clubJoined || 0)) + '</span></div>' +
        '<button class="link-inline" data-action="openSaves">Сохранения</button></div>' +
      '<section class="player-hero"><div class="player-main">' + h.avatarHTML(p) +
        '<div class="grow"><div class="player-name">' + e(p.name) + '</div>' +
        '<div class="player-meta"><span class="flag">' + nation.flag + '</span> ' + e(nation.name) + ' · ' + p.pos + ' · №' + p.number + '</div>' +
        '<div class="player-meta">' + (p.clubId ? e(FS.clubName(p.clubId)) : "Свободный агент") + ' · ' + age + ' лет</div></div>' +
        '<div class="ovr-badge"><b>' + p.ovr + '</b><span>OVR</span></div></div></section>' +
      '<div class="stat-grid mt-16">' +
        '<div class="stat blue"><b>' + p.career.apps + '</b><span>матчи</span></div>' +
        '<div class="stat"><b>' + p.career.goals + '</b><span>голы</span></div>' +
        '<div class="stat"><b>' + p.career.assists + '</b><span>ассисты</span></div>' +
        '<div class="stat gold"><b>' + fmtAvg(p.career) + '</b><span>средняя</span></div>' +
        '<div class="stat green"><b>' + p.trophies.length + '</b><span>трофеи</span></div>' +
        '<div class="stat"><b>' + p.awards.length + '</b><span>награды</span></div>' +
        '<div class="stat"><b>' + (p.career.bigWins || 0) + '</b><span>победы над топами</span></div>' +
      '</div>' +
      '<div class="grid cols-2 mt-16">' +
        '<div class="card"><div class="card-head"><h3>Данные игрока</h3></div>' +
          '<div class="result-line"><span class="grow muted">Дата рождения</span><span>' + e(p.dob) + '</span></div>' +
          '<div class="result-line"><span class="grow muted">Рост / вес</span><span>' + p.height + ' см · ' + p.weight + ' кг</span></div>' +
          '<div class="result-line"><span class="grow muted">Рабочая нога</span><span>' + e(p.foot) + '</span></div>' +
          '<div class="result-line"><span class="grow muted">Позиция</span><span>' + e(p.pos) + '</span></div>' +
          '<div class="result-line"><span class="grow muted">Рыночная стоимость</span><span>' + Math.round(p.value) + ' млн €</span></div>' +
          '<div class="result-line"><span class="grow muted">Контракт до</span><span>' + (p.contract ? p.contract.until : "—") + '</span></div>' +
        '</div>' +
        '<div class="card"><div class="card-head"><h3>Сборная</h3></div>' +
          '<div class="stat-grid">' +
            '<div class="stat blue"><b>' + p.nt.caps + '</b><span>матчи</span></div>' +
            '<div class="stat"><b>' + p.nt.goals + '</b><span>голы</span></div>' +
            '<div class="stat"><b>' + FS.nationRating(p.nat, s.seasonIdx) + '</b><span>рейтинг</span></div>' +
          '</div>' +
          '<div class="tiny muted mt-10">Дебют: ' + (p.nt.debutSeason || "—") + '</div>' +
        '</div>' +
      '</div>' +
      socialProfileCard() +
      '<div class="card mt-16"><div class="card-head"><h3>Сохранения и данные</h3></div>' +
        '<div class="row wrap"><button class="btn sm soft" data-action="openSaves">Слоты</button>' +
        '<button class="btn sm soft" data-action="exportSave">Экспорт JSON</button>' +
        '<button class="btn sm soft" data-action="importSave">Импорт JSON</button>' +
        '<button class="btn sm ghost" data-action="mainMenu">В меню</button></div>' +
        '<div class="tiny muted mt-10">База данных курируемая: составы и рейтинги могут быть неполными. Исторические составы привязаны к сезону; клубная принадлежность лиг для ранних сезонов может отличаться от реальной.</div>' +
      '</div>' +
      (FS.Career.canRetire(s) ? '<button class="btn ghost block mt-16" data-action="askRetire">Завершить карьеру</button>' : "") +
      '</div>';
  };

  /* ======================= ДЕЙСТВИЯ ======================= */
  const A = FS.UI.actions;
  A.tourTab = function (t) { UI.tourTab = t; UI.render(); };
  A.toggleDivision = function () {
    const s = S();
    if (!s) return;
    const cur = UI.leagueTier || s.world.leagueTier || 1;
    if (cur === 1 && !((FS.SECOND_CLUBS[s.world.leagueId] || []).length)) { UI.toast('У этой лиги нет второго дивизиона в базе'); return; }
    UI.leagueTier = cur === 1 ? 2 : 1;
    UI.render();
  };
  A.train = function (key) {
    const s = S(); if (!s) return;
    const r = FS.Career.train(s, key);
    UI.toast(r.msg, r.ok ? "good" : "bad");
    if (r.ok) { FS.Save.autosave(s); UI.render(); }
  };
  A.rest = function () {
    const s = S(); if (!s) return;
    const r = FS.Career.rest(s);
    UI.toast(r.msg, r.ok ? "good" : "bad");
    if (r.ok) { FS.Save.autosave(s); UI.render(); }
  };
  A.openSaves = function () { openSavesModal(); };
  A.openSquad = function () { openSquad(); };
  A.openTransfers = function () { openTransfers(); };
  A.openLeaguePicker = function () {
    const s = S();
    const leagueId = UI.leaguePick || (s && s.world.leagueId) || "eng";
    const tier = (s && leagueId === s.world.leagueId) ? s.world.leagueTier : 1;
    openLeagueModal(leagueId, tier);
  };
  A.exportSave = function () {
    const s = S();
    if (!s) { UI.toast("Нет активной карьеры", "bad"); return; }
    if (FS.Save.exportState(s)) UI.toast("Файл сохранения скачан", "good");
    else UI.toast("Не удалось экспортировать", "bad");
  };
  A.importSave = function () {
    let input = document.getElementById("import-input");
    if (!input) {
      input = document.createElement("input");
      input.type = "file";
      input.id = "import-input";
      input.accept = "application/json,.json";
      input.style.display = "none";
      document.body.appendChild(input);
    }
    input.click();
  };
  A.coachPicker = function () { openCoachPicker(); };
  A.coachClub = function (id) {
    const s = S();
    if (!s) return;
    if (!FS.Career.startCoach(s, id)) { UI.toast("Не удалось начать тренерскую карьеру", "bad"); return; }
    FS.Save.autosave(s);
    UI.showApp(); UI.render();
    UI.toast("Вы назначены тренером " + FS.clubName(id), "good");
  };
  A.setCoachTactics = function () {
    const s = S();
    if (!s || !s.coach) return;
    const val = function (id) { const el = document.getElementById(id); return el ? el.value : null; };
    FS.Career.setCoachTactics(s, { formation: val("ct-formation"), style: val("ct-style"), mentality: val("ct-mentality"), pressing: val("ct-pressing") });
    FS.Save.autosave(s);
    UI.toast("Тактика обновлена", "good");
    UI.actions.tab("home");
  };
  A.coachPress = function () {
    const s = S();
    if (!s || !s.coach) return;
    if (s.coach.pressSeason === s.coach.seasonIdx) { UI.toast("Пресс-конференция уже проведена в этом сезоне"); return; }
    const q = FS.Career.pressQuestion(s);
    if (!q) { UI.toast("Вопросы недоступны", "bad"); return; }
    UI.modal('<p class="small" style="font-weight:650;margin-bottom:12px">' + e(q.q) + '</p><div class="grid" style="grid-template-columns:1fr">' +
      q.options.map(function (o, i) { return '<button class="btn soft block" data-action="pressAnswer:' + i + '">' + e(o.text) + '</button>'; }).join("") +
      '</div><div class="tiny muted mt-10">Ответ влияет на мораль команды, репутацию тренера и настроение болельщиков.</div>', { title: "Пресс-конференция" });
  };
  A.pressAnswer = function (arg) {
    const s = S();
    if (!s) return;
    const r = FS.Career.answerPress(s, Number(arg));
    UI.closeModal();
    if (r) { FS.Save.autosave(s); UI.toast("Пресс-конференция: " + r.answer, "good"); UI.actions.tab("home"); }
  };
  A.simCoach = function () {
    const s = S();
    if (!s || !s.coach) return;
    const r = FS.Career.simCoachSeason(s);
    if (!r) { UI.toast("Сначала выберите клуб", "bad"); openCoachPicker(); return; }
    FS.Save.autosave(s);
    UI.toast(r.season + ": " + r.position + " место · " + r.note, r.sacked ? "bad" : "good");
    if (r.sacked) { openCoachPicker(); return; }
    UI.render();
  };

  /* ======================= МОДАЛКИ ======================= */
  function openSavesModal() {
    const s = S();
    const saves = FS.Save.list();
    const settings = FS.Save.getSettings();
    const rows = saves.map(function (x) {
      const name = x.slot === "auto" ? "Автосохранение" : "Слот " + x.slot;
      const meta = x.meta;
      const desc = meta ? (meta.name + " · " + meta.season + " · " + (meta.coach ? "тренер " + meta.coach : meta.club) + " · OVR " + meta.ovr) : "Пусто";
      return '<div class="list-row"><span class="grow"><span style="display:block;font-weight:700">' + e(name) + '</span><span class="tiny muted">' + e(desc) + '</span></span>' +
        '<button class="btn sm ' + (x.exists ? "soft" : "ghost") + '" data-action="loadSlot:' + x.slot + '"' + (x.exists ? "" : " disabled") + '>Открыть</button>' +
        (x.slot !== "auto" && s ? '<button class="btn sm ghost" data-action="saveSlot:' + x.slot + '">Записать</button>' : "") +
        (x.exists ? '<button class="btn sm danger" data-action="deleteSlot:' + x.slot + '">×</button>' : "") + '</div>';
    }).join("");
    UI.modal(
      '<div class="list">' + rows + '</div>' +
      '<div class="row wrap mt-16"><button class="btn sm soft" data-action="exportSave">Экспорт JSON</button>' +
      '<button class="btn sm soft" data-action="importSave">Импорт JSON</button></div>' +
      '<label class="row mt-16 small"><input type="checkbox" id="autosave-toggle"' + (settings.autoSave !== false ? " checked" : "") + '> Автосохранение</label>' +
      '<input type="file" id="import-input" accept="application/json,.json" class="hidden">' +
      (s ? '<div class="notice mt-16">Текущая карьера: <b>' + e(s.player.name) + '</b> · ' + e(FS.seasonLabel(s.seasonIdx)) + '. Автосейв обновляется после каждого события.</div>' : '<div class="notice mt-16">Нет активной карьеры.</div>'),
      { title: "Сохранения" }
    );
  }
  A.saveSlot = function (slot) {
    const s = S();
    if (!s) { UI.toast("Нет активной карьеры", "bad"); return; }
    const r = FS.Save.save(s, slot);
    UI.toast(r.ok ? "Сохранено в слот " + slot : r.msg, r.ok ? "good" : "bad");
    if (r.ok) openSavesModal();
  };
  A.loadSlot = function (slot) {
    const st = FS.Save.load(slot);
    if (!st) { UI.toast("Сохранение не найдено", "bad"); return; }
    UI.closeModal();
    UI.enter(st);
    UI.toast("Карьера загружена", "good");
  };
  A.deleteSlot = function (slot) {
    FS.Save.remove(slot);
    UI.toast("Сохранение удалено");
    openSavesModal();
  };

  function openSquad() {
    const s = S(); if (!s || !s.player.clubId) return;
    const idx = s.seasonIdx;
    const squad = FS.squadPlayers(s.player.clubId, idx);
    const p = s.player;
    let rows = '';
    if (p.clubId) {
      rows += '<div class="mini-player"><span class="pos-mini">' + e(p.pos) + '</span><span class="grow"><span class="nm">' + e(p.name) + ' <span class="pill blue tiny">вы</span></span><span class="cl">' + e(FS.nationName(p.nat)) + ' · ' + h.ageAt(p, idx) + ' лет</span></span><span class="ovr-mini">' + p.ovr + '</span></div>';
    }
    rows += squad.map(function (x) {
      return '<div class="mini-player"><span class="pos-mini">' + e(x.pos) + '</span><span class="grow"><span class="nm">' + e(x.name) + '</span><span class="cl">' + FS.nationFlag(x.nat) + ' ' + e(FS.nationName(x.nat)) + ' · ' + h.ageAt(x, idx) + ' лет</span></span><span class="ovr-mini">' + x.ovr[idx] + '</span></div>';
    }).join("");
    UI.modal(
      '<div class="between mb-8"><span class="tiny muted">Сезон ' + e(FS.seasonLabel(idx)) + '</span><span class="pill">' + (squad.length + 1) + ' игроков</span></div>' +
      '<div style="max-height:52vh;overflow:auto">' + rows + '</div>' +
      '<div class="notice mt-16">В базе отображаются реальные игроки, чьи сезоны подтверждены. Полнота состава зависит от клуба; вымышленные имена не используются. Недостающие позиции в матче заполняются игроками состава без имени.</div>',
      { title: "Состав · " + FS.clubName(s.player.clubId) }
    );
  }

  function openTransfers() {
    if (!UI.transferFilters) UI.transferFilters = { season: "all", type: "all", country: "all", fee: "all" };
    const f = UI.transferFilters;
    const seasonOpts = '<option value="all">Все сезоны</option>' + FS.SEASONS.map(function (x, i) {
      return '<option value="' + i + '"' + (String(f.season) === String(i) ? " selected" : "") + '>' + x.label + '</option>';
    }).join("");
    const typeOpts = [["all", "Все типы"], ["transfer", "Трансферы"], ["free", "Свободные агенты"], ["loan", "Аренды"]].map(function (t) {
      return '<option value="' + t[0] + '"' + (f.type === t[0] ? " selected" : "") + '>' + t[1] + '</option>';
    }).join("");
    const natSet = {};
    FS.TRANSFERS.forEach(function (t) { natSet[t.nat] = true; });
    const countryOpts = '<option value="all">Все страны</option>' + Object.keys(natSet).sort(function (a, b) {
      return FS.nationName(a).localeCompare(FS.nationName(b), "ru");
    }).map(function (n) {
      return '<option value="' + n + '"' + (f.country === n ? " selected" : "") + '>' + FS.nationFlag(n) + " " + e(FS.nationName(n)) + '</option>';
    }).join("");
    const feeOpts = [["all", "Любая сумма"], ["free", "Бесплатно"], ["low", "До 20 млн"], ["mid", "20–60 млн"], ["high", "Свыше 60 млн"], ["unknown", "Не раскрыта"]].map(function (x) {
      return '<option value="' + x[0] + '"' + (f.fee === x[0] ? " selected" : "") + '>' + x[1] + '</option>';
    }).join("");
    let list = FS.TRANSFERS.slice();
    if (String(f.season) !== "all") list = list.filter(function (t) { return t.season === Number(f.season); });
    if (f.type !== "all") list = list.filter(function (t) { return t.type === f.type; });
    if (f.country !== "all") list = list.filter(function (t) { return t.nat === f.country; });
    if (f.fee === "free") list = list.filter(function (t) { return t.type === "free" || t.fee === 0; });
    else if (f.fee === "low") list = list.filter(function (t) { return t.fee != null && t.fee > 0 && t.fee < 20; });
    else if (f.fee === "mid") list = list.filter(function (t) { return t.fee != null && t.fee >= 20 && t.fee <= 60; });
    else if (f.fee === "high") list = list.filter(function (t) { return t.fee != null && t.fee > 60; });
    else if (f.fee === "unknown") list = list.filter(function (t) { return t.fee == null; });
    const total = list.length;
    list = list.slice(0, 160);
    UI.modal(
      '<div class="field-row"><div class="field"><label>Сезон</label><select id="transfer-season">' + seasonOpts + '</select></div>' +
      '<div class="field"><label>Тип сделки</label><select id="transfer-type">' + typeOpts + '</select></div></div>' +
      '<div class="field-row"><div class="field"><label>Страна игрока</label><select id="transfer-country">' + countryOpts + '</select></div>' +
      '<div class="field"><label>Стоимость</label><select id="transfer-fee">' + feeOpts + '</select></div></div>' +
      '<input id="transfer-search" data-list="transfer-list" type="text" placeholder="Поиск игрока или клуба" style="width:100%;min-height:44px;border:1px solid var(--line);border-radius:13px;padding:0 12px;margin-bottom:10px">' +
      '<div class="tiny muted mb-8">Найдено: ' + total + ' (показаны первые 160)</div>' +
      '<div id="transfer-list" style="max-height:54vh;overflow:auto">' + (list.length ? list.map(function (t) {
        const from = t.from ? FS.clubName(t.from) : "—";
        return '<div class="mini-player" data-search="' + e((t.name + " " + from + " " + FS.clubName(t.to)).toLowerCase()) + '">' +
          '<span class="grow"><span class="nm">' + e(t.name) + '</span><span class="cl">' + e(from) + " → " + e(FS.clubName(t.to)) + " · " + e(FS.seasonLabel(t.season)) + '</span></span>' +
          '<span class="pill ' + (t.type === "free" ? "green" : t.type === "loan" ? "amber" : "blue") + '">' + e(FS.fmtMoney(t.fee)) + '</span></div>';
      }).join("") : '<div class="muted small">Нет записей по фильтру.</div>') + '</div>' +
      '<div class="notice mt-16">История построена по реальным карьерным маршрутам игроков. Суммы указаны ориентировочно; для части переходов данных нет.</div>',
      { title: "История трансферов" }
    );
  }

  function openLeagueModal(leagueId, tier) {
    const s = S();
    UI.leaguePick = leagueId;
    const hasSecond = (FS.SECOND_CLUBS[leagueId] || []).length > 0;
    let t = tier || (leagueId === s.world.leagueId ? s.world.leagueTier : 1) || 1;
    if (t === 2 && !hasSecond) t = 1;
    UI.leaguePickTier = t;
    const opts = FS.LEAGUES.map(function (l) {
      return '<option value="' + l.id + '"' + (l.id === leagueId ? " selected" : "") + '>' + l.flag + " " + e(l.name) + '</option>';
    }).join("");
    const tierOpts = hasSecond
      ? '<div class="field"><label>Дивизион</label><select id="league-tier"><option value="1"' + (t === 1 ? " selected" : "") + '>Высший дивизион</option><option value="2"' + (t === 2 ? " selected" : "") + '>' + e(FS.divisionName(leagueId, 2)) + '</option></select></div>'
      : '';
    const view = FS.Career.leagueView(s, leagueId, t);
    UI.modal(
      '<div class="field"><label>Лига</label><select id="league-pick">' + opts + '</select></div>' + tierOpts +
      '<div class="tiny muted mb-8">' + e(view.league ? view.league.country : "") + ' · ' + e(view.season) + ' · ' + e(view.division || "") + (view.current ? " · ваш чемпионат" : "") + '</div>' +
      '<div style="max-height:56vh;overflow:auto">' + tableHTML(view.table, view.league, s.player.clubId, { tier: t }) + '</div>',
      { title: "Чемпионаты" }
    );
  }

  function openCoachPicker() {
    const clubs = FS.Career.coachClubList(S() || { coach: null, seasonIdx: 0 });
    const list = clubs.map(function (c) {
      return '<button class="list-row" data-action="coachClub:' + c.id + '" data-search="' + e((c.name + " " + c.league).toLowerCase()) + '">' +
        FS.clubLogo(c.id, "sm") + '<span class="grow" style="min-width:0"><span style="display:block;font-weight:700" class="truncate">' + e(c.name) + '</span><span class="tiny muted">' + e(c.league) + '</span></span><span class="pill">' + c.base + '</span></button>';
    }).join("");
    UI.showSetup('<div class="wizard fade-in"><div class="section-head"><div><h2>Тренерская карьера</h2><div class="tiny muted">Выберите любой клуб из 40 лиг</div></div></div>' +
      '<div class="card"><input id="coach-search" data-list="coach-list" type="text" placeholder="Поиск клуба или лиги" style="width:100%;min-height:44px;border:1px solid var(--line);border-radius:13px;padding:0 12px;margin-bottom:10px">' +
      '<div id="coach-list" class="list" style="max-height:62vh;overflow:auto">' + list + '</div>' +
      '<div class="notice mt-16">Любой клуб доступен для выбора — от топ-клубов до клубов нижних дивизионов. Контракт, цели руководства и репутация влияют на карьеру.</div></div></div>');
  }
  UI.openCoachPicker = openCoachPicker;

  /* ======================= СОЦСЕТИ ======================= */
  function socialProfileCard() {
    const s = S();
    if (!s || !FS.Social) return "";
    const so = FS.Social.ensure(s);
    const last = (so.posts || [])[0];
    return '<div class="card mt-16"><div class="card-head"><h3>Соцсети</h3><button class="link-inline" data-action="openSocial">Открыть</button></div>' +
      '<div class="row wrap"><span class="pill blue">' + FS.Social.fmt(so.followers) + ' подписчиков</span>' +
      '<span class="pill ' + (so.sentiment >= 62 ? "green" : so.sentiment >= 45 ? "" : "red") + '">' + e(FS.Social.sentimentLabel(so.sentiment)) + '</span></div>' +
      (last ? '<div class="tiny muted mt-10">Последний пост: ' + e(last.text.slice(0, 110)) + (last.text.length > 110 ? "…" : "") + '</div>' : "") +
      '<button class="btn soft block mt-10" data-action="shareCareer">Поделиться карьерой</button></div>';
  }

  function socialPostHTML(post) {
    const isMe = post.isUser || post.author === "me";
    return '<div class="social-post">' +
      '<div class="social-head"><span class="social-avatar' + (isMe ? " me" : "") + '">' + e(h.initials(post.name || "FS")) + '</span>' +
      '<div class="grow" style="min-width:0"><span class="social-name">' + e(post.name) + (post.verified ? ' <span class="verified">✓</span>' : '') + '</span>' +
      '<span class="tiny muted" style="display:block">' + e(post.handle) + ' · ' + e(post.season) + '</span></div>' +
      (isMe ? '<span class="pill blue">вы</span>' : '') + '</div>' +
      '<div class="social-text">' + e(post.text) + '</div>' +
      ((post.tags || []).length ? '<div class="social-tags">' + post.tags.map(function (t) { return '#' + e(t); }).join(" ") + '</div>' : '') +
      '<div class="social-actions"><span>❤ ' + post.likes + '</span><span>💬 ' + post.comments + '</span><span>🔁 ' + post.reposts + '</span></div></div>';
  }

  UI.socialHTML = function () {
    const s = S();
    if (!s) return "";
    const so = FS.Social.ensure(s);
    const p = s.player;
    const platforms = FS.Social.platforms(so);
    const trends = FS.Social.trends(s);
    const posts = so.posts || [];
    const totalLikes = posts.reduce(function (a, x) { return a + x.likes; }, 0);
    return '<div class="social-screen fade-in">' +
      '<div class="section-head"><div><h2>Соцсети</h2><div class="tiny muted">@' + e(FS.slug(p.name).replace(/-/g, "")) + ' · ' + e(FS.seasonLabel(s.seasonIdx)) + '</div></div>' +
      '<button class="link-inline" data-action="closeSocial">← Назад</button></div>' +
      '<div class="card social-header"><div class="row">' + h.avatarHTML(p, "sm") +
        '<div class="grow"><div style="font-weight:800;font-size:18px">' + e(p.name) + '</div>' +
        '<div class="tiny muted">' + (p.clubId ? e(FS.clubName(p.clubId)) : "Свободный агент") + ' · OVR ' + p.ovr + '</div></div>' +
        '<span class="pill blue">' + FS.Social.fmt(so.followers) + '</span></div>' +
        '<div class="social-platforms mt-16">' +
          '<div class="social-platform"><span class="pf x">X</span><b>' + FS.Social.fmt(platforms.x) + '</b><span>подписчиков</span></div>' +
          '<div class="social-platform"><span class="pf ig">IG</span><b>' + FS.Social.fmt(platforms.insta) + '</b><span>подписчиков</span></div>' +
          '<div class="social-platform"><span class="pf tt">TT</span><b>' + FS.Social.fmt(platforms.tiktok) + '</b><span>подписчиков</span></div>' +
        '</div>' +
        '<div class="between tiny muted mt-16"><span>' + e(FS.Social.sentimentLabel(so.sentiment)) + '</span><span>' + Math.round(so.sentiment) + '%</span></div>' +
        '<div class="progress mt-6"><i style="width:' + FS.clamp(so.sentiment, 0, 100) + '%;background:linear-gradient(90deg,#7bc4ff,#0b84f3)"></i></div>' +
        '<button class="btn soft block mt-16" data-action="shareCareer">Поделиться карьерой</button>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Новый пост</h3><span class="pill">@' + e(FS.slug(p.name).replace(/-/g, "")) + '</span></div>' +
        '<textarea id="social-input" class="social-input" maxlength="240" placeholder="Поделитесь моментом карьеры…"></textarea>' +
        '<div class="between mt-8"><span class="tiny muted">До 240 символов</span><button class="btn sm primary" data-action="publishPost">Опубликовать</button></div>' +
      '</div>' +
      '<div class="grid cols-2 mt-16">' +
        '<div class="card"><div class="card-head"><h3>Тренды</h3></div>' +
          (trends.length ? '<div class="trend-chips">' + trends.map(function (t) { return '<span class="trend-chip">#' + e(t.tag) + ' <b>' + t.count + '</b></span>'; }).join("") + '</div>' : '<div class="muted small">Тренды появятся после публикаций.</div>') +
        '</div>' +
        '<div class="card"><div class="card-head"><h3>Охват</h3></div><div class="stat-grid">' +
          '<div class="stat blue"><b>' + posts.length + '</b><span>постов</span></div>' +
          '<div class="stat"><b>' + FS.Social.fmt(totalLikes) + '</b><span>лайков</span></div>' +
          '<div class="stat gold"><b>' + FS.Social.fmt(so.followers) + '</b><span>подписчиков</span></div>' +
        '</div></div>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Лента</h3><span class="pill">' + posts.length + '</span></div>' +
        (posts.length ? posts.map(socialPostHTML).join("") : '<div class="empty"><b>Пока тихо</b>Сыграйте матч или опубликуйте первый пост.</div>') +
      '</div></div>';
  };

  function shareText() {
    const s = S();
    if (!s) return "";
    const p = s.player;
    if ((p.retired || s.mode === "retired") && s.legend) {
      return p.name + " завершил карьеру: " + s.legend.apps + " матчей, " + s.legend.goals + " голов, " +
        s.legend.trophies.length + " трофеев. FOOTBALL SIM.";
    }
    const club = p.clubId ? FS.clubName(p.clubId) : "свободный агент";
    return p.name + " · " + club + " · " + FS.seasonLabel(s.seasonIdx) + " · OVR " + p.ovr +
      " · " + p.season.goals + " голов, " + p.season.assists + " ассистов. FOOTBALL SIM.";
  }
  function shareUrl() { return /^https?:/.test(location.protocol) ? location.href : ""; }

  function copyText(text, cb) {
    function fallback() {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        cb(ok);
      } catch (err) { cb(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { cb(true); }).catch(fallback);
    } else fallback();
  }

  A.shareCareer = function () {
    const text = shareText();
    const url = shareUrl();
    const native = (typeof navigator !== "undefined" && navigator.share)
      ? '<button class="btn primary block" data-action="shareNative">Поделиться через телефон</button>' : "";
    UI.modal('<div class="share-preview">' + e(text) + (url ? '<div class="tiny muted mt-8">' + e(url) + '</div>' : "") + '</div>' +
      '<div class="grid mt-16" style="grid-template-columns:1fr">' + native +
      '<button class="btn soft block" data-action="shareX">Опубликовать в X</button>' +
      '<button class="btn soft block" data-action="shareTelegram">Отправить в Telegram</button>' +
      '<button class="btn ghost block" data-action="shareCopy">Скопировать текст</button></div>' +
      '<div class="tiny muted mt-10">Открываются внешние сервисы. Игра передаёт только текст карьеры и ссылку на страницу.</div>',
      { title: "Поделиться" });
  };
  A.shareX = function () {
    const text = shareText();
    const url = shareUrl();
    const link = "https://x.com/intent/post?text=" + encodeURIComponent(text) + (url ? "&url=" + encodeURIComponent(url) : "");
    window.open(link, "_blank", "noopener,noreferrer");
    UI.toast("Открыто окно X", "good");
  };
  A.shareTelegram = function () {
    const text = shareText();
    const url = shareUrl();
    const link = "https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(text);
    window.open(link, "_blank", "noopener,noreferrer");
    UI.toast("Открыто окно Telegram", "good");
  };
  A.shareCopy = function () {
    const text = shareText() + (shareUrl() ? "\n" + shareUrl() : "");
    copyText(text, function (ok) { UI.toast(ok ? "Скопировано" : "Не удалось скопировать", ok ? "good" : "bad"); });
  };
  A.shareNative = function () {
    const text = shareText();
    const url = shareUrl();
    if (!navigator.share) { A.shareCopy(); return; }
    navigator.share({ title: "FOOTBALL SIM", text: text, url: url || undefined }).catch(function () {});
  };
  A.publishPost = function () {
    const s = S();
    const el = document.getElementById("social-input");
    if (!s || !el) return;
    const r = FS.Social.publish(s, el.value);
    if (!r.ok) { UI.toast(r.msg, "bad"); return; }
    FS.Save.autosave(s);
    UI.toast("Пост опубликован", "good");
    UI.actions.openSocial();
  };


  /* ======================= ЗИМНЕЕ ОКНО ======================= */
  function winterHTML() {
    const s = S();
    const offers = s.world.winterOffers || [];
    const p = s.player;
    return '<div class="fade-in">' +
      '<div class="section-head"><div><h2>Зимнее трансферное окно</h2><div class="tiny muted">' + e(FS.seasonLabel(s.seasonIdx)) + ' · ' + e(p.name) + '</div></div>' +
      '<span class="pill navy">' + offers.length + ' предложений</span></div>' +
      '<div class="card"><div class="between"><span class="small muted">Агент</span><span class="pill blue">' + e(p.agent ? p.agent.name : "нет") + (p.agent ? " · " + p.agent.rep : "") + '</span></div>' +
        '<div class="notice mt-10">Это зимнее окно. Договорённости по постоянным трансферам и арендам вступают в силу <b>со следующего сезона</b>; текущий сезон вы доигрываете в нынешнем клубе.</div>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Предложения</h3><span class="pill">' + offers.length + '</span></div>' +
        (offers.length ? '<div class="grid">' + offers.map(function (o, i) {
          if (o.withdrawn) return '<div class="list-row" style="opacity:.6"><span class="grow"><b>' + e(FS.clubName(o.clubId)) + '</b><span class="tiny muted" style="display:block">Предложение отозвано</span></span></div>';
          const isLoan = o.type === "loan";
          return '<div class="list-row" style="flex-wrap:wrap;gap:8px"><span class="crest" style="--c1:' + FS.CLUBS[o.clubId].c1 + ';--c2:' + FS.CLUBS[o.clubId].c2 + '">' + FS.esc(FS.CLUBS[o.clubId].short) + '</span>' +
            '<span class="grow" style="min-width:150px"><span style="display:block;font-weight:700">' + e(FS.clubName(o.clubId)) + (isLoan ? ' <span class="pill amber">аренда</span>' : '') + '</span>' +
            '<span class="tiny muted">' + e(FS.divisionName(o.leagueId, o.tier || 1)) + " · " + e(o.role) + " · " + o.wage + " млн €/год" + (o.fee ? " · трансфер " + FS.fmtMoney(o.fee) : "") + '</span></span>' +
            '<button class="btn sm soft" data-action="winterNegotiate:' + i + '"' + (o.negotiated ? " disabled" : "") + '>Переговоры</button>' +
            (isLoan
              ? '<button class="btn sm primary" data-action="winterAccept:' + i + '">Аренда</button>'
              : '<button class="btn sm primary" data-action="winterAccept:' + i + '">Согласовать</button>') +
            '</div>';
        }).join("") + '</div>' : '<div class="muted small">Предложений нет.</div>') +
      '</div>' +
      '<button class="btn ghost block mt-16" data-action="winterSkip">Пропустить окно</button>' +
      '</div>';
  }

  UI.showWindow = function (kind) {
    const s = S();
    if (!s) return;
    document.getElementById("bottomnav").classList.add("hidden");
    document.getElementById("screen").classList.add("no-nav");
    document.getElementById("screen").innerHTML = winterHTML();
    window.scrollTo(0, 0);
  };

  function closeWinter(message) {
    const s = S();
    s.world.winterDone = true;
    s.world.winterOffers = [];
    FS.Save.autosave(s);
    UI.showApp();
    UI.actions.tab("home");
    if (message) UI.toast(message, "good");
  }

  A.winterAccept = function (arg) {
    const s = S();
    if (!s) return;
    const o = (s.world.winterOffers || [])[Number(arg)];
    if (!o) return;
    if (FS.Career.acceptWinterOffer(s, Number(arg), o.type === "loan")) {
      closeWinter(o.type === "loan" ? "Аренда согласована с лета" : "Контракт согласован с лета");
    }
  };
  A.winterNegotiate = function (arg) {
    const s = S();
    const o = (s.world.winterOffers || [])[Number(arg)];
    if (!o) return;
    const r = FS.Career.negotiateOffer(s, o);
    UI.toast(r.msg, r.ok ? "good" : "bad");
    if (r.withdrawn) s.world.winterOffers.splice(Number(arg), 1);
    FS.Save.autosave(s);
    UI.showWindow("winter");
  };
  A.winterSkip = function () { closeWinter("Зимнее окно пропущено"); };

  /* ======================= ТРЕНЕР ======================= */
  function tacticsCard(c) {
    const t = c.tactics || {};
    const opt = function (val, cur, label) { return '<option value="' + val + '"' + (cur === val ? ' selected' : '') + '>' + label + '</option>'; };
    const bonus = FS.Career.tacticsBonus(c);
    return '<div class="card mt-16"><div class="card-head"><h3>Тактика</h3><span class="pill ' + (bonus >= 0 ? "green" : "red") + '">' + (bonus >= 0 ? "+" : "") + Math.round(bonus * 10) / 10 + ' к силе</span></div>' +
      '<div class="field-row"><div class="field"><label>Схема</label><select id="ct-formation">' +
      opt("4-3-3", t.formation, "4-3-3") + opt("4-2-3-1", t.formation, "4-2-3-1") + opt("4-4-2", t.formation, "4-4-2") + opt("3-5-2", t.formation, "3-5-2") + opt("5-3-2", t.formation, "5-3-2") + '</select></div>' +
      '<div class="field"><label>Стиль</label><select id="ct-style">' +
      opt("balanced", t.style, "Сбалансированный") + opt("possession", t.style, "Владение") + opt("counter", t.style, "Контратаки") + opt("press", t.style, "Прессинг") + opt("direct", t.style, "Длинные передачи") + '</select></div></div>' +
      '<div class="field-row"><div class="field"><label>Менталитет</label><select id="ct-mentality">' +
      opt("defensive", t.mentality, "Оборонительный") + opt("balanced", t.mentality, "Сбалансированный") + opt("attacking", t.mentality, "Атакующий") + '</select></div>' +
      '<div class="field"><label>Интенсивность прессинга</label><select id="ct-pressing">' +
      opt("low", t.pressing, "Низкая") + opt("medium", t.pressing, "Средняя") + opt("high", t.pressing, "Высокая") + '</select></div></div>' +
      '<button class="btn soft block mt-10" data-action="setCoachTactics">Сохранить тактику</button></div>';
  }

  UI.coachHTML = function (tab) {
    const s = S();
    const c = s.coach;
    if (!c) return '<div class="empty"><b>Тренерская карьера</b>Выберите клуб, чтобы начать.</div>' +
      '<button class="btn primary block mt-16" data-action="coachPicker">Выбрать клуб</button>';
    if (!c.clubId) return '<div class="empty"><b>Вы без клуба</b>Найдите новое место работы.</div>' +
      '<button class="btn primary block mt-16" data-action="coachPicker">Выбрать клуб</button>';
    const club = FS.CLUBS[c.clubId];
    const league = FS.leagueById[club.leagueId];
    const tier = c.tier || 1;
    if (tab === "profile") {
      return '<div class="fade-in"><div class="section-head"><div><h2>Профиль тренера</h2><div class="tiny muted">' + e(s.player.name) + '</div></div><span class="pill navy">' + c.reputation + ' реп.</span></div>' +
        '<div class="card"><div class="card-head"><h3>Легенда игрока</h3></div>' +
          '<div class="muted small">' + (s.legend ? s.legend.apps + ' матчей · ' + s.legend.goals + ' голов · ' + s.legend.trophies.length + ' трофеев' : '—') + '</div></div>' +
        '<div class="card mt-16"><div class="card-head"><h3>Тренерская история</h3></div>' +
          (c.history.length ? c.history.map(function (x) {
            return '<div class="result-line"><span class="grow">' + e(x.season) + " · " + e(FS.clubName(x.clubId)) + '</span><span class="tiny muted">' + x.position + ' место · ' + x.pts + ' очк.</span></div>';
          }).join("") : '<div class="muted small">Сезоны ещё не сыграны.</div>') + '</div>' +
        '<button class="btn ghost block mt-16" data-action="mainMenu">В главное меню</button></div>';
    }
    if (tab === "career" || tab === "matches" || tab === "tournaments") {
      const div = s.world.divisions && s.world.divisions[club.leagueId];
      const teams = div ? div[String(tier)] : FS.clubsOfLeague(club.leagueId, c.seasonIdx).map(function (x) { return x.id; });
      const struct = FS.League.structure(club.leagueId, c.seasonIdx, s.seed || 1, teams);
      const ratings = FS.League.ratings(club.leagueId, c.seasonIdx, null, teams);
      const results = FS.League.simulateAll(struct, FS.rng((s.seed || 1) + ":coachview:" + c.seasonIdx + ":" + tier), ratings);
      const table = FS.League.table(struct, results, null);
      return '<div class="fade-in"><div class="section-head"><div><h2>' + e(FS.divisionName(club.leagueId, tier)) + '</h2><div class="tiny muted">Прогноз сезона ' + e(FS.seasonLabel(c.seasonIdx)) + '</div></div></div>' +
        '<div class="card">' + tableHTML(table, league, c.clubId, { tier: tier }) + '</div>' +
        '<div class="card mt-16"><div class="card-head"><h3>Тренерская история</h3></div>' +
          (c.history.length ? c.history.slice(0, 8).map(function (x) {
            return '<div class="result-line"><span class="grow">' + e(x.season) + " · " + e(FS.clubName(x.clubId)) + '</span><span class="sc">' + x.position + ' место</span></div>';
          }).join("") : '<div class="muted small">История пуста.</div>') + '</div></div>';
    }
    return '<div class="fade-in"><div class="section-head"><div><h2>Тренерский штаб</h2><div class="tiny muted">' + e(club.name) + ' · ' + e(FS.divisionName(club.leagueId, tier)) + '</div></div><span class="pill blue">' + c.reputation + ' реп.</span></div>' +
      '<div class="player-hero"><div class="player-main">' + FS.clubLogo(c.clubId, "lg") +
        '<div class="grow"><div class="player-name">' + e(club.name) + '</div><div class="player-meta">' + e(FS.divisionName(club.leagueId, tier)) + ' · база ' + club.base + '</div>' +
        '<div class="player-meta">Контракт до ' + c.contractUntil + ' · сезон ' + e(FS.seasonLabel(c.seasonIdx)) + '</div></div></div></div>' +
      '<div class="card mt-16"><div class="card-head"><h3>Сезон</h3><span class="pill">' + e(FS.seasonLabel(c.seasonIdx)) + '</span></div>' +
        '<p class="muted small">Симулируйте сезон: результаты зависят от силы клуба, тактики, морали и лиги.</p>' +
        '<div class="stat-grid mt-10"><div class="stat blue"><b>' + Math.round(c.morale || 60) + '</b><span>мораль</span></div><div class="stat green"><b>' + Math.round(c.fanSentiment || 55) + '</b><span>фанаты</span></div><div class="stat gold"><b>' + c.reputation + '</b><span>репутация</span></div></div>' +
        '<button class="btn primary block big mt-16" data-action="simCoach">СИМУЛИРОВАТЬ СЕЗОН</button>' +
        '<button class="btn soft block mt-10" data-action="coachPress"' + (c.pressSeason === c.seasonIdx ? ' disabled' : '') + '>' + (c.pressSeason === c.seasonIdx ? 'Пресс-конференция проведена' : 'ПРЕСС-КОНФЕРЕНЦИЯ') + '</button></div>' +
      tacticsCard(c) +
      '<div class="card mt-16"><div class="card-head"><h3>История</h3></div>' +
        (c.history.length ? c.history.map(function (x) {
          return '<div class="result-line"><span class="grow">' + e(x.season) + " · " + e(FS.clubName(x.clubId)) + '</span><span class="tiny muted">' + e(x.note) + '</span><span class="sc">' + x.position + '</span></div>';
        }).join("") : '<div class="muted small">Сезоны ещё не сыграны.</div>') + '</div>' +
      (c.trophies && c.trophies.length ? '<div class="card mt-16"><div class="card-head"><h3>Трофеи</h3></div>' + c.trophies.map(function (t) { return '<div class="result-line">' + e(t) + '</div>'; }).join("") + '</div>' : "") +
      '</div>';
  };

  /* ======================= ОБРАБОТЧИКИ ФИЛЬТРОВ ======================= */
  document.addEventListener("change", function (ev) {
    const t = ev.target;
    if (!t || !t.id) return;
    if (t.id === "autosave-toggle") {
      FS.Save.setSettings({ autoSave: !!t.checked });
      UI.toast(t.checked ? "Автосохранение включено" : "Автосохранение выключено");
    }
    if (t.id === "transfer-season") {
      UI.transferFilters.season = t.value;
      openTransfers();
    }
    if (t.id === "transfer-type") {
      UI.transferFilters.type = t.value;
      openTransfers();
    }
    if (t.id === "transfer-country") {
      UI.transferFilters.country = t.value;
      openTransfers();
    }
    if (t.id === "transfer-fee") {
      UI.transferFilters.fee = t.value;
      openTransfers();
    }
    if (t.id === "league-pick") openLeagueModal(t.value, UI.leaguePickTier);
    if (t.id === "league-tier") openLeagueModal(UI.leaguePick, Number(t.value));
  });
})(window.FS = window.FS || {});
