'use strict';

// Seguridad de la API: creación y verificación del token de sesión (JWT) y control de permisos por rol.

const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { getRepository } = require('../repositories');

// Crea el token que recibe el usuario al iniciar sesión. Guarda su id, rol y tienda, firmado con JWT_SECRET.
function signToken(usuario) {
  return jwt.sign(
    {
      sub: usuario._id,
      rol: usuario.rol,
      correo: usuario.correo,
      nombre: usuario.nombre,
      idCliente: usuario.idCliente || null,
      idEmpleado: usuario.idEmpleado || null,
      idTienda: usuario.idTienda || 1,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

// Middleware: deja pasar la petición solo si trae un token válido en el encabezado Authorization: Bearer <token>.
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ error: 'Debes iniciar sesión para realizar esta acción.' });
    }

    // Verifica la firma del token y vuelve a consultar al usuario para confirmar que sigue activo
    const payload = jwt.verify(token, config.jwtSecret);
    const repo = getRepository();
    const user = await repo.findUserById(payload.sub);
    if (!user || !user.activo) {
      return res.status(401).json({ error: 'Sesión inválida o usuario desactivado.' });
    }

    // El usuario queda disponible para la ruta en req.user
    req.user = user;
    next();
  } catch (_err) {
    return res.status(401).json({ error: 'Tu sesión expiró o el token es inválido.' });
  }
}

// Middleware: solo permite continuar si el rol del usuario está en la lista (por ejemplo ['gerente', 'admin']).
function requireRole(rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Autenticación requerida.' });
    }
    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({
        error: `Acceso denegado. Tu rol "${req.user.rol}" no tiene permisos para este módulo.`,
      });
    }
    next();
  };
}

module.exports = { signToken, requireAuth, requireRole };
