const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { readDB, writeDB } = require("../db");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// ---- Subida de imágenes ----
const uploadDir = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safe = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ext;
    cb(null, safe);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype);
    cb(ok ? null : new Error("Formato de imagen no permitido"), ok);
  },
});

// ---- Listado público ----
router.get("/", (req, res) => {
  const db = readDB();
  res.json({ products: db.products });
});

// ---- Subir foto de producto (admin) ----
router.post("/upload", requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No se recibió ninguna imagen." });
  const relPath = "uploads/" + req.file.filename;
  res.json({ path: relPath });
});

// ---- Crear producto (admin) ----
router.post("/", requireAdmin, (req, res) => {
  const { name, category, price, img, desc } = req.body || {};
  if (!name || !category || price === undefined || price === "") {
    return res.status(400).json({ error: "Nombre, categoría y precio son obligatorios." });
  }
  const priceNum = Number(price);
  if (Number.isNaN(priceNum) || priceNum < 0) {
    return res.status(400).json({ error: "El precio debe ser un número válido." });
  }

  const db = readDB();
  const product = {
    id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    name: String(name).trim(),
    category: String(category).trim(),
    price: priceNum,
    img: img || "",
    desc: desc || "",
  };
  db.products.push(product);
  writeDB(db);
  res.status(201).json({ product });
});

// ---- Editar producto (admin) ----
router.put("/:id", requireAdmin, (req, res) => {
  const db = readDB();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Producto no encontrado." });

  const { name, category, price, img, desc } = req.body || {};
  const p = db.products[idx];

  if (name !== undefined) p.name = String(name).trim();
  if (category !== undefined) p.category = String(category).trim();
  if (price !== undefined && price !== "") {
    const priceNum = Number(price);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      return res.status(400).json({ error: "El precio debe ser un número válido." });
    }
    p.price = priceNum;
  }
  if (img !== undefined && img !== "") p.img = img;
  if (desc !== undefined) p.desc = desc;

  db.products[idx] = p;
  writeDB(db);
  res.json({ product: p });
});

// ---- Borrar producto (admin) ----
router.delete("/:id", requireAdmin, (req, res) => {
  const db = readDB();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== req.params.id);
  if (db.products.length === before) {
    return res.status(404).json({ error: "Producto no encontrado." });
  }
  writeDB(db);
  res.json({ ok: true });
});

module.exports = router;
