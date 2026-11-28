const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const Product = require("../models/Product");
const crearError = require("../utils/crearError");

const CANTIDAD_MAXIMA = 100;

function agruparCantidades(productos) {
  if (!Array.isArray(productos) || productos.length === 0) {
    throw crearError(400, "El carrito no puede estar vacio.");
  }

  const cantidades = new Map();

  for (const item of productos) {
    const { productoId, cantidad } = item || {};

    if (typeof productoId !== "string" || !mongoose.isObjectIdOrHexString(productoId)) {
      throw crearError(400, "Identificador de producto invalido.");
    }

    const id = productoId.toLowerCase();
    const acumulada = (cantidades.get(id) || 0) + cantidad;

    if (!Number.isSafeInteger(cantidad) || cantidad < 1 || acumulada > CANTIDAD_MAXIMA) {
      throw crearError(400, `La cantidad de cada producto debe ser un entero entre 1 y ${CANTIDAD_MAXIMA}.`);
    }

    cantidades.set(id, acumulada);
  }

  return cantidades;
}

const crearPedido = asyncHandler(async (req, res) => {
  const cantidades = agruparCantidades(req.body?.productos);
  const encontrados = await Product.find({ _id: { $in: [...cantidades.keys()] } });

  if (encontrados.length !== cantidades.size) {
    throw crearError(404, "Uno o mas productos del carrito no existen en el catalogo.");
  }

  const porId = new Map(encontrados.map((producto) => [String(producto._id), producto]));
  const items = [...cantidades].map(([id, cantidad]) => {
    const producto = porId.get(id);
    return { productoId: producto._id, nombre: producto.nombre, cantidad, precioUnitario: producto.precio };
  });
  const total = items.reduce((suma, item) => suma + item.precioUnitario * item.cantidad, 0);

  const pedido = await Order.create({ usuario: req.user.id, productos: items, total });
  res.status(201).json({ pedido });
});

const obtenerMisPedidos = asyncHandler(async (req, res) => {
  const pedidos = await Order.find({ usuario: req.user.id }).sort({ fecha: -1 });
  res.json({ pedidos });
});

module.exports = { crearPedido, obtenerMisPedidos };
