const mongoose = require('mongoose');

const validateId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: 'El ID proporcionado no es válido' });
  }

  next();
};

module.exports = validateId;