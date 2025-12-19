import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/index.js';
import authRoutes from './routes/auth.js';
import salesRoutes from './routes/sales.js';

const app = express();

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Dashboard de Ventas',
      version: '1.0.0',
      description: 'API REST para el Dashboard de Ventas con autenticación JWT y consultas optimizadas mediante Datamart',
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingrese el access token obtenido del endpoint /auth/login',
        },
      },
    },
    tags: [
      {
        name: 'Autenticación',
        description: 'Endpoints de autenticación y manejo de sesión',
      },
      {
        name: 'Ventas',
        description: 'Endpoints para consultar ventas y KPIs',
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'API Dashboard de Ventas',
}));

app.use('/auth', authRoutes);
app.use('/sales', salesRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.listen(config.port, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${config.port}`);
  console.log(`📚 Documentación API en http://localhost:${config.port}/api-docs`);
});

export default app;
