#!/usr/bin/env node
/* ==========================================================================
   KosKito — Tes runtime: jumlah kos per kampus/daerah/kota dihitung dari
   array properties, bukan konstanta. Mengubah satu properti harus mengubah
   hitungannya.

   Pemakaian:
     node tools/checks/count-kos-runtime.js <path/js/data.js>

   Keluar 0 bila lolos, 1 bila gagal (pesan di stderr), JSON ringkas di stdout.
   ========================================================================== */
"use strict";

const fs = require("fs");
const vm = require("vm");

function fail(message) {
  console.error("FAIL: " + message);
  process.exit(1);
}

const dataPath = process.argv[2];
if (!dataPath) {
  fail("usage: node count-kos-runtime.js <js/data.js>");
}

const source = fs.readFileSync(dataPath, "utf8");

/* Konstanta jumlah tidak boleh ada di sumber. */
if (/\bkos:\s*\d+/.test(source)) {
  fail("data.js masih memuat konstanta jumlah kos (kos: <angka>)");
}
if (/(Kota|Kampus|Area)\s*·\s*\d+\s*kos/.test(source)) {
  fail("data.js masih memuat string jumlah kos statis");
}

/* Muat data.js seperti di browser (window disediakan sandbox). */
const sandbox = { window: {} };
vm.createContext(sandbox);
try {
  vm.runInContext(source, sandbox, { filename: dataPath });
} catch (error) {
  fail("data.js gagal dievaluasi: " + error.message);
}

const D = sandbox.window.RK_DATA;
if (!D || typeof D.countByCampus !== "function") {
  fail("RK_DATA.countByCampus tidak diekspor");
}
if (typeof D.subOf !== "function") {
  fail("RK_DATA.subOf tidak diekspor");
}

const properties = D.properties;
if (!Array.isArray(properties) || properties.length === 0) {
  fail("properties kosong");
}

function filterCampus(id) {
  return properties.filter(function (p) { return p.campus === id; }).length;
}
function filterDistrict(name) {
  return properties.filter(function (p) { return p.district === name; }).length;
}

/* 1. Konsisten dengan penghitungan langsung dari properties. */
D.campuses.forEach(function (c) {
  if (D.countByCampus(c.id) !== filterCampus(c.id)) {
    fail("countByCampus(" + c.id + ") tidak sama dengan filter properties");
  }
});
D.areas.forEach(function (a) {
  if (D.countByDistrict(a.name) !== filterDistrict(a.name)) {
    fail("countByDistrict(" + a.name + ") tidak sama dengan filter properties");
  }
});
const palembang = D.cities[0];
if (D.countByCity(palembang.name) !== properties.length) {
  fail("countByCity tidak sama dengan jumlah seluruh properties");
}

/* 2. Ubah SATU properti -> hitungan ikut berubah. */
const originalCampus = properties[0].campus;
const originalDistrict = properties[0].district;
const targetCampus = originalCampus === "ukmc" ? "unsri" : "ukmc";
const targetDistrict = originalDistrict === "Sukarami" ? "Gandus" : "Sukarami";

const before = {
  from: D.countByCampus(originalCampus),
  to: D.countByCampus(targetCampus),
  district: D.countByDistrict(originalDistrict),
};

properties[0].campus = targetCampus;
properties[0].district = targetDistrict;

const afterFrom = D.countByCampus(originalCampus);
const afterTo = D.countByCampus(targetCampus);
const afterDistrict = D.countByDistrict(originalDistrict);

if (afterFrom !== before.from - 1) {
  fail("jumlah kos kampus lama tidak berkurang 1 setelah properti dipindah");
}
if (afterTo !== before.to + 1) {
  fail("jumlah kos kampus baru tidak bertambah 1 setelah properti dipindah");
}
if (afterDistrict !== before.district - 1) {
  fail("jumlah kos daerah lama tidak berkurang 1 setelah properti dipindah");
}

/* 3. Subjudul saran ikut berubah (dihitung saat dipakai). */
const campusSuggestion = D.suggestions.filter(function (s) { return s.type === "campus"; })[0];
if (!campusSuggestion) {
  fail("tidak ada saran bertipe campus");
}
const subNow = D.subOf(campusSuggestion);
if (!/^Kampus · \d+ kos$/.test(subNow)) {
  fail("subOf(saran kampus) tidak menghitung jumlah: " + subNow);
}
const expectedSub = "Kampus · " + D.countByCampus(campusSuggestion.ref) + " kos";
if (subNow !== expectedSub) {
  fail("subOf tidak konsisten dengan countByCampus");
}

/* Kembalikan data (opsional, tidak berpengaruh ke keluaran). */
properties[0].campus = originalCampus;
properties[0].district = originalDistrict;

process.stdout.write(JSON.stringify({
  ok: true,
  total: properties.length,
  mutation: {
    campus: originalCampus + " -> " + targetCampus,
    beforeFrom: before.from,
    afterFrom: afterFrom,
    beforeTo: before.to,
    afterTo: afterTo,
  },
  sampleSub: subNow,
}) + "\n");
process.exit(0);
