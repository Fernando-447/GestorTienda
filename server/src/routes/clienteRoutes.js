'use strict';

// Rutas de clientes (/api/clientes): búsqueda para la venta en mostrador.

const express = require('express');
const { getRepository } = require('../repositories');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Búsqueda de clientes registrados para asociarlos a una venta de mostrador
router.get('/', requireAuth, requireRole(['vendedor', 'gerente', 'admin']), async (req, res, next) => {
  try {
    const repo = getRepository();
    const clientes = await repo.searchClientes(String(req.query.q || '').slice(0, 60));
    res.json({ clientes });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
