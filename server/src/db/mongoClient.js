'use strict';

const { MongoClient } = require('mongodb');
const config = require('../config/env');

let client = null;
let database = null;

/**
 * Establece y reutiliza la conexión al clúster de MongoDB en la nube (Atlas o local).
 * @returns {Promise<import('mongodb').Db>}
 */
async function connectMongo() {
  if (database) return database;
  if (!config.mongoUri) {
    throw new Error('MONGO_URI no está configurado.');
  }

  client = new MongoClient(config.mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
  });

  await client.connect();
  database = client.db(config.mongoDb);
  await database.command({ ping: 1 });
  return database;
}

/**
 * Crea los índices necesarios en las colecciones corregidas de GestorTiendaNoSQL.
 * @param {import('mongodb').Db} db
 */
async function ensureIndexes(db) {
  await Promise.all([
    db.collection('usuarios').createIndex({ correo: 1 }, { unique: true }),
    db.collection('productos').createIndex({ 'categoria.idCategoria': 1, activo: 1 }),
    db.collection('inventario').createIndex({ idTienda: 1, idProducto: 1 }, { unique: true }),
    db.collection('ventas').createIndex({ fecha: 1 }),
    db.collection('ventas').createIndex({ 'tienda.idTienda': 1, fecha: 1 }),
    db.collection('ventas').createIndex({ 'cliente.idCliente': 1, fecha: -1 }),
    db.collection('ventas').createIndex({ numComprobante: 1 }, { unique: true }),
    db.collection('estadisticasTiendas').createIndex(
      { 'tienda.idTienda': 1, 'periodo.fechaInicio': 1, 'periodo.fechaFin': 1 },
      { unique: true }
    ),
  ]);
}

async function closeMongo() {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}

module.exports = { connectMongo, ensureIndexes, closeMongo };
