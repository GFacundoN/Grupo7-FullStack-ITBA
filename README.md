# Hermanos Jota — E-commerce de muebles artesanales

Proyecto del curso Full Stack Developer (ITBA), Grupo 7. Aplicación **React + Express + MongoDB** para la mueblería Hermanos Jota, con catálogo, carrito, registro e inicio de sesión, historial de pedidos y administración de productos.

## Enlaces

| | URL |
|---|---|
| Frontend en Vercel | [Abrir Hermanos Jota](https://client-neon-ten-45.vercel.app/) |
| API en Render | [Consultar el catálogo en JSON](https://backend-grupo7-hstl.onrender.com/api/productos) |
| Sitio estático de los sprints 1 y 2 | [Abrir la versión original en GitHub Pages](https://gfacundon.github.io/Grupo7-FullStack-ITBA/legacy-sprint-1-2/) |

> La primera consulta a la API puede tardar más después de un período de inactividad, mientras Render reactiva el servicio.

## Integrantes

| Nombre | GitHub |
|---|---|
| Niderhaus Franco | @franNider |
| Ferreira German | @GermanFerreiraa |
| Maximo Manicchio | @maxi919 |
| Gandolfo Facundo Nicolas | @GFacundoN |

## Tecnologías

- **Frontend** con React 19, Vite, React Router DOM, Context API, CSS adaptable y las fuentes Fraunces e Inter.
- **Backend** con Node.js, Express 5 y Mongoose. Usa JWT para la sesión y bcrypt para el hash de contraseñas.
- **Base de datos** MongoDB (`hermanos_jota`, con las colecciones `products`, `users` y `orders`).

## Funcionalidades

- El catálogo público muestra los productos y sus detalles. El carrito permite cambiar cantidades, quitar productos y ver subtotales, y se conserva en el navegador al recargar la página.
- Para confirmar un pedido de demostración se requiere una sesión. La API calcula el total con los precios del catálogo, guarda el pedido y lo muestra en el historial de la cuenta.
- Las cuentas con rol `admin` pueden crear, editar y eliminar productos. Las cuentas nuevas reciben el rol `cliente`.
- El formulario de contacto valida los datos y muestra la confirmación en el navegador.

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

El JWT se guarda en `localStorage` y la app lo valida con `GET /api/auth/me` al abrirse. Si la API rechaza el token, la app lo elimina. Si hay un problema de conexión, se puede reintentar la validación.

## Cómo ejecutarlo en local

Necesitás Node.js 22.12 o posterior, npm y una instancia de MongoDB local o en Atlas. Ejecutá cada bloque desde la raíz del repositorio en una terminal distinta.

### 1. Backend (puerto 5000)

```bash
cd backend
npm ci
```

Copiá [`backend/.env.example`](backend/.env.example) como `backend/.env`. Completá `MONGODB_URI` y `JWT_SECRET`, y conservá `JWT_EXPIRES_IN=24h` o ajustá la duración. En PowerShell, desde `backend`, podés copiarlo con `Copy-Item .env.example .env`. Para generar una clave en cualquier terminal con Node.js, usá `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

```bash
npm run seed
npm start
```

El seed carga los productos iniciales que falten y se puede repetir sin duplicarlos. Si ya tenés un catálogo, podés omitirlo. Comprobá la conexión en [el endpoint local del catálogo](http://localhost:5000/api/productos).

### 2. Frontend (puerto 5173)

```bash
cd client
npm ci
npm run dev
```

Abrí [la app local](http://localhost:5173). Si usás otro puerto u otra URL para el backend, ajustá `VITE_API_URL` en el cliente. Para generar la compilación de producción, ejecutá `npm run build` desde `client`.

### Pruebas del backend

```bash
cd backend
npm test
```

`npm test` ejecuta la suite sin una conexión real a MongoDB. Para las verificaciones con base de datos, `npm run test:atlas` comprueba el catálogo y puede cargar los productos iniciales que falten. `npm run test:auth:integration` prueba la autenticación con usuarios temporales. Ambos usan la conexión configurada en `MONGODB_URI`.

## Variables de entorno

El archivo `.env` real **nunca se sube a GitHub** (está en `.gitignore`). En producción las variables se cargan en el panel de cada servicio.

### Backend (`backend/.env` o panel de Render)

| Variable | Descripción |
|---|---|
| `MONGODB_URI` | URI de MongoDB. Para una instancia local, por ejemplo, `mongodb://127.0.0.1:27017/hermanos_jota`. En Atlas, usá la URI del clúster |
| `JWT_SECRET` | Clave aleatoria de al menos 32 bytes para firmar los tokens. Obligatoria |
| `JWT_EXPIRES_IN` | Duración del token, por ejemplo `24h`. Obligatoria |
| `PORT` | Puerto HTTP. Opcional, por defecto `5000` (Render lo define solo) |
| `CORS_ORIGIN` | URL del frontend permitida por CORS. Varias se separan con coma. Por defecto `http://localhost:5173`. En Render debe ser la URL del frontend publicado |

### Frontend (`client/.env` o panel de Vercel)

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL pública base de la API, con `/api` y sin barra final. Por defecto `http://localhost:5000/api`. En Vercel, `https://backend-grupo7-hstl.onrender.com/api` |

## API

En el modelo `Product`, `nombre` y `precio` son obligatorios. El catálogo también admite `descripcion`, `descripcionCorta`, `categoria`, `stock`, `imagenUrl`, `detalles` y `destacado`. En las rutas de productos, `:id` acepta el `_id` de MongoDB o el `id` numérico del catálogo. Para crear pedidos, usá el `_id` de MongoDB como `productoId`.

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/productos` | Array de productos ordenados por `id` |
| GET | `/api/productos/:id` | Un producto (`404` si no existe, `400` si el id es inválido) |
| POST | `/api/productos` | Producto creado, estado `201` |
| PUT | `/api/productos/:id` | Producto actualizado |
| DELETE | `/api/productos/:id` | `{ "mensaje": "...", "_id": "..." }` |

Crear, editar y eliminar requieren `Authorization: Bearer <token>` de un usuario administrador. Las consultas son públicas.

### Autenticación y pedidos

| Método | Ruta | Sesión | Respuesta |
|---|---|---|---|
| POST | `/api/auth/register` | No | `201` con `{ token, user }`. Pide `nombre`, `email` y `password` (8 caracteres o más) |
| POST | `/api/auth/login` | No | `{ token, user }`. Pide `email` y `password` |
| GET | `/api/auth/me` | Sí | `{ user }` |
| POST | `/api/pedidos` | Sí | `201` con `{ pedido }`. Pide `{ "productos": [{ "productoId": "...", "cantidad": 2 }] }` |
| GET | `/api/pedidos/mis-pedidos` | Sí | `{ pedidos }` del usuario del token, del más reciente al más antiguo |

Las rutas privadas reciben `Authorization: Bearer <token>`. La API toma el usuario del token, consulta los precios en MongoDB y calcula el total. Cada producto admite hasta 100 unidades por pedido.

### Errores

Todos tienen el formato `{ "status": 404, "error": "Not Found", "message": "Producto no encontrado" }`. Códigos usados: `400` datos inválidos, `401` sin sesión o token inválido, `403` sin permisos, `404` no encontrado, `409` email repetido, `429` demasiados intentos, `500` y `503` errores del servidor o de la base.

```bash
curl -X POST http://localhost:5000/api/productos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token-de-administrador>" \
  -d '{"nombre":"Mesa de centro","precio":120000,"stock":5}'
```

## Usuario administrador

Registrá una cuenta y cambiá su rol en la colección `users` de la base `hermanos_jota`. Desde `mongosh`, con esa base seleccionada, ejecutá lo siguiente.

```js
db.users.updateOne({ email: "correo@del-admin.com" }, { $set: { rol: "admin" } })
```

Volvé a iniciar sesión para que la interfaz lea el rol actualizado.

## Cómo probar el flujo completo

1. Registrate en `/registro` e iniciá sesión con la cuenta creada.
2. Agregá un producto, modificá la cantidad en `/carrito` y recargá para comprobar que el carrito se conserva.
3. Finalizá la compra, comprobá que el carrito se vacíe y buscá el pedido en `/mis-pedidos`.
4. Cerrá sesión y comprobá que `/perfil` y `/mis-pedidos` redirijan al inicio de sesión.
5. En el entorno local, entrá con una cuenta de administración, creá un producto de prueba, editá sus datos y eliminalo.

## Flujo de trabajo en Git

- `main` es la rama de entrega. `sprint-7-8` es la rama de integración de este sprint.
- Las ramas personales se llaman `feature/nombre-tarea` y salen de `sprint-7-8`.
- Nadie pushea directo a `main` ni a `sprint-7-8`: todo entra por Pull Request.
