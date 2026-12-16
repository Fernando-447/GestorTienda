'use strict';

// Script "npm run seed": carga en MongoDB Atlas los datos de prueba (tiendas, productos, inventario, usuarios y ventas).

const config = require('../config/env');
const { connectMongo, ensureIndexes, closeMongo } = require('../db/mongoClient');
const { buildSeedData } = require('../db/seedData');
const { convertirFechas } = require('../db/fechas');

async function seedMongo() {
  if (!config.mongoUri) {
    console.error('[X] Configura MONGO_URI en tu archivo .env antes de ejecutar npm run seed.');
    process.exit(1);
  }

  const db = await connectMongo();
  const data = buildSeedData();

  const colecciones = [
    'tiendas',
    'proveedores',
    'productos',
    'empleados',
    'clientes',
    'usuarios',
    'inventario',
    'ventas',
    'contadores',
  ];

  // Por cada colección: convierte las fechas de texto a Date y hace un upsert por _id
  // (si el documento existe se actualiza, si no se inserta). bulkWrite envía todo en una sola operación.
  for (const nombre of colecciones) {
    const docs = convertirFechas(data[nombre] || []);
    if (docs.length === 0) continue;
    const ops = docs.map((doc) => {
      const { _id, ...campos } = doc;
      return {
        updateOne: {
          filter: { _id },
          update: { $set: campos },
          upsert: true,
        },
      };
    });
    const res = await db.collection(nombre).bulkWrite(ops, { ordered: false });
    console.log(`[OK] ${nombre}: ${docs.length} docs (insertados: ${res.upsertedCount}, actualizados: ${res.modifiedCount})`);
  }

  await ensureIndexes(db);
  console.log('[OK] Índices verificados y creados.');
}

seedMongo()
  .catch((err) => {
    console.error('[X] Error al poblar MongoDB:', err);
    process.exitCode = 1;
  })
  .finally(() => closeMongo());
