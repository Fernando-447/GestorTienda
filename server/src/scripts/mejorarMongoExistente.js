'use strict';

/**
 * Script de actualización para una base de datos existente de Unidad 2 (Exportacion.js).
 * Corrige las brechas detectadas antes de conectar la App Web de Unidad 3:
 *  1. Agrega el campo `imagen` a los productos que no lo tengan.
 *  2. Crea la colección `usuarios` con contraseñas hasheadas y roles (cliente, vendedor, gerente, admin)
 *     vinculados a los clientes y empleados existentes.
 *  3. Sincroniza la colección `contadores` (ventas, clientes, usuarios) para evitar colisiones de _id.
 *  4. Crea índices únicos y de consulta rápida para el Dashboard y Checkout.
 */

const bcrypt = require('bcryptjs');
const config = require('../config/env');
const { connectMongo, ensureIndexes, closeMongo } = require('../db/mongoClient');
const { buildSeedData } = require('../db/seedData');
const { convertirFechas } = require('../db/fechas');

async function mejorarBaseExistente() {
  if (!config.mongoUri) {
    console.error('[X] Configura MONGO_URI en tu archivo .env para actualizar tu BD en MongoDB.');
    process.exit(1);
  }

  const db = await connectMongo();
  const seed = convertirFechas(buildSeedData());

  // 1. Asignar imagen a productos sin campo `imagen`
  const productos = await db.collection('productos').find({}).toArray();
  let imagenesAsignadas = 0;
  for (const prod of productos) {
    if (!prod.imagen) {
      const idx = ((Number(prod._id) - 1) % 18) + 1;
      await db.collection('productos').updateOne(
        { _id: prod._id },
        { $set: { imagen: `/images/products/prod-${idx}.svg` } }
      );
      imagenesAsignadas++;
    }
  }
  console.log(`[OK] Productos actualizados con imagen: ${imagenesAsignadas}`);

  // 2. Crear usuarios base si no existen y generar acceso para clientes existentes
  const passwordHash = await bcrypt.hash('InteliPro2026!', 10);
  for (const u of seed.usuarios) {
    await db.collection('usuarios').updateOne(
      { correo: u.correo },
      { $setOnInsert: u },
      { upsert: true }
    );
  }

  const clientes = await db.collection('clientes').find({ activo: true }).limit(20).toArray();
  let clientesConCuenta = 0;
  let maxUsuario = (await db.collection('usuarios').find().sort({ _id: -1 }).limit(1).toArray())[0]?._id || 5;

  for (const cli of clientes) {
    if (!cli.correo) continue;
    const correo = String(cli.correo).toLowerCase().trim();
    const existe = await db.collection('usuarios').findOne({ correo });
    if (!existe) {
      maxUsuario += 1;
      await db.collection('usuarios').insertOne({
        _id: maxUsuario,
        correo,
        nombre: cli.nombreCompleto || 'Cliente InteliPro',
        rol: 'cliente',
        passwordHash,
        idCliente: cli._id,
        idEmpleado: null,
        idTienda: 1,
        activo: true,
      });
      clientesConCuenta++;
    }
  }
  console.log(`[OK] Cuentas de clientes agregadas: ${clientesConCuenta}`);

  // 3. Sincronizar contadores atómicos según el máximo _id actual de cada colección
  for (const [colName, counterName] of [['ventas', 'ventas'], ['clientes', 'clientes'], ['usuarios', 'usuarios']]) {
    const ultimo = await db.collection(colName).find().sort({ _id: -1 }).limit(1).toArray();
    const maxId = ultimo[0]?._id || 0;
    await db.collection('contadores').updateOne(
      { _id: counterName },
      { $max: { seq: Number(maxId) } },
      { upsert: true }
    );
  }
  console.log('[OK] Contadores sincronizados.');

  // 3b. Cliente genérico "Público en general" para ventas de mostrador sin datos del cliente
  const publico = await db.collection('clientes').findOne({ esPublicoGeneral: true });
  if (!publico) {
    const seedPublico = seed.clientes.find((c) => c.esPublicoGeneral);
    const ocupado = await db.collection('clientes').findOne({ _id: seedPublico._id });
    const maxCli = (await db.collection('clientes').find().sort({ _id: -1 }).limit(1).toArray())[0]?._id || 0;
    await db.collection('clientes').insertOne({ ...seedPublico, _id: ocupado ? Number(maxCli) + 1000 : seedPublico._id });
    console.log('[OK] Cliente "Público en general" creado.');
  }

  // 4. Asegurar índices
  await ensureIndexes(db);
  console.log('[OK] Índices actualizados correctamente.');
}

mejorarBaseExistente()
  .catch((err) => {
    console.error('[X] Error durante la mejora:', err);
    process.exitCode = 1;
  })
  .finally(() => closeMongo());
