/* FOOTBALL SIM — сохранения (localStorage, 3 слота + автосейв, экспорт/импорт) */

(function (FS) {
  "use strict";
  const S = FS.Save = {};
  const PREFIX = "footballsim:save:";
  const META = "footballsim:meta";
  const SETTINGS = "footballsim:settings";

  function store() {
    try { return window.localStorage; } catch (e) { return null; }
  }
  S.available = function () { return !!store(); };

  function readMeta() {
    const ls = store();
    if (!ls) return {};
    try { return JSON.parse(ls.getItem(META) || "{}") || {}; } catch (e) { return {}; }
  }
  function writeMeta(meta) {
    const ls = store();
    if (!ls) return;
    try { ls.setItem(META, JSON.stringify(meta)); } catch (e) {}
  }
  S.metaFor = function (state) {
    if (!state || !state.player) return {};
    const p = state.player;
    return {
      name: p.name, ovr: p.ovr, clubId: p.clubId,
      club: p.clubId ? FS.clubName(p.clubId) : "Свободный агент",
      season: FS.seasonLabel(state.seasonIdx),
      mode: state.mode, updatedAt: Date.now(),
      coach: state.mode === "coach" && state.coach ? FS.clubName(state.coach.clubId) : null
    };
  };

  S.save = function (state, slot) {
    const ls = store();
    if (!ls) return { ok: false, msg: "Хранилище недоступно" };
    slot = String(slot || "auto");
    try {
      const payload = JSON.stringify(state);
      ls.setItem(PREFIX + slot, payload);
      const meta = readMeta();
      meta[slot] = S.metaFor(state);
      writeMeta(meta);
      return { ok: true, slot: slot, size: payload.length };
    } catch (e) {
      return { ok: false, msg: "Не удалось сохранить: " + (e && e.name === "QuotaExceededError" ? "переполнено хранилище" : "ошибка") };
    }
  };
  S.autosave = function (state) {
    if (!state) return { ok: false };
    if (S.getSettings().autoSave === false) return { ok: false };
    return S.save(state, "auto");
  };
  S.load = function (slot) {
    const ls = store();
    if (!ls) return null;
    try {
      const raw = ls.getItem(PREFIX + String(slot));
      if (!raw) return null;
      const state = JSON.parse(raw);
      return S.migrate(state);
    } catch (e) { return null; }
  };
  S.exists = function (slot) {
    const ls = store();
    if (!ls) return false;
    try { return !!ls.getItem(PREFIX + String(slot)); } catch (e) { return false; }
  };
  S.remove = function (slot) {
    const ls = store();
    if (!ls) return;
    try { ls.removeItem(PREFIX + String(slot)); } catch (e) {}
    const meta = readMeta();
    delete meta[String(slot)];
    writeMeta(meta);
  };
  S.list = function () {
    const meta = readMeta();
    return ["auto", "1", "2", "3"].map(function (slot) {
      return { slot: slot, exists: S.exists(slot), meta: meta[slot] || null };
    });
  };
  S.migrate = function (state) {
    if (!state || typeof state !== "object") return null;
    state.v = state.v || 1;
    if (!state.world) state.world = {};
    if (!state.world.lastTables) state.world.lastTables = {};
    if (!state.news) state.news = [];
    if (!state.world.recent) state.world.recent = [];
    if (!state.player) return null;
    if (!state.player.season) state.player.season = { apps: 0, starts: 0, subs: 0, goals: 0, assists: 0, ratingSum: 0, ratingCount: 0, yellow: 0, red: 0, motm: 0, cleanSheets: 0, byComp: {} };
    if (!state.player.career) state.player.career = { apps: 0, starts: 0, subs: 0, goals: 0, assists: 0, ratingSum: 0, ratingCount: 0, yellow: 0, red: 0, motm: 0, bigWins: 0, byComp: {}, clubs: {}, seasons: [] };
    if (state.player.season.bigWins == null) state.player.season.bigWins = 0;
    if (state.player.career.bigWins == null) state.player.career.bigWins = 0;
    if (state.player.career.agentFees == null) state.player.career.agentFees = 0;
    if (state.player.loan === undefined) state.player.loan = null;
    if (!state.player.agent && FS.AGENTS) state.player.agent = Object.assign({}, FS.AGENTS[1]);
    if (FS.Social) FS.Social.ensure(state);
    return state;
  };

  S.getSettings = function () {
    const ls = store();
    if (!ls) return { autoSave: true };
    try { return Object.assign({ autoSave: true }, JSON.parse(ls.getItem(SETTINGS) || "{}")); }
    catch (e) { return { autoSave: true }; }
  };
  S.setSettings = function (patch) {
    const ls = store();
    if (!ls) return;
    const settings = Object.assign(S.getSettings(), patch || {});
    try { ls.setItem(SETTINGS, JSON.stringify(settings)); } catch (e) {}
  };

  S.exportState = function (state) {
    try {
      const data = JSON.stringify(state, null, 1);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "football-sim-" + (state.player ? FS.slug(state.player.name) : "career") + ".json";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 400);
      return true;
    } catch (e) { return false; }
  };
  S.importState = function (file, cb) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const state = S.migrate(JSON.parse(String(reader.result)));
        if (!state) return cb(null, "Некорректный файл сохранения");
        cb(state, null);
      } catch (e) { cb(null, "Не удалось прочитать JSON"); }
    };
    reader.onerror = function () { cb(null, "Ошибка чтения файла"); };
    reader.readAsText(file);
  };
})(window.FS = window.FS || {});
