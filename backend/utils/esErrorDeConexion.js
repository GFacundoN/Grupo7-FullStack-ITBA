const ERRORES_DE_CONEXION = [
  "MongoServerSelectionError",
  "MongooseServerSelectionError",
  "MongoNetworkError",
  "MongoNetworkTimeoutError",
  "MongoNotConnectedError",
  "MongoTopologyClosedError"
];

function esErrorDeConexion(error) {
  return ERRORES_DE_CONEXION.includes(error.name);
}

module.exports = esErrorDeConexion;
