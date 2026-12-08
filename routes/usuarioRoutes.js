const express = require('express');
const router = express.Router();
const { obtenerPerfil, obtenerUsuarios, eliminarUsuario } = require('../controllers/usuarioController');
const { protegerRuta, esAdmin } = require('../middlewares/authMiddleware');
const validateId = require('../middlewares/validateId');

router.get('/perfil', protegerRuta, obtenerPerfil);
router.get('/', protegerRuta, esAdmin, obtenerUsuarios);
router.delete('/:id', protegerRuta, esAdmin, validateId, eliminarUsuario);

module.exports = router;