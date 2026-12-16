'use strict';

// Rutas del módulo Personal (/api/personal): alta, desactivación y cambio de contraseña del personal.

const express = require('express');
const bcrypt = require('bcryptjs');
const { getRepository } = require('../repositories');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
const limpio = (v, max) => (v === undefined || v === null ? '' : String(v).trim().slice(0, max));
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Alta y baja del personal:
// - admin (corporativo): cualquier rol del staff en cualquier sucursal.
// - gerente: solo vendedores de su propia sucursal.
router.use(requireAuth, requireRole(['gerente', 'admin']));

const esAdmin = (req) => req.user.rol === 'admin';

// ¿Puede quien hace la petición administrar a este usuario?
async function cargarObjetivo(req, res) {
  if (Number(req.params.id) === req.user._id) {
    res.status(400).json({ error: 'No puedes cambiar tu propia cuenta desde aquí; usa Mi perfil.' });
    return null;
  }
  const repo = getRepository();
  const objetivo = await repo.findUserById(req.params.id);
  const visible = objetivo && objetivo.rol !== 'cliente'
    && (esAdmin(req) || (objetivo.rol === 'vendedor' && objetivo.idTienda === req.user.idTienda));
  if (!visible) {
    res.status(404).json({ error: 'No se encontró a esa persona en tu personal.' });
    return null;
  }
  return objetivo;
}

// GET /api/personal: lista del personal (el gerente solo ve el de su sucursal)
router.get('/', async (req, res, next) => {
  try {
    const repo = getRepository();
    const personal = await repo.listPersonal(esAdmin(req) ? {} : { idTienda: req.user.idTienda });
    res.json({ personal });
  } catch (err) {
    next(err);
  }
});

// POST /api/personal: crea una cuenta de personal; el gerente solo puede crear vendedores de su tienda
router.post('/', async (req, res, next) => {
  try {
    const b = req.body || {};
    const datos = {
      nombre: limpio(b.nombre, 60),
      apellidoPaterno: limpio(b.apellidoPaterno, 60),
      apellidoMaterno: limpio(b.apellidoMaterno, 60) || null,
      correo: limpio(b.correo, 120).toLowerCase(),
      telefono: limpio(b.telefono, 20),
      rol: esAdmin(req) ? b.rol : 'vendedor',
      idTienda: esAdmin(req) ? Number(b.idTienda) : req.user.idTienda,
    };
    const password = String(b.password || '');

    if (!datos.nombre || !datos.apellidoPaterno || !CORREO.test(datos.correo)) {
      return res.status(400).json({ error: 'Nombre, apellido paterno y un correo válido son obligatorios.' });
    }
    if (!['vendedor', 'gerente', 'admin'].includes(datos.rol)) {
      return res.status(400).json({ error: 'Elige el rol: vendedor, gerente o corporativo.' });
    }
    if (!Number.isInteger(datos.idTienda) || datos.idTienda < 1) {
      return res.status(400).json({ error: 'Elige la sucursal.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña inicial debe tener al menos 6 caracteres.' });
    }

    const repo = getRepository();
    const usuario = await repo.crearPersonal({ ...datos, passwordHash: await bcrypt.hash(password, 10) });
    res.status(201).json({ mensaje: `Cuenta creada para ${usuario.nombre}.`, usuario });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/personal/:id/estado: activa o desactiva una cuenta
router.patch('/:id/estado', async (req, res, next) => {
  try {
    const objetivo = await cargarObjetivo(req, res);
    if (!objetivo) return;
    const activo = Boolean(req.body?.activo);
    const repo = getRepository();
    const usuario = await repo.setActivoUsuario(objetivo._id, activo);
    res.json({ mensaje: activo ? 'Cuenta reactivada.' : 'Cuenta desactivada: ya no puede iniciar sesión.', usuario });
  } catch (err) {
    next(err);
  }
});

// POST /api/personal/:id/password: restablece la contraseña de una persona del personal
router.post('/:id/password', async (req, res, next) => {
  try {
    const objetivo = await cargarObjetivo(req, res);
    if (!objetivo) return;
    const nueva = String(req.body?.nueva || '');
    if (nueva.length < 6) {
      return res.status(400).json({ error: 'La contraseña nueva debe tener al menos 6 caracteres.' });
    }
    const repo = getRepository();
    await repo.updatePasswordHash(objetivo._id, await bcrypt.hash(nueva, 10));
    res.json({ mensaje: `Contraseña restablecida para ${objetivo.nombre}.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
