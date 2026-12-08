import mongoose from 'mongoose';
const productoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del producto es obligatorio'],
      trim: true,
    },
    descripcion: {
      type: String,
      trim: true,
      default: '',
    },
    precio: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      validate: {
        validator: (valor) => valor > 0,
        message: 'El precio debe ser mayor a 0',
      },
    },

    stock: {
      type: Number,
      required: [true, 'El stock es obligatorio'],
      min: [0, 'El stock no puede ser negativo'],
      default: 0,
    },
    categoria: {
      type: String,
      enum: ['producto terminado', 'material', 'workshop'],
      required: [true, 'La categoría es obligatoria'],
    },

    imagen: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Producto', productoSchema);