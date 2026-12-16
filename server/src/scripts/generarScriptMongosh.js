'use strict';

/**
 * Genera database/crear_bd_intelipro.js: un script para mongosh que crea la base
 * GestorTiendaNoSQL completa (colecciones con validación, datos e índices)
 * a partir de la misma semilla que usa la aplicación.
 *
 * Uso: npm run generar-mongosh   (desde /server)
 */

const fs = require('fs');
const path = require('path');
const { buildSeedData } = require('../db/seedData');
const { convertirFechas } = require('../db/fechas');
const { ESQUEMAS, INDICES } = require('../db/esquemas');

const SALIDA = path.resolve(__dirname, '../../../database/crear_bd_intelipro.js');
const ORDEN = ['tiendas', 'proveedores', 'productos', 'empleados', 'clientes', 'usuarios', 'inventario', 'ventas', 'contadores', 'estadisticasTiendas'];

// JSON → sintaxis de mongosh, con las fechas como ISODate("...")
function aMongosh(valor) {
  const json = JSON.stringify(convertirFechas(valor), (k, v) => v, 2);
  return json.replace(/"(fecha[A-Za-z]*)": "(\d{4}-\d{2}-\d{2}T[\d:.]+Z)"/g, '"$1": ISODate("$2")');
}

function generar() {
  const data = buildSeedData();
  const lineas = [];
  const L = (s = '') => lineas.push(s);

  L('// ============================================================================');
  L('//  Comercializadora InteliPro · Base de datos GestorTiendaNoSQL (MongoDB)');
  L('//  Script para mongosh: crea las colecciones con sus reglas de validación,');
  L('//  carga los datos de prueba y crea los índices que usa la aplicación web.');
  L('//');
  L('//  Archivo generado con `npm run generar-mongosh` (carpeta /server).');
  L('//  No lo edites a mano: cambia server/src/db/seedData.js o esquemas.js y regénéralo.');
  L('//');
  L('//  Cómo ejecutarlo (desde la raíz del proyecto):');
  L('//    Local:  mongosh --file database/crear_bd_intelipro.js');
  L('//    Atlas:  mongosh "mongodb+srv://USUARIO:CLAVE@cluster.xxxxx.mongodb.net" --file database/crear_bd_intelipro.js');
  L('//    Dentro de mongosh:  load("database/crear_bd_intelipro.js")');
  L('//');
  L('//  Contraseña de todas las cuentas de prueba: InteliPro2026!');
  L('// ============================================================================');
  L();
  L("const NOMBRE_BD = 'GestorTiendaNoSQL';");
  L('// Cambia a true para BORRAR la base existente y crearla de nuevo desde cero.');
  L('const REINICIAR = false;');
  L();
  L('const bd = db.getSiblingDB(NOMBRE_BD);');
  L();
  L('if (REINICIAR) {');
  L('  bd.dropDatabase();');
  L("  print('· Base anterior eliminada.');");
  L('} else if (bd.getCollectionNames().some((c) => bd.getCollection(c).estimatedDocumentCount() > 0)) {');
  L("  print('✗ La base ' + NOMBRE_BD + ' ya tiene datos. Pon REINICIAR = true para recrearla, o usa');");
  L("  print('  `npm run upgrade-db` si quieres conservar los datos que ya cargaron en la Unidad 2.');");
  L("  throw new Error('Base no vacía: no se hizo ningún cambio.');");
  L('}');
  L();
  L('// ─── 1. Colecciones con reglas de validación ($jsonSchema) ─────────────────');
  L(`const ESQUEMAS = ${JSON.stringify(ESQUEMAS, null, 2)};`);
  L();
  L('for (const [nombre, esquema] of Object.entries(ESQUEMAS)) {');
  L("  const opciones = { validator: { $jsonSchema: esquema }, validationLevel: 'moderate', validationAction: 'error' };");
  L('  if (bd.getCollectionNames().includes(nombre)) {');
  L('    bd.runCommand({ collMod: nombre, ...opciones });');
  L('  } else {');
  L('    bd.createCollection(nombre, opciones);');
  L('  }');
  L('}');
  L("print('✓ Colecciones creadas: ' + Object.keys(ESQUEMAS).join(', '));");
  L();
  L('// ─── 2. Datos ──────────────────────────────────────────────────────────────');
  for (const nombre of ORDEN) {
    const docs = data[nombre] || [];
    if (!docs.length) continue;
    L(`// ${nombre}: ${docs.length} documentos`);
    L(`bd.${nombre}.insertMany(${aMongosh(docs)});`);
    L(`print('✓ ${nombre}: ' + bd.${nombre}.countDocuments() + ' documentos');`);
    L();
  }
  L('// ─── 3. Índices ────────────────────────────────────────────────────────────');
  for (const [col, campos, opts] of INDICES) {
    L(`bd.${col}.createIndex(${JSON.stringify(campos)}${Object.keys(opts).length ? `, ${JSON.stringify(opts)}` : ''});`);
  }
  L("print('✓ Índices creados');");
  L();
  L("print('\\nBase ' + NOMBRE_BD + ' lista. Conecta la app con MONGO_URI y MONGO_DB=' + NOMBRE_BD + ' en el archivo .env');");

  fs.mkdirSync(path.dirname(SALIDA), { recursive: true });
  fs.writeFileSync(SALIDA, lineas.join('\n') + '\n', 'utf8');
  console.log(`[OK] Script generado: ${path.relative(process.cwd(), SALIDA)} (${(fs.statSync(SALIDA).size / 1024).toFixed(0)} KB)`);
}

generar();
