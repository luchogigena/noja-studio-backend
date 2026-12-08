const express = require('express');
const router = express.Router();
const { obtenerVentas, obtenerVentaPorId, crearVenta, obtenerMisCompras } = require('../controllers/ventaController');
const { protegerRuta, esAdmin } = require('../middlewares/authMiddleware');
const validateId = require('../middlewares/validateId');

router.get('/', protegerRuta, esAdmin, obtenerVentas);
router.get('/mis-compras', protegerRuta, obtenerMisCompras);
router.get('/:id', protegerRuta, esAdmin, validateId, obtenerVentaPorId);
router.post('/', protegerRuta, crearVenta);


module.exports = router;