const express = require("express");
const { proteger } = require("../middlewares/auth");
const { crearPedido, obtenerMisPedidos } = require("../controllers/pedidos.controller");

const router = express.Router();

router.post("/", proteger, crearPedido);
router.get("/mis-pedidos", proteger, obtenerMisPedidos);

module.exports = router;
