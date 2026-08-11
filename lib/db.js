/*
  "Base de datos" simple guardada en un archivo JSON (carpeta db/).
  No necesita instalar ningún motor de base de datos aparte: es solo
  un archivo que el servidor lee y escribe. Suficiente para una tienda
  pequeña que corre en un solo computador.
*/
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "db", "db.json");
const SEED_PATH = path.join(__dirname, "..", "db", "seed-products.json");

function ensureDB() {
  if (fs.existsSync(DB_PATH)) return;

  let products = [];
  if (fs.existsSync(SEED_PATH)) {
    products = JSON.parse(fs.readFileSync(SEED_PATH, "utf8"));
  }

  const initial = {
    users: [],
    products,
  };
  fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
}

function readDB() {
  ensureDB();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { readDB, writeDB };
