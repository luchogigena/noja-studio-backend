import Producto from '../models/Producto.js';
import Venta from '../models/Venta.js';

// GET /api/productos
// Filtros opcionales (query params):
//   ?categoria=material
//   ?precioMin=100&precioMax=2000
//   ?q=resina   (busca en nombre y descripción, sin distinguir mayúsculas)
const obtenerProductos = async (req, res, next) => {
  try {
    const { categoria, precioMin, precioMax, q } = req.query;
    const filtro = {};

    // Filtro 1: categoría exacta
    if (categoria) {
      filtro.categoria = categoria;
    }

    // Filtro 2: rango de precio
    if (precioMin || precioMax) {
      const min = Number(precioMin);
      const max = Number(precioMax);

      if ((precioMin && isNaN(min)) || (precioMax && isNaN(max))) {
        return res.status(400).json({ mensaje: 'precioMin y precioMax deben ser números' });
      }

      filtro.precio = {};
      if (precioMin) filtro.precio.$gte = min;
      if (precioMax) filtro.precio.$lte = max;
    }

    // Filtro 3: texto en nombre o descripción
    if (q) {
      const textoSeguro = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filtro.$or = [
        { nombre: { $regex: textoSeguro, $options: 'i' } },
        { descripcion: { $regex: textoSeguro, $options: 'i' } },
      ];
    }

    const productos = await Producto.find(filtro);
    res.json(productos);
  } catch (error) {
    next(error);
  }
};

// GET /api/productos/:id
const obtenerProductoPorId = async (req, res, next) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json(producto);
  } catch (error) {
    next(error);
  }
};

// POST /api/productos
const crearProducto = async (req, res, next) => {
  try {
    const { nombre, descripcion, precio, stock, categoria, imagen } = req.body;

    const nuevoProducto = await Producto.create({
      nombre,
      descripcion,
      precio,
      stock,
      categoria,
      imagen,
    });

    res.status(201).json(nuevoProducto);
  } catch (error) {
    next(error);
  }
};

// PUT /api/productos/:id
const actualizarProducto = async (req, res, next) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    const { nombre, descripcion, precio, stock, categoria, imagen } = req.body;

    producto.nombre = nombre ?? producto.nombre;
    producto.descripcion = descripcion ?? producto.descripcion;
    producto.precio = precio ?? producto.precio;
    producto.stock = stock ?? producto.stock;
    producto.categoria = categoria ?? producto.categoria;
    producto.imagen = imagen ?? producto.imagen;

    const productoActualizado = await producto.save();
    res.json(productoActualizado);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/productos/:id
const eliminarProducto = async (req, res, next) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    const tieneVentas = await Venta.exists({ 'productos.producto': producto._id });
    if (tieneVentas) {
      return res.status(409).json({
        mensaje: 'No se puede eliminar el producto porque tiene ventas asociadas',
      });
    }

    await producto.deleteOne();
    res.json({ mensaje: 'Producto eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

export {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};