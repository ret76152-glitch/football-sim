/* FOOTBALL SIM — карьера: персонаж, сезоны, матчи, трансферы, награды, тренер */

(function (FS) {
  "use strict";
  const C = FS.Career = {};

  C.ATTRS = [
    ["pace", "Скорость"], ["accel", "Ускорение"], ["shooting", "Удар"], ["finishing", "Завершение"],
    ["passing", "Пас"], ["longpass", "Длинный пас"], ["dribbling", "Дриблинг"], ["control", "Контроль мяча"],
    ["defending", "Защита"], ["tackling", "Отбор"], ["physical", "Физическая сила"], ["stamina", "Выносливость"],
    ["reactions", "Реакция"], ["gk", "Игра на выходах"]
  ];
  C.ATTR_KEYS = C.ATTRS.map(function (a) { return a[0]; });
  C.attrLabel = function (key) {
    const a = C.ATTRS.find(function (x) { return x[0] === key; });
    return a ? a[1] : key;
  };
  C.WEIGHTS = {
    "ВР": { gk: 0.4, reactions: 0.18, control: 0.12, passing: 0.1, physical: 0.1, stamina: 0.1 },
    "ЦЗ": { defending: 0.25, tackling: 0.2, physical: 0.14, reactions: 0.1, pace: 0.09, passing: 0.08, control: 0.07, stamina: 0.07 },
    "ПЗ": { defending: 0.22, tackling: 0.16, pace: 0.15, stamina: 0.12, passing: 0.1, reactions: 0.09, physical: 0.08, control: 0.08 },
    "ЛЗ": { defending: 0.22, tackling: 0.16, pace: 0.15, stamina: 0.12, passing: 0.1, reactions: 0.09, physical: 0.08, control: 0.08 },
    "ЦОП": { defending: 0.2, tackling: 0.18, passing: 0.14, control: 0.12, physical: 0.1, stamina: 0.1, reactions: 0.08, longpass: 0.08 },
    "ЦП": { passing: 0.18, control: 0.13, longpass: 0.1, dribbling: 0.1, stamina: 0.1, defending: 0.09, reactions: 0.08, shooting: 0.07, pace: 0.08, tackling: 0.07 },
    "ЦАП": { passing: 0.17, control: 0.15, dribbling: 0.14, shooting: 0.1, finishing: 0.09, reactions: 0.09, pace: 0.08, longpass: 0.06, stamina: 0.07, physical: 0.05 },
    "ПВ": { pace: 0.17, accel: 0.13, dribbling: 0.15, control: 0.12, finishing: 0.11, passing: 0.1, reactions: 0.08, shooting: 0.07, stamina: 0.07 },
    "ЛВ": { pace: 0.17, accel: 0.13, dribbling: 0.15, control: 0.12, finishing: 0.11, passing: 0.1, reactions: 0.08, shooting: 0.07, stamina: 0.07 },
    "НП": { finishing: 0.24, shooting: 0.14, pace: 0.13, dribbling: 0.11, control: 0.1, reactions: 0.08, physical: 0.07, passing: 0.06, stamina: 0.07 }
  };
  C.WEIGHTS["ПЗ"] = C.WEIGHTS["ПЗ"];
  C.WEIGHTS["ЛЗ"] = C.WEIGHTS["ЛЗ"];

  C.weightsFor = function (pos) { return C.WEIGHTS[pos] || C.WEIGHTS["ЦП"]; };
  C.weightedOvr = function (attrs, pos) {
    const w = C.weightsFor(pos);
    let sum = 0, total = 0;
    Object.keys(w).forEach(function (k) { sum += (attrs[k] || 50) * w[k]; total += w[k]; });
    return total ? Math.round(sum / total) : 60;
  };
  C.recalc = function (p) {
    p.ovr = FS.clamp(C.weightedOvr(p.attrs, p.pos), 40, Math.min(99, p.potential));
    return p.ovr;
  };
  C.ageOfSeason = function (p, seasonIdx) { return FS.seasonYear(seasonIdx) - Number(p.dob.slice(0, 4)); };

  function emptyStats() {
    return { apps: 0, starts: 0, subs: 0, goals: 0, assists: 0, ratingSum: 0, ratingCount: 0,
      yellow: 0, red: 0, motm: 0, cleanSheets: 0, bigWins: 0, byComp: {} };
  }
  function emptyCareer() {
    return { apps: 0, starts: 0, subs: 0, goals: 0, assists: 0, ratingSum: 0, ratingCount: 0,
      yellow: 0, red: 0, motm: 0, bigWins: 0, agentFees: 0, byComp: {}, clubs: {}, seasons: [] };
  }

  C.newPlayer = function (cfg, seasonIdx) {
    const pos = cfg.pos || "НП";
    const attrs = {};
    C.ATTR_KEYS.forEach(function (k) { attrs[k] = 73; });
    const offs = {
      "ВР": { gk: 10, reactions: 5, control: 2, physical: 3, pace: -12, accel: -10, shooting: -16, finishing: -16, dribbling: -14, defending: -8, tackling: -10, longpass: -4 },
      "ЦЗ": { defending: 7, tackling: 8, physical: 6, reactions: 3, pace: 0, shooting: -9, finishing: -11, dribbling: -6, gk: -32, passing: 0, control: 0, longpass: 2, stamina: 2, accel: -1 },
      "ПЗ": { defending: 5, tackling: 5, pace: 6, accel: 6, stamina: 5, passing: 1, finishing: -7, shooting: -6, gk: -32, dribbling: -1, physical: 1 },
      "ЛЗ": { defending: 5, tackling: 5, pace: 6, accel: 6, stamina: 5, passing: 1, finishing: -7, shooting: -6, gk: -32, dribbling: -1, physical: 1 },
      "ЦОП": { defending: 6, tackling: 6, passing: 4, longpass: 4, control: 3, physical: 3, stamina: 3, shooting: -5, finishing: -6, gk: -32, dribbling: -1 },
      "ЦП": { passing: 6, control: 4, longpass: 5, dribbling: 2, stamina: 3, reactions: 2, defending: -2, tackling: -2, finishing: -3, shooting: 0, gk: -34, pace: 0 },
      "ЦАП": { passing: 5, control: 6, dribbling: 6, shooting: 3, finishing: 2, reactions: 3, pace: 2, longpass: 1, defending: -6, tackling: -6, gk: -34, physical: -2, stamina: 1 },
      "ПВ": { pace: 7, accel: 7, dribbling: 6, control: 4, finishing: 3, shooting: 2, passing: 1, defending: -8, tackling: -8, gk: -34, physical: -1 },
      "ЛВ": { pace: 7, accel: 7, dribbling: 6, control: 4, finishing: 3, shooting: 2, passing: 1, defending: -8, tackling: -8, gk: -34, physical: -1 },
      "НП": { finishing: 8, shooting: 7, pace: 5, accel: 5, dribbling: 4, control: 3, reactions: 3, physical: 2, defending: -12, tackling: -12, gk: -35, passing: -2, longpass: -3 }
    }[pos] || {};
    Object.keys(offs).forEach(function (k) { attrs[k] = FS.clamp(attrs[k] + offs[k], 35, 85); });
    // нормализация к 73 OVR
    const raw = C.weightedOvr(attrs, pos);
    const delta = 73 - raw;
    C.ATTR_KEYS.forEach(function (k) { attrs[k] = FS.clamp(attrs[k] + delta, 35, 88); });
    const potential = cfg.potential || (cfg.mode === "academy" ? 93 : cfg.mode === "big" ? 91 : cfg.mode === "free" ? 89 : 88);
    const p = {
      firstName: cfg.firstName || "Новый", lastName: cfg.lastName || "Игрок",
      name: ((cfg.firstName || "Новый") + " " + (cfg.lastName || "Игрок")).trim(),
      dob: cfg.dob, nat: cfg.nat || "ESP", pos: pos, number: cfg.number || 10,
      foot: cfg.foot || "Правая", height: cfg.height || 180, weight: cfg.weight || 75,
      photo: cfg.photo || null,
      ovr: 73, potential: potential, attrs: attrs,
      form: 62, morale: 70, fatigue: 0, injury: null,
      clubId: cfg.clubId || null, clubJoined: seasonIdx,
      contract: { wage: 0, until: FS.seasonYear(seasonIdx) + 3 },
      value: FS.marketValue(73, cfg.age || 18, 62),
      trainingPoints: 6,
      season: emptyStats(), career: emptyCareer(),
      nt: { caps: 0, goals: 0, called: false, tournaments: [] },
      agent: FS.AGENTS ? Object.assign({}, FS.AGENTS[cfg.mode === "big" ? 0 : cfg.mode === "academy" ? 2 : cfg.mode === "free" ? 3 : 1]) : null,
      loan: null,
      trophies: [], awards: [], retired: false
    };
    C.recalc(p);
    p.ovr = 73;
    p.value = FS.marketValue(73, cfg.age || 18, 62);
    if (p.clubId) p.contract.wage = FS.wageFor(FS.marketValue(p.ovr, cfg.age || 18, 62));
    return p;
  };

  C.ensureDivisions = function (state, seasonIdx) {
    if (!state.world.divisions) state.world.divisions = {};
    FS.LEAGUES.forEach(function (l) {
      if (!state.world.divisions[l.id]) state.world.divisions[l.id] = FS.defaultDivisions(l.id, seasonIdx);
      ["1", "2"].forEach(function (t) {
        const arr = (state.world.divisions[l.id][t] || []).filter(function (id) {
          return !!FS.CLUBS[id];
        });
        state.world.divisions[l.id][t] = arr.filter(function (id, i) { return arr.indexOf(id) === i; });
      });
    });
    return state.world.divisions;
  };

  C.startSeason = function (state) {
    const idx = state.seasonIdx;
    const p = state.player;
    const club = p.clubId ? FS.CLUBS[p.clubId] : null;
    const world = state.world;
    world.week = 0;
    world.results = [];
    world.recent = [];
    world.leagueId = club && club.leagueId !== "other" ? club.leagueId : null;
    world.compWinners = {};
    world.intl = null;
    world.intlResult = null;
    world.intlDone = false;
    world.qual = null;
    world.qualDone = false;
    world.awards = [];
    world.offers = [];
    world.comps = {};
    world.compTeams = {};
    world.seasonIdx = idx;
    world.lastTourWeek = -1;
    world.lastCupWeek = -1;
    world.cup = null;
    world.cupDueWeeks = [];
    world.winterDone = false;
    world.winterOffers = [];
    if (!world.lastTables) world.lastTables = {};
    p.season = emptyStats();
    p.injury = null;
    p.fatigue = 0;
    state.seasonOver = false;
    state.summary = null;
    state.pending = null;
    world.leagueTier = 1;
    if (world.leagueId) {
      C.ensureDivisions(state, idx);
      const div = world.divisions[world.leagueId];
      let tier = 1;
      if (div && club) {
        if (div["1"].indexOf(club.id) !== -1) tier = 1;
        else if (div["2"].indexOf(club.id) !== -1) tier = 2;
        else if (club.division === 2) { div["2"].push(club.id); tier = 2; }
        else { div["1"].push(club.id); tier = 1; }
      }
      world.leagueTier = tier;
      const teams = div ? div[String(tier)] : FS.clubsOfLeague(world.leagueId, idx).map(function (c) { return c.id; });
      world.leagueTeams = teams;
      world.structure = FS.League.structure(world.leagueId, idx, state.seed, teams);
      world.results = new Array(world.structure.fixtures.length).fill(null);
      world.ratings = FS.League.ratings(world.leagueId, idx, club ? { [club.id]: p.ovr } : null, teams);
      const cupTeams = div ? div["1"].concat(div["2"]).filter(function (id, i, a) { return a.indexOf(id) === i; }) : teams;
      if (cupTeams.length >= 8) {
        world.cup = FS.Cup.create(world.leagueId, idx, cupTeams, (state.seed || 1) + ":cup:" + idx, club ? club.id : null);
        for (let r = 0; r < world.cup.totalRounds; r++) {
          const wk = Math.min(world.structure.rounds - 1, Math.max(1, Math.round((r + 1) * world.structure.rounds / (world.cup.totalRounds + 1))));
          world.cupDueWeeks.push(wk);
        }
      }
    } else {
      world.structure = null;
      world.ratings = null;
    }
    // Европейские клубные турниры (только высший дивизион)
    if (club && FS.leagueById[club.leagueId] && FS.leagueById[club.leagueId].ucl > 0) {
      const excluded = {};
      ["ucl", "uel", "uecl"].forEach(function (comp) {
        if (comp === "uecl" && FS.seasonYear(idx) < 2021) return;
        const teams = FS.Tournament.pickEuropean(state, idx, comp, excluded);
        world.compTeams[comp] = teams;
        teams.forEach(function (id) { excluded[id] = true; });
        if (world.leagueTier === 1 && club && teams.indexOf(club.id) !== -1) {
          world.comps[comp] = FS.Tournament.create("club", comp, idx, teams,
            (state.seed || 1) + ":" + comp + ":" + idx, club.id);
        }
      });
    }
    if (club && p.contract && (!p.contract.wage || p.contract.wage <= 0)) {
      p.contract.wage = FS.wageFor(p.value);
    }
  };

  C.newState = function (cfg) {
    const p = C.newPlayer(cfg, cfg.seasonIdx);
    const state = {
      v: 1,
      seed: (FS.hash((p.name || "") + ":" + (cfg.seasonIdx || 0) + ":" + Date.now()) % 2147483647) || 1,
      createdAt: Date.now(),
      seasonIdx: cfg.seasonIdx || 0,
      mode: cfg.mode || "mid",
      player: p,
      world: { lastTables: {} },
      news: [],
      offers: [],
      pending: null,
      summary: null,
      seasonOver: false,
      coach: null,
      retired: false
    };
    state.social = FS.Social.init(p, state.mode, p.clubId && FS.CLUBS[p.clubId] ? FS.CLUBS[p.clubId].base : 70);
    C.startSeason(state);
    C.addNews(state, "Карьера началась: " + p.name + " — " + FS.seasonLabel(state.seasonIdx) + ".", "start");
    if (p.clubId) {
      C.addNews(state, p.name + " подписал контракт с " + FS.clubName(p.clubId) + ".", "transfer");
    }
    FS.Social.post(state, "Новая глава: " + p.name + " начинает карьеру в " + (p.clubId ? FS.clubName(p.clubId) : "статусе свободного агента") + ".",
      { author: "me", importance: 2, tags: ["FootballSim", "NewCareer"], sentimentDelta: 2 });
    return state;
  };

  C.addNews = function (state, text, kind) {
    state.news.unshift({
      text: text, kind: kind || "info",
      season: FS.seasonLabel(state.seasonIdx),
      at: Date.now()
    });
    if (state.news.length > 80) state.news.length = 80;
  };

  C.isInjured = function (state) {
    return !!(state.player.injury && state.player.injury.weeks > 0);
  };

  C.decideStart = function (state, teamId, isNation, weekTag) {
    if (C.isInjured(state)) return false;
    const p = state.player;
    const idx = state.seasonIdx;
    const base = isNation ? FS.nationRating(teamId, idx) : FS.teamRating(teamId, idx, p.ovr);
    let chance = 0.4 + (p.ovr - (base - 5)) * 0.11 + (p.form - 50) / 260;
    if (p.morale < 30) chance -= 0.08;
    chance = FS.clamp(chance, 0.06, 0.96);
    const rnd = FS.rng((state.seed || 1) + ":start:" + idx + ":" + weekTag + ":" + teamId);
    return rnd() < chance;
  };

  function userSideFor(ev) { return ev.userSide; }

  function buildTeamLineup(state, teamId, isNation, includeUser, userStarts, idx) {
    const p = state.player;
    const opts = {
      user: includeUser ? { name: p.name, pos: p.pos, ovr: p.ovr, playerId: "user", isUser: true } : null,
      includeUser: !!includeUser
    };
    if (isNation) return FS.buildNationLineup(teamId, idx, opts);
    return FS.buildLineup(teamId, idx, opts);
  }

  function simulateForUser(state, ev, isNation, isCup) {
    const idx = state.seasonIdx;
    const p = state.player;
    const userTeam = isNation ? p.nat : p.clubId;
    const userIsHome = ev.home === userTeam;
    const userSide = userIsHome ? "home" : "away";
    const injured = C.isInjured(state);
    const starts = !injured && C.decideStart(state, userTeam, isNation, (ev.comp || "x") + ":" + (ev.round || 0) + ":" + (ev.stage || ""));
    let includeUser = !injured;
    if (!injured && !starts) {
      const srnd = FS.rng((state.seed || 1) + ":squad:" + idx + ":" + (ev.comp || "") + ":" + (ev.round || 0) + ":" + (ev.stage || "") + ":" + userTeam);
      includeUser = srnd() < 0.62;
    }
    const homeLineup = buildTeamLineup(state, ev.home, isNation, includeUser && userIsHome, starts, idx);
    const awayLineup = buildTeamLineup(state, ev.away, isNation, includeUser && !userIsHome, starts, idx);
    let homeRating, awayRating;
    if (isNation) {
      homeRating = FS.nationRating(ev.home, idx);
      awayRating = FS.nationRating(ev.away, idx);
    } else {
      homeRating = FS.teamRating(ev.home, idx, includeUser && userIsHome ? p.ovr : null);
      awayRating = FS.teamRating(ev.away, idx, includeUser && !userIsHome ? p.ovr : null);
    }
    const match = FS.Match.simulate({
      home: { id: ev.home, name: isNation ? FS.nationName(ev.home) : FS.clubName(ev.home), rating: homeRating, lineup: homeLineup },
      away: { id: ev.away, name: isNation ? FS.nationName(ev.away) : FS.clubName(ev.away), rating: awayRating, lineup: awayLineup },
      seed: (state.seed || 1) + ":m:" + idx + ":" + (ev.comp || "") + ":" + (ev.stage || "") + ":" + (ev.round || 0) + ":" + ev.home + ":" + ev.away,
      userSide: includeUser ? userSide : null,
      userBench: !starts,
      knockout: !!ev.knockout || !!isCup,
      cup: !!isCup || !!ev.knockout,
      neutral: !!ev.neutral
    });
    return { match: match, starts: starts, userSide: userSide, userTeam: userTeam, homeRating: homeRating, awayRating: awayRating };
  }

  function updateFormAfterMatch(state, match, userTeam) {
    const p = state.player;
    const us = match.user;
    const userGoals = match.home.id === userTeam ? match.hg : match.ag;
    const oppGoals = match.home.id === userTeam ? match.ag : match.hg;
    const win = userGoals > oppGoals, draw = userGoals === oppGoals;
    if (us && us.minutes > 0) {
      p.form = FS.clamp(p.form + (us.rating - 6.6) * 8 + (win ? 3 : draw ? 0 : -2), 5, 99);
      p.morale = FS.clamp(p.morale + (win ? 4 : draw ? 0 : -3) + (us.rating > 7.5 ? 2 : 0), 5, 99);
      p.fatigue = FS.clamp(p.fatigue + us.minutes / 4.5, 0, 100);
    } else {
      p.fatigue = FS.clamp(p.fatigue - 7, 0, 100);
      if (!win) p.morale = FS.clamp(p.morale - 1, 5, 99);
    }
    if (p.injury && p.injury.weeks > 0) {
      p.injury.weeks -= 1;
      if (p.injury.weeks <= 0) { p.injury = null; C.addNews(state, p.name + " восстановился после травмы.", "injury"); }
    }
  }

  function registerUserMatch(state, match, meta) {
    const p = state.player;
    const us = match.user;
    if (!us || us.minutes <= 0) return null;
    const s = p.season;
    s.apps++; if (us.started) s.starts++; else s.subs++;
    s.goals += us.goals; s.assists += us.assists;
    s.yellow += us.yellow; s.red += us.red;
    if (us.motm) s.motm++;
    if (us.rating != null) { s.ratingSum += us.rating; s.ratingCount++; }
    if (p.pos === "ВР" && (match.home.id === meta.userTeam ? match.ag : match.hg) === 0 && us.minutes >= 60) s.cleanSheets++;
    const block = s.byComp[meta.compName] || (s.byComp[meta.compName] = emptyStats());
    block.apps++; if (us.started) block.starts++; else block.subs++;
    block.goals += us.goals; block.assists += us.assists;
    block.yellow += us.yellow; block.red += us.red;
    if (us.motm) block.motm++;
    if (us.rating != null) { block.ratingSum += us.rating; block.ratingCount++; }

    const c = p.career;
    c.apps++; if (us.started) c.starts++; else c.subs++;
    c.goals += us.goals; c.assists += us.assists;
    c.yellow += us.yellow; c.red += us.red;
    if (us.motm) c.motm++;
    if (us.rating != null) { c.ratingSum += us.rating; c.ratingCount++; }
    const cb = c.byComp[meta.compName] || (c.byComp[meta.compName] = emptyStats());
    cb.apps++; cb.goals += us.goals; cb.assists += us.assists;
    cb.yellow += us.yellow; cb.red += us.red; if (us.motm) cb.motm++;
    if (us.rating != null) { cb.ratingSum += us.rating; cb.ratingCount++; }
    const club = meta.clubId;
    if (club) {
      const cl = c.clubs[club] || (c.clubs[club] = { apps: 0, goals: 0, assists: 0 });
      cl.apps++; cl.goals += us.goals; cl.assists += us.assists;
    }
    if (meta.isNt) {
      p.nt.caps++; p.nt.goals += us.goals;
      if (p.nt.debutSeason == null) p.nt.debutSeason = FS.seasonLabel(state.seasonIdx);
    }
    p.trainingPoints = Math.min(30, p.trainingPoints + 1 + (us.rating >= 7.6 ? 1 : 0) + (us.goals >= 2 ? 1 : 0));
    p.value = FS.marketValue(p.ovr, C.ageOfSeason(p, state.seasonIdx), p.form);
    if (us.injury) {
      const rnd = FS.rng((state.seed || 1) + ":inj:" + match.hg + ":" + state.world.week);
      const weeks = 1 + Math.floor(rnd() * 5);
      const types = ["мышечное повреждение", "растяжение связок", "ушиб", "повреждение бедра", "травма колена"];
      p.injury = { weeks: weeks, type: FS.pick(types, rnd) };
      C.addNews(state, p.name + " получил травму: " + p.injury.type + ". Восстановление ~" + weeks + " нед.", "injury");
      FS.Social.event(state, "injury", { type: p.injury.type });
    }
    if (us.goals >= 3) C.addNews(state, "Хет-трик! " + p.name + " оформил три гола в матче против " + meta.opponent + ".", "match");
    else if (us.goals === 2) C.addNews(state, "Дубль " + p.name + " в матче с " + meta.opponent + ".", "match");
    if (us.motm) C.addNews(state, p.name + " — лучший игрок матча с " + meta.opponent + ".", "match");
    return us;
  }

  function addResultRow(state, data) {
    if (!state.world.recent) state.world.recent = [];
    state.world.recent.unshift(data);
    if (state.world.recent.length > 40) state.world.recent.length = 40;
  }

  function fixtureForRound(state, round) {
    const p = state.player;
    if (!state.world.structure || !p.clubId) return null;
    return state.world.structure.fixtures.filter(function (f) {
      return f.round === round && (f.home === p.clubId || f.away === p.clubId);
    })[0] || null;
  }

  function dateForEvent(state, ev) {
    const startYear = FS.seasonYear(state.seasonIdx);
    const base = new Date(startYear, 7, 10);
    let days = state.world.week * 7;
    if (ev && (ev.type === "tour" || ev.type === "cup")) days += 3;
    const d = new Date(base.getTime() + days * 86400000);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return dd + "." + mm + "." + d.getFullYear();
  }

  function makeLeagueEvent(state, f) {
    const p = state.player;
    const userIsHome = f.home === p.clubId;
    return {
      type: "league", comp: "league", compName: FS.divisionName(state.world.leagueId, state.world.leagueTier),
      stage: "league", round: f.round,
      home: f.home, away: f.away, userSide: userIsHome ? "home" : "away",
      date: dateForEvent(state, { type: "league" })
    };
  }

  function tourRefIndex(tour, ref) {
    if (ref.kind === "group") return { kind: "group", index: tour.fixtures.indexOf(ref.fixture), round: ref.round, stage: ref.stage };
    return { kind: "ko", stage: ref.stage, index: tour.knockout.ties.indexOf(ref.tie) };
  }

  function makeTourEvent(state, compId, tour, ref) {
    const f = ref.fixture || ref.tie;
    return {
      type: "tour", comp: compId, compName: FS.COMPS[compId].name,
      stage: ref.stage, round: ref.round || 0,
      home: f.home, away: f.away,
      userSide: f.home === tour.userTeam ? "home" : "away",
      knockout: ref.kind === "ko",
      neutral: ref.stage === "final",
      ref: tourRefIndex(tour, ref),
      date: dateForEvent(state, { type: "tour" })
    };
  }

  function pickTourEvent(state) {
    const order = ["ucl", "uel", "uecl"];
    for (let i = 0; i < order.length; i++) {
      const comp = order[i];
      const tour = state.world.comps && state.world.comps[comp];
      if (!tour || tour.champion) continue;
      const ref = FS.Tournament.userFixture(tour);
      if (ref) return makeTourEvent(state, comp, tour, ref);
    }
    return null;
  }


  function makeCupEvent(state, cup, tie) {
    const userIsHome = tie.home === cup.userClub;
    const r = cup.rounds[cup.currentRound];
    return {
      type: "cup", comp: "cup", compName: cup.name,
      stage: r.name, round: cup.currentRound,
      home: tie.home, away: tie.away,
      userSide: userIsHome ? "home" : "away",
      knockout: true, neutral: cup.currentRound === cup.totalRounds - 1,
      tieIndex: r.ties.indexOf(tie),
      date: dateForEvent(state, { type: "cup" })
    };
  }

  function pickCupEvent(state, mark) {
    const w = state.world;
    const cup = w.cup;
    if (!cup || cup.champion) return null;
    const due = (w.cupDueWeeks || [])[cup.currentRound];
    if (due == null || w.week < due) return null;
    if (mark && w.lastCupWeek === w.week) return null;
    const tie = FS.Cup.prepareRound(cup);
    if (mark) w.lastCupWeek = w.week;
    if (!tie || !tie.home || !tie.away) return null;
    return makeCupEvent(state, cup, tie);
  }

  C.nextEvent = function (state) {
    if (state.pending) return state.pending;
    if (state.player.retired) return { type: "retired" };
    if (state.seasonOver) return { type: "seasonEnd", summary: state.summary };
    FS.Social.ensure(state);
    const wl = state.world.structure;
    if (!wl) return C.finishSeason(state);
    const winterWeek = Math.max(2, Math.floor(wl.rounds / 2));
    if (!state.world.winterDone && state.world.week >= winterWeek) {
      if (!state.world.winterOffers || !state.world.winterOffers.length) C.generateWinterOffers(state);
      if ((state.world.winterOffers || []).filter(function (o) { return !o.withdrawn; }).length) {
        return { type: "window", window: "winter" };
      }
      state.world.winterDone = true;
    }
    let guard = 0;
    while (state.world.week < wl.rounds && guard++ < 200) {
      const round = state.world.week;
      const qualEv = nextQualEvent(state);
      if (qualEv) { state.pending = qualEv; return qualEv; }
      const cupEv = pickCupEvent(state, true);
      if (cupEv) { state.pending = cupEv; return cupEv; }
      const tourEv = pickTourEvent(state);
      if (tourEv && round > 0 && round % 2 === 0 && state.world.lastTourWeek !== round && state.world.lastCupWeek !== round) {
        state.pending = tourEv; return tourEv;
      }
      const f = fixtureForRound(state, round);
      if (!f) { state.world.week++; continue; }
      state.pending = makeLeagueEvent(state, f);
      return state.pending;
    }
    for (let cg = 0; cg < 8; cg++) {
      const before = state.world.cup ? state.world.cup.currentRound : -1;
      const cupEv = pickCupEvent(state, false);
      if (cupEv) { state.pending = cupEv; return cupEv; }
      if (!state.world.cup || state.world.cup.champion) break;
      if (state.world.cup.currentRound === before) break;
    }
    const tourEv = pickTourEvent(state);
    if (tourEv) { state.pending = tourEv; return tourEv; }
    const intl = nextIntlEvent(state);
    if (intl) { state.pending = intl; return intl; }
    return C.finishSeason(state);
  };

  C.peekEvent = function (state) {
    if (state.pending) return state.pending;
    if (state.seasonOver) return { type: "seasonEnd" };
    if (!state.world.structure) return { type: "seasonEnd" };
    const round = state.world.week;
    const qualEv = nextQualEvent(state);
    if (qualEv) return qualEv;
    const cupEv = pickCupEvent(state, false);
    if (cupEv) return cupEv;
    const tourEv = pickTourEvent(state);
    if (tourEv && round > 0 && round % 2 === 0 && state.world.lastTourWeek !== round && state.world.lastCupWeek !== round) return tourEv;
    const f = fixtureForRound(state, round);
    if (f) return makeLeagueEvent(state, f);
    if (tourEv) return tourEv;
    const intlEv = nextIntlEvent(state);
    if (intlEv) return intlEv;
    return { type: "seasonEnd" };
  };

  function buildQualification(state) {
    const comp = intlCompForSeason(state);
    if (comp !== "wc" && comp !== "euro") { state.world.qualDone = true; return null; }
    const idx = state.seasonIdx;
    const p = state.player;
    const nat = p.nat;
    const conf = FS.confederationOf(nat);
    if (comp === "euro" && conf !== "UEFA") { state.world.qualDone = true; return null; }
    let pool = Object.keys(FS.NATIONS).filter(function (n) {
      if (n === nat) return false;
      if (FS.confederationOf(n) !== conf) return false;
      return FS.nationSquad(n, idx).length >= 1;
    });
    if (pool.length < 3) {
      pool = Object.keys(FS.NATIONS).filter(function (n) { return n !== nat && FS.nationSquad(n, idx).length >= 1; });
    }
    if (pool.length < 3) { state.world.qualDone = true; return null; }
    const rating = FS.nationRating(nat, idx);
    const rnd = FS.rng((state.seed || 1) + ":qual:" + comp + ":" + idx);
    const near = pool.slice().sort(function (a, b) {
      return Math.abs(FS.nationRating(a, idx) - rating) - Math.abs(FS.nationRating(b, idx) - rating);
    }).slice(0, 12);
    const opponents = FS.shuffle(near, rnd).slice(0, 3);
    const group = [nat].concat(opponents);
    const fx = FS.League.createFixtures(group, rnd);
    const fixtures = fx.map(function (f) { return { round: f.round, home: f.home, away: f.away }; });
    const rounds = 6;
    const dueWeeks = [];
    const L = state.world.structure ? state.world.structure.rounds : 38;
    for (let i = 0; i < rounds; i++) {
      dueWeeks.push(Math.min(L - 1, Math.max(1, Math.round((i + 1) * L / (rounds + 1)))));
    }
    const qual = {
      comp: comp, group: group, fixtures: fixtures,
      results: new Array(fixtures.length).fill(null),
      currentRound: 0, totalRounds: rounds, dueWeeks: dueWeeks,
      done: false, userNation: nat, qualified: null, userQualified: null, table: null
    };
    state.world.qual = qual;
    return qual;
  }

  function simQualRound(state, q, round) {
    const idx = state.seasonIdx;
    const rnd = FS.rng((state.seed || 1) + ":qualr:" + q.comp + ":" + round + ":" + idx);
    q.fixtures.forEach(function (f, i) {
      if (f.round !== round || q.results[i]) return;
      if (f.home === q.userNation || f.away === q.userNation) return;
      q.results[i] = FS.Match.quick(FS.nationRating(f.home, idx), FS.nationRating(f.away, idx), rnd, { neutral: true });
    });
  }

  function completeQualification(state) {
    const q = state.world.qual;
    if (!q || q.done) return q;
    const idx = state.seasonIdx;
    const rnd = FS.rng((state.seed || 1) + ":qualfin:" + q.comp + ":" + idx);
    q.fixtures.forEach(function (f, i) {
      if (!q.results[i]) q.results[i] = FS.Match.quick(FS.nationRating(f.home, idx), FS.nationRating(f.away, idx), rnd, { neutral: true });
    });
    const table = FS.League.table({ teams: q.group, fixtures: q.fixtures, rounds: q.totalRounds }, q.results, null);
    q.table = table.map(function (r) { return { pos: r.pos, nation: r.clubId, p: r.p, pts: r.pts, gd: r.gd }; });
    q.qualified = table.slice(0, 2).map(function (r) { return r.clubId; });
    q.userQualified = q.qualified.indexOf(q.userNation) !== -1;
    q.done = true;
    if (q.userQualified) {
      C.addNews(state, "Сборная " + FS.nationName(q.userNation) + " квалифицировалась на " + FS.COMPS[q.comp].name + ".", "nt");
      FS.Social.event(state, "callup", { nation: FS.nationName(q.userNation), comp: FS.COMPS[q.comp].name });
    } else {
      C.addNews(state, "Сборная " + FS.nationName(q.userNation) + " не смогла квалифицироваться на " + FS.COMPS[q.comp].name + ".", "nt");
    }
    return q;
  }

  C.qualTable = function (state) {
    const q = state.world.qual;
    if (!q) return null;
    if (q.table) return q.table;
    return FS.League.table({ teams: q.group, fixtures: q.fixtures, rounds: q.totalRounds }, q.results, null)
      .map(function (r) { return { pos: r.pos, nation: r.clubId, p: r.p, pts: r.pts, gd: r.gd }; });
  };

  function makeQualEvent(state, q, fixtureIndex) {
    const f = q.fixtures[fixtureIndex];
    return {
      type: "qual", comp: q.comp,
      compName: q.comp === "wc" ? "Отбор ЧМ" : "Отбор EURO",
      stage: "Отбор", round: q.currentRound,
      home: f.home, away: f.away,
      userSide: f.home === q.userNation ? "home" : "away",
      knockout: false, neutral: false,
      fixtureIndex: fixtureIndex,
      date: dateForEvent(state, { type: "cup" })
    };
  }

  function nextQualEvent(state) {
    if (state.world.qualDone) return null;
    if (!state.world.qual) buildQualification(state);
    const q = state.world.qual;
    if (!q || q.done) return null;
    let guard = 0;
    while (guard++ < 8 && q.currentRound < q.totalRounds) {
      const due = q.dueWeeks[q.currentRound];
      if (state.world.week < due) return null;
      simQualRound(state, q, q.currentRound);
      const idx = q.fixtures.findIndex(function (f, i) {
        return f.round === q.currentRound && !q.results[i] && (f.home === q.userNation || f.away === q.userNation);
      });
      if (idx >= 0 && isCalledUp(state)) return makeQualEvent(state, q, idx);
      if (idx >= 0 && !q.results[idx]) {
        const f = q.fixtures[idx];
        q.results[idx] = FS.Match.quick(FS.nationRating(f.home, state.seasonIdx), FS.nationRating(f.away, state.seasonIdx),
          FS.rng((state.seed || 1) + ":qualai:" + idx), { neutral: true });
      }
      if (q.fixtures.filter(function (f) { return f.round === q.currentRound; }).every(function (f) { return !!q.results[q.fixtures.indexOf(f)]; })) {
        q.currentRound++;
      } else break;
    }
    if (q.currentRound >= q.totalRounds) completeQualification(state);
    return null;
  }

  function intlCompForSeason(state) {
    const y = FS.seasonYear(state.seasonIdx);
    if (FS.INTL_YEARS.wc.indexOf(y) !== -1) return "wc";
    if (FS.INTL_YEARS.euro.indexOf(y) !== -1) return "euro";
    if (FS.INTL_YEARS.nl.indexOf(y) !== -1) return "nl";
    return null;
  }

  function isCalledUp(state) {
    const p = state.player;
    const sq = FS.nationSquad(p.nat, state.seasonIdx);
    if (!sq.length) return true;
    const depthCut = sq.length >= 23 ? sq[22].ovr[state.seasonIdx] : sq[sq.length - 1].ovr[state.seasonIdx];
    const cutoff = Math.max(depthCut, FS.nationRating(p.nat, state.seasonIdx) - 7);
    return p.ovr >= cutoff;
  }

  function nextIntlEvent(state) {
    if (state.world.intlDone) return null;
    const comp = intlCompForSeason(state);
    if (!comp) { state.world.intlDone = true; return null; }
    if (!state.world.intl) {
      if (state.world.qual && !state.world.qual.done) completeQualification(state);
      let teams = FS.Tournament.intlTeams(comp, state.seasonIdx);
      const p = state.player;
      const q = state.world.qual;
      if (q && q.comp === comp) {
        if (q.userQualified) {
          if (teams.indexOf(p.nat) === -1) {
            teams = teams.slice(0, Math.max(0, teams.length - 1)).concat([p.nat]);
          }
        } else {
          teams = teams.filter(function (n) { return n !== p.nat; });
          state.world.intlDone = true;
          return null;
        }
      }
      if (teams.indexOf(p.nat) === -1 || !isCalledUp(state)) {
        state.world.intlDone = true;
        if (teams.indexOf(p.nat) !== -1) C.addNews(state, "Тренер сборной не вызвал вас на " + FS.COMPS[comp].name + ".", "nt");
        return null;
      }
      state.world.intl = FS.Tournament.create("national", comp, state.seasonIdx, teams,
        (state.seed || 1) + ":intl:" + comp + ":" + state.seasonIdx, p.nat);
      state.world.intlResult = null;
      C.addNews(state, "Вы вызваны в сборную " + FS.nationName(p.nat) + " на " + FS.COMPS[comp].name + ".", "nt");
      FS.Social.event(state, "callup", { nation: FS.nationName(p.nat), comp: FS.COMPS[comp].name });
    }
    const tour = state.world.intl;
    const ref = FS.Tournament.userFixture(tour);
    if (!ref) {
      state.world.intlResult = { comp: tour.comp, champion: tour.champion, runnerUp: tour.runnerUp };
      state.world.intlDone = true;
      if (tour.champion) C.addNews(state, FS.COMPS[tour.comp].name + " выиграла сборная " + FS.nationName(tour.champion) + ".", "nt");
      return null;
    }
    const f = ref.fixture || ref.tie;
    return {
      type: "intl", comp: tour.comp, compName: FS.COMPS[tour.comp].name,
      stage: ref.stage, round: ref.round || 0, home: f.home, away: f.away,
      userSide: f.home === state.player.nat ? "home" : "away",
      knockout: ref.kind === "ko", neutral: ref.stage === "final",
      ref: tourRefIndex(tour, ref),
      date: dateForEvent(state, { type: "tour" })
    };
  }

  C.playPending = function (state) {
    const ev = state.pending;
    if (!ev) return null;
    state.pending = null;
    if (ev.type === "league") return playLeague(state, ev);
    if (ev.type === "qual") return playQual(state, ev);
    if (ev.type === "cup") return playCup(state, ev);
    if (ev.type === "tour") return playTour(state, ev);
    if (ev.type === "intl") return playIntl(state, ev);
    return null;
  };

  function noteMatchOutcome(state, sim, ev, userTeam, compName, isNt, isCup) {
    const p = state.player;
    const us = sim.match.user;
    const myGoals = ev.home === userTeam ? sim.match.hg : sim.match.ag;
    const oppGoals = ev.home === userTeam ? sim.match.ag : sim.match.hg;
    const myRating = ev.home === userTeam ? sim.homeRating : sim.awayRating;
    const oppRating = ev.home === userTeam ? sim.awayRating : sim.homeRating;
    const opponent = isNt ? FS.nationName(ev.home === userTeam ? ev.away : ev.home) : FS.clubName(ev.home === userTeam ? ev.away : ev.home);
    let bigWin = false;
    if (us && us.minutes > 0 && myGoals > oppGoals && oppRating >= myRating + 4) {
      bigWin = true;
      p.season.bigWins = (p.season.bigWins || 0) + 1;
      p.career.bigWins = (p.career.bigWins || 0) + 1;
      C.addNews(state, "Сенсация: " + (isNt ? FS.nationName(userTeam) : FS.clubName(userTeam)) + " обыгрывает " + opponent + " (" + myGoals + ":" + oppGoals + ")!", "match");
      if (p.career.bigWins === 3 || p.career.bigWins === 5 || p.career.bigWins === 10) {
        C.addNews(state, "Гроза авторитетов: " + p.career.bigWins + " побед над топ-соперниками за карьеру.", "achievement");
      }
    }
    FS.Social.afterMatch(state, sim.match, { compName: compName, userTeam: userTeam, opponent: opponent, bigWin: bigWin, cup: !!isCup, isNt: !!isNt });
    return bigWin;
  }

  function playLeague(state, ev) {
    const p = state.player;
    const idx = state.seasonIdx;
    const fixture = state.world.structure.fixtures.find(function (f) {
      return f.round === ev.round && f.home === ev.home && f.away === ev.away;
    });
    const sim = simulateForUser(state, ev, false);
    const userTeam = p.clubId;
    const myGoals = ev.home === userTeam ? sim.match.hg : sim.match.ag;
    const oppGoals = ev.home === userTeam ? sim.match.ag : sim.match.hg;
    const fixtureIndex = fixture ? state.world.structure.fixtures.indexOf(fixture) : -1;
    if (fixtureIndex >= 0) state.world.results[fixtureIndex] = [sim.match.hg, sim.match.ag];
    const rnd = FS.rng((state.seed || 1) + ":round:" + idx + ":" + ev.round);
    state.world.structure.fixtures.forEach(function (f, i) {
      if (f.round !== ev.round || state.world.results[i]) return;
      if (f.home === userTeam || f.away === userTeam) return;
      const rh = state.world.ratings[f.home] != null ? state.world.ratings[f.home] : 65;
      const ra = state.world.ratings[f.away] != null ? state.world.ratings[f.away] : 65;
      state.world.results[i] = FS.Match.quick(rh, ra, rnd);
    });
    state.world.week = Math.max(state.world.week, ev.round + 1);
    updateFormAfterMatch(state, sim.match, userTeam);
    const us = registerUserMatch(state, sim.match, {
      compName: ev.compName, clubId: userTeam, isNt: false,
      opponent: FS.clubName(ev.home === userTeam ? ev.away : ev.home), userTeam: userTeam
    });
    noteMatchOutcome(state, sim, ev, userTeam, ev.compName, false, false);
    addResultRow(state, {
      comp: "league", compName: ev.compName, round: ev.round,
      home: ev.home, away: ev.away, hg: sim.match.hg, ag: sim.match.ag,
      date: ev.date, season: FS.seasonLabel(idx), userPlayed: !!(us && us.minutes > 0)
    });
    if (mysideWin(myGoals, oppGoals)) C.addNews(state, FS.clubName(userTeam) + " обыграл " + FS.clubName(ev.home === userTeam ? ev.away : ev.home) + " " + Math.max(myGoals, oppGoals) + ":" + Math.min(myGoals, oppGoals) + ".", "match");
    return { event: ev, match: sim.match, user: us, starts: sim.starts, userTeam: userTeam, fixtureIndex: fixtureIndex };
  }

  function mysideWin(a, b) { return a > b; }


  function playQual(state, ev) {
    const q = state.world.qual;
    if (!q) return null;
    const f = q.fixtures[ev.fixtureIndex];
    if (!f) return null;
    const sim = simulateForUser(state, ev, true, false);
    q.results[ev.fixtureIndex] = [sim.match.hg, sim.match.ag];
    simQualRound(state, q, q.currentRound);
    updateFormAfterMatch(state, sim.match, q.userNation);
    const us = registerUserMatch(state, sim.match, {
      compName: ev.compName, clubId: null, isNt: true,
      opponent: FS.nationName(ev.home === q.userNation ? ev.away : ev.home), userTeam: q.userNation
    });
    noteMatchOutcome(state, sim, ev, q.userNation, ev.compName, true, false);
    addResultRow(state, {
      comp: "qual", compName: ev.compName, stage: "Отбор", round: ev.round,
      home: ev.home, away: ev.away, hg: sim.match.hg, ag: sim.match.ag,
      date: ev.date, season: FS.seasonLabel(state.seasonIdx), userPlayed: !!(us && us.minutes > 0), nt: true
    });
    const roundFixtures = q.fixtures.filter(function (x) { return x.round === q.currentRound; });
    if (roundFixtures.every(function (x) { return !!q.results[q.fixtures.indexOf(x)]; })) {
      q.currentRound++;
      if (q.currentRound >= q.totalRounds) completeQualification(state);
    }
    return { event: ev, match: sim.match, user: us, starts: sim.starts, userTeam: q.userNation };
  }

  function playCup(state, ev) {
    const cup = state.world.cup;
    if (!cup) return null;
    const ties = FS.Cup.currentTies(cup);
    const tie = ties[ev.tieIndex];
    if (!tie || tie.winner) return null;
    const sim = simulateForUser(state, ev, false, true);
    const userTeam = cup.userClub;
    const myGoals = ev.home === userTeam ? sim.match.hg : sim.match.ag;
    const oppGoals = ev.home === userTeam ? sim.match.ag : sim.match.hg;
    FS.Cup.recordUserResult(cup, tie, sim.match.hg, sim.match.ag, sim.match.pens);
    updateFormAfterMatch(state, sim.match, userTeam);
    const us = registerUserMatch(state, sim.match, {
      compName: cup.name, clubId: userTeam, isNt: false,
      opponent: FS.clubName(ev.home === userTeam ? ev.away : ev.home), userTeam: userTeam
    });
    noteMatchOutcome(state, sim, ev, userTeam, cup.name, false, true);
    addResultRow(state, {
      comp: "cup", compName: cup.name, stage: ev.stage, round: ev.round,
      home: ev.home, away: ev.away, hg: sim.match.hg, ag: sim.match.ag,
      pens: sim.match.pens, date: ev.date, season: FS.seasonLabel(state.seasonIdx),
      userPlayed: !!(us && us.minutes > 0)
    });
    const won = myGoals > oppGoals || (sim.match.pens && sim.match.pens[0] > sim.match.pens[1]);
    if (cup.champion === userTeam) {
      C.addNews(state, "Кубок выигран! " + FS.clubName(userTeam) + " берёт " + cup.name + ".", "trophy");
    } else if (!won && cup.userClub) {
      C.addNews(state, FS.clubName(userTeam) + " выбывает из " + cup.name + ".", "cup");
    } else if (won) {
      C.addNews(state, FS.clubName(userTeam) + " проходит дальше в " + cup.name + ".", "cup");
    }
    return { event: ev, match: sim.match, user: us, starts: sim.starts, userTeam: userTeam };
  }

  function playTour(state, ev) {
    const tour = state.world.comps[ev.comp];
    if (!tour) return null;
    let ref = null;
    if (ev.ref.kind === "group") {
      const fx = tour.fixtures[ev.ref.index];
      if (!fx) return null;
      ref = { kind: "group", round: ev.ref.round, fixture: fx, stage: ev.ref.stage };
    } else {
      const tie = tour.knockout && tour.knockout.ties[ev.ref.index];
      if (!tie) return null;
      ref = { kind: "ko", stage: ev.ref.stage, tie: tie };
    }
    const sim = simulateForUser(state, ev, false, !!ev.knockout);
    state.world.lastTourWeek = state.world.week;
    const userTeam = tour.userTeam;
    const myGoals = ev.home === userTeam ? sim.match.hg : sim.match.ag;
    const oppGoals = ev.home === userTeam ? sim.match.ag : sim.match.hg;
    FS.Tournament.recordUserResult(tour, ref, sim.match.hg, sim.match.ag, sim.match.pens);
    updateFormAfterMatch(state, sim.match, userTeam);
    const us = registerUserMatch(state, sim.match, {
      compName: ev.compName, clubId: userTeam, isNt: false,
      opponent: FS.clubName(ev.home === userTeam ? ev.away : ev.home), userTeam: userTeam
    });
    noteMatchOutcome(state, sim, ev, userTeam, ev.compName, false, !!ev.knockout);
    addResultRow(state, {
      comp: ev.comp, compName: ev.compName, stage: ev.stage, round: ev.round,
      home: ev.home, away: ev.away, hg: sim.match.hg, ag: sim.match.ag,
      pens: sim.match.pens, date: ev.date, season: FS.seasonLabel(state.seasonIdx),
      userPlayed: !!(us && us.minutes > 0)
    });
    if (tour.champion === userTeam && sim.match && sim.match.totalGoals >= 0) {
      // трофей фиксируется в конце сезона, чтобы не дублировать
    }
    return { event: ev, match: sim.match, user: us, starts: sim.starts, userTeam: userTeam };
  }

  function playIntl(state, ev) {
    const tour = state.world.intl;
    if (!tour) return null;
    let ref = null;
    if (ev.ref.kind === "group") {
      const fx = tour.fixtures[ev.ref.index];
      if (!fx) return null;
      ref = { kind: "group", round: ev.ref.round, fixture: fx, stage: ev.ref.stage };
    } else {
      const tie = tour.knockout && tour.knockout.ties[ev.ref.index];
      if (!tie) return null;
      ref = { kind: "ko", stage: ev.ref.stage, tie: tie };
    }
    const sim = simulateForUser(state, ev, true, !!ev.knockout);
    const userTeam = state.player.nat;
    FS.Tournament.recordUserResult(tour, ref, sim.match.hg, sim.match.ag, sim.match.pens);
    updateFormAfterMatch(state, sim.match, userTeam);
    const us = registerUserMatch(state, sim.match, {
      compName: ev.compName, clubId: null, isNt: true,
      opponent: FS.nationName(ev.home === userTeam ? ev.away : ev.home), userTeam: userTeam
    });
    noteMatchOutcome(state, sim, ev, userTeam, ev.compName, true, !!ev.knockout);
    addResultRow(state, {
      comp: ev.comp, compName: ev.compName, stage: ev.stage, round: ev.round,
      home: ev.home, away: ev.away, hg: sim.match.hg, ag: sim.match.ag,
      pens: sim.match.pens, date: ev.date, season: FS.seasonLabel(state.seasonIdx),
      userPlayed: !!(us && us.minutes > 0), nt: true
    });
    if (!tour.champion) {
      const ref2 = FS.Tournament.userFixture(tour);
      if (!ref2) {
        state.world.intlResult = { comp: tour.comp, champion: tour.champion, runnerUp: tour.runnerUp };
        state.world.intlDone = true;
      }
    }
    return { event: ev, match: sim.match, user: us, starts: sim.starts, userTeam: userTeam };
  }

  C.leagueTable = function (state) {
    if (!state.world.structure) return [];
    return FS.League.table(state.world.structure, state.world.results, state.world.week - 1);
  };

  C.leagueView = function (state, leagueId, tier) {
    const idx = state.seasonIdx;
    C.ensureDivisions(state, idx);
    const div = state.world.divisions[leagueId];
    const t = tier || (leagueId === state.world.leagueId ? state.world.leagueTier : 1);
    const teams = div ? (div[String(t)] || []) : FS.clubsOfLeague(leagueId, idx).map(function (c) { return c.id; });
    const isCurrent = leagueId === state.world.leagueId && t === state.world.leagueTier;
    if (isCurrent) {
      return { league: FS.leagueById[leagueId], division: FS.divisionName(leagueId, t), tier: t,
        table: C.leagueTable(state), season: FS.seasonLabel(idx), current: true };
    }
    const struct = FS.League.structure(leagueId, idx, state.seed || 1, teams);
    const ratings = FS.League.ratings(leagueId, idx, null, teams);
    const results = FS.League.simulateAll(struct, FS.rng((state.seed || 1) + ":div:" + leagueId + ":" + t + ":" + idx), ratings);
    const reveal = Math.max(0, Math.min(state.world.week - 1, struct.rounds - 1));
    return { league: FS.leagueById[leagueId], division: FS.divisionName(leagueId, t), tier: t,
      table: FS.League.table(struct, results, reveal), season: FS.seasonLabel(idx), current: false };
  };

  function teamTrophies(state, table, position) {
    const p = state.player;
    const trophies = [];
    const idx = state.seasonIdx;
    if (position === 1 && table.length) {
      trophies.push({
        name: state.world.leagueTier === 2
          ? "Победитель " + FS.divisionName(state.world.leagueId, 2)
          : "Чемпион " + FS.leagueName(state.world.leagueId),
        comp: "league"
      });
    }
    ["ucl", "uel", "uecl"].forEach(function (comp) {
      const tour = state.world.comps[comp];
      if (tour && tour.champion === p.clubId) {
        trophies.push({ name: FS.COMPS[comp].name, comp: comp });
      }
    });
    const cup = state.world.cup;
    if (cup && cup.champion === p.clubId) trophies.push({ name: cup.name, comp: "cup" });
    const intl = state.world.intl;
    if (intl && intl.champion === p.nat) trophies.push({ name: FS.COMPS[intl.comp].name, comp: intl.comp, nt: true });
    trophies.forEach(function (t) {
      p.trophies.push({ season: FS.seasonLabel(idx), name: t.name, clubId: t.nt ? null : p.clubId, nt: !!t.nt });
    });
    return trophies;
  }

  function computeAwards(state, table, position) {
    const idx = state.seasonIdx;
    const p = state.player;
    const rnd = FS.rng((state.seed || 1) + ":awards:" + idx);
    const awards = [];
    // бомбардиры лиги
    let scorers = [];
    if (state.world.structure) {
      scorers = FS.League.topScorers(state.world.structure, state.world.results, idx, rnd);
    }
    const leagueKey = state.world.leagueId ? FS.divisionName(state.world.leagueId, state.world.leagueTier) : null;
    const leagueBlock = leagueKey && p.season.byComp[leagueKey] ? p.season.byComp[leagueKey] : null;
    const leagueGoals = leagueBlock ? leagueBlock.goals : 0;
    scorers.push({ playerId: "user", name: p.name, clubId: p.clubId, goals: leagueGoals, ovr: p.ovr, isUser: true });
    scorers.sort(function (a, b) { return b.goals - a.goals || (b.isUser ? 1 : 0) - (a.isUser ? 1 : 0); });
    const leagueBoot = scorers[0];
    awards.push({ id: "top_scorer", name: "Лучший бомбардир " + (state.world.leagueId ? FS.divisionName(state.world.leagueId, state.world.leagueTier) : ""), winner: leagueBoot ? leagueBoot.name : "—", value: leagueBoot ? leagueBoot.goals : 0, isUser: !!(leagueBoot && leagueBoot.isUser) });
    // Золотая бутса (глобально, оценка)
    let globalTop = { name: leagueBoot ? leagueBoot.name : "—", goals: leagueBoot ? leagueBoot.goals : 0, isUser: !!(leagueBoot && leagueBoot.isUser) };
    ["eng", "esp", "ger", "ita", "fra"].forEach(function (lg) {
      if (lg === state.world.leagueId) return;
      const struct = FS.League.structure(lg, idx, state.seed || 1);
      const ratings = FS.League.ratings(lg, idx);
      const results = FS.League.simulateAll(struct, FS.rng((state.seed || 1) + ":boot:" + lg + ":" + idx), ratings);
      const top = FS.League.topScorers(struct, results, idx, rnd)[0];
      if (top && top.goals > globalTop.goals) globalTop = { name: top.name, goals: top.goals, isUser: false };
    });
    awards.push({ id: "golden_boot", name: "Золотая бутса", winner: globalTop.name, value: globalTop.goals, isUser: globalTop.isUser });
    // Золотой мяч: оценка конкурентов
    const active = FS.PLAYERS.filter(function (pl) { return FS.isPlayerActive(pl, idx) && pl.ovr[idx] >= 84; })
      .sort(function (a, b) { return b.ovr[idx] - a.ovr[idx]; }).slice(0, 18);
    let best = null;
    active.forEach(function (pl) {
      const club = FS.playerClubAt(pl, idx);
      const strength = club ? FS.teamRating(club, idx) : 72;
      const g = FS.positionGroup(pl.pos);
      const expGoals = g === "FW" ? 14 + (strength - 75) * 0.5 + rnd() * 10 : g === "MF" ? 6 + rnd() * 8 : 2 + rnd() * 3;
      const score = pl.ovr[idx] * 0.9 + expGoals * 1.5 + strength * 0.25 + rnd() * 15;
      if (!best || score > best.score) best = { name: pl.name, score: score, isUser: false };
    });
    const avg = p.season.ratingCount ? p.season.ratingSum / p.season.ratingCount : 6.5;
    const userScore = p.ovr * 0.9 + p.season.goals * 1.6 + p.season.assists * 1.0 + (avg - 6.5) * 12 +
      (p.season.apps >= 15 ? 8 : 0) + (position && position <= 3 ? 8 : 0) + (p.trophies.length ? 6 : 0) +
      (state.world.leagueTier === 2 ? -30 : 0) + rnd() * 8;
    const winnerName = best && best.score > userScore ? best.name : p.name;
    awards.push({ id: "ballon", name: "Золотой мяч", winner: winnerName, isUser: winnerName === p.name });
    awards.push({ id: "poty", name: "Игрок года", winner: winnerName === p.name ? p.name : (best ? best.name : p.name), isUser: winnerName === p.name });
    awards.push({ id: "season", name: "Игрок сезона " + (state.world.leagueId ? FS.divisionName(state.world.leagueId, state.world.leagueTier) : ""), winner: p.season.goals + p.season.assists > 14 ? p.name : (leagueBoot ? leagueBoot.name : p.name), isUser: p.season.goals + p.season.assists > 14 });
    if (p.season.apps >= 8 && C.ageOfSeason(p, idx) <= 21) {
      awards.push({ id: "young", name: "Молодой игрок года", winner: p.name, isUser: true });
    }
    if (p.season.goals >= 20) {
      awards.push({ id: "toty", name: "Команда года", winner: p.name, isUser: true });
    }
    if ((p.season.bigWins || 0) >= 3) {
      awards.push({ id: "giant", name: "Гроза авторитетов", winner: p.name, isUser: true });
    }
    const t = state.world.comps.ucl;
    if (t && t.champion) {
      awards.push({ id: "ucl_best", name: "Лучший игрок Лиги чемпионов", winner: t.champion === p.clubId ? p.name : (FS.squadPlayers(t.champion, idx)[0] || {}).name || "—", isUser: t.champion === p.clubId });
    }
    const intl = state.world.intl;
    if (intl && intl.champion) {
      awards.push({ id: "wc_best", name: "Лучший игрок " + FS.COMPS[intl.comp].name, winner: intl.champion === p.nat ? p.name : (FS.nationSquad(intl.champion, idx)[0] || {}).name || "—", isUser: intl.champion === p.nat });
    }
    awards.forEach(function (a) {
      if (a.isUser) {
        p.awards.push({ season: FS.seasonLabel(idx), id: a.id, name: a.name });
        C.addNews(state, "Награда: " + a.name + " — " + p.name + "!", "award");
        FS.Social.event(state, "award", { name: a.name });
      }
    });
    return awards;
  }

  C.hireAgent = function (state, agentId) {
    const a = FS.agentById[agentId];
    if (!a) return false;
    state.player.agent = Object.assign({}, a);
    C.addNews(state, "Новый агент: " + a.name + " (" + a.agency + ").", "agent");
    return true;
  };

  C.negotiateOffer = function (state, offer) {
    if (!offer || offer.withdrawn) return { ok: false, msg: "Предложение недоступно" };
    if (offer.negotiated) return { ok: false, msg: "Условия уже пересмотрены" };
    const p = state.player;
    const rep = p.agent ? p.agent.rep : 50;
    const rnd = FS.rng((state.seed || 1) + ":neg:" + (offer.clubId || "") + ":" + Math.round(offer.wage * 10) + ":" + state.seasonIdx);
    const chance = FS.clamp(0.28 + rep / 220 + (p.ovr - (offer.base || p.ovr)) / 50, 0.08, 0.92);
    if (rnd() < chance) {
      const boost = 1.08 + rnd() * 0.22;
      offer.wage = Math.round(offer.wage * boost * 10) / 10;
      offer.negotiated = true;
      if (offer.fee) offer.fee = Math.round(offer.fee * (0.94 + rnd() * 0.08));
      if (offer.agentFee != null && offer.fee) offer.agentFee = Math.round(offer.fee * (p.agent ? p.agent.feePct : 0.05));
      C.addNews(state, (p.agent ? p.agent.name : "Агент") + " согласовал улучшенные условия с " + FS.clubName(offer.clubId) + ": " + offer.wage + " млн €/год.", "transfer");
      return { ok: true, msg: "Агент выбил улучшение: " + offer.wage + " млн €/год", offer: offer };
    }
    if (rnd() < 0.22) {
      offer.withdrawn = true;
      C.addNews(state, FS.clubName(offer.clubId) + " отозвал предложение после переговоров.", "transfer");
      return { ok: false, msg: "Клуб отозвал предложение", withdrawn: true, offer: offer };
    }
    return { ok: false, msg: "Клуб отказался улучшать условия", offer: offer };
  };

  C.acceptLoan = function (state, offer) {
    const p = state.player;
    if (!offer || !offer.clubId || p.loan) return false;
    p.loan = {
      parentClub: p.clubId, loanClub: offer.clubId,
      startSeason: state.seasonIdx + 1, untilSeason: state.seasonIdx + 1,
      wage: offer.wage || 0
    };
    p.clubId = offer.clubId;
    p.clubJoined = state.seasonIdx + 1;
    C.addNews(state, "Аренда: " + p.name + " проведёт сезон в " + FS.clubName(offer.clubId) + ".", "loan");
    FS.Social.event(state, "transfer", { club: FS.clubName(offer.clubId), clubId: offer.clubId });
    return true;
  };

  C.generateWinterOffers = function (state) {
    const saved = state.offers;
    C.generateOffers(state);
    const list = (state.offers || []).map(function (o) { return Object.assign({}, o, { winter: true }); });
    state.offers = saved || [];
    state.world.winterOffers = list;
    return list;
  };

  C.acceptWinterOffer = function (state, index, loan) {
    const list = state.world.winterOffers || [];
    const offer = list[index];
    if (!offer || offer.withdrawn) return false;
    if (loan || offer.type === "loan") {
      state.world.summerLoan = Object.assign({}, offer, { type: "loan" });
      C.addNews(state, "Зимнее окно: достигнута договорённость об аренде с " + FS.clubName(offer.clubId) + " с лета.", "loan");
    } else {
      state.world.summerAgreement = Object.assign({}, offer);
      C.addNews(state, "Зимнее окно: предварительный контракт с " + FS.clubName(offer.clubId) + " на лето.", "transfer");
    }
    return true;
  };

  C.generateOffers = function (state) {
    const p = state.player;
    const idx = state.seasonIdx;
    const rnd = FS.rng((state.seed || 1) + ":offers:" + idx + ":" + p.ovr);
    const rep = p.agent ? p.agent.rep : 50;
    const feePct = p.agent ? p.agent.feePct : 0.05;
    const pool = [];
    FS.LEAGUES.forEach(function (l) {
      const div = state.world.divisions && state.world.divisions[l.id];
      const entries = [];
      if (div) {
        (div["1"] || []).forEach(function (id) { entries.push({ id: id, tier: 1 }); });
        (div["2"] || []).forEach(function (id) { entries.push({ id: id, tier: 2 }); });
      } else {
        FS.clubsOfLeague(l.id, idx).forEach(function (c) { entries.push({ id: c.id, tier: 1 }); });
      }
      entries.forEach(function (entry) {
        const c = FS.CLUBS[entry.id];
        if (!c || c.id === p.clubId) return;
        const base = FS.teamRating(c.id, idx);
        if (base < p.ovr - 8) return;
        if (base > p.ovr + 8 + rep / 20) return;
        const chance = FS.clamp(0.48 + rep / 700 - Math.max(0, base - p.ovr - 2) * 0.08 + (p.form - 50) / 220, 0.04, 0.8);
        if (rnd() < chance) pool.push({ clubId: c.id, base: base, leagueId: l.id, tier: entry.tier });
      });
    });
    pool.sort(function (a, b) { return b.base - a.base; });
    const list = pool.slice(0, 16);
    const offers = [];
    const used = {};
    for (let i = 0; i < 4 && list.length; i++) {
      const pick = list.splice(Math.floor(rnd() * list.length), 1)[0];
      if (!pick || used[pick.clubId]) continue;
      used[pick.clubId] = true;
      const years = 2 + Math.floor(rnd() * 3);
      const value = FS.marketValue(p.ovr, C.ageOfSeason(p, idx), p.form);
      const fee = p.contract && p.contract.until > FS.seasonYear(idx) ? Math.round(value) : 0;
      offers.push({
        clubId: pick.clubId, leagueId: pick.leagueId, tier: pick.tier || 1, type: "transfer",
        wage: Math.round(FS.wageFor(value) * (0.8 + rnd() * 0.6) * (1 + rep / 900) * 10) / 10,
        fee: fee, years: years, until: FS.seasonYear(idx) + years,
        agentFee: Math.round(fee * feePct),
        role: p.ovr >= pick.base ? "Ключевой игрок" : p.ovr >= pick.base - 3 ? "Основной состав" : "Ротация"
      });
    }
    if (p.clubId && !p.loan && (C.ageOfSeason(p, idx) <= 23 || p.season.apps < 12)) {
      const loanPool = pool.filter(function (x) { return !used[x.clubId] && x.base <= p.ovr + 3; });
      const value = FS.marketValue(p.ovr, C.ageOfSeason(p, idx), p.form);
      for (let i = 0; i < 2 && loanPool.length; i++) {
        const pick = loanPool.splice(Math.floor(rnd() * loanPool.length), 1)[0];
        if (!pick || used[pick.clubId]) continue;
        used[pick.clubId] = true;
        offers.push({
          clubId: pick.clubId, leagueId: pick.leagueId, tier: pick.tier || 1, type: "loan",
          parentClub: p.clubId, wage: Math.round(FS.wageFor(value) * 0.45 * 10) / 10,
          fee: 0, years: 1, until: FS.seasonYear(idx) + 1, agentFee: 0,
          role: "Аренда · игровая практика"
        });
      }
    }
    state.offers = offers;
    return offers;
  };

  function simDivisionTable(state, leagueId, tier, teams, useActual) {
    const idx = state.seasonIdx;
    if (useActual && state.world.structure && state.world.leagueId === leagueId) {
      return FS.League.table(state.world.structure, state.world.results, null);
    }
    if (!teams || teams.length < 2) return [];
    const struct = FS.League.structure(leagueId, idx, state.seed || 1, teams);
    const ratings = FS.League.ratings(leagueId, idx, null, teams);
    const results = FS.League.simulateAll(struct, FS.rng((state.seed || 1) + ":div:" + leagueId + ":" + tier + ":" + idx), ratings);
    return FS.League.table(struct, results, null);
  }

  function miniTable(table) {
    return table.slice(0, 6).map(function (r) { return { pos: r.pos, clubId: r.clubId, pts: r.pts }; });
  }

  C.updateDivisions = function (state) {
    const idx = state.seasonIdx;
    const p = state.player;
    if (!state.world.divisions) C.ensureDivisions(state, idx);
    if (!state.world.leagueTier) state.world.leagueTier = 1;
    let userUpdate = null;
    FS.LEAGUES.forEach(function (l) {
      const seconds = FS.SECOND_CLUBS[l.id] || [];
      if (!seconds.length || !l.rel) return;
      const div = state.world.divisions[l.id] || FS.defaultDivisions(l.id, idx);
      const userLeague = l.id === state.world.leagueId;
      const table1 = simDivisionTable(state, l.id, 1, div["1"], userLeague && state.world.leagueTier === 1);
      const table2 = simDivisionTable(state, l.id, 2, div["2"], userLeague && state.world.leagueTier === 2);
      if (!table1.length || !table2.length) return;
      const relCount = FS.clamp(l.rel || 1, 1, Math.max(1, table1.length - 1));
      const promCount = FS.clamp(l.rel || 1, 1, Math.min(table1.length - 1, table2.length - 1));
      const relegated = table1.slice(-relCount).map(function (r) { return r.clubId; });
      const promoted = table2.slice(0, promCount).map(function (r) { return r.clubId; });
      const new1 = div["1"].filter(function (id) { return relegated.indexOf(id) === -1; }).concat(promoted);
      const new2 = div["2"].filter(function (id) { return promoted.indexOf(id) === -1; }).concat(relegated);
      state.world.divisions[l.id] = {
        "1": new1.filter(function (id, i) { return new1.indexOf(id) === i; }),
        "2": new2.filter(function (id, i) { return new2.indexOf(id) === i; })
      };
      const topOrder = table1.map(function (r) { return r.clubId; }).filter(function (id) { return new1.indexOf(id) !== -1; });
      state.world.lastTables[l.id] = { seasonIdx: idx, order: topOrder };
      if (userLeague) {
        let movement = null;
        if (relegated.indexOf(p.clubId) !== -1) movement = "relegated";
        else if (promoted.indexOf(p.clubId) !== -1) movement = "promoted";
        userUpdate = {
          leagueId: l.id,
          tier: state.world.leagueTier,
          movement: movement,
          promoted: promoted,
          relegated: relegated,
          tier1Top: miniTable(table1),
          tier2Top: miniTable(table2),
          tier1Champion: table1[0] ? table1[0].clubId : null,
          tier2Champion: table2[0] ? table2[0].clubId : null
        };
        if (movement === "relegated") {
          C.addNews(state, p.name + " и " + FS.clubName(p.clubId) + " вылетают в " + FS.divisionName(l.id, 2) + ".", "division");
          FS.Social.post(state, "😞 " + FS.clubName(p.clubId) + " вылетает в " + FS.divisionName(l.id, 2) + ". Нужно возвращаться.", {
            author: "fans", importance: 4, clubName: FS.clubName(p.clubId), clubShort: FS.clubShort(p.clubId), tags: ["Relegation", "FootballSim"], sentimentDelta: -8
          });
        } else if (movement === "promoted") {
          C.addNews(state, p.name + " и " + FS.clubName(p.clubId) + " выходят в " + FS.divisionName(l.id, 1) + "!", "division");
          FS.Social.post(state, "📈 " + FS.clubName(p.clubId) + " выходит в " + FS.divisionName(l.id, 1) + "! Повышение в классе.", {
            author: "fans", importance: 4, clubName: FS.clubName(p.clubId), clubShort: FS.clubShort(p.clubId), tags: ["Promotion", "FootballSim"], sentimentDelta: 8
          });
        }
      }
    });
    state.world.divisionUpdate = userUpdate;
    return userUpdate;
  };

  C.finishSeason = function (state) {
    if (state.seasonOver) return { type: "seasonEnd", summary: state.summary };
    const p = state.player;
    const idx = state.seasonIdx;
    // доиграть лигу, если остались раунды
    if (state.world.structure) {
      for (let r = 0; r < state.world.structure.rounds; r++) {
        state.world.structure.fixtures.forEach(function (f, i) {
          if (f.round !== r || state.world.results[i]) return;
          const rh = state.world.ratings[f.home] != null ? state.world.ratings[f.home] : 65;
          const ra = state.world.ratings[f.away] != null ? state.world.ratings[f.away] : 65;
          state.world.results[i] = FS.Match.quick(rh, ra, FS.rng((state.seed || 1) + ":end:" + r + ":" + i));
        });
      }
      state.world.week = state.world.structure.rounds;
    }
    const table = state.world.structure ? FS.League.table(state.world.structure, state.world.results, null) : [];
    const position = table.length ? table.findIndex(function (r) { return r.clubId === p.clubId; }) + 1 : 0;
    if (state.world.structure) {
      state.world.lastTables[state.world.leagueId] = {
        seasonIdx: idx, order: table.map(function (r) { return r.clubId; })
      };
    }
    const divisionUpdate = C.updateDivisions(state);
    // завершить еврокубки
    const winners = {};
    ["ucl", "uel", "uecl"].forEach(function (comp) {
      if (comp === "uecl" && FS.seasonYear(idx) < 2021) return;
      const stored = state.world.comps[comp];
      if (stored) {
        if (!stored.champion) FS.Tournament.complete(stored);
        winners[comp] = stored.champion;
      } else {
        const teams = state.world.compTeams[comp];
        if (teams && teams.length >= 8) {
          const t = FS.Tournament.create("club", comp, idx, teams, (state.seed || 1) + ":bg:" + comp + ":" + idx, null);
          FS.Tournament.complete(t);
          winners[comp] = t.champion;
        }
      }
    });
    const cup = state.world.cup;
    if (cup && !cup.champion) FS.Cup.complete(cup);
    const cupWinner = cup ? cup.champion : null;
    state.world.cupWinner = cupWinner;
    state.world.compWinners = winners;
    if (cupWinner) C.addNews(state, cup.name + " выигрывает " + FS.clubName(cupWinner) + ".", "cup");
    if (winners.ucl) C.addNews(state, "Лигу чемпионов выиграл " + FS.clubName(winners.ucl) + ".", "comp");
    if (winners.uel) C.addNews(state, "Лигу Европы выиграл " + FS.clubName(winners.uel) + ".", "comp");
    if (winners.uecl) C.addNews(state, "Лигу конференций выиграл " + FS.clubName(winners.uecl) + ".", "comp");

    if (!state.world.history) state.world.history = [];
    state.world.history.unshift({
      season: FS.seasonLabel(idx), seasonIdx: idx,
      leagueId: state.world.leagueId,
      leagueChampion: divisionUpdate && divisionUpdate.tier1Champion ? divisionUpdate.tier1Champion : (state.world.leagueTier === 1 && table.length ? table[0].clubId : null),
      tier2Champion: divisionUpdate ? divisionUpdate.tier2Champion : null,
      ucl: winners.ucl || null, uel: winners.uel || null, uecl: winners.uecl || null,
      cup: cupWinner || null,
      intl: state.world.intlResult ? { comp: state.world.intlResult.comp, champion: state.world.intlResult.champion } : null
    });
    state.world.history = state.world.history.slice(0, 30);
    const trophies = teamTrophies(state, table, position);
    trophies.forEach(function (t) {
      C.addNews(state, "Трофей! " + t.name + ".", "trophy");
      FS.Social.event(state, "trophy", { name: t.name, club: t.nt ? FS.nationName(p.nat) : FS.clubName(p.clubId), clubShort: t.nt ? p.nat : FS.clubShort(p.clubId) });
    });

    const awards = computeAwards(state, table, position);
    state.world.awards = awards;

    // контракт / предложения
    if (p.contract && p.contract.until <= FS.seasonYear(idx)) {
      C.addNews(state, "Контракт с " + (p.clubId ? FS.clubName(p.clubId) : "клубом") + " истёк.", "contract");
    }
    C.generateOffers(state);
    if (state.world.summerAgreement) state.offers.unshift(Object.assign({}, state.world.summerAgreement, { preAgreed: true }));
    if (state.world.summerLoan) state.offers.unshift(Object.assign({}, state.world.summerLoan, { type: "loan", winter: true }));
    state.offers = state.offers.filter(function (o, i, a) { return a.findIndex(function (x) { return x.clubId === o.clubId && x.type === o.type; }) === i; });
    state.world.summerAgreement = null;
    state.world.summerLoan = null;
    state.world.winterOffers = [];

    // итоги сезона
    const avg = p.season.ratingCount ? Math.round((p.season.ratingSum / p.season.ratingCount) * 10) / 10 : 0;
    const summary = {
      season: FS.seasonLabel(idx),
      seasonIdx: idx,
      club: p.clubId ? { id: p.clubId, name: FS.clubName(p.clubId) } : null,
      league: state.world.leagueId ? FS.leagueName(state.world.leagueId) : null,
      division: state.world.leagueId ? FS.divisionName(state.world.leagueId, state.world.leagueTier) : null,
      divisionTier: state.world.leagueTier || 1,
      divisionUpdate: divisionUpdate || null,
      position: position,
      tableTop: table.slice(0, 5).map(function (r, i) { return { pos: i + 1, clubId: r.clubId, pts: r.pts }; }),
      tier1Top: divisionUpdate ? divisionUpdate.tier1Top : null,
      tier2Top: divisionUpdate ? divisionUpdate.tier2Top : null,
      userRow: position ? { pos: position, clubId: p.clubId, pts: table[position - 1] ? table[position - 1].pts : 0 } : null,
      stats: JSON.parse(JSON.stringify(p.season)),
      avgRating: avg,
      goals: p.season.goals, assists: p.season.assists, apps: p.season.apps,
      bigWins: p.season.bigWins || 0,
      loan: p.loan ? { parentClub: p.loan.parentClub, loanClub: p.loan.loanClub, untilSeason: p.loan.untilSeason, ending: p.loan.untilSeason <= idx } : null,
      agent: p.agent ? { name: p.agent.name, agency: p.agent.agency, rep: p.agent.rep, feePct: p.agent.feePct } : null,
      cup: cup ? { name: cup.name, winner: cupWinner, userWon: cupWinner === p.clubId } : null,
      trophies: trophies,
      awards: awards,
      compWinners: winners,
      offers: state.offers,
      ovr: p.ovr,
      value: p.value,
      news: state.news.slice(0, 8)
    };
    p.career.seasons.push({
      season: FS.seasonLabel(idx), seasonIdx: idx, clubId: p.clubId,
      apps: p.season.apps, goals: p.season.goals, assists: p.season.assists,
      rating: avg, position: position, trophies: trophies.map(function (t) { return t.name; }),
      awards: awards.filter(function (a) { return a.isUser; }).map(function (a) { return a.name; })
    });
    state.summary = summary;
    state.seasonOver = true;
    return { type: "seasonEnd", summary: summary };
  };

  C.rollover = function (state, choice) {
    const p = state.player;
    const idx = state.seasonIdx;
    if (p.loan && p.loan.untilSeason <= idx) {
      const parent = p.loan.parentClub;
      p.clubId = parent;
      p.loan = null;
      C.addNews(state, p.name + " возвращается из аренды в " + FS.clubName(parent) + ".", "loan");
    }
    // переход
    if (choice && choice.clubId && choice.clubId !== p.clubId) {
      p.loan = null;
      p.clubId = choice.clubId;
      p.clubJoined = idx + 1;
      p.contract = { wage: choice.wage || FS.wageFor(p.value), until: choice.until || (FS.seasonYear(idx + 1) + 3) };
      p.season = emptyStats();
      if (choice.agentFee) p.career.agentFees += choice.agentFee;
      C.addNews(state, "Трансфер: " + p.name + " переходит в " + FS.clubName(p.clubId) + ".", "transfer");
      FS.Social.event(state, "transfer", { club: FS.clubName(p.clubId), clubId: p.clubId });
    } else if (choice && choice.clubId === p.clubId) {
      p.loan = null;
      if (choice.agentFee) p.career.agentFees += choice.agentFee;
      p.contract = { wage: choice.wage || (p.contract ? p.contract.wage : FS.wageFor(p.value)), until: choice.until || (FS.seasonYear(idx + 1) + 2) };
    }
    // развитие
    const newSeason = idx + 1;
    const age = C.ageOfSeason(p, newSeason);
    const rnd = FS.rng((state.seed || 1) + ":dev:" + newSeason + ":" + p.ovr);
    let delta;
    if (age <= 20) delta = 1 + Math.floor(rnd() * 3);
    else if (age <= 23) delta = 1 + Math.floor(rnd() * 2);
    else if (age <= 28) delta = rnd() < 0.5 ? 1 : 0;
    else if (age <= 31) delta = -Math.floor(rnd() * 2);
    else delta = -1 - Math.floor(rnd() * 2);
    if (p.season.apps >= 20 && age <= 25) delta += 1;
    if (p.injury && p.injury.weeks > 4) delta -= 1;
    const w = C.weightsFor(p.pos);
    const keys = Object.keys(w);
    if (delta > 0) {
      for (let i = 0; i < delta * 3; i++) {
        const k = keys[Math.floor(rnd() * keys.length)];
        const cap = FS.clamp(p.potential + 4, 75, 99);
        if (p.attrs[k] < cap) p.attrs[k]++;
      }
    } else if (delta < 0) {
      for (let i = 0; i < (-delta) * 3; i++) {
        const k = keys[Math.floor(rnd() * keys.length)];
        p.attrs[k] = Math.max(35, p.attrs[k] - 1);
      }
      p.attrs.pace = Math.max(35, p.attrs.pace - 1);
    }
    C.recalc(p);
    p.ovr = FS.clamp(p.ovr, 40, Math.min(99, p.potential));
    p.trainingPoints = Math.min(30, p.trainingPoints + 6);
    p.form = 64; p.morale = 70; p.fatigue = 0; p.injury = null;
    p.clubJoined = p.clubId ? (p.clubJoined || newSeason) : null;
    p.season = emptyStats();
    state.seasonIdx = newSeason;
    state.summary = null;
    state.seasonOver = false;
    state.pending = null;
    state.world.intl = null;
    state.world.summerAgreement = null;
    state.world.summerLoan = null;
    state.world.winterOffers = [];
    C.startSeason(state);
    C.addNews(state, "Новый сезон " + FS.seasonLabel(newSeason) + ". " + (p.clubId ? FS.clubName(p.clubId) : "Свободный агент") + ", OVR " + p.ovr + ".", "season");
    return state;
  };

  C.train = function (state, key) {
    const p = state.player;
    if (p.trainingPoints < 4) return { ok: false, msg: "Нужно 4 очка тренировок." };
    const cap = FS.clamp(p.potential + 4, 75, 99);
    if (p.attrs[key] == null) return { ok: false, msg: "Неизвестный навык." };
    if (p.attrs[key] >= cap) return { ok: false, msg: "Достигнут предел развития навыка." };
    p.attrs[key] = Math.min(cap, p.attrs[key] + 1);
    p.trainingPoints -= 4;
    C.recalc(p);
    p.value = FS.marketValue(p.ovr, C.ageOfSeason(p, state.seasonIdx), p.form);
    return { ok: true, msg: C.attrLabel(key) + " +1 · OVR " + p.ovr };
  };

  C.rest = function (state) {
    const p = state.player;
    if (p.trainingPoints < 2) return { ok: false, msg: "Нужно 2 очка тренировок." };
    p.trainingPoints -= 2;
    p.fatigue = FS.clamp(p.fatigue - 18, 0, 100);
    p.form = FS.clamp(p.form + 2, 5, 99);
    return { ok: true, msg: "Отдых и восстановление." };
  };

  C.retire = function (state) {
    const p = state.player;
    p.retired = true;
    state.mode = "retired";
    state.seasonOver = true;
    const legend = {
      name: p.name, seasons: p.career.seasons.length,
      apps: p.career.apps, goals: p.career.goals, assists: p.career.assists,
      trophies: p.trophies.slice(), awards: p.awards.slice(),
      ntCaps: p.nt.caps, ntGoals: p.nt.goals,
      rating: p.career.ratingCount ? Math.round((p.career.ratingSum / p.career.ratingCount) * 100) / 100 : 0,
      ovr: p.ovr
    };
    state.legend = legend;
    FS.Social.event(state, "retire", {});
    return legend;
  };

  C.canRetire = function (state) {
    return C.ageOfSeason(state.player, state.seasonIdx) >= 33;
  };

  /* ---------- тренерская карьера ---------- */
  C.startCoach = function (state, clubId) {
    const club = FS.CLUBS[clubId];
    if (!club) return false;
    C.ensureDivisions(state, state.seasonIdx + 1);
    const div = state.world.divisions[club.leagueId];
    let tier = 1;
    if (div && div["2"].indexOf(club.id) !== -1) tier = 2;
    else if (div && div["1"].indexOf(club.id) !== -1) tier = 1;
    state.mode = "coach";
    state.coach = {
      clubId: clubId, tier: tier, seasonIdx: state.seasonIdx + 1,
      contractUntil: FS.seasonYear(state.seasonIdx) + 3,
      history: [], reputation: 50, trophies: [],
      tactics: { formation: "4-3-3", style: "balanced", mentality: "balanced", pressing: "medium" },
      morale: 62, fanSentiment: 55, pressSeason: -1
    };
    C.addNews(state, "Новая карьера: " + state.player.name + " назначен главным тренером " + club.name + ".", "coach");
    FS.Social.event(state, "coach", { club: club.name });
    return true;
  };

  C.tacticsBonus = function (coach) {
    const t = coach.tactics || {};
    let b = 0;
    if (t.formation === "4-3-3") b += 0.5;
    else if (t.formation === "4-2-3-1") b += 0.6;
    else if (t.formation === "4-4-2") b += 0.3;
    else if (t.formation === "3-5-2") b += 0.4;
    else if (t.formation === "5-3-2") b -= 0.2;
    if (t.style === "possession") b += 0.5;
    else if (t.style === "counter") b += 0.4;
    else if (t.style === "press") b += 0.3;
    else if (t.style === "direct") b += 0.2;
    if (t.mentality === "attacking") b += 0.7;
    else if (t.mentality === "defensive") b += 0.2;
    if (t.pressing === "high") b += 0.3;
    else if (t.pressing === "low") b -= 0.1;
    b += ((coach.morale || 60) - 60) / 25;
    b += ((coach.fanSentiment || 50) - 50) / 50;
    return FS.clamp(b, -2.5, 2.5);
  };

  C.setCoachTactics = function (state, tactics) {
    if (!state.coach) return false;
    state.coach.tactics = Object.assign({}, state.coach.tactics || {}, tactics || {});
    C.addNews(state, "Тренерский штаб обновил тактические установки: " + state.coach.tactics.formation + ", " + state.coach.tactics.style + ".", "coach");
    return true;
  };

  C.pressQuestion = function (state) {
    const idx = state.coach ? state.coach.seasonIdx : state.seasonIdx;
    const list = FS.PRESS_QUESTIONS || [];
    if (!list.length) return null;
    const rnd = FS.rng((state.seed || 1) + ":press:" + idx);
    return list[Math.floor(rnd() * list.length)];
  };

  C.answerPress = function (state, optionIndex) {
    const coach = state.coach;
    if (!coach) return null;
    const q = C.pressQuestion(state);
    if (!q || !q.options[optionIndex]) return null;
    const o = q.options[optionIndex];
    coach.morale = FS.clamp((coach.morale || 60) + (o.morale || 0), 1, 99);
    coach.reputation = FS.clamp((coach.reputation || 50) + (o.rep || 0), 1, 99);
    coach.fanSentiment = FS.clamp((coach.fanSentiment || 55) + (o.fans || 0), 1, 99);
    coach.pressSeason = coach.seasonIdx;
    C.addNews(state, 'Пресс-конференция: "' + o.text + '".', "coach");
    return { question: q.q, answer: o.text, morale: coach.morale, reputation: coach.reputation, fans: coach.fanSentiment };
  };

  C.simCoachSeason = function (state) {
    const coach = state.coach;
    if (!coach) return null;
    const idx = coach.seasonIdx;
    const club = FS.CLUBS[coach.clubId];
    const league = FS.leagueById[club.leagueId];
    if (!league) return null;
    C.ensureDivisions(state, idx);
    const div = state.world.divisions[league.id];
    const tier = coach.tier || (div && div["2"].indexOf(club.id) !== -1 ? 2 : 1);
    const teams = div ? div[String(tier)] : FS.clubsOfLeague(league.id, idx).map(function (c) { return c.id; });
    const struct = FS.League.structure(league.id, idx, state.seed || 1, teams);
    const ratings = FS.League.ratings(league.id, idx, null, teams);
    ratings[coach.clubId] = FS.clamp((ratings[coach.clubId] || 65) + C.tacticsBonus(coach), 40, 96);
    const results = FS.League.simulateAll(struct, FS.rng((state.seed || 1) + ":coach:" + idx + ":" + coach.clubId), ratings);
    const table = FS.League.table(struct, results, null);
    const pos = table.findIndex(function (r) { return r.clubId === coach.clubId; }) + 1;
    const expected = Math.max(1, Math.round(table.length - (club.base - league.strength + 20) * 0.25));
    let note = "";
    let sacked = false;
    if (pos <= Math.max(1, Math.round(table.length * 0.15))) note = "Борьба за титул";
    else if (pos <= Math.round(table.length * 0.5)) note = "Крепкий сезон";
    else note = "Ниже ожиданий";
    if (pos > Math.round(table.length * 0.8) && coach.reputation < 55) {
      sacked = true; note = "Контракт расторгнут";
    }
    coach.history.unshift({
      season: FS.seasonLabel(idx), clubId: coach.clubId, tier: tier, position: pos,
      pts: table[pos - 1] ? table[pos - 1].pts : 0, note: note, sacked: sacked
    });
    coach.reputation = FS.clamp(coach.reputation + (pos <= 4 ? 6 : pos <= 8 ? 2 : -3), 1, 99);
    coach.morale = FS.clamp((coach.morale || 60) + (pos <= 3 ? 8 : pos <= 8 ? 2 : -8), 1, 99);
    coach.fanSentiment = FS.clamp((coach.fanSentiment || 55) + (pos <= 3 ? 10 : pos <= 8 ? 3 : -10), 1, 99);
    const summary = {
      season: FS.seasonLabel(idx), club: club.name, league: FS.divisionName(league.id, tier), tier: tier,
      position: pos, teams: table.length, pts: table[pos - 1] ? table[pos - 1].pts : 0,
      note: note, sacked: sacked, top: table.slice(0, 5)
    };
    if (sacked) {
      coach.clubId = null;
      C.addNews(state, "Тренер уволен из " + club.name + ".", "coach");
    }
    coach.seasonIdx = idx + 1;
    coach.contractUntil = Math.max(coach.contractUntil, FS.seasonYear(idx) + 1);
    return summary;
  };

  C.coachClubList = function (state) {
    const idx = state.coach ? state.coach.seasonIdx : state.seasonIdx;
    const out = [];
    FS.LEAGUES.forEach(function (l) {
      const div = state.world && state.world.divisions && state.world.divisions[l.id];
      const entries = div
        ? (div["1"] || []).map(function (id) { return { id: id, tier: 1 }; }).concat((div["2"] || []).map(function (id) { return { id: id, tier: 2 }; }))
        : FS.clubsOfLeague(l.id, idx).map(function (c) { return { id: c.id, tier: 1 }; });
      entries.forEach(function (entry) {
        const c = FS.CLUBS[entry.id];
        if (!c) return;
        out.push({ id: c.id, name: c.name, league: FS.divisionName(l.id, entry.tier), leagueId: l.id, base: c.base, tier: entry.tier });
      });
    });
    return out.sort(function (a, b) { return b.base - a.base; });
  };
})(window.FS = window.FS || {});
