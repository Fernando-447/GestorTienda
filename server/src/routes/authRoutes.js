'use strict';

// Rutas de cuenta: inicio de sesión, registro de clientes, perfil y cambio de contraseña (/api/auth).

const express = require('express');
const bcrypt = require('bcryptjs');
const { getRepository } = require('../repositories');
const { signToken, requireAuth } = require('../middleware/auth');
const { ESTADOS } = require('../db/catalogos');

// Quita espacios y recorta el texto al largo máximo permitido
const limpio = (v, max) => (v === undefined || v === null ? undefined : String(v).trim().slice(0, max));

const router = express.Router();

// Permisos que tiene cada rol; el frontend los usa para mostrar u ocultar opciones
const PERMISOS_POR_ROL = {
  cliente: ['catalogo:ver', 'carrito:comprar', 'pagos:tarjeta', 'comprobantes:propios'],
  vendedor: ['catalogo:ver', 'carrito:comprar', 'venta:fisica', 'comprobantes:tienda'],
  gerente: ['catalogo:ver', 'carrito:comprar', 'venta:fisica', 'dashboard:ver', 'estadisticas:guardar', 'comprobantes:tienda', 'personal:vendedores'],
  admin: ['catalogo:ver', 'carrito:comprar', 'venta:fisica', 'dashboard:ver', 'estadisticas:guardar', 'comprobantes:todos', 'personal:todos'],
};

// POST /api/auth/login: busca al usuario por correo, compara la contraseña con bcrypt y regresa el token
router.post('/login', async (req, res, next) => {
  try {
    const { correo, password } = req.body || {};
    if (!correo || !password) {
      return res.status(400).json({ error: 'Ingresa tu correo y contraseña.' });
    }

    const repo = getRepository();
    const user = await repo.findUserByEmail(correo);
    if (!user || !user.activo) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    // La contraseña nunca se guarda en texto plano: se compara contra su hash
    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    const { passwordHash: _omit, ...safeUser } = user;
    const token = signToken(safeUser);
    res.json({
      token,
      usuario: {
        ...safeUser,
        permisos: PERMISOS_POR_ROL[safeUser.rol] || [],
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/register: valida los datos, cifra la contraseña y crea la cuenta de cliente
router.post('/register', async (req, res, next) => {
  try {
    const { nombre, apellidoPaterno, apellidoMaterno, correo, password, direccion, telefono, ciudad, estado } = req.body || {};
    if (!limpio(nombre, 60) || !limpio(apellidoPaterno, 60) || !correo || !password || String(password).length < 6) {
      return res.status(400).json({
        error: 'Nombre, apellido paterno, correo y contraseña (mínimo 6 caracteres) son obligatorios.',
      });
    }
    if (!limpio(ciudad, 60) || !ESTADOS.includes(estado)) {
      return res.status(400).json({ error: 'Escribe tu ciudad y elige tu estado.' });
    }

    const repo = getRepository();
    // Cifra la contraseña con bcrypt (10 rondas) antes de guardarla
    const passwordHash = await bcrypt.hash(String(password), 10);
    const safeUser = await repo.registerClientUser({
      nombre: limpio(nombre, 60),
      apellidoPaterno: limpio(apellidoPaterno, 60),
      apellidoMaterno: limpio(apellidoMaterno, 60) || null,
      correo,
      passwordHash,
      direccion: limpio(direccion, 160),
      telefono: limpio(telefono, 20),
      ciudad: limpio(ciudad, 60),
      estado,
    });

    const token = signToken(safeUser);
    res.status(201).json({
      token,
      usuario: {
        ...safeUser,
        permisos: PERMISOS_POR_ROL[safeUser.rol] || [],
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me: regresa los datos del usuario de la sesión actual
router.get('/me', requireAuth, (req, res) => {
  res.json({
    usuario: {
      ...req.user,
      permisos: PERMISOS_POR_ROL[req.user.rol] || [],
    },
  });
});

// GET /api/auth/perfil: datos completos del perfil (cliente o empleado y su tienda)
router.get('/perfil', requireAuth, async (req, res, next) => {
  try {
    const repo = getRepository();
    const perfil = await repo.getPerfil(req.user);
    res.json({
      usuario: { ...req.user, permisos: PERMISOS_POR_ROL[req.user.rol] || [] },
      ...perfil,
    });
  } catch (err) {
    next(err);
  }
});

// Qué puede editar cada rol de su propio perfil:
// - cliente: nombre, teléfono, dirección y ciudad (son sus datos; el correo es su usuario y no cambia).
// - personal: solo su teléfono de contacto; nombre, puesto, sucursal y fecha de ingreso los administra la empresa.
router.patch('/perfil', requireAuth, async (req, res, next) => {
  try {
    const repo = getRepository();
    const body = req.body || {};

    if (req.user.rol === 'cliente') {
      if (!req.user.idCliente) return res.status(403).json({ error: 'Tu cuenta no tiene ficha de cliente.' });
      const campos = {
        telefono: limpio(body.telefono, 20),
        direccion: limpio(body.direccion, 160),
      };
      if (body.nombre !== undefined) {
        campos.nombre = limpio(body.nombre, 60);
        campos.apellidoPaterno = limpio(body.apellidoPaterno, 60);
        campos.apellidoMaterno = limpio(body.apellidoMaterno, 60) || null;
        if (!campos.nombre || !campos.apellidoPaterno) {
          return res.status(400).json({ error: 'El nombre y el apellido paterno no pueden quedar vacíos.' });
        }
      }
      if (body.ciudad !== undefined) {
        campos.ciudad = limpio(body.ciudad, 60);
        campos.estado = body.estado;
        if (!campos.ciudad || !ESTADOS.includes(campos.estado)) {
          return res.status(400).json({ error: 'Escribe tu ciudad y elige tu estado.' });
        }
      }
      const cliente = await repo.updatePerfilCliente(req.user, campos);
      return res.json({ mensaje: 'Datos actualizados.', cliente });
    }

    if (!req.user.idEmpleado) return res.status(403).json({ error: 'Tu cuenta no tiene ficha de empleado.' });
    const empleado = await repo.updateTelefonoEmpleado(req.user.idEmpleado, limpio(body.telefono, 20) || '');
    res.json({ mensaje: 'Teléfono actualizado.', empleado });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/password: cambia la contraseña después de comprobar la actual
router.post('/password', requireAuth, async (req, res, next) => {
  try {
    const { actual, nueva } = req.body || {};
    if (!actual || !nueva || String(nueva).length < 6) {
      return res.status(400).json({ error: 'Escribe tu contraseña actual y una nueva de al menos 6 caracteres.' });
    }
    const repo = getRepository();
    const user = await repo.findUserByEmail(req.user.correo);
    if (!user || !(await bcrypt.compare(String(actual), user.passwordHash))) {
      return res.status(400).json({ error: 'La contraseña actual no es correcta.' });
    }
    await repo.updatePasswordHash(user._id, await bcrypt.hash(String(nueva), 10));
    res.json({ mensaje: 'Contraseña actualizada.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/demo-accounts: cuentas de prueba que aparecen en la pantalla de login
router.get('/demo-accounts', async (_req, res, next) => {
  try {
    const repo = getRepository();
    const cuentas = await repo.listDemoAccounts();
    res.json({
      cuentas: cuentas.map((c) => ({
        ...c,
        permisos: PERMISOS_POR_ROL[c.rol] || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
