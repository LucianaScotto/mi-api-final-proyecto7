require('dotenv').config();
const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

// Importación de routers por versión
const helloRouter = require('./api/v1/hello');
const saludoRouter = require('./api/v1/saludo');
const loginRouter = require('./api/v1/login');
const usuariosRouter = require('./api/v1/usuarios');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware global para interpretar cuerpos JSON
app.use(express.json());

// Carga de la documentación OpenAPI desde swagger.yaml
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

// Ruta de documentación Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));

// Ruta raíz informativa
app.get('/', (req, res) => {
  res.status(200).json({
    api: 'mi-api-final',
    version: '1.0.0',
    documentacion: '/api-docs',
    endpoints: {
      hello: 'GET /api/v1/hello',
      saludo: 'GET /api/v1/saludo/:nombre',
      login: 'POST /api/v1/login',
      usuarios: 'GET /api/v1/usuarios (requiere Bearer JWT)',
    },
  });
});

// Registro de endpoints v1
app.use('/api/v1/hello', helloRouter);
app.use('/api/v1/saludo', saludoRouter);
app.use('/api/v1/login', loginRouter);
app.use('/api/v1/usuarios', usuariosRouter);

// Manejador 404 para rutas no existentes
app.use((req, res) => {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// Arranca el servidor HTTP solo cuando se ejecuta directamente (local o Heroku)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Documentación Swagger en http://localhost:${PORT}/api-docs`);
  });
}

// Exporta la app Express para Vercel
module.exports = app;
