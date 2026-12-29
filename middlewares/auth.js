const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({
      error: 'Error de configuración: JWT_SECRET no está definido en el servidor.',
    });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Acceso denegado. Proporciona un token Bearer válido.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded; // Datos del payload disponibles en el siguiente handler
    return next();
  } catch (error) {
    return res.status(401).json({
      error: 'Token JWT inválido o expirado.',
    });
  }
}

module.exports = verificarToken;