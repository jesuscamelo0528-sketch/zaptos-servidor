const { readDB } = require("../db.js");

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Debes iniciar sesión." });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Debes iniciar sesión." });
  }
  const db = readDB();
  const user = db.users.find((u) => u.id === req.session.userId);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ error: "Solo el administrador puede hacer esto." });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
