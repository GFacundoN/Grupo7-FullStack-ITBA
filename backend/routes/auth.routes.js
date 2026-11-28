const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { validarRegistro, validarLogin } = require("../middlewares/validarAuth");
const { proteger } = require("../middlewares/auth");
const { registrarUsuario, iniciarSesion, obtenerUsuarioActual } = require("../controllers/auth.controller");

function crearAuthRouter() {
  const router = express.Router();
  const limitarRegistro = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      status: 429,
      error: "Too Many Requests",
      message: "Demasiadas solicitudes de registro. Intente nuevamente mas tarde."
    }
  });

  const limitarLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      status: 429,
      error: "Too Many Requests",
      message: "Demasiados intentos de login. Intente nuevamente mas tarde."
    }
  });

  router.post("/register", limitarRegistro, express.json(), validarRegistro, registrarUsuario);
  router.post("/login", limitarLogin, express.json(), validarLogin, iniciarSesion);
  router.get("/me", proteger, obtenerUsuarioActual);

  return router;
}

module.exports = crearAuthRouter();
module.exports.crearAuthRouter = crearAuthRouter;
