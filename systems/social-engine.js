/* FOOTBALL SIM — соцсети: подписчики, лента, публикации, настроение фанатов */

(function (FS) {
  "use strict";
  const S = FS.Social = {};

  S.init = function (player, mode, clubBase) {
    const base = mode === "big" ? 480000 : mode === "academy" ? 6500 : mode === "free" ? 9000 : 28000;
    const boost = 1 + Math.max(0, (clubBase || 70) - 70) * 0.03;
    const handle = "@" + FS.slug(player.name).replace(/-/g, "");
    return {
      followers: Math.round(base * boost),
      sentiment: 55,
      posts: [],
      handles: { x: handle, insta: handle, tiktok: handle },
      createdAt: Date.now()
    };
  };

  S.ensure = function (state) {
    if (!state.social) state.social = S.init(state.player, state.mode || "mid", 70);
    if (!state.social.posts) state.social.posts = [];
    if (typeof state.social.followers !== "number") state.social.followers = 5000;
    if (typeof state.social.sentiment !== "number") state.social.sentiment = 55;
    if (!state.social.handles) state.social.handles = { x: "@player", insta: "@player", tiktok: "@player" };
    return state.social;
  };

  S.fmt = function (n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(".", ",").replace(/,0$/, "") + " млн";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(".", ",").replace(/,0$/, "") + " тыс.";
    return String(Math.round(n));
  };

  S.platforms = function (social) {
    return {
      x: Math.round(social.followers * 0.38),
      insta: Math.round(social.followers * 0.42),
      tiktok: Math.round(social.followers * 0.2)
    };
  };

  S.sentimentLabel = function (v) {
    if (v >= 80) return "Болельщики в восторге";
    if (v >= 62) return "Позитивный настрой";
    if (v >= 45) return "Сдержанные оценки";
    if (v >= 30) return "Недовольство";
    return "Болельщики в ярости";
  };

  S.post = function (state, text, opts) {
    opts = opts || {};
    S.ensure(state);
    const social = state.social;
    const p = state.player;
    const importance = FS.clamp(opts.importance || 2, 1, 5);
    const rnd = FS.rng((state.seed || 1) + ":social:" + social.posts.length + ":" + (text || "").length);
    const author = opts.author || "me";
    const names = {
      me: { name: p.name, handle: social.handles.x || "@player", verified: true },
      fans: { name: (opts.clubShort || "Fans") + " Supporters", handle: "@" + (opts.clubShort || "fans").toLowerCase() + "fans", verified: false },
      media: { name: "FOOTBALL SIM News", handle: "@footballsimnews", verified: true },
      club: { name: opts.clubName || "Клуб", handle: "@" + FS.slug(opts.clubName || "club").replace(/-/g, ""), verified: true }
    };
    const who = names[author] || names.me;
    const engagement = (0.018 + rnd() * 0.05) * (0.55 + importance / 5);
    const likes = Math.max(8, Math.round(social.followers * engagement));
    const comments = Math.max(1, Math.round(likes * (0.025 + rnd() * 0.06)));
    const reposts = Math.max(0, Math.round(likes * (0.04 + rnd() * 0.09)));
    const gain = Math.round(likes * (0.1 + rnd() * 0.18) + importance * 120);
    social.followers = Math.min(500000000, social.followers + gain);
    social.sentiment = FS.clamp(social.sentiment + (opts.sentimentDelta || 0), 1, 99);
    const tags = opts.tags || [];
    const post = {
      id: (state.seed || 1) + "-" + Date.now() + "-" + social.posts.length,
      author: author, name: who.name, handle: who.handle, verified: who.verified,
      text: text, likes: likes, comments: comments, reposts: reposts,
      season: FS.seasonLabel(state.seasonIdx), at: Date.now(),
      tags: tags, isUser: author === "me"
    };
    social.posts.unshift(post);
    if (social.posts.length > 60) social.posts.length = 60;
    return post;
  };

  S.afterMatch = function (state, match, meta) {
    if (!state || !match) return null;
    const us = match.user;
    if (!us || us.minutes <= 0) return null;
    const p = state.player;
    const social = S.ensure(state);
    const teamName = meta.isNt ? FS.nationName(meta.userTeam) : FS.clubName(meta.userTeam);
    const teamTag = meta.isNt ? meta.userTeam : FS.clubShort(meta.userTeam);
    const myGoals = meta.userTeam === match.home.id ? match.hg : match.ag;
    const oppGoals = meta.userTeam === match.home.id ? match.ag : match.hg;
    const win = myGoals > oppGoals, draw = myGoals === oppGoals;
    social.sentiment = FS.clamp(social.sentiment + (win ? 4 : draw ? 0 : -5) + (us.rating >= 8 ? 3 : 0), 1, 99);
    let importance = 2 + (us.goals >= 3 ? 3 : us.goals === 2 ? 2 : us.goals === 1 ? 1 : 0);
    if (us.rating >= 8) importance++;
    if (meta.bigWin) importance += 2;
    if (meta.cup) importance += 1;
    importance = FS.clamp(importance, 1, 5);
    const rnd = FS.rng((state.seed || 1) + ":socm:" + state.world.week + ":" + match.hg + ":" + match.ag + ":" + us.goals);
    if (importance < 3 && rnd() > 0.42) return null;
    const score = myGoals + ":" + oppGoals;
    let text;
    if (meta.bigWin) {
      text = "🔥 Сенсация! " + teamName + " обыгрывает " + meta.opponent + " " + score + "! " + p.name + " — " + us.goals + " гол(а), " + us.assists + " ассист(а).";
    } else if (us.goals >= 3) {
      text = "⚽ ХЕТ-ТРИК! " + p.name + " оформляет три гола в матче с " + meta.opponent + " (" + score + ").";
    } else if (us.goals === 2) {
      text = "⚽ Дубль " + p.name + "! " + teamName + " — " + meta.opponent + " " + score + ".";
    } else if (us.goals === 1) {
      text = "⚽ " + p.name + " забивает, " + teamName + " играет с " + meta.opponent + " (" + score + ").";
    } else if (win) {
      text = "✅ " + teamName + " побеждает " + meta.opponent + " " + score + ". " + p.name + " провёл " + us.minutes + " минут.";
    } else if (draw) {
      text = "🤝 " + teamName + " и " + meta.opponent + " делят очки — " + score + ".";
    } else {
      text = "😞 Неудачный вечер: " + teamName + " уступает " + meta.opponent + " " + score + ".";
    }
    const author = (us.goals > 0 || us.rating >= 8.2) ? "me" : (rnd() < 0.55 ? "fans" : "media");
    return S.post(state, text, {
      author: author, importance: importance,
      clubShort: teamTag, clubName: teamName,
      tags: [teamTag, "FootballSim", "MatchDay"],
      sentimentDelta: win ? 2 : draw ? 0 : -2
    });
  };

  S.event = function (state, kind, data) {
    data = data || {};
    S.ensure(state);
    const p = state.player;
    if (kind === "transfer") {
      return S.post(state, "✍️ Официально: " + p.name + " переходит в " + data.club + ". Новый вызов в карьере!", {
        author: "media", importance: 4, clubName: data.club, tags: [FS.clubShort(data.clubId || ""), "Transfer", "FootballSim"], sentimentDelta: 4
      });
    }
    if (kind === "award") {
      return S.post(state, "🏆 " + data.name + " — у " + p.name + "! Признание на высшем уровне.", {
        author: "media", importance: 5, tags: ["Awards", "FootballSim"], sentimentDelta: 8
      });
    }
    if (kind === "trophy") {
      return S.post(state, "🏆 " + data.name + "! " + p.name + " и " + (data.club || "команда") + " празднуют трофей.", {
        author: "fans", importance: 5, clubName: data.club, clubShort: data.clubShort, tags: ["Trophy", "FootballSim"], sentimentDelta: 10
      });
    }
    if (kind === "callup") {
      return S.post(state, "📣 " + p.name + " вызван в сборную " + data.nation + " на " + data.comp + ".", {
        author: "media", importance: 4, tags: ["NationalTeam", "FootballSim"], sentimentDelta: 5
      });
    }
    if (kind === "injury") {
      return S.post(state, "🚑 " + p.name + " получил травму: " + data.type + ". Скорейшего восстановления!", {
        author: "fans", importance: 3, tags: ["Injury", "GetWellSoon"], sentimentDelta: -4
      });
    }
    if (kind === "retire") {
      return S.post(state, "👏 Спасибо за карьеру, " + p.name + "! Легенда завершает игровой путь.", {
        author: "media", importance: 5, tags: ["Legend", "Retired", "FootballSim"], sentimentDelta: 6
      });
    }
    if (kind === "coach") {
      return S.post(state, "🧠 " + p.name + " начинает тренерскую карьеру в " + data.club + ".", {
        author: "media", importance: 4, tags: ["Coach", "FootballSim"], sentimentDelta: 4
      });
    }
    return null;
  };

  S.publish = function (state, text) {
    text = String(text || "").trim();
    if (text.length < 2) return { ok: false, msg: "Слишком короткий пост." };
    if (text.length > 240) text = text.slice(0, 240);
    const post = S.post(state, text, { author: "me", importance: 3, tags: ["FootballSim"], sentimentDelta: 2 });
    S.ensure(state).sentiment = FS.clamp(state.social.sentiment + 1, 1, 99);
    return { ok: true, post: post };
  };

  S.trends = function (state) {
    const counts = {};
    S.ensure(state).posts.slice(0, 30).forEach(function (p) {
      (p.tags || []).forEach(function (t) {
        if (!t) return;
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 6)
      .map(function (t) { return { tag: t, count: counts[t] }; });
  };
})(window.FS = window.FS || {});
