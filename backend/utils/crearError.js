function crearError(status, message) {
  const error = new Error(message);
  error.status = status;
  error.esPublico = true;
  return error;
}

module.exports = crearError;
