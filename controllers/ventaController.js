const Venta = require('../models/Venta');
const Producto = require('../models/Producto');

// GET /api/ventas
const obtenerVentas = async (req, res, next) => {
  try {
    const ventas = await Venta.find()
      .populate('usuario', 'nombre email')
      .populate('producto', 'nombre precio categoria');
    res.json(ventas);
  } catch (error) {
    next(error);
  }
};

// GET /api/ventas/:id
const obtenerVentaPorId = async (req, res, next) => {
  try {
    const venta = await Venta.findById(req.params.id)
      .populate('usuario', 'nombre email')
      .populate('producto', 'nombre precio categoria');

    if (!venta) {
      return res.status(404).json({ mensaje: 'Venta no encontrada' });
    }
    res.json(venta);
  } catch (error) {
    next(error);
  }
};
// GET /api/ventas/mis-compras
const obtenerMisCompras = async (req, res, next) => {
  try {
    const ventas = await Venta.find({ usuario: req.usuario._id })
      .populate('producto', 'nombre precio categoria imagen')
      .sort({ createdAt: -1 });

    res.json(ventas);
  } catch (error) {
    next(error);
  }
};
// POST /api/ventas
const crearVenta = async (req, res, next) => {
  try {
    const { productoId, cantidad } = req.body;

    const producto = await Producto.findById(productoId);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    if (producto.stock < cantidad) {
      return res.status(400).json({
        mensaje: `Stock insuficiente. Disponible: ${producto.stock}, solicitado: ${cantidad}`,
      });
    }

    const total = producto.precio * cantidad;

    const nuevaVenta = await Venta.create({
      usuario: req.usuario._id,
      producto: producto._id,
      cantidad,
      total,
    });

    producto.stock -= cantidad;
    await producto.save();

    const ventaCompleta = await Venta.findById(nuevaVenta._id)
      .populate('usuario', 'nombre email')
      .populate('producto', 'nombre precio categoria');

    res.status(201).json(ventaCompleta);
  } catch (error) {
    next(error);
  }
};

module.exports = { obtenerVentas, obtenerVentaPorId, crearVenta ,obtenerMisCompras};