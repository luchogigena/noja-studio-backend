# Noja Studio – Backend (API REST)

**Alumno:** Luciano Gigena
**Materia:** Aplicaciones Web II – Examen IEFI (Docente: Antonio Caminos)

API REST de **Noja Studio**, un emprendimiento de piezas artesanales en resina epoxi. Gestiona **usuarios, productos y ventas**, con autenticación por JWT, contraseñas hasheadas con bcrypt, filtros de búsqueda y reglas de integridad entre las entidades.

| | URL |
|---|---|
| API en producción (Render) | https://noja-studio-backend.onrender.com |
| Frontend (Netlify) | https://noja-studio.netlify.app |
| Repositorio del frontend | https://github.com/luchogigena/noja-studio-frontend |
| Colección de Postman | [`postman/NojaStudio.postman_collection.json`](postman/NojaStudio.postman_collection.json) |

> **Nota:** el backend está en el plan gratuito de Render. Si nadie lo usó en un rato, el servicio "se duerme" y la primera petición puede tardar hasta 50 segundos.

---

## Stack

- **Node.js + Express 5** con JavaScript moderno (ES Modules: `import/export`, `async/await`, destructuring, optional chaining, arrow functions)
- **MongoDB Atlas + Mongoose** (base de datos NoSQL)
- **bcryptjs** para hashear contraseñas
- **jsonwebtoken (JWT)** para la autenticación
- **dotenv** para las variables de entorno
- **cors** para permitir las peticiones del frontend
- **nodemon** (desarrollo)

---

## Estructura del proyecto

```
├── config/
│   └── db.js                    conexión a MongoDB
├── controllers/                 lógica de negocio de cada entidad
│   ├── authController.js
│   ├── productoController.js
│   ├── usuarioController.js
│   └── ventaController.js
├── middlewares/
│   ├── authMiddleware.js        protegerRuta (JWT) y esAdmin (rol)
│   ├── errorHandler.js          manejo centralizado de errores
│   └── validateId.js            valida el formato de los IDs de MongoDB
├── models/                      esquemas de Mongoose
│   ├── Usuario.js
│   ├── Producto.js
│   └── Venta.js
├── routes/                      definición de endpoints (sin lógica de negocio)
├── seeds/
│   └── seed.js                  carga datos de ejemplo
├── postman/
│   └── NojaStudio.postman_collection.json
├── .env.example
└── server.js                    punto de entrada
```

---

## Variables de entorno

Crear un archivo `.env` en la raíz (hay un modelo en `.env.example`):

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `MONGO_URI` | Cadena de conexión a MongoDB | `mongodb+srv://usuario:contraseña@cluster.mongodb.net/nombreBaseDeDatos` |
| `JWT_SECRET` | Clave para firmar los tokens JWT | una frase larga y aleatoria |

> Para generar un `JWT_SECRET` seguro: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

---

## Cómo correrlo localmente

```bash
git clone https://github.com/luchogigena/noja-studio-backend.git
cd noja-studio-backend
npm install
# crear el .env a partir de .env.example
npm run seed     # carga datos de ejemplo (opcional, recomendado)
npm run dev      # inicia el servidor en http://localhost:3000
```

### Seed de la base de datos

`npm run seed` ejecuta `seeds/seed.js`, que:

1. **Limpia** las colecciones de ventas, productos y usuarios (por eso es idempotente: se puede correr varias veces y siempre deja el mismo resultado).
2. Crea **3 usuarios** con la contraseña hasheada con bcrypt.
3. Crea **7 productos** de las tres categorías.
4. Crea **3 ventas** de ejemplo y descuenta el stock correspondiente.

Funciona sobre una base vacía recién creada.

**Usuarios de prueba que crea el seed:**

| Rol | Email | Contraseña |
|---|---|---|
| Admin | `luciano@nojastudio.com` | `Admin1234` |
| Cliente | `ana@example.com` | `Cliente1234` |
| Cliente | `martin@example.com` | `Cliente1234` |

---

## Formato de las respuestas

Todas las respuestas son JSON:

| Caso | Formato |
|---|---|
| Consulta o creación exitosa | El recurso (`{ ... }`) o la lista de recursos (`[ ... ]`) |
| Login / registro | `{ usuario: { id, nombre, email, rol }, token }` |
| Eliminación exitosa | `{ mensaje: "..." }` |
| **Cualquier error** | `{ mensaje: "..." }` con un texto explicativo |

Todos los errores tienen siempre la propiedad `mensaje`, y el frontend la muestra al usuario.

### Códigos HTTP utilizados

| Código | Significado en esta API |
|---|---|
| `200 OK` | Consulta, actualización o eliminación correcta |
| `201 Created` | Recurso creado (registro, producto, venta) |
| `400 Bad Request` | Datos inválidos o faltantes, ID con formato inválido, stock insuficiente |
| `401 Unauthorized` | Falta el token, el token es inválido o expiró, o las credenciales son incorrectas |
| `403 Forbidden` | El usuario está autenticado pero no es administrador |
| `404 Not Found` | El recurso no existe |
| `409 Conflict` | La operación choca con los datos existentes (email repetido, borrar algo con ventas asociadas) |
| `500 Internal Server Error` | Error inesperado del servidor |

---

## Autenticación

1. El usuario se registra o inicia sesión y recibe un **token JWT** (válido por 7 días).
2. En las rutas protegidas, el token se envía en el header:
   ```
   Authorization: Bearer <token>
   ```
3. El middleware `protegerRuta` verifica el token y busca al usuario; `esAdmin` verifica que su rol sea `admin`.

Las contraseñas **nunca se guardan en texto plano**: se hashean con bcrypt antes de guardarse, y la API nunca las devuelve.

---

## Endpoints

**Acceso:** 🌐 público · 🔒 requiere token · 👑 requiere token de admin

### Auth – `/api/auth`

| Método | Ruta | Acceso | Body | Respuestas |
|---|---|---|---|---|
| POST | `/api/auth/registro` | 🌐 | `{ "nombre", "email", "password" }` | `201` usuario + token · `400` faltan datos, contraseña de menos de 6 caracteres o email inválido · `409` email ya registrado |
| POST | `/api/auth/login` | 🌐 | `{ "email", "password" }` | `200` usuario + token · `401` credenciales inválidas |

### Productos – `/api/productos`

| Método | Ruta | Acceso | Body | Respuestas |
|---|---|---|---|---|
| GET | `/api/productos` | 🌐 | – | `200` lista (acepta filtros, ver abajo) · `400` precio no numérico |
| GET | `/api/productos/:id` | 🌐 | – | `200` producto · `400` ID inválido · `404` no existe |
| POST | `/api/productos` | 👑 | `{ "nombre", "descripcion", "precio", "stock", "categoria", "imagen" }` | `201` producto creado · `400` validación |
| PUT | `/api/productos/:id` | 👑 | Cualquier campo del producto | `200` producto actualizado · `400` validación o ID inválido · `404` no existe |
| DELETE | `/api/productos/:id` | 👑 | – | `200` eliminado · `404` no existe · `409` tiene ventas asociadas |

**Validaciones de producto:** `nombre`, `precio`, `stock` y `categoria` son obligatorios · `precio > 0` · `stock >= 0` · `categoria` debe ser `producto terminado`, `material` o `workshop`.

#### Filtros de búsqueda (query params de `GET /api/productos`)

Todos son opcionales y se pueden combinar.

| Query param | Descripción | Ejemplo |
|---|---|---|
| `categoria` | Categoría exacta | `/api/productos?categoria=material` |
| `precioMin` | Precio mayor o igual a | `/api/productos?precioMin=1000` |
| `precioMax` | Precio menor o igual a | `/api/productos?precioMax=4000` |
| `q` | Texto contenido en el nombre o la descripción (no distingue mayúsculas) | `/api/productos?q=resina` |

Ejemplo combinado: `/api/productos?q=resina&categoria=producto terminado&precioMax=3000`

### Ventas – `/api/ventas`

| Método | Ruta | Acceso | Body | Respuestas |
|---|---|---|---|---|
| POST | `/api/ventas` | 🔒 | `{ "productos": [ { "productoId", "cantidad" } ] }` | `201` venta creada · `400` sin productos, cantidad inválida o stock insuficiente · `404` producto inexistente |
| GET | `/api/ventas/mis-compras` | 🔒 | – | `200` compras del usuario logueado |
| GET | `/api/ventas` | 👑 | – | `200` todas las ventas (con usuario y productos) |
| GET | `/api/ventas/:id` | 👑 | – | `200` venta · `400` ID inválido · `404` no existe |
| DELETE | `/api/ventas/:id` | 👑 | – | `200` venta anulada y stock repuesto · `404` no existe |

Ejemplo de body para crear una venta:
```json
{
  "productos": [
    { "productoId": "6650f1a2b3c4d5e6f7a8b9c0", "cantidad": 2 },
    { "productoId": "6650f1a2b3c4d5e6f7a8b9c1", "cantidad": 1 }
  ]
}
```

### Usuarios – `/api/usuarios`

| Método | Ruta | Acceso | Respuestas |
|---|---|---|---|
| GET | `/api/usuarios/perfil` | 🔒 | `200` datos del usuario logueado |
| GET | `/api/usuarios` | 👑 | `200` lista de usuarios (sin contraseñas) |
| GET | `/api/usuarios/:id/ventas` | 👑 | `200` ventas de ese usuario · `400` ID inválido · `404` usuario inexistente |
| DELETE | `/api/usuarios/:id` | 👑 | `200` eliminado · `404` no existe · `409` tiene ventas registradas |

---

## Modelo de datos y relaciones

```
Usuario 1 ──── N Venta N ──── N Producto
```

- **Usuario:** `nombre`, `email` (único, con formato válido), `password` (hasheada), `rol` (`admin` | `cliente`), `createdAt`, `updatedAt`.
- **Producto:** `nombre`, `descripcion`, `precio`, `stock`, `categoria`, `imagen`, `createdAt`, `updatedAt`.
- **Venta:** `usuario` (referencia a Usuario), `productos` (array de `{ producto: referencia a Producto, cantidad, precioUnitario }`), `total`, `fecha`.

Cada renglón de la venta guarda el **precio unitario del momento de la compra**, para que el historial no cambie si después se modifica el precio del producto. El **total lo calcula siempre el backend** con los precios de la base de datos (nunca se confía en un total enviado por el cliente).

Las relaciones se consultan con `populate` (por ejemplo, `GET /api/ventas` devuelve el nombre y el email del usuario, y los datos de cada producto) y con `GET /api/usuarios/:id/ventas`.

---

## Reglas de negocio e integridad

1. **Stock insuficiente:** no se puede comprar más unidades de las disponibles → `400` con un mensaje que indica el producto, el stock disponible y la cantidad pedida.
2. **Compra "todo o nada":** primero se validan **todos** los productos de la venta (que existan y que tengan stock). Solo si todo es válido se crea la venta y se descuenta el stock. Si un producto falla, no se modifica nada.
3. **Descuento de stock:** al confirmar una venta, se descuenta el stock de cada producto.
4. **No se puede eliminar un usuario** que tenga ventas asociadas → `409 Conflict`.
5. **No se puede eliminar un producto** que esté asociado a alguna venta → `409 Conflict`.
6. **Política de eliminación de ventas:** una venta **solo puede ser anulada por un administrador**. Al anularla, se elimina y **se repone el stock** de cada producto (con `$inc` de MongoDB). Se eligió esta política porque refleja lo que ocurre en un negocio real cuando un cliente cancela una compra: los productos vuelven a estar disponibles para la venta.

---

## Colección de Postman

El archivo `postman/NojaStudio.postman_collection.json` contiene todos los endpoints organizados por entidad, incluyendo los filtros y los casos de error (stock insuficiente, borrado con ventas asociadas, ID inválido).

**Cómo usarla:**
1. En Postman: **Import** → seleccionar el archivo.
2. La variable `baseUrl` apunta a producción. Para probar localmente, cambiarla a `http://localhost:3000/api` (en la pestaña *Variables* de la colección).
3. Ejecutar primero **Auth → Login admin**: el token se guarda automáticamente en la variable `token` y se usa en el resto de las peticiones.
4. **Productos → Listar productos** y **Usuarios → Listar usuarios** guardan IDs en variables para usarlos en las demás peticiones.

---

## Posibles mejoras

- Usar **transacciones** de MongoDB al crear una venta, para evitar inconsistencias si dos clientes compran el último producto al mismo tiempo.
- Paginación en los listados.
- Tests automatizados de los endpoints.
- Refresh tokens y cierre de sesión del lado del servidor.