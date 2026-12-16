'use strict';

// Las 32 entidades federativas, para el campo ciudad.estado
const ESTADOS = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua',
  'CDMX', 'Coahuila', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo',
  'Jalisco', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro',
  'Quintana Roo', 'SLP', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz',
  'Yucatán', 'Zacatecas',
];

// Puesto que se asigna al dar de alta a un empleado según su rol
const PUESTO_POR_ROL = {
  vendedor: 'Asesor de Ventas',
  gerente: 'Gerente de Tienda',
  admin: 'Dirección Corporativa',
};

// Quita acentos y mayúsculas para comparar textos ("León" y "leon" se consideran iguales)
const normalizar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/**
 * Devuelve la referencia { idCiudad, nombre, estado } para una ciudad escrita por el usuario.
 * Reutiliza el idCiudad si la ciudad ya existe en la base; si no, le asigna el siguiente.
 */
function resolverCiudad(ciudadesExistentes, nombre, estado) {
  const n = String(nombre || '').trim().slice(0, 60);
  if (!n || !ESTADOS.includes(estado)) return null;
  const validas = ciudadesExistentes.filter((c) => c && typeof c.idCiudad === 'number');
  const igual = validas.find((c) => normalizar(c.nombre) === normalizar(n) && normalizar(c.estado) === normalizar(estado));
  if (igual) return { idCiudad: igual.idCiudad, nombre: igual.nombre, estado: igual.estado };
  const maxId = validas.reduce((m, c) => Math.max(m, c.idCiudad), 0);
  return { idCiudad: maxId + 1, nombre: n, estado };
}

module.exports = { ESTADOS, PUESTO_POR_ROL, resolverCiudad, normalizar };
