const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");
const crearError = require("../utils/crearError");

const INTENTOS_ID = 5;

const errorDeCatalogo = () =>
  crearError(503, "No se pudo consultar el catalogo. Intente nuevamente mas tarde.");

const productoNoEncontrado = () => crearError(404, "Producto no encontrado");

async function crearConId(datos) {
  for (let intento = 0; intento < INTENTOS_ID; intento++) {
    const ultimo = await Product.findOne({ id: { $exists: true } }).sort({ id: -1 }).select("id");
    try {
      return await Product.create({ ...datos, id: (ultimo?.id ?? 0) + 1 });
    } catch (error) {
      if (error.code !== 11000 || intento === INTENTOS_ID - 1) throw error;
    }
  }
}

const obtenerProductos = asyncHandler(async (req, res) => {
  let productos;
  try {
    productos = await Product.find().select("-__v").sort({ id: 1 });
  } catch {
    throw errorDeCatalogo();
  }
  res.json(productos);
});

const obtenerProducto = asyncHandler(async (req, res) => {
  let producto;
  try {
    producto = await Product.findOne(req.filtro).select("-__v");
  } catch {
    throw errorDeCatalogo();
  }
  if (!producto) throw productoNoEncontrado();
  res.json(producto);
});

const crearProducto = asyncHandler(async (req, res) => {
  const producto = await crearConId(req.datos);
  res.status(201).json(await Product.findById(producto._id).select("-__v"));
});

const actualizarProducto = asyncHandler(async (req, res) => {
  const producto = await Product.findOneAndUpdate(req.filtro, req.datos, {
    returnDocument: "after",
    runValidators: true
  }).select("-__v");
  if (!producto) throw productoNoEncontrado();
  res.json(producto);
});

const eliminarProducto = asyncHandler(async (req, res) => {
  const producto = await Product.findOneAndDelete(req.filtro);
  if (!producto) throw productoNoEncontrado();
  res.json({ mensaje: "Producto eliminado correctamente", _id: producto._id });
});

module.exports = {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};
