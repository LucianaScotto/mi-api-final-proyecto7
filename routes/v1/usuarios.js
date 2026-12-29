const express = require('express');
const connectDB = require('../../config/db');
const { User } = require('../../models/User');
const verificarToken = require('../../middlewares/auth');

const router = express.Router();

router.get('/', verificarToken, async (req, res) => {
  try {
    await connectDB();

    // Excluimos explícitamente password como doble capa de seguridad
    const usuarios = await User.find().select('-password').sort({ createdAt: -1 });

    return res.status(200).json({
      total: usuarios.length,
      solicitadoPor: req.user.email,
      usuarios,
    });
  } catch (error) {
    console.error('Error en GET /api/v1/usuarios:', error);
    return res.status(500).json({
      error: 'Error al obtener los usuarios desde MongoDB Atlas.',
    });
  }
});

module.exports = router;