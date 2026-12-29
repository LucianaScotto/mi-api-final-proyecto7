const express = require('express');
const jwt = require('jsonwebtoken');
const connectDB = require('../../config/db');
const { User, verifyPassword } = require('../../models/User');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        error: 'Los campos "email" y "password" son obligatorios.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        error: 'Error de configuración: JWT_SECRET no está definido en el servidor.',
      });
    }

    await connectDB();

    // Solicitamos explícitamente password porque tiene select: false en el esquema
    const usuario = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');

    if (!usuario || !verifyPassword(String(password), usuario.password)) {
      return res.status(401).json({
        error: 'Credenciales inválidas.',
      });
    }

    const payload = {
      sub: usuario._id.toString(),
      email: usuario.email,
      rol: usuario.rol,
    };

    const token = jwt.sign(payload, secret, { expiresIn: '2h' });

    return res.status(200).json({
      mensaje: 'Autenticación exitosa',
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error('Error en POST /api/v1/login:', error);
    return res.status(500).json({
      error: 'Error interno al iniciar sesión.',
    });
  }
});

module.exports = router;
