/* FOOTBALL SIM — ядро: разбор данных, рейтинги, составы, утилиты */

(function (FS) {
  "use strict";

  /* ---------- утилиты ---------- */
  FS.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  FS.slug = function (s) {
    const map = { "а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"e","ж":"zh","з":"z","и":"i","й":"y",
      "к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f","х":"kh",
      "ц":"ts","ч":"ch","ш":"sh","щ":"shch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya", "à":"a","á":"a","â":"a","ä":"a","ã":"a","å":"a","æ":"ae","ç":"c","è":"e","é":"e","ê":"e","ë":"e",
      "ì":"i","í":"i","î":"i","ï":"i","ñ":"n","ò":"o","ó":"o","ô":"o","ö":"o","õ":"o","ø":"o","œ":"oe",
      "ù":"u","ú":"u","û":"u","ü":"u","ý":"y","ÿ":"y","ß":"ss","š":"s","ž":"z","č":"c","ć":"c","đ":"d",
      "ł":"l","ń":"n","ś":"s","ź":"z","ż":"z","ř":"r","ě":"e","ů":"u","ť":"t","ď":"d","ň":"n","ğ":"g",
      "ı":"i","İ":"i","ş":"s","ș":"s","ț":"t","ă":"a","â":"a","î":"i","ș":"s","ț":"t","ė":"e","į":"i",
      "ų":"u","ū":"u","ā":"a","ē":"e","ī":"i","ō":"o","õ":"o" };
    return String(s).toLowerCase().split("").map(function (ch) { return map[ch] || ch; }).join("")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  };
  FS.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  FS.hash = function (str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  FS.rng = function (seed) {
    let a = (typeof seed === "number" ? seed : FS.hash(String(seed))) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  FS.poisson = function (lambda, rnd) {
    const L = Math.exp(-Math.max(0.01, lambda));
    let k = 0, p = 1;
    do { k++; p *= rnd(); } while (p > L && k < 12);
    return k - 1;
  };
  FS.pick = function (arr, rnd) { return arr[Math.floor(rnd() * arr.length)]; };
  FS.shuffle = function (arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  FS.weightedPick = function (items, weightFn, rnd) {
    let total = 0;
    const ws = items.map(function (it) { const w = Math.max(0, weightFn(it)); total += w; return w; });
    if (total <= 0) return items[Math.floor(rnd() * items.length)] || null;
    let r = rnd() * total;
    for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  };
  FS.fmtMoney = function (m) {
    if (m == null || isNaN(m)) return "н/д";
    if (m === 0) return "бесплатно";
    if (m >= 1000) return (m / 1000).toFixed(2).replace(".", ",").replace(/,0+$/, "") + " млрд €";
    return (Math.round(m * 10) / 10).toString().replace(".", ",") + " млн €";
  };
  FS.fmtValue = function (m) {
    if (m == null || isNaN(m)) return "—";
    if (m >= 1000) return (m / 1000).toFixed(1).replace(".", ",") + " млрд €";
    if (m >= 10) return Math.round(m) + " млн €";
    return (Math.round(m * 10) / 10).toString().replace(".", ",") + " млн €";
  };
  FS.wageFor = function (value) { return Math.max(1, Math.round(value * 0.008 * 10) / 10); }; // млн €/год
  FS.monthName = function (m) {
    return ["янв.", "февр.", "марта", "апр.", "мая", "июня", "июля", "авг.", "сент.", "окт.", "нояб.", "дек."][m] || "";
  };
  FS.dateLabel = function (d) {
    return d.getDate() + " " + FS.monthName(d.getMonth()) + " " + d.getFullYear();
  };

  /* ---------- сезоны ---------- */
  FS.seasonByIdx = function (idx) {
    if (FS.SEASONS[idx]) return FS.SEASONS[idx];
    const y = 2012 + idx;
    return { id: y + "/" + (y + 1), start: y, end: y + 1, label: y + "/" + (y + 1), extended: true };
  };
  FS.seasonYear = function (idx) { return 2012 + idx; };
  FS.seasonLabel = function (idx) { return FS.seasonByIdx(idx).label; };
  FS.seasonIndexOfYear = function (y) { return FS.clamp(y - 2012, 0, 14); };

  /* ---------- клубы ---------- */
  FS.CLUBS = {};
  FS.LEAGUE_CLUBS = {};
  (function buildClubs() {
    Object.keys(FS.RAW_CLUBS).forEach(function (lg) {
      FS.LEAGUE_CLUBS[lg] = [];
      FS.RAW_CLUBS[lg].forEach(function (row) {
        const club = {
          id: row[0], name: row[1], short: row[2], c1: row[3], c2: row[4],
          base: row[5], from: typeof row[6] === "number" ? row[6] : null,
          to: typeof row[7] === "number" ? row[7] : null,
          logo: row[8] || null, leagueId: lg, country: FS.leagueById[lg] ? FS.leagueById[lg].country : ""
        };
        FS.CLUBS[club.id] = club;
        FS.LEAGUE_CLUBS[lg].push(club);
      });
    });
    (FS.EXTRA_CLUBS || []).forEach(function (row) {
      const club = {
        id: row[0], name: row[1], short: row[2], c1: row[3], c2: row[4], base: row[5],
        from: null, to: null, logo: null, leagueId: "other", country: row[6] || ""
      };
      FS.CLUBS[club.id] = club;
    });
  })();

  if (FS.CLUB_LOGOS) {
    Object.keys(FS.CLUB_LOGOS).forEach(function (id) {
      if (FS.CLUBS[id] && FS.CLUB_LOGOS[id]) FS.CLUBS[id].logo = FS.CLUB_LOGOS[id];
    });
  }

  FS.SECOND_CLUBS = {};
  Object.keys(FS.RAW_SECOND || {}).forEach(function (lg) {
    FS.SECOND_CLUBS[lg] = [];
    FS.RAW_SECOND[lg].forEach(function (row) {
      const club = {
        id: row[0], name: row[1], short: row[2], c1: row[3], c2: row[4],
        base: row[5], from: null, to: null, logo: null,
        leagueId: lg, division: 2,
        country: FS.leagueById[lg] ? FS.leagueById[lg].country : ""
      };
      if (!FS.CLUBS[club.id]) FS.CLUBS[club.id] = club;
      else Object.assign(FS.CLUBS[club.id], { leagueId: lg, division: 2, base: club.base });
      FS.SECOND_CLUBS[lg].push(FS.CLUBS[club.id]);
    });
  });

  FS.clubById = function (id) { return FS.CLUBS[id] || null; };
  FS.clubExists = function (id, seasonIdx) {
    const c = FS.CLUBS[id];
    if (!c) return false;
    const y = FS.seasonYear(seasonIdx);
    return (c.from == null || y >= c.from) && (c.to == null || y <= c.to);
  };
  FS.clubsOfLeague = function (leagueId, seasonIdx) {
    return (FS.LEAGUE_CLUBS[leagueId] || []).filter(function (c) { return FS.clubExists(c.id, seasonIdx); });
  };
  FS.clubsOfDivision = function (leagueId, tier, seasonIdx) {
    if (tier === 2) {
      return (FS.SECOND_CLUBS[leagueId] || []).filter(function (c) { return FS.clubExists(c.id, seasonIdx); });
    }
    return FS.clubsOfLeague(leagueId, seasonIdx);
  };
  FS.defaultDivisions = function (leagueId, seasonIdx) {
    return {
      "1": FS.clubsOfLeague(leagueId, seasonIdx).map(function (c) { return c.id; }),
      "2": (FS.SECOND_CLUBS[leagueId] || []).filter(function (c) { return FS.clubExists(c.id, seasonIdx); })
        .map(function (c) { return c.id; })
    };
  };
  FS.divisionName = function (leagueId, tier) {
    const l = FS.leagueById[leagueId];
    if (!l) return "—";
    return tier === 2 ? (l.tier2 || "2-й дивизион") : l.name;
  };
  FS.clubName = function (id) { const c = FS.CLUBS[id]; return c ? c.name : (id || "—"); };
  FS.clubShort = function (id) { const c = FS.CLUBS[id]; return c ? c.short : "—"; };

  /* ---------- игроки ---------- */
  FS.PLAYERS = [];
  FS.PLAYER_BY_ID = {};
  FS.SQUADS = [];       // [seasonIdx][clubId] = [player]
  FS.NAT_SQUADS = [];   // [seasonIdx][nat] = [player]
  FS.TRANSFERS = [];

  FS.buildPlayerIndex = function () {
    const seen = {};
    FS.RAW_PLAYERS.forEach(function (row) {
      if (!row || !row[8]) return;
      let id = FS.slug(row[0]);
      if (seen[id]) { let k = 2; while (seen[id + "-" + k]) k++; id = id + "-" + k; }
      seen[id] = true;
      const moves = row[8].slice().sort(function (a, b) { return a[1] - b[1]; }).map(function (m) {
        return {
          club: m[0], s: FS.seasonIndexOfYear(m[1]), year: m[1],
          fee: (m[2] == null ? null : m[2]),
          type: m[3] || "transfer"
        };
      });
      const p = {
        id: id, name: row[0], dob: row[1], nat: row[2], pos: row[3], h: row[4], w: row[5],
        peak: row[6], peakAge: row[7] || 27, moves: moves,
        retire: (typeof row[9] === "number" ? row[9] : null),
        ovr: []
      };
      FS.PLAYERS.push(p);
      FS.PLAYER_BY_ID[p.id] = p;
    });

    for (let s = 0; s < FS.SEASONS.length; s++) {
      FS.SQUADS[s] = {};
      FS.NAT_SQUADS[s] = {};
      FS.PLAYERS.forEach(function (p) {
        p.ovr[s] = FS.playerRating(p, s);
        const club = FS.playerClubAt(p, s);
        if (club && FS.CLUBS[club]) {
          (FS.SQUADS[s][club] = FS.SQUADS[s][club] || []).push(p);
        }
        if (FS.NATIONS[p.nat] && FS.isPlayerActive(p, s)) {
          (FS.NAT_SQUADS[s][p.nat] = FS.NAT_SQUADS[s][p.nat] || []).push(p);
        }
      });
      Object.keys(FS.SQUADS[s]).forEach(function (c) {
        FS.SQUADS[s][c].sort(function (a, b) { return b.ovr[s] - a.ovr[s]; });
      });
      Object.keys(FS.NAT_SQUADS[s]).forEach(function (n) {
        FS.NAT_SQUADS[s][n].sort(function (a, b) { return b.ovr[s] - a.ovr[s]; });
      });
    }

    // История трансферов внутри окна 2012/13–2026/27
    FS.PLAYERS.forEach(function (p) {
      let prev = null;
      p.moves.forEach(function (m) {
        if (m.s >= 0 && m.s < FS.SEASONS.length) {
          FS.TRANSFERS.push({
            playerId: p.id, name: p.name, nat: p.nat, pos: p.pos,
            season: m.s, from: prev ? prev.club : null, to: m.club,
            fee: m.fee, type: m.type
          });
        }
        prev = m;
      });
    });
    FS.TRANSFERS.sort(function (a, b) {
      return b.season - a.season || a.name.localeCompare(b.name);
    });
  };

  FS.playerAge = function (p, seasonIdx) {
    return FS.seasonYear(seasonIdx) - Number(p.dob.slice(0, 4));
  };
  FS.playerRating = function (p, seasonIdx) {
    const age = FS.playerAge(p, seasonIdx);
    let r;
    if (age <= p.peakAge) r = p.peak - (p.peakAge - age) * 1.25;
    else r = p.peak - (age - p.peakAge) * 1.1;
    if (age < 17) r -= 3;
    if (age > 33) r -= (age - 33) * 0.5;
    return FS.clamp(Math.round(r), 40, 99);
  };
  FS.playerClubAt = function (p, seasonIdx) {
    const year = FS.seasonYear(seasonIdx);
    const age = year - Number(p.dob.slice(0, 4));
    if (p.retire != null && year >= p.retire) return null;
    if (p.retire == null && age > 39) return null;
    let club = null;
    for (let i = 0; i < p.moves.length; i++) {
      if (p.moves[i].s <= seasonIdx) club = p.moves[i].club;
      else break;
    }
    return club;
  };
  FS.isPlayerActive = function (p, seasonIdx) {
    if (p.retire != null && FS.seasonYear(seasonIdx) >= p.retire) return false;
    return p.moves.length > 0 && p.moves[0].s <= seasonIdx && !!FS.playerClubAt(p, seasonIdx);
  };
  FS.ensureSeason = function (seasonIdx) {
    if (FS.SQUADS[seasonIdx]) return;
    FS.SQUADS[seasonIdx] = {};
    FS.NAT_SQUADS[seasonIdx] = {};
    FS.PLAYERS.forEach(function (p) {
      if (p.ovr[seasonIdx] == null) p.ovr[seasonIdx] = FS.playerRating(p, seasonIdx);
      const club = FS.playerClubAt(p, seasonIdx);
      if (club && FS.CLUBS[club]) {
        (FS.SQUADS[seasonIdx][club] = FS.SQUADS[seasonIdx][club] || []).push(p);
      }
      if (FS.NATIONS[p.nat] && FS.isPlayerActive(p, seasonIdx)) {
        (FS.NAT_SQUADS[seasonIdx][p.nat] = FS.NAT_SQUADS[seasonIdx][p.nat] || []).push(p);
      }
    });
    Object.keys(FS.SQUADS[seasonIdx]).forEach(function (c) {
      FS.SQUADS[seasonIdx][c].sort(function (a, b) { return b.ovr[seasonIdx] - a.ovr[seasonIdx]; });
    });
    Object.keys(FS.NAT_SQUADS[seasonIdx]).forEach(function (n) {
      FS.NAT_SQUADS[seasonIdx][n].sort(function (a, b) { return b.ovr[seasonIdx] - a.ovr[seasonIdx]; });
    });
  };
  FS.squadPlayers = function (clubId, seasonIdx) {
    FS.ensureSeason(seasonIdx);
    return (FS.SQUADS[seasonIdx] && FS.SQUADS[seasonIdx][clubId]) || [];
  };
  FS.playerOvr = function (p, seasonIdx) {
    if (p.ovr[seasonIdx] == null) p.ovr[seasonIdx] = FS.playerRating(p, seasonIdx);
    return p.ovr[seasonIdx];
  };
  FS.marketValue = function (ovr, age, form) {
    let v = Math.pow(Math.max(0, ovr - 50) / 10, 3.4) * 0.8;
    let f;
    if (age <= 18) f = 1.75; else if (age <= 21) f = 1.6; else if (age <= 24) f = 1.4;
    else if (age <= 27) f = 1.1; else if (age <= 30) f = 0.75; else if (age <= 33) f = 0.4; else f = 0.15;
    v = v * f * (form == null ? 1 : FS.clamp(0.75 + form / 200, 0.7, 1.15));
    return Math.max(0.2, Math.round(v * 10) / 10);
  };
  FS.positionGroup = function (pos) {
    if (pos === "ВР") return "GK";
    if (pos === "ЦЗ" || pos === "ПЗ" || pos === "ЛЗ") return "DF";
    if (pos === "ЦОП" || pos === "ЦП" || pos === "ЦАП") return "MF";
    return "FW";
  };
  FS.posLabel = function (pos) { return pos || "—"; };

  FS.teamRating = function (clubId, seasonIdx, extra) {
    const club = FS.CLUBS[clubId];
    if (!club) return 64;
    const squad = FS.squadPlayers(clubId, seasonIdx);
    const stars = squad.slice(0, 4).map(function (p) { return p.ovr[seasonIdx]; });
    if (extra != null) stars.push(extra);
    stars.sort(function (a, b) { return b - a; });
    let bonus = 0;
    const top = stars.slice(0, 4);
    top.forEach(function (o) { bonus += Math.max(0, o - club.base); });
    if (top.length) bonus = (bonus / top.length) * 0.55;
    return Math.round(FS.clamp(club.base + bonus, 46, 96));
  };

  FS.lineupSlots = [
    { role: "ВР", pref: ["ВР"] },
    { role: "ПЗ", pref: ["ПЗ"] },
    { role: "ЦЗ", pref: ["ЦЗ"] },
    { role: "ЦЗ", pref: ["ЦЗ"] },
    { role: "ЛЗ", pref: ["ЛЗ"] },
    { role: "ЦОП", pref: ["ЦОП"] },
    { role: "ЦП", pref: ["ЦП"] },
    { role: "ЦАП", pref: ["ЦАП"] },
    { role: "ПВ", pref: ["ПВ"] },
    { role: "НП", pref: ["НП"] },
    { role: "ЛВ", pref: ["ЛВ"] }
  ];

  /* Состав на матч: реальные игроки клуба + безымянные позиции, если данных нет.
     opts.user = {name,pos,ovr} — игрок пользователя; includeUser — поставить в старт. */
  FS.buildLineupFromSquad = function (squad, base, seasonIdx, opts) {
    opts = opts || {};
    base = base || 64;
    squad = squad || [];
    const used = {};
    const players = [];
    FS.lineupSlots.forEach(function (slot) {
      let pick = null;
      for (let i = 0; i < squad.length; i++) {
        const p = squad[i];
        if (!used[p.id] && slot.pref.indexOf(p.pos) !== -1) { pick = p; break; }
      }
      if (!pick) {
        const g = FS.positionGroup(slot.role);
        for (let i = 0; i < squad.length; i++) {
          const p = squad[i];
          if (!used[p.id] && FS.positionGroup(p.pos) === g && p.pos !== "ВР") { pick = p; break; }
        }
      }
      if (pick) {
        used[pick.id] = true;
        players.push({ playerId: pick.id, name: pick.name, pos: pick.pos, ovr: pick.ovr[seasonIdx], anon: false, nat: pick.nat });
      } else {
        players.push({ playerId: null, name: "", pos: slot.role, ovr: Math.max(45, base - 7), anon: true, nat: null });
      }
    });
    if (opts.user && opts.includeUser) {
      const g = FS.positionGroup(opts.user.pos);
      let worst = -1, worstOvr = 999;
      players.forEach(function (pl, i) {
        if (FS.positionGroup(pl.pos) === g && i !== 0 && pl.ovr < worstOvr) { worstOvr = pl.ovr; worst = i; }
      });
      if (worst === -1) {
        players[players.length - 1] = Object.assign({}, opts.user, { anon: false, isUser: true });
      } else {
        players[worst] = Object.assign({}, opts.user, { anon: false, isUser: true });
      }
    }
    let att = 0, mid = 0, def = 0, na = 0, nm = 0, nd = 0;
    players.forEach(function (pl, i) {
      if (i === 0) { def += pl.ovr; nd++; }
      else if (i <= 4) { def += pl.ovr; nd++; }
      else if (i <= 7) { mid += pl.ovr; nm++; }
      else { att += pl.ovr; na++; }
    });
    return {
      clubId: null, players: players,
      attack: (att + mid * 0.6) / Math.max(1, na + nm * 0.6),
      midfield: mid / Math.max(1, nm),
      defense: (def + mid * 0.45) / Math.max(1, nd + nm * 0.45),
      named: players.filter(function (p) { return !p.anon; }).length
    };
  };

  FS.buildLineup = function (clubId, seasonIdx, opts) {
    const club = FS.CLUBS[clubId] || { base: 64 };
    const lineup = FS.buildLineupFromSquad(FS.squadPlayers(clubId, seasonIdx), club.base, seasonIdx, opts);
    lineup.clubId = clubId;
    return lineup;
  };

  FS.buildNationLineup = function (nat, seasonIdx, opts) {
    const lineup = FS.buildLineupFromSquad(FS.nationSquad(nat, seasonIdx), FS.nationRating(nat, seasonIdx), seasonIdx, opts);
    lineup.nation = nat;
    return lineup;
  };

  /* ---------- сборные ---------- */
  FS.nationSquad = function (nat, seasonIdx) {
    FS.ensureSeason(seasonIdx);
    return (FS.NAT_SQUADS[seasonIdx] && FS.NAT_SQUADS[seasonIdx][nat]) || [];
  };
  FS.nationRating = function (nat, seasonIdx) {
    const base = (FS.NATION_BASE && FS.NATION_BASE[nat]) || 64;
    const sq = FS.nationSquad(nat, seasonIdx);
    if (!sq.length) return base;
    const top = sq.slice(0, 11);
    let sum = 0;
    top.forEach(function (p) { sum += p.ovr[seasonIdx]; });
    let rating = sum / top.length;
    if (top.length < 11) rating -= (11 - top.length) * 0.7;
    rating = Math.max(rating, base - 2);
    return Math.round(FS.clamp(rating, 45, 95));
  };
  FS.nationsForCreation = function () {
    const set = {};
    FS.PLAYERS.forEach(function (p) { set[p.nat] = (set[p.nat] || 0) + 1; });
    return Object.keys(set).filter(function (n) { return FS.NATIONS[n] && set[n] >= 1; })
      .sort(function (a, b) { return FS.NATIONS[a].name.localeCompare(FS.NATIONS[b].name, "ru"); });
  };
  FS.nationName = function (nat) { return (FS.NATIONS[nat] || {}).name || nat; };
  FS.nationFlag = function (nat) { return (FS.NATIONS[nat] || {}).flag || "🏳️"; };
  FS.leagueName = function (id) { return (FS.leagueById[id] || {}).name || id; };

  /* ---------- трансферы ---------- */
  FS.transfersBySeason = function (seasonIdx) {
    return FS.TRANSFERS.filter(function (t) { return t.season === seasonIdx; });
  };
  FS.transferTypeLabel = function (t) {
    return t.type === "free" ? "Свободный агент" : t.type === "loan" ? "Аренда" : t.type === "academy" ? "Академия" : "Трансфер";
  };

  /* ---------- прочее ---------- */
  FS.countryLeague = function (countryId) { return FS.leagueById[countryId] || null; };
  FS.clubInitials = function (id) {
    const c = FS.CLUBS[id];
    if (!c) return "?";
    return c.short || c.name.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 3).toUpperCase();
  };

  FS.clubLogo = function (clubId, sizeClass) {
    const c = FS.CLUBS[clubId];
    if (!c) return '<span class="crest ' + (sizeClass || "") + '">?</span>';
    const style = '--c1:' + c.c1 + ';--c2:' + c.c2 + ';';
    if (c.logo) {
      return '<span class="crest has-logo ' + (sizeClass || "") + '" style="' + style + '">' +
        '<span class="crest-fallback">' + FS.esc(c.short || "?") + '</span>' +
        '<img src="' + FS.esc(c.logo) + '" alt="" loading="lazy" onerror="this.remove()"></span>';
    }
    return '<span class="crest ' + (sizeClass || "") + '" style="' + style + '">' + FS.esc(c.short || "?") + "</span>";
  };

  FS.initLeagueNames = function () {
    FS.LEAGUES.forEach(function (l) { l.name = l.name || l.id; });
  };
  FS.initLeagueNames();
  FS.buildPlayerIndex();
})(window.FS = window.FS || {});
