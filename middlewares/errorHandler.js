const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  let statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  let mensaje = err.message || 'Error interno del servidor';

  // Error de Mongoose: id con formato inválido
  if (err.name === 'CastError') {
    statusCode = 400;
    mensaje = 'ID con formato inválido';
  }

  // Error de Mongoose: validación de esquema
  if (err.name === 'ValidationError') {
    statusCode = 400;
    mensaje = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Error de Mongoose: clave duplicada (ej. email único)
  if (err.code === 11000) {
    statusCode = 400;
    mensaje = 'Ya existe un registro con ese valor único (por ejemplo, el email)';
  }

  res.status(statusCode).json({ mensaje });
};

module.exports = errorHandler;