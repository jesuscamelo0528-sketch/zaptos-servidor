/*
  Configuración del servidor.
  ⚠️ Cambia estos valores antes de usar la tienda en serio.
*/
module.exports = {
  // Puerto donde corre el servidor en tu computador.
  PORT: process.env.PORT || 3000,

  // Frase secreta con la que un usuario se convierte en Administrador
  // al registrarse. Cámbiala por algo único y no la compartas públicamente.
  // Solo dásela a la(s) persona(s) que va(n) a manejar la tienda.
  CODIGO_ADMIN: "MG-DUEÑA-2026",

  // Clave usada para firmar la sesión de inicio de sesión. Cámbiala por
  // cualquier texto largo y aleatorio.
  SESSION_SECRET: "cambia-esta-frase-por-una-propia-y-larga-12345",
};
