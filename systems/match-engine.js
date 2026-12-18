/* FOOTBALL SIM — движок матча */

(function (FS) {
  "use strict";

  FS.Match = {};

  FS.Match.quick = function (ratingH, ratingA, rnd, opts) {
    opts = opts || {};
    const adv = opts.neutral ? 0 : 3;
    let rH = ratingH, rA = ratingA;
    if (opts.cup) {
      const gap = rH - rA;
      if (gap >= 6) rA += 1.6; else if (gap <= -6) rH += 1.6;
    }
    const lamH = FS.clamp(1.3 * Math.exp((rH - rA + adv) / 26), 0.2, 3.6);
    const lamA = FS.clamp(1.0 * Math.exp((rA - rH - adv * 0.4) / 26), 0.15, 3.2);
    return [FS.poisson(lamH, rnd), FS.poisson(lamA, rnd)];
  };

  function group(pos) { return FS.positionGroup(pos); }

  function goalWeight(pl) {
    if (!pl || pl.pos === "ВР") return 0;
    const g = group(pl.pos);
    let base = g === "FW" ? 3.2 : g === "MF" ? 1.15 : 0.32;
    if (pl.anon) base *= 0.8;
    const ovr = pl.ovr || 70;
    return base * Math.pow(ovr / 72, 1.5);
  }

  function assignPlayer(lineup, rnd, filter) {
    const pool = lineup.players.filter(function (pl) {
      return pl.pos !== "ВР" && (!filter || filter(pl));
    });
    if (!pool.length) return null;
    return FS.weightedPick(pool, goalWeight, rnd);
  }

  function displayName(pl, side) {
    if (!pl) return side === "home" ? "игрок хозяев" : "игрок гостей";
    if (pl.anon) return "игрок состава";
    return pl.name;
  }

  FS.Match.simulate = function (opts) {
    const home = opts.home, away = opts.away;
    const rnd = FS.rng(opts.seed == null ? Math.floor(Math.random() * 1e9) : opts.seed);
    const neutral = !!opts.neutral;
    const adv = neutral ? 0 : 3;

    let baseH = home.rating, baseA = away.rating;
    if (opts.cup) {
      const gap = baseH - baseA;
      if (gap >= 6) baseA += 1.6; else if (gap <= -6) baseH += 1.6;
    }
    const hAtt = baseH * 0.72 + home.lineup.attack * 0.28;
    const hDef = baseH * 0.72 + home.lineup.defense * 0.28;
    const aAtt = baseA * 0.72 + away.lineup.attack * 0.28;
    const aDef = baseA * 0.72 + away.lineup.defense * 0.28;

    let lamH = FS.clamp(1.3 * Math.exp((hAtt - aDef + adv) / 26), 0.18, 3.8);
    let lamA = FS.clamp(1.0 * Math.exp((aAtt - hDef - adv * 0.35) / 26), 0.14, 3.4);
    let hg = FS.poisson(lamH, rnd);
    let ag = FS.poisson(lamA, rnd);

    // Участие пользователя
    const userSide = opts.userSide || null; // "home" | "away"
    const userPl = userSide ? (userSide === "home" ? home : away).lineup.players.filter(function (p) { return p.isUser; })[0] : null;
    let userStarted = !!userPl;
    let subMinute = null;
    if (userSide && userPl && opts.userBench) {
      userStarted = false;
      if (rnd() < 0.72) subMinute = 55 + Math.floor(rnd() * 20);
    } else if (userSide && !userStarted && rnd() < 0.62) {
      subMinute = 58 + Math.floor(rnd() * 18);
    }

    const userOnPitch = function (minute) {
      if (!userPl) return false;
      if (userStarted) return minute <= 90;
      return subMinute != null && minute >= subMinute;
    };

    const events = [];
    const playerStats = {};
    function statOf(pl) {
      if (!pl) return null;
      const key = pl.playerId || pl.name || "anon";
      if (!playerStats[key]) playerStats[key] = { goals: 0, assists: 0, yellow: 0, red: 0 };
      return playerStats[key];
    }

    function assignGoal(side, lineup, minute) {
      const scorer = assignPlayer(lineup, rnd, function (pl) {
        if (side === userSide && pl.isUser) return userOnPitch(minute);
        return true;
      });
      const assist = rnd() < 0.7 ? assignPlayer(lineup, rnd, function (pl) {
        return pl !== scorer && (side !== userSide || !pl.isUser || userOnPitch(minute));
      }) : null;
      if (scorer && statOf(scorer)) statOf(scorer).goals++;
      if (assist && statOf(assist)) statOf(assist).assists++;
      const nm = displayName(scorer, side);
      const as = assist ? displayName(assist, side) : null;
      events.push({
        min: minute, type: "goal", side: side,
        icon: "⚽",
        text: "Гол! " + nm + (as ? " (передача: " + as + ")" : ""),
        playerId: scorer ? scorer.playerId : null,
        isUser: !!(scorer && scorer.isUser)
      });
    }

    let hScored = 0, aScored = 0;
    while (hScored < hg) { hScored++; assignGoal("home", home.lineup, 1 + Math.floor(rnd() * 92)); }
    while (aScored < ag) { aScored++; assignGoal("away", away.lineup, 1 + Math.floor(rnd() * 92)); }

    // Карточки / замены / VAR / травмы
    const nY = 1 + Math.floor(rnd() * 4);
    for (let i = 0; i < nY; i++) {
      const side = rnd() < 0.5 ? "home" : "away";
      const ln = side === "home" ? home.lineup : away.lineup;
      const pl = assignPlayer(ln, rnd, function (x) { return x.pos !== "ВР"; });
      if (!pl) continue;
      if (statOf(pl)) statOf(pl).yellow++;
      events.push({
        min: 10 + Math.floor(rnd() * 80), type: "yellow", side: side, icon: "🟨",
        text: "Жёлтая карточка: " + displayName(pl, side),
        playerId: pl.playerId, isUser: !!pl.isUser
      });
    }
    if (rnd() < 0.045) {
      const side = rnd() < 0.5 ? "home" : "away";
      const ln = side === "home" ? home.lineup : away.lineup;
      const pl = assignPlayer(ln, rnd, function () { return true; });
      if (pl) {
        if (statOf(pl)) statOf(pl).red++;
        events.push({
          min: 55 + Math.floor(rnd() * 35), type: "red", side: side, icon: "🟥",
          text: "Красная карточка: " + displayName(pl, side),
          playerId: pl.playerId, isUser: !!pl.isUser
        });
      }
    }
    if (subMinute != null) {
      events.push({
        min: subMinute, type: "sub", side: userSide, icon: "🔁",
        text: "Замена: " + (userPl ? userPl.name : "игрок") + " выходит на поле",
        playerId: userPl ? userPl.playerId : null, isUser: true
      });
    }
    // Замены (2-4 на команду, кроме пользовательской)
    ["home", "away"].forEach(function (side) {
      const n = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) {
        const ln = side === "home" ? home.lineup : away.lineup;
        const pl = assignPlayer(ln, rnd, function (x) { return !x.isUser; });
        if (!pl) continue;
        events.push({
          min: 55 + Math.floor(rnd() * 30), type: "sub", side: side, icon: "🔁",
          text: "Замена: " + displayName(pl, side) + " уходит с поля",
          playerId: pl.playerId, isUser: false
        });
      }
    });
    if (rnd() < 0.16) {
      const side = rnd() < 0.5 ? "home" : "away";
      events.push({
        min: 20 + Math.floor(rnd() * 60), type: "var", side: side, icon: "📺",
        text: "VAR: проверка эпизода — решение судьи оставлено в силе"
      });
    }
    events.sort(function (a, b) { return a.min - b.min; });

    const totalGoals = hg + ag;
    const shotsH = FS.clamp(hg * 3 + 4 + Math.floor(rnd() * 7), 2, 30);
    const shotsA = FS.clamp(ag * 3 + 3 + Math.floor(rnd() * 7), 1, 28);
    const onTH = FS.clamp(hg + 1 + Math.floor(rnd() * 4), hg, shotsH);
    const onTA = FS.clamp(ag + 1 + Math.floor(rnd() * 4), ag, shotsA);
    let poss = 50 + Math.round((home.lineup.midfield - away.lineup.midfield) * 1.4) + (neutral ? 0 : 2) + Math.round((rnd() - 0.5) * 8);
    poss = FS.clamp(poss, 30, 70);

    const stats = {
      possession: [poss, 100 - poss],
      shots: [shotsH, shotsA],
      onTarget: [onTH, onTA],
      corners: [2 + Math.floor(rnd() * 8), 1 + Math.floor(rnd() * 8)],
      fouls: [7 + Math.floor(rnd() * 9), 7 + Math.floor(rnd() * 9)],
      offsides: [Math.floor(rnd() * 5), Math.floor(rnd() * 5)],
      yellow: [events.filter(function (e) { return e.type === "yellow" && e.side === "home"; }).length,
               events.filter(function (e) { return e.type === "yellow" && e.side === "away"; }).length],
      red: [events.filter(function (e) { return e.type === "red" && e.side === "home"; }).length,
            events.filter(function (e) { return e.type === "red" && e.side === "away"; }).length]
    };

    let user = null;
    if (userSide && userPl) {
      const mySideGoals = userSide === "home" ? hg : ag;
      const oppGoals = userSide === "home" ? ag : hg;
      const key = userPl.playerId || userPl.name;
      const ps = playerStats[key] || { goals: 0, assists: 0, yellow: 0, red: 0 };
      const minutes = userStarted ? 90 : (subMinute != null ? 90 - subMinute : 0);
      let rating = null;
      if (minutes > 0) {
        rating = 6.15 + ps.goals * 1.25 + ps.assists * 0.7;
        rating += (mySideGoals - oppGoals) * 0.12;
        if (userStarted) rating += 0.1;
        rating -= ps.yellow * 0.12 + ps.red * 1.3;
        rating += (rnd() - 0.5) * 0.55;
        if (userPl.pos === "ВР" && oppGoals === 0) rating += 0.8;
        rating = Math.round(FS.clamp(rating, 4.4, 9.9) * 10) / 10;
      }
      user = {
        started: userStarted, minutes: minutes,
        goals: ps.goals, assists: ps.assists, yellow: ps.yellow, red: ps.red, rating: rating,
        motm: false, injury: (minutes > 0 && rnd() < 0.022)
      };
    }

    let aet = false, pens = null;
    if (opts.knockout && hg === ag) {
      aet = true;
      const extraH = rnd() < 0.28 ? 1 : 0;
      const extraA = rnd() < 0.28 ? 1 : 0;
      const exH = FS.poisson(lamH * 0.33, rnd);
      const exA = FS.poisson(lamA * 0.33, rnd);
      const hET = Math.min(2, exH), aET = Math.min(2, exA);
      hg += hET; ag += aET;
      if (hET || aET) {
        events.push({ min: 105, type: "goal", side: hET ? "home" : "away", icon: "⚽", text: "Гол в дополнительное время!" });
      }
      if (hg === ag) {
        let ph = 0, pa = 0;
        for (let i = 0; i < 5; i++) {
          if (rnd() < 0.72 + (home.rating - away.rating) / 300) ph++;
          if (rnd() < 0.72 + (away.rating - home.rating) / 300) pa++;
        }
        while (ph === pa) { if (rnd() < 0.7) ph++; if (rnd() < 0.7) pa++; if (ph + pa > 30) { ph++; break; } }
        pens = [ph, pa];
      }
    }

    if (user && user.rating >= 8.1 && (userSide === "home" ? hg >= ag : ag >= hg)) user.motm = true;

    return {
      home: home, away: away, hg: hg, ag: ag,
      events: events, stats: stats, user: user,
      aet: aet, pens: pens, totalGoals: hg + ag
    };
  };

  FS.Match.shootout = function (ratingH, ratingA, rnd) {
    let h = 0, a = 0;
    for (let i = 0; i < 5; i++) {
      if (rnd() < 0.7 + (ratingH - ratingA) / 400) h++;
      if (rnd() < 0.7 + (ratingA - ratingH) / 400) a++;
    }
    while (h === a) {
      if (h + a > 30) { h++; break; }
      if (rnd() < 0.72) h++;
      if (rnd() < 0.72) a++;
    }
    return [h, a];
  };
})(window.FS = window.FS || {});
