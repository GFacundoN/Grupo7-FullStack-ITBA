const mongoose = require("mongoose");
const crearError = require("../utils/crearError");

function validarId(req, res, next) {
  const { id } = req.params;

  if (mongoose.isObjectIdOrHexString(id)) {
    req.filtro = { _id: id };
  } else if (/^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))) {
    req.filtro = { id: Number(id) };
  } else {
    return next(crearError(400, "Identificador de producto invalido"));
  }

  next();
}

module.exports = validarId;
