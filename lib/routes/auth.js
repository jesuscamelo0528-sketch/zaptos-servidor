const express = require("express");
const bcrypt = require("bcryptjs");
const { readDB, writeDB } = require("../db");
const config = require("../config");

const router = express.Router();

function publicUser(u) {
  return { id: u.id, nombre: u.nombre, email: u.email, role: u.role };
}

// ---- Registro ----
router.post("/register", (req, res) => {
  const { nombre, email, password, codigoAdmin } = req.body || {};

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: "Nombre, correo y contraseña son obligatorios." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres." });
  }

  const db = readDB();
  const emailNorm = String(email).trim().toLowerCase();

  if (db.users.some((u) => u.email === emailNorm)) {
    return res.status(409).json({ error: "Ya existe una cuenta con ese correo." });
  }

  const role =
    codigoAdmin && codigoAdmin === config.CODIGO_ADMIN ? "admin" : "cliente";

  const user = {
    id: "u" + (Date.now().toString(36)) + Math.random().toString(36).slice(2, 6),
    nombre: String(nombre).trim(),
    email: emailNorm,
    passwordHash: bcrypt.hashSync(password, 10),
    role,
    creadoEn: new Date().toISOString(),
  };

  db.users.push(user);
  writeDB(db);

  req.session.userId = user.id;
  res.json({ user: publicUser(user) });
});

// ---- Login ----
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Correo y contraseña son obligatorios." });
  }

  const db = readDB();
  const emailNorm = String(email).trim().toLowerCase();
  const user = db.users.find((u) => u.email === emailNorm);

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: "Correo o contraseña incorrectos." });
  }

  req.session.userId = user.id;
  res.json({ user: publicUser(user) });
});

// ---- Logout ----
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ ok: true });
  });
});

// ---- Sesión actual ----
router.get("/me", (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const db = readDB();
  const user = db.users.find((u) => u.id === req.session.userId);
  if (!user) return res.json({ user: null });
  res.json({ user: publicUser(user) });
});

module.exports = router;
