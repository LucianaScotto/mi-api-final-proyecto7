require('dotenv').config();
const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

// Importación de routers desde la carpeta routes/
// (Renombrar api/ a routes/ evita que Vercel trate cada archivo como función serverless)
const helloRouter = require('./routes/v1/hello');
const saludoRouter = require('./routes/v1/saludo');
const loginRouter = require('./routes/v1/login');
const usuariosRouter = require('./routes/v1/usuarios');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware global para interpretar cuerpos JSON
app.use(express.json());

// Carga de la documentación OpenAPI desde swagger.yaml usando ruta absoluta
const swaggerDocument = YAML.load(path.join(__dirname, 'swagger.yaml'));
const SWAGGER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.36.0';
const swaggerOptions = {
  customSiteTitle: 'Mi API Final - Swagger UI',
  customCssUrl: `${SWAGGER_CDN}/swagger-ui.min.css`,
  customJs: [
    `${SWAGGER_CDN}/swagger-ui-bundle.min.js`,
    `${SWAGGER_CDN}/swagger-ui-standalone-preset.min.js`,
  ],
};

// Documentación interactiva Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));

// Ruta raíz de bienvenida e índice rápido de endpoints
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API REST de mi-api-final funcionando correctamente',
    documentacion: '/api-docs',
    endpoints: [
      'GET /api/v1/hello',
      'GET /api/v1/saludo/:nombre',
      'POST /api/v1/login',
      'GET /api/v1/usuarios (requiere Bearer JWT)',
    ],
  });
});

// Montaje de rutas de la API v1 (las URLs públicas se mantienen sin cambios)
app.use('/api/v1/hello', helloRouter);
app.use('/api/v1/saludo', saludoRouter);
app.use('/api/v1/login', loginRouter);
app.use('/api/v1/usuarios', usuariosRouter);

// Manejador para rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejador global de errores (500)
app.use((err, req, res, next) => {
  console.error('Error en el servidor:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
  });
});

// En local y Heroku inicia el servidor HTTP; en Vercel solo se exporta `app`
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Documentación Swagger en http://localhost:${PORT}/api-docs`);
  });
}

module.exports = app;
