'use strict';

// Punto de entrada del servidor (npm start): conecta con MongoDB Atlas y arranca la API.

const config = require('./config/env');
const { connectMongo, ensureIndexes } = require('./db/mongoClient');
const { getRepository } = require('./repositories');
const { createApp } = require('./app');

async function start() {
  // Si hay MONGO_URI en el .env se conecta a la nube; si no, usa el modo demo con un archivo JSON local
  if (config.mongoUri) {
    try {
      const db = await connectMongo();
      await ensureIndexes(db);
      console.log(`[MongoDB] Conectado a la nube (${config.mongoDb}).`);
    } catch (err) {
      console.error('[MongoDB] No fue posible conectar con MONGO_URI:', err.message);
      // Sin base de datos no tiene sentido seguir: se detiene el servidor
      process.exit(1);
    }
  } else {
    console.log('[Modo Demo] MONGO_URI vacío: usando almacenamiento local en server/data/demo-db.json.');
    console.log('            Configura MONGO_URI en .env cuando conectes tu clúster de MongoDB Atlas.');
  }

  const app = createApp();
  const repo = getRepository();

  // Empieza a escuchar peticiones en el puerto configurado (4000 por defecto)
  app.listen(config.port, () => {
    console.log(`[API] Comercializadora InteliPro escuchando en http://localhost:${config.port} (modo: ${repo.mode})`);
  });
}

start();
