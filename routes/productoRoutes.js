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
const validateId = require('../middlewares/validateId');

// Rutas públicas
router.get('/', obtenerProductos);
router.get('/:id', validateId, obtenerProductoPorId);

// Rutas protegidas (solo admin)
router.post('/', protegerRuta, esAdmin, crearProducto);
router.put('/:id', protegerRuta, esAdmin, validateId, actualizarProducto);
router.delete('/:id', protegerRuta, esAdmin, validateId, eliminarProducto);


module.exports = router;