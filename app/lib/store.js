"use strict";
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");

const TABLES = ["users", "emails", "checks", "alerts"];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function load(table) {
  ensureDataDir();
  const file = path.join(DATA_DIR, `${table}.json`);
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return [];
  }
}

function save(table, rows) {
  ensureDataDir();
  fs.writeFileSync(path.join(DATA_DIR, `${table}.json`), JSON.stringify(rows, null, 2), "utf8");
}

function nextId(table) {
  const rows = load(table);
  return rows.reduce((m, r) => Math.max(m, r.id || 0), 0) + 1;
}

function insert(table, row) {
  const rows = load(table);
  const id = nextId(table);
  const full = { id, created_at: new Date().toISOString(), ...row };
  rows.push(full);
  save(table, rows);
  return full;
}

function update(table, id, patch) {
  const rows = load(table);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  rows[idx] = { ...rows[idx], ...patch, updated_at: new Date().toISOString() };
  save(table, rows);
  return rows[idx];
}

function findBy(table, fn) {
  return load(table).find(fn) || null;
}

function findAll(table, fn) {
  const rows = load(table);
  return fn ? rows.filter(fn) : rows;
}

module.exports = { TABLES, insert, update, findBy, findAll, load, save };