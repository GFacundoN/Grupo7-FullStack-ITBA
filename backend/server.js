const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const productosRoutes = require("./routes/productos.routes");
const authRoutes = require("./routes/auth.routes");
const pedidosRoutes = require("./routes/pedidos.routes");
const asegurarIndiceUsuarios = require("./utils/asegurarIndiceUsuarios");
const { validarConfiguracionJWT } = require("./utils/jwt");

const logger = require("./middlewares/logger");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

const origenesPermitidos = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origen) => origen.trim())
  .filter(Boolean);

app.use(cors({ origin: origenesPermitidos }));
app.use("/api/auth", authRoutes);
app.use(express.json());
app.use(logger);

app.use("/api/productos", productosRoutes);
app.use("/api/pedidos", pedidosRoutes);

app.get("/", (req, res) => {
  res.json({ mensaje: "Servidor de Hermanos Jota funcionando correctamente" });
});

app.use(notFound);      
app.use(errorHandler);  

async function startServer(port = PORT) {
  validarConfiguracionJWT();
  await connectDB();
  await asegurarIndiceUsuarios();
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`Servidor funcionando en http://localhost:${server.address().port}`);
      resolve(server);
    });
    server.once("error", reject);
  });
}

if (require.main === module) {
  startServer().catch(() => {
    console.error("No se pudo iniciar el servidor: revise la configuracion JWT, MongoDB y los indices requeridos.");
    process.exit(1);
  });
}

module.exports = { app, startServer };
