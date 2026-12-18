/* FOOTBALL SIM — лиговый движок: календарь, результаты, таблицы */

(function (FS) {
  "use strict";

  FS.League = {};

  FS.League.createFixtures = function (teams, rnd) {
    let list = teams.slice();
    if (list.length % 2 === 1) list.push(null);
    const n = list.length;
    const rounds = n - 1;
    const half = n / 2;
    const arr = FS.shuffle(list, rnd);
    const out = [];
    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < half; i++) {
        const a = arr[i], b = arr[n - 1 - i];
        if (a && b) {
          const swap = (r + i) % 2 === 1;
          out.push({ round: r, home: swap ? b : a, away: swap ? a : b });
        }
      }
      arr.splice(1, 0, arr.pop());
    }
    const first = out.slice();
    first.forEach(function (f) {
      out.push({ round: f.round + rounds, home: f.away, away: f.home });
    });
    return out;
  };

  FS.League.structure = function (leagueId, seasonIdx, seed, teams) {
    const clubs = teams && teams.length ? teams.slice() : FS.clubsOfLeague(leagueId, seasonIdx).map(function (c) { return c.id; });
    if (clubs.length % 2 === 1) clubs.pop();
    const rnd = FS.rng((seed || 1) + ":" + leagueId + ":" + seasonIdx);
    const fixtures = FS.League.createFixtures(clubs, rnd);
    let maxRound = 0;
    fixtures.forEach(function (f) { if (f.round > maxRound) maxRound = f.round; });
    return {
      leagueId: leagueId, seasonIdx: seasonIdx, teams: clubs,
      fixtures: fixtures, rounds: maxRound + 1
    };
  };

  FS.League.ratings = function (leagueId, seasonIdx, extraMap, teams) {
    const map = {};
    const ids = teams && teams.length ? teams.slice() : FS.clubsOfLeague(leagueId, seasonIdx).map(function (c) { return c.id; });
    ids.forEach(function (id) {
      map[id] = FS.teamRating(id, seasonIdx, extraMap && extraMap[id]);
    });
    return map;
  };

  FS.League.simulateRound = function (structure, results, round, rnd, ratings) {
    structure.fixtures.forEach(function (f, i) {
      if (f.round !== round) return;
      if (results[i]) return;
      const rh = ratings[f.home] != null ? ratings[f.home] : 65;
      const ra = ratings[f.away] != null ? ratings[f.away] : 65;
      results[i] = FS.Match.quick(rh, ra, rnd);
    });
  };

  FS.League.simulateAll = function (structure, rnd, ratings) {
    const results = new Array(structure.fixtures.length).fill(null);
    for (let r = 0; r < structure.rounds; r++) {
      FS.League.simulateRound(structure, results, r, rnd, ratings);
    }
    return results;
  };

  FS.League.table = function (structure, results, maxRound, clubMeta) {
    const rows = {};
    structure.teams.forEach(function (id) {
      rows[id] = { clubId: id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] };
    });
    const limit = maxRound == null ? Infinity : maxRound;
    structure.fixtures.forEach(function (f, i) {
      if (f.round > limit) return;
      const res = results[i];
      if (!res) return;
      const h = rows[f.home], a = rows[f.away];
      if (!h || !a) return;
      const hg = res[0], ag = res[1];
      h.p++; a.p++;
      h.gf += hg; h.ga += ag;
      a.gf += ag; a.ga += hg;
      if (hg > ag) { h.w++; h.pts += 3; a.l++; h.form.push("W"); a.form.push("L"); }
      else if (hg < ag) { a.w++; a.pts += 3; h.l++; h.form.push("L"); a.form.push("W"); }
      else { h.d++; a.d++; h.pts++; a.pts++; h.form.push("D"); a.form.push("D"); }
    });
    const list = Object.keys(rows).map(function (k) {
      const r = rows[k];
      r.gd = r.gf - r.ga;
      if (clubMeta && clubMeta[r.clubId]) r.meta = clubMeta[r.clubId];
      return r;
    });
    list.sort(function (a, b) {
      return b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || b.w - a.w ||
        FS.clubName(a.clubId).localeCompare(FS.clubName(b.clubId), "ru");
    });
    list.forEach(function (r, i) { r.pos = i + 1; });
    return list;
  };

  FS.League.zoneOf = function (pos, total, league, tier) {
    if (!league) return "";
    if (tier === 2) {
      const prom = Math.max(1, league.rel || 1);
      if (pos <= prom) return "zone-pro";
      if (pos > total - 1) return "zone-rel";
      return "";
    }
    if (pos <= league.ucl) return "zone-cl";
    if (pos <= league.ucl + league.uel) return "zone-el";
    if (pos <= league.ucl + league.uel + league.uecl) return "zone-conf";
    if (league.rel > 0 && pos > total - league.rel) return "zone-rel";
    return "";
  };

  FS.League.champion = function (structure, results) {
    const table = FS.League.table(structure, results, null);
    return table.length ? table[0].clubId : null;
  };

  FS.League.topScorers = function (structure, results, seasonIdx, rnd) {
    // Оценка бомбардиров: реальные форварды клубов лиги, голы распределяются
    // пропорционально силе клуба и рейтингу игрока.
    const scorers = [];
    const table = FS.League.table(structure, results, null);
    const posMap = {};
    table.forEach(function (r) { posMap[r.clubId] = r; });
    structure.teams.forEach(function (clubId) {
      const row = posMap[clubId];
      if (!row) return;
      const squad = FS.squadPlayers(clubId, seasonIdx).filter(function (p) {
        return FS.positionGroup(p.pos) === "FW" || p.pos === "ЦАП" || p.pos === "ЦП";
      }).slice(0, 4);
      const baseGoals = row.gf;
      squad.forEach(function (p, i) {
        const share = i === 0 ? 0.34 : i === 1 ? 0.19 : i === 2 ? 0.11 : 0.06;
        const goals = Math.round(baseGoals * share * (0.85 + rnd() * 0.3));
        if (goals > 0) scorers.push({ playerId: p.id, name: p.name, clubId: clubId, goals: goals, ovr: p.ovr[seasonIdx] });
      });
    });
    scorers.sort(function (a, b) { return b.goals - a.goals; });
    return scorers;
  };
})(window.FS = window.FS || {});
