'use strict';

const path = require('path');
const crypto = require('crypto');
const dotenv = require('dotenv');

// Carga .env desde la raíz del proyecto o desde /server
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  mongoUri: (process.env.MONGO_URI || '').trim(),
  mongoDb: (process.env.MONGO_DB || 'GestorTiendaNoSQL').trim(),
  // Sin JWT_SECRET se genera uno aleatorio por arranque: nunca un valor fijo conocido.
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(48).toString('hex'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  // Tasa unificada de impuesto según el caso práctico (Req 8: 4.3%)
  tasaImpuesto: Number(process.env.TASA_IMPUESTO || 0.043),
};

if (!process.env.JWT_SECRET) {
  console.warn('[Seguridad] JWT_SECRET no está definido: se usa una clave aleatoria y las sesiones se cierran al reiniciar el servidor.');
}

module.exports = config;
