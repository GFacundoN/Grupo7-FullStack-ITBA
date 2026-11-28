const crearError = require("../utils/crearError");

function soloAdmin(req, res, next) {
  if (req.user?.rol !== "admin") {
    return next(crearError(403, "Acceso denegado. Se requiere rol de administrador."));
  }
  next();
}

module.exports = soloAdmin;
