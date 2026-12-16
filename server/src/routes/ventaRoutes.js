'use strict';

// Rutas de ventas (/api/ventas): registrar una venta, ver el historial y consultar un comprobante.

const express = require('express');
const { getRepository } = require('../repositories');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/ventas: registra una venta. Aquí se aplican las reglas de permisos antes de llamar al repositorio.
router.post(
  '/',
  requireAuth,
  requireRole(['cliente', 'vendedor', 'gerente', 'admin']),
  async (req, res, next) => {
    try {
      const { idTienda, tipoVenta, idVendedor, idCliente, productosSolicitados, datosPago, formaPago } = req.body || {};
      if (!idTienda) {
        return res.status(400).json({ error: 'Debes seleccionar una tienda para realizar la compra.' });
      }

      // Un cliente web siempre genera venta "En linea" con tarjeta; personal interno puede registrar venta "Fisica"
      const esPersonal = ['vendedor', 'gerente', 'admin'].includes(req.user.rol);
      const tipoFinal = esPersonal && tipoVenta === 'Fisica' ? 'Fisica' : 'En linea';
      const metodoPagoFinal = tipoFinal === 'En linea' ? 'Tarjeta' : (formaPago || 'Tarjeta');

      const repo = getRepository();
      const tiendaId = Number(idTienda);

      // El personal de sucursal solo registra ventas en su propia tienda.
      if (['vendedor', 'gerente'].includes(req.user.rol) && tiendaId !== Number(req.user.idTienda)) {
        return res.status(403).json({ error: 'Solo puedes registrar ventas en tu sucursal asignada.' });
      }

      // Un vendedor siempre vende a su nombre; gerente y corporativo eligen un vendedor de esa tienda.
      let vendedorFinal = null;
      if (tipoFinal === 'Fisica') {
        if (req.user.rol === 'vendedor') {
          vendedorFinal = req.user.idEmpleado;
        } else {
          vendedorFinal = Number(idVendedor || req.user.idEmpleado);
          const vendedores = await repo.listVendedoresByTienda(tiendaId);
          if (!vendedores.some((e) => Number(e._id) === vendedorFinal)) {
            return res.status(400).json({ error: 'El vendedor indicado no pertenece a esta sucursal.' });
          }
        }
      }

      // Todo es válido: se registra la venta en la base de datos
      const venta = await repo.crearVenta({
        user: req.user,
        idTienda: tiendaId,
        tipoVenta: tipoFinal,
        idVendedor: vendedorFinal,
        idCliente: esPersonal && idCliente ? Number(idCliente) : null,
        productosSolicitados,
        datosPago,
        formaPago: metodoPagoFinal,
      });

      res.status(201).json({
        mensaje: 'Venta registrada y comprobante emitido correctamente.',
        venta,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/ventas: historial de ventas según el rol del usuario
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const repo = getRepository();
    const ventas = await repo.listVentasByUser(req.user, { idTienda: req.query.idTienda });
    res.json({ ventas });
  } catch (err) {
    next(err);
  }
});

// GET /api/ventas/:idVenta: consulta un comprobante
router.get('/:idVenta', requireAuth, async (req, res, next) => {
  try {
    const repo = getRepository();
    const venta = await repo.getVentaById(req.params.idVenta, req.user);
    if (!venta) {
      return res.status(404).json({ error: 'Comprobante no encontrado.' });
    }
    // Vendedor y gerente solo consultan comprobantes de su sucursal.
    if (['vendedor', 'gerente'].includes(req.user.rol) && Number(venta.tienda?.idTienda) !== Number(req.user.idTienda)) {
      return res.status(404).json({ error: 'Comprobante no encontrado.' });
    }
    res.json({ venta });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
