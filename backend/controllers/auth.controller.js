const bcrypt = require("bcrypt");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { validarConfiguracionJWT, generarToken } = require("../utils/jwt");
const crearError = require("../utils/crearError");
const esErrorDeConexion = require("../utils/esErrorDeConexion");

const HASH_FICTICIO = "$2b$12$jNKkb0CF/trwaGrK0I9SZeewDofFPQR8KLj8fvds9JIOeZJUJsYJ6";

function datosPublicos(user) {
  return { _id: String(user._id), nombre: user.nombre, email: user.email, rol: user.rol ?? "cliente" };
}

function traducirError(error, message) {
  if (error.esPublico) return error;
  if (error.code === 11000) return crearError(409, "El email ya esta registrado");
  if (error.name === "ValidationError") return crearError(400, "Datos de registro invalidos");
  if (esErrorDeConexion(error)) {
    return crearError(503, "La base de datos no esta disponible. Intente nuevamente mas tarde.");
  }
  return crearError(500, message);
}

const registrarUsuario = asyncHandler(async (req, res) => {
  try {
    const configuracion = validarConfiguracionJWT();
    const { nombre, email, password } = req.datos;
    if (await User.findOne({ email })) {
      throw crearError(409, "El email ya esta registrado");
    }

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ nombre, email, password: hash });
    const token = generarToken(user._id, configuracion);
    res.set("Cache-Control", "no-store").status(201).json({ token, user: datosPublicos(user) });
  } catch (error) {
    throw traducirError(error, "No se pudo registrar el usuario. Intente nuevamente mas tarde.");
  }
});

const iniciarSesion = asyncHandler(async (req, res) => {
  try {
    const configuracion = validarConfiguracionJWT();
    const { email, password } = req.datos;
    const user = await User.findOne({ email }).select("+password");
    const coincide = await bcrypt.compare(password, user ? user.password : HASH_FICTICIO);
    if (!user || !coincide) throw crearError(401, "Credenciales invalidas");

    const token = generarToken(user._id, configuracion);
    res.set("Cache-Control", "no-store").status(200).json({ token, user: datosPublicos(user) });
  } catch (error) {
    throw traducirError(error, "No se pudo iniciar sesion. Intente nuevamente mas tarde.");
  }
});

function obtenerUsuarioActual(req, res) {
  const { _id, nombre, email, rol } = req.user;
  res.status(200).json({ user: { _id, nombre, email, rol } });
}

module.exports = { registrarUsuario, iniciarSesion, obtenerUsuarioActual };
