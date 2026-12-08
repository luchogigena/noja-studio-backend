import express from 'express';
import { obtenerPerfil, obtenerUsuarios, eliminarUsuario } from '../controllers/usuarioController.js';
import { protegerRuta, esAdmin } from '../middlewares/authMiddleware.js';
import validateId from '../middlewares/validateId.js';

const router = express.Router();

router.get('/perfil', protegerRuta, obtenerPerfil);
router.get('/', protegerRuta, esAdmin, obtenerUsuarios);
router.delete('/:id', protegerRuta, esAdmin, validateId, eliminarUsuario);

export default router;