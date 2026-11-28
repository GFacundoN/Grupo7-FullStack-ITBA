const { JsonWebTokenError } = require("jsonwebtoken");
const User = require("../models/User");
const { verificarToken } = require("../utils/jwt");
const crearError = require("../utils/crearError");
const esErrorDeConexion = require("../utils/esErrorDeConexion");

async function proteger(req, res, next) {
  res.set("Cache-Control", "no-store");
  const noAutorizado = () => {
    res.set("WWW-Authenticate", "Bearer");
    return next(crearError(401, "Autenticacion requerida o token invalido"));
  };
  const authorization = req.headers.authorization;
  let cantidad = 0;
  for (let i = 0; i < req.rawHeaders.length; i += 2) {
    if (req.rawHeaders[i].toLowerCase() === "authorization") cantidad++;
  }
  if (cantidad !== 1 || typeof authorization !== "string") return noAutorizado();
  const bearer = /^Bearer ([^\s,]+)$/i.exec(authorization);
  if (!bearer) return noAutorizado();

  let user;
  try {
    const payload = verificarToken(bearer[1]);
    user = await User.findById(payload.sub).select("_id nombre email rol");
  } catch (error) {
    if (error instanceof JsonWebTokenError) return noAutorizado();
    if (esErrorDeConexion(error)) {
      return next(crearError(503, "La base de datos no esta disponible. Intente nuevamente mas tarde."));
    }
    return next(crearError(500, "No se pudo autenticar la solicitud. Intente nuevamente mas tarde."));
  }
  if (!user) return noAutorizado();

  req.user = {
    id: String(user._id),
    _id: String(user._id),
    nombre: user.nombre,
    email: user.email,
    rol: user.rol ?? "cliente"
  };
  return next();
}

module.exports = { proteger };
