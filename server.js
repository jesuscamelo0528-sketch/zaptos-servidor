const express = require("express");
const session = require("express-session");
const path = require("path");
const fs = require("fs");
const config = require("./lib/config");

const authRoutes = require("./lib/routes/auth");
const productRoutes = require("./lib/routes/products");

const app = express();

// Asegura que exista la carpeta de fotos subidas por el administrador
fs.mkdirSync(path.join(__dirname, "uploads"), { recursive: true });

app.use(express.json());
app.use(
  session({
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 días
    },
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

// Fotos de productos subidas desde el panel de administrador
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Sitio estático (la tienda y el panel de administrador)
app.use(express.static(path.join(__dirname, "public")));

// Convierte errores (ej: imagen inválida o muy pesada) en JSON en vez
// de una página de error genérica, para que el panel de admin pueda
// mostrar el mensaje correctamente.
app.use((err, req, res, next) => {
  if (!err) return next();
  console.error(err);
  res.status(400).json({ error: err.message || "Ocurrió un error inesperado." });
});

app.listen(config.PORT, () => {
  console.log("");
  console.log("  Margarita Guevara — servidor corriendo");
  console.log("  Tienda:  http://localhost:" + config.PORT);
  console.log("  Admin:   http://localhost:" + config.PORT + "/admin.html");
  console.log("");
});
