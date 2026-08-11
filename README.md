# Margarita Guevara — tienda con servidor propio

La tienda tiene:

- **Registro e inicio de sesión** para clientes.
- **Un administrador** que puede agregar, editar y borrar productos (incluida
  la foto), desde un panel en `/admin.html`.
- El catálogo se maneja desde el panel de administrador — no hay que editar
  código. Todo queda guardado en la carpeta `db/`.

## Qué es cada carpeta

- `public/` — la tienda y el panel de administrador (lo que ve el navegador).
- `lib/` — el código del servidor (rutas, sesión, base de datos).
- `db/` — donde queda guardada la información: usuarios y productos.
- `uploads/` — las fotos que subas desde el panel de administrador.
- `server.js` — el archivo que arranca todo.
- `iniciar-tienda-windows.bat` / `iniciar-tienda-mac.command` — para abrir la
  tienda con doble clic, sin usar la terminal.

## 1. Instalar (una sola vez)

Necesitas tener [Node.js](https://nodejs.org) instalado (versión 18 o más
nueva) — descárgalo e instálalo si no lo tienes.

## 2. Configurar tu código de administrador

Abre el archivo `lib/config.js` con el Bloc de notas (o cualquier editor) y
cambia esta línea por una frase secreta tuya:

```js
CODIGO_ADMIN: "MG-DUEÑA-2026",
```

Esa frase es lo que convierte a alguien en **administrador** cuando se
registra. No la compartas en público.

## 3. Abrir la tienda

- **Windows**: haz doble clic en `iniciar-tienda-windows.bat`.
- **Mac**: haz doble clic en `iniciar-tienda-mac.command`.
  - Si Mac te avisa que es de un "desarrollador no identificado": clic
    derecho sobre el archivo → **Abrir** → confirmar **Abrir**. Solo hay
    que hacerlo la primera vez.

La primera vez tardará un poco instalando (verás una ventana negra con
texto moviéndose) y luego se abrirá tu navegador solo en `localhost:3000`
con la tienda. Las siguientes veces abre directo.

Para apagar la tienda, cierra esa ventana negra (o presiona `Ctrl + C` /
`Cmd + C` dentro de ella).

### Alternativa por terminal

Si prefieres hacerlo por comandos, dentro de la carpeta:

```bash
npm install   # solo la primera vez
npm start
```

Y abre `http://localhost:3000` en tu navegador.

## 4. Crear tu cuenta de administrador

1. Entra a `http://localhost:3000`.
2. Haz clic en **Iniciar sesión** (arriba a la derecha) → pestaña
   **Registrarme**.
3. Llena tus datos y en **"Código de administrador"** escribe la frase que
   pusiste en `lib/config.js`.
4. Dale a **Crear cuenta** — ahora eres administradora y verás el enlace
   **Administrar** en el menú, que te lleva al panel de productos.

Cualquier otra persona que se registre **sin** ese código queda como
cliente normal (puede comprar, no puede editar productos).

## 5. Usar el panel de administrador

En `/admin.html` puedes:

- **Agregar un producto**: nombre, categoría, precio, descripción y una
  foto desde tu computador.
- **Editar cualquier producto** existente (incluida la foto).
- **Eliminar** un producto.

Los cambios se ven al instante en la tienda.

## Si quieres mudar la tienda a otro computador

Copia toda esta carpeta completa (incluyendo `db/` y `uploads/`, que es
donde está guardada tu información) al nuevo lugar.

## Nota sobre seguridad

Este servidor está pensado para correr en tu propio computador o en una red
de confianza. Si más adelante quieres publicarlo en internet para que
cualquiera lo visite, dímelo y te ayudo a dejarlo listo para eso (HTTPS,
variables de entorno, etc.).
