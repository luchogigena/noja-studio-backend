import express from 'express';
import {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from '../controllers/productoController.js';
import { protegerRuta, esAdmin } from '../middlewares/authMiddleware.js';
import validateId from '../middlewares/validateId.js';

const router = express.Router();

// Rutas públicas
router.get('/', obtenerProductos);
router.get('/:id', validateId, obtenerProductoPorId);

// Rutas protegidas (solo admin)
router.post('/', protegerRuta, esAdmin, crearProducto);
router.put('/:id', protegerRuta, esAdmin, validateId, actualizarProducto);
router.delete('/:id', protegerRuta, esAdmin, validateId, eliminarProducto);

export default router;