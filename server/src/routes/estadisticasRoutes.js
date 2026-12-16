'use strict';

// Rutas de estadísticas (/api/estadisticas): dashboard del gerente y vista del corporativo (Requerimiento 8).

const express = require('express');
const { getRepository } = require('../repositories');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/estadisticas/cadena: totales de todas las tiendas (solo corporativo)
router.get('/cadena', requireAuth, requireRole(['admin']), async (req, res, next) => {
  try {
    const repo = getRepository();
    const { fechaInicio, fechaFin } = req.query;
    const panorama = await repo.calcularPanoramaCadena(fechaInicio, fechaFin);
    res.json(panorama);
  } catch (err) {
    next(err);
  }
});

// GET /api/estadisticas/tienda/:idTienda?fechaInicio=&fechaFin=: dashboard de una tienda
router.get('/tienda/:idTienda', requireAuth, requireRole(['gerente', 'admin']), async (req, res, next) => {
  try {
    if (req.user.rol === 'gerente' && Number(req.params.idTienda) !== req.user.idTienda) {
      return res.status(403).json({ error: 'Solo tienes acceso a las estadísticas de tu sucursal asignada.' });
    }
    const repo = getRepository();
    const { fechaInicio, fechaFin } = req.query;
    const estadisticas = await repo.calcularEstadisticasTienda(req.params.idTienda, fechaInicio, fechaFin);
    res.json({ estadisticas });
  } catch (err) {
    next(err);
  }
});

// POST /api/estadisticas/tienda/:idTienda/guardar: guarda el corte del periodo en la base
router.post('/tienda/:idTienda/guardar', requireAuth, requireRole(['gerente', 'admin']), async (req, res, next) => {
  try {
    if (req.user.rol === 'gerente' && Number(req.params.idTienda) !== req.user.idTienda) {
      return res.status(403).json({ error: 'Solo puedes guardar cortes de tu sucursal asignada.' });
    }
    const repo = getRepository();
    const { fechaInicio, fechaFin } = req.body || {};
    const corte = await repo.guardarCorteEstadistico(
      req.params.idTienda,
      fechaInicio,
      fechaFin,
      req.user.nombre
    );
    res.status(201).json({
      mensaje: 'Corte estadístico guardado correctamente.',
      corte,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/estadisticas/cortes: historial de cortes guardados (el gerente solo ve los de su tienda)
router.get('/cortes', requireAuth, requireRole(['gerente', 'admin']), async (req, res, next) => {
  try {
    const idTienda = req.user.rol === 'gerente' ? req.user.idTienda : req.query.idTienda;
    const repo = getRepository();
    const cortes = await repo.listCortesEstadisticos(idTienda);
    res.json({ cortes });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
