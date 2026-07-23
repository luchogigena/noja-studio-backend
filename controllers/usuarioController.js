const Usuario = require('../models/Usuario');
const Venta = require('../models/Venta');

// GET /api/usuarios/perfil
const obtenerPerfil = async (req, res, next) => {
  try {
    res.json(req.usuario);
  } catch (error) {
    next(error);
  }
};

// GET /api/usuarios
const obtenerUsuarios = async (req, res, next) => {
  try {
    const usuarios = await Usuario.find().select('-password');
    res.json(usuarios);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/usuarios/:id
const eliminarUsuario = async (req, res, next) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    const tieneVentas = await Venta.exists({ usuario: usuario._id });
    if (tieneVentas) {
      return res.status(400).json({
        mensaje: 'No se puede eliminar el usuario porque tiene ventas registradas',
      });
    }

    await usuario.deleteOne();
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

module.exports = { obtenerPerfil, obtenerUsuarios, eliminarUsuario };