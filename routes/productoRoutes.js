const express = require('express');
const router = express.Router();
const {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} = require('../controllers/productoController');
const { protegerRuta, esAdmin } = require('../middlewares/authMiddleware');

// Rutas públicas
router.get('/', obtenerProductos);
router.get('/:id', obtenerProductoPorId);

// Rutas protegidas (solo admin)
router.post('/', protegerRuta, esAdmin, crearProducto);
router.put('/:id', protegerRuta, esAdmin, actualizarProducto);
router.delete('/:id', protegerRuta, esAdmin, eliminarProducto);

module.exports = router;