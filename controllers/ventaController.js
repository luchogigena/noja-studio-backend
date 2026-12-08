import Venta from '../models/Venta.js';
import Producto from '../models/Producto.js';

// GET /api/ventas
const obtenerVentas = async (req, res, next) => {
  try {
    const ventas = await Venta.find()
      .populate('usuario', 'nombre email')
      .populate('productos.producto', 'nombre precio categoria imagen');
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
      .populate('productos.producto', 'nombre precio categoria imagen');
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
      .populate('productos.producto', 'nombre precio categoria imagen')
      .sort({ fecha: -1 });

    res.json(ventas);
  } catch (error) {
    next(error);
  }
};

// POST /api/ventas
// Body esperado: { productos: [ { productoId, cantidad }, ... ] }
const crearVenta = async (req, res, next) => {
  try {
    const { productos } = req.body;

    // Validación inicial: tiene que venir un array con al menos un producto
    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({ mensaje: 'La venta debe incluir al menos un producto' });
    }

    // FASE 1: validar TODOS los productos antes de tocar el stock
    const items = [];
    let total = 0;

    for (const { productoId, cantidad } of productos) {
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({
          mensaje: 'La cantidad de cada producto debe ser un número entero mayor a 0',
        });
      }

      const producto = await Producto.findById(productoId);
      if (!producto) {
        return res.status(404).json({ mensaje: `Producto no encontrado: ${productoId}` });
      }

      if (producto.stock < cantidad) {
        return res.status(400).json({
          mensaje: `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}, solicitado: ${cantidad}`,
        });
      }

      items.push({ producto, cantidad });
      total += producto.precio * cantidad;
    }

    // FASE 2: crear la venta con todos los renglones
    const nuevaVenta = await Venta.create({
      usuario: req.usuario._id,
      productos: items.map(({ producto, cantidad }) => ({
        producto: producto._id,
        cantidad,
        precioUnitario: producto.precio,
      })),
      total,
    });

    // FASE 3: descontar el stock de cada producto
    for (const { producto, cantidad } of items) {
      producto.stock -= cantidad;
      await producto.save();
    }

    // Devolver la venta con los datos completos del usuario y los productos
    const ventaCompleta = await Venta.findById(nuevaVenta._id)
      .populate('usuario', 'nombre email')
      .populate('productos.producto', 'nombre precio categoria imagen');

    res.status(201).json(ventaCompleta);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/ventas/:id
// Política: solo el admin puede anular una venta. Al anularla, se repone el stock de cada producto.
const eliminarVenta = async (req, res, next) => {
  try {
    const venta = await Venta.findById(req.params.id);
    if (!venta) {
      return res.status(404).json({ mensaje: 'Venta no encontrada' });
    }

    // Devolver al stock las unidades de cada renglón
    for (const item of venta.productos) {
      await Producto.findByIdAndUpdate(item.producto, {
        $inc: { stock: item.cantidad },
      });
    }

    await venta.deleteOne();
    res.json({ mensaje: 'Venta anulada correctamente. El stock fue repuesto.' });
  } catch (error) {
    next(error);
  }
};

export { obtenerVentas, obtenerVentaPorId, crearVenta, obtenerMisCompras, eliminarVenta };