const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const nombre = (req.query.nombre || '').trim();
  if (!nombre) {
    return res.status(400).json({
      error: 'Debes enviar el parámetro "nombre" en la ruta (/saludo/Ana) o como query (?nombre=Ana).',
    });
  }
  return res.status(200).json({
    mensaje: `Hola, ${nombre}!`,
  });
});

router.get('/:nombre', (req, res) => {
  const nombre = req.params.nombre.trim();
  return res.status(200).json({
    mensaje: `Hola, ${nombre}!`,
  });
});

module.exports = router;
