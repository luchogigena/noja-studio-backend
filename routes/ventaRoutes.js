import express from 'express';
import { obtenerVentas, obtenerVentaPorId, crearVenta, obtenerMisCompras, eliminarVenta } from '../controllers/ventaController.js';
import { protegerRuta, esAdmin } from '../middlewares/authMiddleware.js';
import validateId from '../middlewares/validateId.js';

const router = express.Router();


router.get('/', protegerRuta, esAdmin, obtenerVentas);
router.get('/mis-compras', protegerRuta, obtenerMisCompras);
router.get('/:id', protegerRuta, esAdmin, validateId, obtenerVentaPorId);
router.post('/', protegerRuta, crearVenta);
router.delete('/:id', protegerRuta, esAdmin, validateId, eliminarVenta);


export default router;