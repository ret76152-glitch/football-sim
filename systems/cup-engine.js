/* FOOTBALL SIM — национальные кубки: сетка, матчи, шансы на трофей */

(function (FS) {
  "use strict";
  const C = FS.Cup = {};

  C.nameFor = function (leagueId) { return FS.cupNameFor ? FS.cupNameFor(leagueId) : "Национальный кубок"; };

  function roundName(nTies) {
    if (nTies >= 16) return "1/16 финала";
    if (nTies === 8) return "1/8 финала";
    if (nTies === 4) return "1/4 финала";
    if (nTies === 2) return "1/2 финала";
    return "Финал";
  }
  C.roundLabel = roundName;

  function rndOf(cup, tag) {
    return FS.rng((cup.seed || 1) + ":cup:" + cup.seasonIdx + ":" + cup.currentRound + ":" + tag);
  }

  C.create = function (leagueId, seasonIdx, teams, seed, userClub) {
    const rnd = FS.rng((seed || 1) + ":cupdraw:" + leagueId + ":" + seasonIdx);
    const list = FS.shuffle(teams.slice(), rnd);
    let size = 1;
    while (size < list.length) size *= 2;
    const byes = size - list.length;
    const shuffled = FS.shuffle(list, rnd);
    const byeTeams = shuffled.slice(0, byes);
    const playing = shuffled.slice(byes);
    const ties = [];
    for (let i = 0; i < playing.length; i += 2) {
      if (playing[i] && playing[i + 1]) {
        ties.push({ home: playing[i], away: playing[i + 1], result: null, pens: null, winner: null });
      }
    }
    byeTeams.forEach(function (id) {
      ties.push({ home: id, away: null, result: null, pens: null, winner: id });
    });
    const ordered = FS.shuffle(ties, rnd);
    return {
      comp: "cup", name: C.nameFor(leagueId), leagueId: leagueId, seasonIdx: seasonIdx,
      teams: list, userClub: userClub || null, seed: seed || 1,
      totalRounds: Math.round(Math.log(size) / Math.log(2)),
      currentRound: 0, rounds: [{ name: roundName(ordered.length), ties: ordered }],
      champion: null, runnerUp: null
    };
  };

  function simTie(cup, tie, rnd, neutral) {
    if (tie.winner) return;
    const rh = FS.teamRating(tie.home, cup.seasonIdx);
    const ra = FS.teamRating(tie.away, cup.seasonIdx);
    const q = FS.Match.quick(rh, ra, rnd, { neutral: !!neutral, cup: true });
    let hg = q[0], ag = q[1];
    let pens = null;
    if (hg === ag) {
      const eh = FS.poisson(0.33, rnd), ea = FS.poisson(0.33, rnd);
      hg += Math.min(2, eh); ag += Math.min(2, ea);
      if (hg === ag) {
        pens = FS.Match.shootout(rh, ra, rnd);
      }
    }
    tie.result = [hg, ag];
    tie.pens = pens;
    if (hg > ag) tie.winner = tie.home;
    else if (ag > hg) tie.winner = tie.away;
    else if (pens) tie.winner = pens[0] > pens[1] ? tie.home : tie.away;
    else tie.winner = mathOdd(cup, tie) ? tie.home : tie.away;
  }
  function mathOdd(cup, tie) {
    const r = FS.rng((cup.seed || 1) + ":pen:" + tie.home + ":" + tie.away);
    return r() < 0.5;
  }

  C.advance = function (cup) {
    if (cup.champion) return false;
    const r = cup.rounds[cup.currentRound];
    if (!r || !r.ties.every(function (t) { return !!t.winner; })) return false;
    if (r.ties.length === 1) {
      cup.champion = r.ties[0].winner;
      cup.runnerUp = r.ties[0].winner === r.ties[0].home ? r.ties[0].away : r.ties[0].home;
      return false;
    }
    const winners = r.ties.map(function (t) { return t.winner; });
    const next = [];
    for (let i = 0; i < winners.length; i += 2) {
      if (winners[i] && winners[i + 1]) {
        next.push({ home: winners[i], away: winners[i + 1], result: null, pens: null, winner: null });
      }
    }
    cup.rounds.push({ name: roundName(next.length), ties: next });
    cup.currentRound++;
    return true;
  };

  /* Подготовить текущий раунд: сыграть все матчи, кроме незавершённого матча пользователя.
     Возвращает матч пользователя (tie) или null. Продвигает турнир, если раунд завершён. */
  C.prepareRound = function (cup) {
    if (!cup || cup.champion) return null;
    const r = cup.rounds[cup.currentRound];
    if (!r) return null;
    const rnd = rndOf(cup, "round");
    const neutral = cup.currentRound === cup.totalRounds - 1;
    r.ties.forEach(function (tie) {
      if (tie.winner) return;
      const isUser = cup.userClub && (tie.home === cup.userClub || tie.away === cup.userClub);
      if (isUser) return;
      simTie(cup, tie, rnd, neutral);
    });
    const userTie = r.ties.find(function (tie) {
      return !tie.winner && cup.userClub && (tie.home === cup.userClub || tie.away === cup.userClub);
    });
    if (userTie) return userTie;
    if (r.ties.every(function (t) { return !!t.winner; })) C.advance(cup);
    return null;
  };

  C.recordUserResult = function (cup, tie, hg, ag, pens) {
    if (!cup || !tie) return;
    tie.result = [hg, ag];
    tie.pens = pens || null;
    if (hg > ag) tie.winner = tie.home;
    else if (ag > hg) tie.winner = tie.away;
    else if (pens) tie.winner = pens[0] > pens[1] ? tie.home : tie.away;
    else {
      const p = FS.Match.shootout(FS.teamRating(tie.home, cup.seasonIdx), FS.teamRating(tie.away, cup.seasonIdx), rndOf(cup, "pens"));
      tie.pens = p;
      tie.winner = p[0] > p[1] ? tie.home : tie.away;
    }
    const r = cup.rounds[cup.currentRound];
    const rnd = rndOf(cup, "after");
    const neutral = cup.currentRound === cup.totalRounds - 1;
    r.ties.forEach(function (t) {
      if (!t.winner) simTie(cup, t, rnd, neutral);
    });
    if (r.ties.every(function (t) { return !!t.winner; })) C.advance(cup);
  };

  C.complete = function (cup) {
    if (!cup) return null;
    let guard = 0;
    while (!cup.champion && guard++ < 12) {
      const r = cup.rounds[cup.currentRound];
      if (!r) break;
      const rnd = rndOf(cup, "complete" + guard);
      const neutral = cup.currentRound === cup.totalRounds - 1;
      r.ties.forEach(function (tie) { if (!tie.winner) simTie(cup, tie, rnd, neutral); });
      if (r.ties.every(function (t) { return !!t.winner; })) C.advance(cup);
      else break;
    }
    return cup.champion;
  };

  C.currentTies = function (cup) {
    if (!cup || !cup.rounds[cup.currentRound]) return [];
    return cup.rounds[cup.currentRound].ties;
  };
  C.currentName = function (cup) {
    if (!cup) return "";
    if (cup.champion) return "Финал";
    const r = cup.rounds[cup.currentRound];
    return r ? r.name : "";
  };

  /* Монте-Карло: оценка шанса конкретного клуба выиграть кубок.
     Считается по силе клубов (FS.teamRating) с учётом домашнего поля и кубковых сюрпризов. */
  C.winProbability = function (leagueId, seasonIdx, userClub, teams, runs) {
    runs = runs || 150;
    if (!teams || teams.length < 2) return 0;
    let wins = 0;
    for (let i = 0; i < runs; i++) {
      const cup = C.create(leagueId, seasonIdx, teams, (seasonIdx + 1) * 7919 + i * 104729, userClub);
      C.complete(cup);
      if (cup.champion === userClub) wins++;
    }
    return wins / runs;
  };
})(window.FS = window.FS || {});
