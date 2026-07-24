# Noja Studio - Backend

API REST para Noja Studio, un emprendimiento de piezas artesanales en resina epoxi. Proyecto final de Aplicaciones Web II - IFTS 29.

API en producción: https://noja-studio-backend.onrender.com
Frontend: https://noja-studio.netlify.app

Nota: el backend está en el plan gratuito de Render, así que si nadie lo usó en un rato "se duerme" y la primera petición puede tardar hasta 50 segundos.

## Tecnologías

- Node.js + Express
- MongoDB + Mongoose
- JWT para autenticación
- bcryptjs para encriptar contraseñas
- dotenv
- cors

## Estructura del proyecto

```
config/         conexión a la base de datos
models/         esquemas de Mongoose (Usuario, Producto, Venta)
controllers/    lógica de cada entidad
routes/         endpoints
middlewares/    autenticación y manejo de errores
server.js       archivo principal
```

## Entidades

- **Usuario**: nombre, email, password (encriptada), rol (admin o cliente)
- **Producto**: nombre, descripción, precio, stock, categoría, imagen
- **Venta**: usuario, producto, cantidad, total

Reglas de negocio: no se puede borrar un producto que tenga ventas, ni un usuario que tenga ventas registradas.

## Cómo correrlo local

```
git clone https://github.com/luchogigena/noja-studio-backend.git
cd noja-studio-backend
npm install
```

Crear un `.env` con:

```
PORT=3000
MONGO_URI=tu_string_de_conexion_de_mongodb
JWT_SECRET=una_frase_secreta
```

Y correr:

```
npm run dev
```

## Endpoints

**Auth**
- POST /api/auth/registro
- POST /api/auth/login

**Usuarios**
- GET /api/usuarios/perfil (logueado)
- GET /api/usuarios (admin)
- DELETE /api/usuarios/:id (admin)

**Productos**
- GET /api/productos (público)
- GET /api/productos/:id (público)
- POST /api/productos (admin)
- PUT /api/productos/:id (admin)
- DELETE /api/productos/:id (admin)

**Ventas**
- GET /api/ventas (admin)
- GET /api/ventas/mis-compras (logueado)
- GET /api/ventas/:id (admin)
- POST /api/ventas (logueado)

## Autor

Luciano Gigena