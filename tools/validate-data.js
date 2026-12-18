/* Проверка целостности данных: node tools/validate-data.js */
"use strict";
const path = require("path");
const fs = require("fs");
const root = path.join(__dirname, "..");
global.window = {};
[
  "data/countries.js", "data/clubs.js", "data/second-divisions.js", "data/players.js", "data/players-more.js",
  "data/competitions.js", "data/club-logos.js", "systems/core.js"
].forEach(function (f) { require(path.join(root, f)); });
const FS = global.window.FS;
let errors = 0;
function fail(msg) { errors++; console.log("  ✗ " + msg); }

console.log("FOOTBALL SIM · проверка данных");
console.log("Лиги:", FS.LEAGUES.length, "· Клубы:", Object.keys(FS.CLUBS).length, "· Вторые дивизионы:", Object.keys(FS.SECOND_CLUBS || {}).length, "· Игроки:", FS.PLAYERS.length, "· Трансферы:", FS.TRANSFERS.length);

const clubIds = {};
Object.keys(FS.RAW_CLUBS).forEach(function (lg) {
  FS.RAW_CLUBS[lg].forEach(function (row) {
    if (clubIds[row[0]]) fail("дубликат клуба: " + row[0]);
    clubIds[row[0]] = true;
  });
  if (FS.RAW_CLUBS[lg].length % 2 !== 0) fail("нечётное число клубов в лиге " + lg);
});
(FS.EXTRA_CLUBS || []).forEach(function (row) { if (clubIds[row[0]]) fail("дубликат клуба: " + row[0]); clubIds[row[0]] = true; });
Object.keys(FS.RAW_SECOND || {}).forEach(function (lg) {
  FS.RAW_SECOND[lg].forEach(function (row) {
    if (clubIds[row[0]]) fail("дубликат клуба: " + row[0]);
    clubIds[row[0]] = true;
  });
});

const names = {};
FS.PLAYERS.forEach(function (p) {
  if (names[p.name]) fail("дубликат игрока: " + p.name);
  names[p.name] = true;
  if (!FS.NATIONS[p.nat]) fail("неизвестная национальность у " + p.name + ": " + p.nat);
  if (!FS.CLUBS[p.moves[0].club]) fail("неизвестный клуб у " + p.name + ": " + p.moves[0].club);
  p.moves.forEach(function (m) {
    if (!FS.CLUBS[m.club]) fail("неизвестный клуб у " + p.name + ": " + m.club);
    if (m.s < -20 || m.s > 20) fail("подозрительный сезон перехода у " + p.name);
  });
  if (!["ВР", "ЦЗ", "ПЗ", "ЛЗ", "ЦОП", "ЦП", "ЦАП", "ПВ", "ЛВ", "НП"].includes(p.pos)) fail("позиция у " + p.name + ": " + p.pos);
});

let covered = 0, total = 0, covered2 = 0, total2 = 0;
FS.LEAGUES.forEach(function (l) {
  FS.clubsOfLeague(l.id, 12).forEach(function (c) {
    total++;
    if (FS.squadPlayers(c.id, 12).length) covered++;
  });
  (FS.SECOND_CLUBS[l.id] || []).forEach(function (c) {
    total2++;
    if (FS.squadPlayers(c.id, 12).length) covered2++;
  });
});
console.log("Высшие дивизионы: игроки есть у", covered, "из", total, "· вторые дивизионы:", covered2, "из", total2);
Object.keys(FS.CLUB_LOGOS || {}).forEach(function (id) {
  if (!fs.existsSync(path.join(root, FS.CLUB_LOGOS[id]))) fail("нет файла логотипа: " + FS.CLUB_LOGOS[id]);
});
console.log("Логотипы:", Object.keys(FS.CLUB_LOGOS || {}).length);
console.log(errors ? "Найдено проблем: " + errors : "Ошибок не найдено.");
process.exit(errors ? 1 : 0);
