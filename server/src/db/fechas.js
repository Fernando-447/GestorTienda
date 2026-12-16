'use strict';

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

/**
 * Convierte a Date los campos de fecha (fecha, fechaActualiza, fechaRegistro, …)
 * que la semilla guarda como texto ISO. MongoDB debe almacenarlos como Date
 * para que los filtros por rango de fechas y $dateToString funcionen.
 */
function convertirFechas(valor, clave = '') {
  if (Array.isArray(valor)) return valor.map((v) => convertirFechas(v));
  if (valor && typeof valor === 'object' && !(valor instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(valor)) out[k] = convertirFechas(v, k);
    return out;
  }
  if (typeof valor === 'string' && /^fecha/i.test(clave) && ISO.test(valor)) return new Date(valor);
  return valor;
}

module.exports = { convertirFechas };
