# Hermanos Jota — E-commerce de muebles artesanales

Proyecto del curso Full Stack Developer (ITBA), Grupo 7. Aplicación **React + Express + MongoDB** para la mueblería "Hermanos Jota": catálogo, carrito, registro e inicio de sesión con JWT, pedidos asociados a cada usuario y administración de productos.

## Enlaces

| | URL |
|---|---|
| **Frontend (Vercel/Netlify)** | https://client-neon-ten-45.vercel.app |
| **Backend (Render)** | https://backend-grupo7-hstl.onrender.com |
| Sitio estático Sprint 1 y 2 | https://gfacundon.github.io/Grupo7-FullStack-ITBA/index.html |

> El backend está en el plan free de Render: si nadie lo usó en un rato "se duerme" y la primera petición puede tardar 30-50 segundos en responder mientras arranca de nuevo.

## Integrantes

| Nombre | GitHub |
|---|---|
| Niderhaus Franco | @franNider |
| Ferreira German | @GermanFerreiraa |
| Maximo Manicchio | @maxi919 |
| Cingolani Lucio | @cingolanilucio29 |
| Gandolfo Facundo Nicolas | @GFacundoN |

## Tecnologías

- **Frontend:** React 19 con Vite, React Router DOM, Context API, CSS3 (Flexbox y media queries), fuentes Fraunces e Inter.
- **Backend:** Node.js, Express 5, Mongoose, CORS, bcrypt, jsonwebtoken, express-rate-limit y express-async-handler.
- **Base de datos:** MongoDB Atlas (base `hermanos_jota`, colecciones `products`, `users` y `orders`).

## Arquitectura

```
React (client)  ──fetch + JWT──▶  Express API (backend)  ──Mongoose──▶  MongoDB Atlas
```

El backend sigue el patrón MVC: las rutas definen los endpoints y los middlewares, los controllers tienen la lógica, los modelos describen los datos y `errorHandler` responde todos los errores.

```
├── backend/
│   ├── server.js            Express, CORS, JSON y registro de routers
│   ├── config/db.js         conexión a MongoDB (MONGODB_URI)
│   ├── models/              Product, User y Order
│   ├── routes/              auth, productos y pedidos
│   ├── controllers/         auth, productos y pedidos
│   ├── middlewares/         auth (JWT), soloAdmin, validaciones, logger, notFound y errorHandler
│   ├── utils/               JWT, errores e índice de usuarios
│   ├── scripts/             carga inicial y verificaciones
│   ├── data/productos.js    catálogo original usado por el seed
│   └── tests/               pruebas con node:test
├── client/
│   └── src/
│       ├── main.jsx, App.jsx    BrowserRouter, providers y rutas
│       ├── context/             AuthContext (sesión) y CarritoContext (carrito)
│       ├── components/          Navbar, Footer, ProtectedRoute, ProductForm, ...
│       ├── pages/               pantallas de la aplicación
│       ├── services/            llamadas a la API (auth, productos y pedidos)
│       └── styles/
└── legacy-sprint-1-2/       sitio HTML/CSS/JS de los sprints 1 y 2
```

## Rutas del frontend

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/` | Inicio | Público |
| `/productos` | Catálogo | Público |
| `/productos/:id` | Detalle | Público |
| `/contacto` | Formulario de contacto | Público |
| `/carrito` | Carrito (finalizar compra pide sesión) | Público |
| `/registro` | Crear cuenta | Público |
| `/login` | Iniciar sesión | Público |
| `/perfil` | Datos del usuario | Con sesión |
| `/mis-pedidos` | Historial de pedidos | Con sesión |
| `/admin/crear-producto` | Alta de producto | Administrador |
| `/admin/editar-producto/:id` | Edición de producto | Administrador |

El JWT se guarda en `localStorage` y al abrir la app se valida con `/api/auth/me`. Si es inválido o venció, la sesión se cierra.

## Cómo ejecutarlo en local

Requisitos: Node.js 20.19 o superior y una base MongoDB (Atlas o local).

### 1. Backend (puerto 5000)

```bash
cd backend
npm install
cp .env.example .env     # y completar MONGODB_URI, JWT_SECRET y JWT_EXPIRES_IN
npm run seed             # carga el catálogo inicial (se puede repetir sin duplicar)
npm start
```

Probá `http://localhost:5000/api/productos`.

### 2. Frontend (puerto 5173)

```bash
cd client
npm install
npm run dev
```

Abrí `http://localhost:5173`.

### Pruebas del backend

```bash
cd backend
npm test
```

## Variables de entorno

El archivo `.env` real **nunca se sube a GitHub** (está en `.gitignore`). En producción las variables se cargan en el panel de cada servicio.

**Backend** (`backend/.env`, o variables de entorno en Render):

| Variable | Descripción |
|---|---|
| `MONGODB_URI` | URI de conexión de MongoDB Atlas (con usuario y clave) |
| `JWT_SECRET` | Clave aleatoria de al menos 32 bytes para firmar los tokens. Obligatoria |
| `JWT_EXPIRES_IN` | Duración del token, por ejemplo `24h`. Obligatoria |
| `PORT` | Puerto HTTP. Opcional, por defecto `5000` (Render lo define solo) |
| `CORS_ORIGIN` | URL del frontend permitida por CORS. Varias se separan con coma. Por defecto `http://localhost:5173`. En Render debe ser la URL del frontend publicado |

**Frontend** (`client/.env`, o variables de entorno en Vercel/Netlify):

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API, por ejemplo `https://tu-backend.onrender.com/api`. Por defecto `http://localhost:5000/api`. Nunca poner credenciales acá |

## API

Modelo `Product`: `nombre` (String, obligatorio), `descripcion` (String), `precio` (Number, obligatorio), `stock` (Number) e `imagenUrl` (String). También se conservan, como opcionales, `categoria`, `descripcionCorta`, `detalles` y `destacado` del catálogo original. MongoDB genera `_id`, que es el identificador a usar.

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/productos` | Array de productos |
| GET | `/api/productos/:id` | Un producto (`404` si no existe, `400` si el id es inválido) |
| POST | `/api/productos` | Producto creado, estado `201` |
| PUT | `/api/productos/:id` | Producto actualizado |
| DELETE | `/api/productos/:id` | `{ "mensaje": "...", "_id": "..." }` |

Crear, editar y eliminar requieren `Authorization: Bearer <token>` de un usuario administrador. Las consultas son públicas.

### Autenticación y pedidos

| Método | Ruta | Sesión | Respuesta |
|---|---|---|---|
| POST | `/api/auth/register` | No | `201` con `{ token, user }`. Pide `nombre`, `email` y `password` (8 caracteres o más) |
| POST | `/api/auth/login` | No | `{ token, user }` |
| GET | `/api/auth/me` | Sí | `{ user }` |
| POST | `/api/pedidos` | Sí | `201` con `{ pedido }`. Pide `{ "productos": [{ "productoId": "...", "cantidad": 2 }] }` |
| GET | `/api/pedidos/mis-pedidos` | Sí | `{ pedidos }` del usuario del token |

Las contraseñas se guardan hasheadas con bcrypt. En los pedidos el usuario sale del token y los precios y el total salen de MongoDB. Cada producto admite hasta 100 unidades por pedido.

### Errores

Todos tienen el formato `{ "status": 404, "error": "Not Found", "message": "Producto no encontrado" }`. Códigos usados: `400` datos inválidos, `401` sin sesión o token inválido, `403` sin permisos, `404` no encontrado, `409` email repetido, `429` demasiados intentos, `500` y `503` errores del servidor o de la base.

```bash
curl -X POST http://localhost:5000/api/productos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token-de-administrador>" \
  -d '{"nombre":"Mesa de centro","precio":120000,"stock":5}'
```

## Usuario administrador

Los usuarios se registran como `cliente`. Para administrar el catálogo hay que registrarse y cambiar el rol a mano en MongoDB (Compass, Atlas o `mongosh`):

```js
db.users.updateOne({ email: "correo@del-admin.com" }, { $set: { rol: "admin" } })
```

Después se cierra la sesión y se vuelve a ingresar.

## Cómo probar el flujo completo

1. Registrarse en `/registro` e iniciar sesión.
2. Agregar productos al carrito y finalizar la compra desde `/carrito`.
3. Ver el pedido en `/mis-pedidos`.
4. Cerrar sesión y comprobar que `/perfil` y `/mis-pedidos` redirigen al login.
5. Con un usuario administrador, crear, editar y eliminar un producto.

## Flujo de trabajo en Git

- `main` es la rama de entrega. `sprint-7-8` es la rama de integración de este sprint.
- Las ramas personales se llaman `feature/nombre-tarea` y salen de `sprint-7-8`.
- Nadie pushea directo a `main` ni a `sprint-7-8`: todo entra por Pull Request.
