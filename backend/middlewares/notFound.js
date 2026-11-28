const crearError = require("../utils/crearError");

const notFound = (req, res, next) => {
  next(crearError(404, `La ruta '${req.originalUrl}' no existe en este servidor.`));
};

module.exports = notFound;
