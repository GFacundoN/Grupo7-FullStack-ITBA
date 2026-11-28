const express = require("express");
const validarId = require("../middlewares/validarId");
const validarProducto = require("../middlewares/validarProducto");
const { proteger } = require("../middlewares/auth");
const soloAdmin = require("../middlewares/soloAdmin");
const {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require("../controllers/productos.controller");

const router = express.Router();

router
  .route("/")
  .get(obtenerProductos)
  .post(proteger, soloAdmin, validarProducto(), crearProducto);

router
  .route("/:id")
  .get(validarId, obtenerProducto)
  .put(proteger, soloAdmin, validarId, validarProducto({ parcial: true }), actualizarProducto)
  .delete(proteger, soloAdmin, validarId, eliminarProducto);

module.exports = router;
