/* FOOTBALL SIM — еврокубки и международные турниры.
   Клубные турниры: групповой этап (8 групп по 4) либо общий этап УЕФА (36 команд)
   с сезона 2024/25; плей-офф — один матч (упрощение относительно двухраундовых пар).
   Международные: группы + плей-офф. Результаты зависят от реальных составов и рейтингов. */

(function (FS) {
  "use strict";
  const T = FS.Tournament = {};

  function strength(tour, id) {
    return tour.kind === "club" ? FS.teamRating(id, tour.seasonIdx) : FS.nationRating(id, tour.seasonIdx);
  }
  function rndFor(tour, tag) {
    return FS.rng((tour.seed || 1) + ":" + tour.comp + ":" + tour.seasonIdx + ":" + tag);
  }
  function stageName(nTies) {
    return nTies === 8 ? "r16" : nTies === 4 ? "qf" : nTies === 2 ? "sf" : "final";
  }
  T.stageLabel = function (s) {
    return { group: "Групповой этап", league: "Общий этап", r16: "1/8 финала", qf: "1/4 финала", sf: "1/2 финала", final: "Финал" }[s] || s;
  };

  function drawGroups(teams, nGroups, rnd) {
    const sorted = teams.slice().sort(function (a, b) { return (tourStrengthCache[b] || 0) - (tourStrengthCache[a] || 0); });
    const pots = [[], [], [], []];
    sorted.forEach(function (id, i) { pots[Math.floor(i / nGroups)].push(id); });
    pots.forEach(function (p) { FS.shuffle(p, rnd); });
    const groups = [];
    for (let g = 0; g < nGroups; g++) groups.push([]);
    for (let pot = 0; pot < 4; pot++) {
      for (let g = 0; g < nGroups; g++) {
        const id = pots[pot][g];
        if (id) groups[g].push(id);
      }
    }
    return groups;
  }

  /* кэш силы только на время жеребьёвки */
  let tourStrengthCache = {};
  T.create = function (kind, compId, seasonIdx, teams, seed, userTeam) {
    const year = FS.seasonYear(seasonIdx);
    const swiss = compId === "ucl" && year >= FS.UCL_SWISS_FROM;
    const tour = {
      comp: compId, kind: kind, seasonIdx: seasonIdx, teams: teams.slice(),
      seed: seed || 1, userTeam: userTeam || null,
      format: swiss ? "swiss" : "groups", groups: [], fixtures: [],
      knockout: null, champion: null, runnerUp: null
    };
    tourStrengthCache = {};
    teams.forEach(function (id) { tourStrengthCache[id] = strength(tour, id); });
    const rnd = rndFor(tour, "draw");

    if (swiss) {
      const struct = FS.League.createFixtures(FS.shuffle(teams, rnd), rnd);
      struct.forEach(function (f) {
        if (f.round < 8) tour.fixtures.push({ stage: "league", round: f.round, group: -1, home: f.home, away: f.away, result: null });
      });
      tour.rounds = 8;
    } else {
      const nGroups = Math.max(2, Math.floor(teams.length / 4));
      tour.groups = drawGroups(teams, nGroups, rnd);
      tour.groups.forEach(function (grp, g) {
        const fx = FS.League.createFixtures(grp, rndOf(rnd)).filter(function (f) {
          return f.round < Math.max(1, grp.length - 1); // один круг
        });
        fx.forEach(function (f) {
          tour.fixtures.push({ stage: "group", round: f.round, group: g, home: f.home, away: f.away, result: null });
        });
      });
      tour.rounds = tour.fixtures.reduce(function (m, f) { return Math.max(m, f.round + 1); }, 1);
    }
    function rndOf(r) {
      // отдельный детерминированный поток на группу
      return FS.rng((tour.seed || 1) + ":grp:" + tour.comp + ":" + tour.seasonIdx + ":" + tour.fixtures.length);
    }
    return tour;
  };

  function fixturesOfRound(tour, round) {
    return tour.fixtures.filter(function (f) { return f.round === round && !f.result; });
  }
  function userFixtureInRound(tour, round) {
    return tour.fixtures.find(function (f) {
      return f.round === round && !f.result && (f.home === tour.userTeam || f.away === tour.userTeam);
    });
  }

  function simulateFixture(tour, f, rnd, neutral) {
    if (f.result) return;
    const rh = strength(tour, f.home), ra = strength(tour, f.away);
    f.result = FS.Match.quick(rh, ra, rnd, { neutral: !!neutral });
  }

  function simulateRound(tour, round) {
    const rnd = rndFor(tour, "round" + round);
    tour.fixtures.forEach(function (f) {
      if (f.round === round && !f.result) simulateFixture(tour, f, rnd, false);
    });
  }

  function tableOfFixtures(tour, fixtures, teams) {
    const rows = {};
    teams.forEach(function (id) { rows[id] = { clubId: id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0 }; });
    fixtures.forEach(function (f) {
      if (!f.result) return;
      const h = rows[f.home], a = rows[f.away];
      if (!h || !a) return;
      const hg = f.result[0], ag = f.result[1];
      h.p++; a.p++; h.gf += hg; h.ga += ag; a.gf += ag; a.ga += hg;
      if (hg > ag) { h.w++; h.pts += 3; a.l++; }
      else if (hg < ag) { a.w++; a.pts += 3; h.l++; }
      else { h.d++; a.d++; h.pts++; a.pts++; }
    });
    const list = Object.keys(rows).map(function (k) { const r = rows[k]; r.gd = r.gf - r.ga; return r; });
    list.sort(function (a, b) {
      return b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || FS.clubName(a.clubId).localeCompare(FS.clubName(b.clubId), "ru");
    });
    list.forEach(function (r, i) { r.pos = i + 1; });
    return list;
  }

  T.groupTable = function (tour, g) {
    return tableOfFixtures(tour, tour.fixtures.filter(function (f) { return f.group === g; }), tour.groups[g] || []);
  };
  T.leagueTable = function (tour) {
    return tableOfFixtures(tour, tour.fixtures, tour.teams);
  };

  function groupStageDone(tour) {
    return tour.fixtures.every(function (f) { return !!f.result; });
  }

  function qualifiers(tour) {
    if (tour.format === "swiss") {
      return T.leagueTable(tour).slice(0, 16).map(function (r) { return r.clubId; });
    }
    const firsts = [], seconds = [];
    tour.groups.forEach(function (grp, g) {
      const table = T.groupTable(tour, g);
      if (table[0]) firsts.push(table[0]);
      if (table[1]) seconds.push(table[1]);
    });
    firsts.sort(function (a, b) { return b.pts - a.pts || b.gd - a.gd || b.gf - a.gf; });
    seconds.sort(function (a, b) { return b.pts - a.pts || b.gd - a.gd || b.gf - a.gf; });
    const out = firsts.map(function (r) { return r.clubId; })
      .concat(seconds.map(function (r) { return r.clubId; }));
    return out;
  }

  function simTie(tour, tie, rnd, neutral) {
    if (tie.winner) return;
    const rh = strength(tour, tie.home), ra = strength(tour, tie.away);
    const q = FS.Match.quick(rh, ra, rnd, { neutral: !!neutral, cup: true });
    let hg = q[0], ag = q[1];
    let pens = null;
    if (hg === ag) {
      const etH = FS.poisson(0.38, rnd), etA = FS.poisson(0.38, rnd);
      hg += Math.min(2, etH); ag += Math.min(2, etA);
      if (hg === ag) {
        pens = FS.Match.shootout(rh, ra, rnd);
        tie.winner = pens[0] > pens[1] ? tie.home : tie.away;
      }
    }
    tie.result = [hg, ag];
    tie.pens = pens;
    if (!tie.winner) tie.winner = hg > ag ? tie.home : tie.away;
  }

  function buildKnockout(tour) {
    if (tour.knockout) return tour.knockout;
    const quals = qualifiers(tour).filter(Boolean);
    if (quals.length < 2) { tour.champion = quals[0] || tour.teams[0]; return null; }
    const ties = [];
    const n = quals.length % 2 ? quals.length - 1 : quals.length;
    for (let i = 0; i < n / 2; i++) {
      ties.push({ home: quals[i], away: quals[n - 1 - i], result: null, pens: null, winner: null });
    }
    const stage = stageName(ties.length);
    tour.knockout = { stage: stage, ties: ties, rounds: [] };
    const rnd = rndFor(tour, "ko-" + stage);
    ties.forEach(function (tie) {
      if (tour.userTeam && (tie.home === tour.userTeam || tie.away === tour.userTeam)) return;
      simTie(tour, tie, rnd, stage === "final");
    });
    return tour.knockout;
  }

  function finishStageIfReady(tour) {
    const ko = tour.knockout;
    if (!ko) return;
    if (!ko.ties.every(function (t) { return !!t.winner; })) return;
    if (ko.stage === "final") {
      tour.champion = ko.ties[0].winner;
      tour.runnerUp = ko.ties[0].winner === ko.ties[0].home ? ko.ties[0].away : ko.ties[0].home;
      return;
    }
    if (tour.userTeam && !ko.ties.some(function (t) { return t.winner === tour.userTeam; })) {
      // Пользователь выбыл — доигрываем турнир без него
      completeFrom(tour);
      return;
    }
    const winners = ko.ties.map(function (t) { return t.winner; });
    const nextTies = [];
    for (let i = 0; i < winners.length; i += 2) {
      if (winners[i] && winners[i + 1]) nextTies.push({ home: winners[i], away: winners[i + 1], result: null, pens: null, winner: null });
    }
    const stage = stageName(nextTies.length);
    tour.knockout = { stage: stage, ties: nextTies, previous: ko };
    const rnd = rndFor(tour, "ko-" + stage + "-" + nextTies.length);
    nextTies.forEach(function (tie) {
      if (tour.userTeam && (tie.home === tour.userTeam || tie.away === tour.userTeam)) return;
      simTie(tour, tie, rnd, stage === "final");
    });
    finishStageIfReady(tour);
  }

  function completeFrom(tour) {
    // пользователь выбыл — доигрываем турнир полностью
    return T.complete(tour);
  }
  T.complete = function (tour) {
    if (tour.champion) return tour.champion;
    for (let r = 0; r < tour.rounds; r++) simulateRound(tour, r);
    if (!tour.knockout) buildKnockout(tour);
    let guard = 0;
    while (!tour.champion && guard++ < 20) {
      if (!tour.knockout) break;
      const rnd = rndFor(tour, "finish" + guard);
      tour.knockout.ties.forEach(function (tie) { if (!tie.winner) simTie(tour, tie, rnd, tour.knockout.stage === "final"); });
      if (tour.knockout.stage === "final") {
        tour.champion = tour.knockout.ties[0].winner;
        tour.runnerUp = tour.knockout.ties[0].winner === tour.knockout.ties[0].home ? tour.knockout.ties[0].away : tour.knockout.ties[0].home;
        break;
      }
      const winners = tour.knockout.ties.map(function (t) { return t.winner; });
      const nextTies = [];
      for (let i = 0; i < winners.length; i += 2) if (winners[i] && winners[i + 1]) nextTies.push({ home: winners[i], away: winners[i + 1], result: null, pens: null, winner: null });
      const stage = stageName(nextTies.length);
      tour.knockout = { stage: stage, ties: nextTies, previous: tour.knockout };
      const rnd2 = rndFor(tour, "finish" + guard + stage);
      nextTies.forEach(function (tie) {
        if (tour.userTeam && (tie.home === tour.userTeam || tie.away === tour.userTeam)) {
          simTie(tour, tie, rnd2, stage === "final");
        } else simTie(tour, tie, rnd2, stage === "final");
      });
    }
    return tour.champion;
  };

  /* Следующий матч пользователя или null. Может доиграть раунды без пользователя. */
  T.userFixture = function (tour) {
    if (!tour.userTeam || tour.champion) return null;
    if (!tour.knockout) {
      for (let r = 0; r < tour.rounds; r++) {
        const uf = userFixtureInRound(tour, r);
        if (uf) return { kind: "group", round: r, fixture: uf, stage: tour.format === "swiss" ? "league" : "group" };
        if (fixturesOfRound(tour, r).length) simulateRound(tour, r);
      }
      if (!tour.knockout) buildKnockout(tour);
    }
    let guard = 0;
    while (tour.knockout && guard++ < 8) {
      const ko = tour.knockout;
      const tie = ko.ties.find(function (t) {
        return !t.winner && (t.home === tour.userTeam || t.away === tour.userTeam);
      });
      if (tie) return { kind: "ko", stage: ko.stage, tie: tie, fixture: null };
      if (!ko.ties.every(function (t) { return !!t.winner; })) return null;
      finishStageIfReady(tour);
      if (tour.champion) return null;
      if (tour.knockout === ko) break;
    }
    return null;
  };

  T.recordUserResult = function (tour, ref, hg, ag, pens) {
    if (!ref || !tour) return;
    if (ref.kind === "group" && ref.fixture) {
      ref.fixture.result = [hg, ag];
      const rnd = rndFor(tour, "round" + ref.round);
      tour.fixtures.forEach(function (f) {
        if (f.round === ref.round && !f.result) simulateFixture(tour, f, rnd, false);
      });
      if (groupStageDone(tour)) buildKnockout(tour);
    } else if (ref.kind === "ko" && ref.tie) {
      const tie = ref.tie;
      tie.result = [hg, ag];
      tie.pens = pens || null;
      if (hg > ag) tie.winner = tie.home;
      else if (ag > hg) tie.winner = tie.away;
      else if (pens) tie.winner = pens[0] > pens[1] ? tie.home : tie.away;
      else {
        const p = FS.Match.shootout(strength(tour, tie.home), strength(tour, tie.away), rndFor(tour, "pens:" + tie.home));
        tie.pens = p;
        tie.winner = p[0] > p[1] ? tie.home : tie.away;
      }
      const ko = tour.knockout;
      const rnd = rndFor(tour, "ko-" + ko.stage);
      ko.ties.forEach(function (t) { if (!t.winner) simTie(tour, t, rnd, ko.stage === "final"); });
      finishStageIfReady(tour);
    }
  };

  T.isUserInFixture = function (tour, fixture) {
    return !!(tour.userTeam && fixture && (fixture.home === tour.userTeam || fixture.away === tour.userTeam));
  };

  /* ---------- квалификация ---------- */
  T.leagueOrder = function (state, leagueId, seasonIdx) {
    const div = state.world && state.world.divisions && state.world.divisions[leagueId];
    const topTeams = div ? div["1"] : null;
    if (seasonIdx < 0) {
      const list = topTeams ? topTeams.map(function (id) { return FS.CLUBS[id]; }).filter(Boolean) : FS.clubsOfLeague(leagueId, 0);
      return list.slice().sort(function (a, b) { return b.base - a.base; }).map(function (c) { return c.id; });
    }
    const lt = state.world && state.world.lastTables && state.world.lastTables[leagueId];
    if (lt && lt.seasonIdx === seasonIdx && lt.order && lt.order.length) return lt.order.slice();
    const struct = FS.League.structure(leagueId, seasonIdx, state.seed || 1, topTeams || undefined);
    const ratings = FS.League.ratings(leagueId, seasonIdx, null, topTeams || undefined);
    const results = FS.League.simulateAll(struct, FS.rng((state.seed || 1) + ":ai:" + leagueId + ":" + seasonIdx), ratings);
    return FS.League.table(struct, results, null).map(function (r) { return r.clubId; });
  };

  T.pickEuropean = function (state, seasonIdx, compId, excluded) {
    excluded = excluded || {};
    const year = FS.seasonYear(seasonIdx);
    const size = compId === "ucl" ? (year >= FS.UCL_SWISS_FROM ? 36 : 32) : 32;
    const prev = seasonIdx - 1;
    const entries = [];
    const euroLeagues = FS.LEAGUES.filter(function (l) { return l.ucl > 0; });
    euroLeagues.forEach(function (l) {
      const order = T.leagueOrder(state, l.id, prev);
      const take = compId === "ucl" ? l.ucl : compId === "uel" ? l.uel : l.uecl;
      let start = compId === "ucl" ? 0 : compId === "uel" ? l.ucl : l.ucl + l.uel;
      for (let i = 0; i < take; i++) {
        const id = order[start + i];
        if (id && !excluded[id] && FS.clubExists(id, seasonIdx)) {
          entries.push({ id: id, pos: start + i, league: l.id, strength: FS.teamRating(id, seasonIdx) });
        }
      }
    });
    // добор лучшими клубами Европы, не попавшими в список
    const picked = {};
    entries.forEach(function (e) { picked[e.id] = true; });
    const pool = [];
    euroLeagues.forEach(function (l) {
      const div = state.world && state.world.divisions && state.world.divisions[l.id];
      const list = div ? (div["1"] || []).map(function (id) { return FS.CLUBS[id]; }).filter(Boolean) : FS.clubsOfLeague(l.id, seasonIdx);
      list.forEach(function (c) {
        if (!excluded[c.id] && !picked[c.id]) pool.push({ id: c.id, pos: 99, league: l.id, strength: FS.teamRating(c.id, seasonIdx) });
      });
    });
    pool.sort(function (a, b) { return b.strength - a.strength; });
    entries.forEach(function (e) { e.score = e.strength * 1.0 + Math.max(0, 8 - e.pos) * 1.1; });
    pool.forEach(function (e) { e.score = e.strength * 0.96; });
    const all = entries.concat(pool).sort(function (a, b) { return b.score - a.score; });
    const out = [];
    const seen = {};
    all.forEach(function (e) {
      if (out.length >= size) return;
      if (seen[e.id] || excluded[e.id]) return;
      seen[e.id] = true;
      out.push(e.id);
    });
    return out;
  };

  T.winProbability = function (compId, seasonIdx, teams, userTeam, runs) {
    runs = runs || 100;
    if (!teams || teams.length < 4) return 0;
    let wins = 0;
    for (let i = 0; i < runs; i++) {
      const tour = T.create("club", compId, seasonIdx, teams, (seasonIdx + 1) * 6151 + i * 99991, userTeam);
      T.complete(tour);
      if (tour.champion === userTeam) wins++;
    }
    return wins / runs;
  };

  T.intlTeams = function (compId, seasonIdx) {
    const year = FS.seasonYear(seasonIdx);
    const all = Object.keys(FS.NATIONS).filter(function (n) { return FS.nationSquad(n, seasonIdx).length >= 1; });
    const uefa = { ARG: 0, BRA: 0, URU: 0, COL: 0, CHI: 0, ECU: 0, PAR: 0, PER: 0, MEX: 0, USA: 0, CAN: 0, JAM: 0, CRC: 0, JPN: 0, KOR: 0, AUS: 0, IRN: 0, KSA: 0, UAE: 0, QAT: 0, GEO: 0, MAR: 0, ALG: 0, SEN: 0, GHA: 0, CIV: 0, CMR: 0, GUI: 0, MLI: 0, NGA: 0, EGY: 0, RSA: 0, TUN: 0, ANG: 0, ZAM: 0, GAB: 0, BFA: 0, COD: 0, CPV: 0 };
    let pool = all.slice();
    if (compId === "euro" || compId === "nl") pool = pool.filter(function (n) { return !uefa[n]; });
    const sorted = pool.sort(function (a, b) { return FS.nationRating(b, seasonIdx) - FS.nationRating(a, seasonIdx); });
    const size = compId === "wc" ? 32 : compId === "euro" ? 16 : 16;
    return sorted.slice(0, size);
  };
})(window.FS = window.FS || {});
