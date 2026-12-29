const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    mensaje: "¡Api actualizada y mejorada!",
  });
});

module.exports = router;