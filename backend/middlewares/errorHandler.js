const { STATUS_CODES } = require("node:http");
const esErrorDeConexion = require("../utils/esErrorDeConexion");

function interpretarError(err) {
  if (err.esPublico) return [err.status, err.message];
  if (err.type === "entity.parse.failed") {
    return [400, "El cuerpo de la peticion debe ser un objeto JSON valido"];
  }
  if (err.name === "ValidationError" || err.name === "CastError") return [400, "Datos invalidos"];
  if (esErrorDeConexion(err)) {
    return [503, "La base de datos no esta disponible. Intente nuevamente mas tarde."];
  }

  const status = err.status || err.statusCode || 500;
  if (status === 400) return [400, "El cuerpo de la peticion debe ser un objeto JSON valido"];
  if (status < 500) return [status, "No se pudo procesar la peticion"];
  return [500, "Error del servidor. Intente nuevamente mas tarde."];
}

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const [status, message] = interpretarError(err);
  if (status >= 500 && !err.esPublico) console.error("Error en el servidor:", err.name);

  res.status(status).json({ status, error: STATUS_CODES[status], message });
};

module.exports = errorHandler;
