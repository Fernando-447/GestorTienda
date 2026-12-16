'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const { getRepository } = require('./repositories');

const authRoutes = require('./routes/authRoutes');
const tiendaRoutes = require('./routes/tiendaRoutes');
const ventaRoutes = require('./routes/ventaRoutes');
const estadisticasRoutes = require('./routes/estadisticasRoutes');
const clienteRoutes = require('./routes/clienteRoutes');
const personalRoutes = require('./routes/personalRoutes');

// Crea el servidor Express: configura los middlewares, registra las rutas de la API y el manejo de errores.
function createApp() {
  const app = express();
  // cors permite peticiones desde el frontend; express.json convierte el cuerpo de la petición en objeto
  app.use(cors());
  app.use(express.json());

  // Ruta de prueba para saber si la API está viva y en qué modo trabaja (mongodb o demo)
  app.get('/api/health', (_req, res) => {
    const repo = getRepository();
    res.json({
      status: 'ok',
      servicio: 'Comercializadora InteliPro API',
      modoBaseDatos: repo.mode,
      tasaImpuestoPct: Number((config.tasaImpuesto * 100).toFixed(2)),
    });
  });

  // Cada grupo de rutas vive en su propio archivo dentro de /routes
  app.use('/api/auth', authRoutes);
  app.use('/api/tiendas', tiendaRoutes);
  app.use('/api/ventas', ventaRoutes);
  app.use('/api/estadisticas', estadisticasRoutes);
  app.use('/api/clientes', clienteRoutes);
  app.use('/api/personal', personalRoutes);

  // Si existe la versión compilada del frontend (npm run build), el mismo servidor la muestra en el navegador
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  // Manejador de errores: cualquier error lanzado en las rutas se responde como JSON con su código HTTP
  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({
      error: err.message || 'Error interno del servidor.',
    });
  });

  return app;
}

module.exports = { createApp };
