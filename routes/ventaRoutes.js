const express = require('express');
const router = express.Router();
const { obtenerVentas, obtenerVentaPorId, crearVenta, obtenerMisCompras } = require('../controllers/ventaController');
const { protegerRuta, esAdmin } = require('../middlewares/authMiddleware');

router.get('/', protegerRuta, esAdmin, obtenerVentas);
router.get('/mis-compras', protegerRuta, obtenerMisCompras);
router.get('/:id', protegerRuta, esAdmin, obtenerVentaPorId);
router.post('/', protegerRuta, crearVenta);


module.exports = router;