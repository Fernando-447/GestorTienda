'use strict';

// Cálculos y validaciones de la venta que se hacen en el servidor (nunca se confía en los totales del navegador).

const config = require('../config/env');

// Redondea a 2 decimales (centavos)
const round2 = (n) => Math.round(Number(n) * 100) / 100;

/**
 * Consolida productos repetidos en el carrito y valida cantidades enteras positivas.
 * Corrige el fallo de la Unidad 2 donde un mismo idProducto duplicado no sumaba sus cantidades.
 */
function consolidarCarrito(productosSolicitados) {
  if (!Array.isArray(productosSolicitados) || productosSolicitados.length === 0) {
    const err = new Error('El carrito de compras está vacío.');
    err.status = 400;
    throw err;
  }

  // Si un producto viene dos veces, se suman sus cantidades en un solo renglón
  const mapa = new Map();
  for (const item of productosSolicitados) {
    const idProducto = Number(item.idProducto);
    const cantidad = Number(item.cantidad);
    if (!Number.isInteger(idProducto) || idProducto <= 0 || !Number.isInteger(cantidad) || cantidad <= 0) {
      const err = new Error('Cada producto del carrito debe tener un idProducto válido y cantidad entera mayor a 0.');
      err.status = 400;
      throw err;
    }
    mapa.set(idProducto, (mapa.get(idProducto) || 0) + cantidad);
  }

  return Array.from(mapa.entries()).map(([idProducto, cantidad]) => ({ idProducto, cantidad }));
}

/**
 * Calcula subtotal, impuesto (4.3% unificado) y monto total en el servidor.
 */
function calcularTotalesVenta(detalle, tasaImpuesto = config.tasaImpuesto) {
  const subtotal = round2(detalle.reduce((acc, item) => acc + Number(item.subtotal), 0));
  const impuesto = round2(subtotal * tasaImpuesto);
  const monto = round2(subtotal + impuesto);
  return { subtotal, impuesto, monto, tasaImpuesto };
}

/**
 * Valida datos de tarjeta de pago simulado sin persistir número completo ni CVV.
 */
function validarPagoTarjeta(datosPago) {
  if (!datosPago || typeof datosPago !== 'object') {
    const err = new Error('Se requieren los datos de la tarjeta para procesar el pago.');
    err.status = 400;
    throw err;
  }

  const numeroLimpio = String(datosPago.numero || '').replace(/\D/g, '');
  const titular = String(datosPago.titular || '').trim();
  const expiracion = String(datosPago.expiracion || '').trim();
  const cvv = String(datosPago.cvv || '').replace(/\D/g, '');

  if (numeroLimpio.length < 15 || numeroLimpio.length > 16) {
    const err = new Error('El número de tarjeta debe contener 15 o 16 dígitos.');
    err.status = 400;
    throw err;
  }
  if (titular.length < 3) {
    const err = new Error('Ingresa el nombre del titular de la tarjeta.');
    err.status = 400;
    throw err;
  }
  const matchExp = expiracion.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!matchExp) {
    const err = new Error('La fecha de expiración debe tener formato MM/AA.');
    err.status = 400;
    throw err;
  }
  const mesExp = parseInt(matchExp[1], 10);
  const anioExp = 2000 + parseInt(matchExp[2], 10);
  const ahora = new Date();
  if (anioExp < ahora.getFullYear() || (anioExp === ahora.getFullYear() && mesExp < ahora.getMonth() + 1)) {
    const err = new Error('La tarjeta ingresada se encuentra vencida.');
    err.status = 400;
    throw err;
  }
  if (cvv.length < 3 || cvv.length > 4) {
    const err = new Error('El código CVV debe tener 3 o 4 dígitos.');
    err.status = 400;
    throw err;
  }

  // Simulación de tarjeta declinada si termina en 0000 para pruebas de UI
  if (numeroLimpio.endsWith('0000')) {
    const err = new Error('Pago declinado por el banco emisor (tarjeta de prueba terminada en 0000).');
    err.status = 402;
    throw err;
  }

  // La marca se detecta por los primeros dígitos de la tarjeta
  let marca = 'Tarjeta Bancaria';
  if (numeroLimpio.startsWith('4')) marca = 'Visa';
  else if (/^5[1-5]/.test(numeroLimpio) || /^2[2-7]/.test(numeroLimpio)) marca = 'Mastercard';
  else if (/^3[47]/.test(numeroLimpio)) marca = 'American Express';

  // Solo se guardan los últimos 4 dígitos; el número completo y el CVV nunca se almacenan
  return {
    metodo: 'Tarjeta',
    marca,
    ultimos4: numeroLimpio.slice(-4),
    titular,
    autorizacion: `AUTH-${Math.floor(100000 + Math.random() * 900000)}`,
    estatus: 'Aprobado',
  };
}

/**
 * Construye el rango de fechas UTC inclusive para consultas estadísticas.
 */
function resolverRangoFechas(fechaInicioStr, fechaFinStr) {
  const inicio = fechaInicioStr ? new Date(`${String(fechaInicioStr).slice(0, 10)}T00:00:00.000Z`) : new Date('2025-01-01T00:00:00.000Z');
  const fin = fechaFinStr ? new Date(`${String(fechaFinStr).slice(0, 10)}T23:59:59.999Z`) : new Date('2026-12-31T23:59:59.999Z');

  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime()) || inicio > fin) {
    const err = new Error('Rango de fechas inválido.');
    err.status = 400;
    throw err;
  }
  return { inicio, fin };
}

module.exports = {
  round2,
  consolidarCarrito,
  calcularTotalesVenta,
  validarPagoTarjeta,
  resolverRangoFechas,
};
