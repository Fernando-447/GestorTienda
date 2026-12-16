'use strict';

// Rutas de tiendas (/api/tiendas): lista de sucursales, catálogo, vendedores e inventario.

const express = require('express');
const { getRepository } = require('../repositories');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/tiendas: sucursales activas (público, se usa en el selector de tienda)
router.get('/', async (_req, res, next) => {
  try {
    const repo = getRepository();
    const tiendas = await repo.listTiendas();
    res.json({ tiendas });
  } catch (err) {
    next(err);
  }
});

// GET /api/tiendas/:idTienda/catalogo?categoria=&q=: productos con existencia en esa tienda
router.get('/:idTienda/catalogo', async (req, res, next) => {
  try {
    const repo = getRepository();
    const { categoria = '', q = '' } = req.query;
    const result = await repo.listCatalogo(req.params.idTienda, { categoria, q });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/tiendas/:idTienda/vendedores: vendedores activos de la tienda
router.get('/:idTienda/vendedores', async (req, res, next) => {
  try {
    const repo = getRepository();
    const vendedores = await repo.listVendedoresByTienda(req.params.idTienda);
    res.json({ vendedores });
  } catch (err) {
    next(err);
  }
});

// GET /api/tiendas/:idTienda/inventario: solo personal; vendedor y gerente únicamente de su sucursal
router.get('/:idTienda/inventario', requireAuth, requireRole(['vendedor', 'gerente', 'admin']), async (req, res, next) => {
  try {
    if ((req.user.rol === 'gerente' || req.user.rol === 'vendedor') && Number(req.params.idTienda) !== req.user.idTienda) {
      return res.status(403).json({ error: 'Solo puedes consultar el inventario de tu sucursal asignada.' });
    }
    const repo = getRepository();
    const inventario = await repo.listInventarioTienda(req.params.idTienda);
    res.json({ inventario });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
