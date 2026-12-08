import mongoose from 'mongoose';

const validateId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ mensaje: 'El ID proporcionado no es válido' });
  }

  next();
};

export default validateId;