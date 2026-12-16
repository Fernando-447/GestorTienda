'use strict';

/**
 * Reglas de validación ($jsonSchema) de cada colección de GestorTiendaNoSQL.
 * Exigen solo los campos que la aplicación necesita para funcionar y permiten
 * campos extra, para convivir con los documentos migrados de la Unidad 2.
 */

const num = { bsonType: 'number' };
const texto = { bsonType: 'string' };
const textoONulo = { bsonType: ['string', 'null'] };
const fecha = { bsonType: 'date' };
const ciudad = {
  bsonType: ['object', 'null'],
  required: ['idCiudad', 'nombre'],
  properties: { idCiudad: num, nombre: texto, estado: texto },
};
const nombrePersona = {
  bsonType: 'object',
  required: ['nombre'],
  properties: { nombre: texto, apellidoPaterno: textoONulo, apellidoMaterno: textoONulo },
};
const ref = (idCampo) => ({
  bsonType: 'object',
  required: [idCampo, 'nombre'],
  properties: { [idCampo]: num, nombre: texto },
});

const ESQUEMAS = {
  tiendas: {
    bsonType: 'object',
    required: ['_id', 'nombre', 'activa', 'ciudad', 'zona'],
    properties: {
      _id: num,
      nombre: texto,
      telefono: texto,
      activa: { bsonType: 'bool' },
      direccion: { bsonType: 'object' },
      ciudad,
      zona: {
        bsonType: 'object',
        required: ['idZona', 'nombre', 'pctComision'],
        properties: { idZona: num, nombre: texto, pctComision: { bsonType: 'number', minimum: 0, maximum: 100 } },
      },
    },
  },
  proveedores: {
    bsonType: 'object',
    required: ['_id', 'nombre'],
    properties: { _id: num, nombre: texto, telefono: texto, correo: texto, ciudad },
  },
  productos: {
    bsonType: 'object',
    required: ['_id', 'nombre', 'precioVenta', 'activo', 'categoria'],
    properties: {
      _id: num,
      nombre: texto,
      descripcion: texto,
      precioVenta: { bsonType: 'number', minimum: 0 },
      activo: { bsonType: 'bool' },
      categoria: ref('idCategoria'),
      proveedor: ref('idProveedor'),
      clasificacion: { enum: ['Baja', 'Media', 'Alta', 'Muy alta', null] },
      imagen: texto,
    },
  },
  empleados: {
    bsonType: 'object',
    required: ['_id', 'nombreCompleto', 'esVendedor', 'activo', 'idTienda'],
    properties: {
      _id: num,
      nombre: nombrePersona,
      nombreCompleto: texto,
      correo: textoONulo,
      telefonos: { bsonType: 'array', items: texto },
      puesto: texto,
      esVendedor: { bsonType: 'bool' },
      fechaContratacion: fecha,
      activo: { bsonType: 'bool' },
      idTienda: num,
    },
  },
  clientes: {
    bsonType: 'object',
    required: ['_id', 'nombreCompleto', 'activo'],
    properties: {
      _id: num,
      nombre: nombrePersona,
      nombreCompleto: texto,
      correo: textoONulo,
      telefonos: { bsonType: 'array', items: texto },
      direccion: textoONulo,
      ciudad,
      fechaRegistro: fecha,
      activo: { bsonType: 'bool' },
      nivel: { enum: ['Básico', 'Frecuente', 'Preferente', 'VIP', null] },
      esPublicoGeneral: { bsonType: 'bool' },
    },
  },
  usuarios: {
    bsonType: 'object',
    required: ['_id', 'correo', 'nombre', 'rol', 'passwordHash', 'activo'],
    properties: {
      _id: num,
      correo: texto,
      nombre: texto,
      rol: { enum: ['cliente', 'vendedor', 'gerente', 'admin'] },
      passwordHash: texto,
      idCliente: { bsonType: ['number', 'null'] },
      idEmpleado: { bsonType: ['number', 'null'] },
      idTienda: num,
      activo: { bsonType: 'bool' },
    },
  },
  inventario: {
    bsonType: 'object',
    required: ['_id', 'idTienda', 'idProducto', 'existencia', 'stockMinimo'],
    properties: {
      _id: texto,
      idTienda: num,
      idProducto: num,
      existencia: { bsonType: 'number', minimum: 0 },
      existenciaInicial: num,
      stockMinimo: { bsonType: 'number', minimum: 0 },
      fechaActualiza: fecha,
    },
  },
  ventas: {
    bsonType: 'object',
    required: ['_id', 'numComprobante', 'fecha', 'tipoVenta', 'cliente', 'tienda', 'formaPago', 'detalle', 'subtotal', 'impuesto', 'monto'],
    properties: {
      _id: num,
      numComprobante: { bsonType: 'string', pattern: '^INT-[0-9]{4}-[0-9]{6}$' },
      fecha,
      tipoVenta: { enum: ['En linea', 'Fisica'] },
      cliente: ref('idCliente'),
      vendedor: {
        bsonType: ['object', 'null'],
        required: ['idEmpleado', 'nombre'],
        properties: { idEmpleado: num, nombre: texto },
      },
      tienda: ref('idTienda'),
      formaPago: { enum: ['Tarjeta', 'Efectivo', 'Transferencia'] },
      pago: { bsonType: 'object' },
      detalle: {
        bsonType: 'array',
        minItems: 1,
        items: {
          bsonType: 'object',
          required: ['idProducto', 'nombre', 'cantidad', 'precioUnitario', 'subtotal'],
          properties: {
            idProducto: num,
            nombre: texto,
            cantidad: { bsonType: 'number', minimum: 1 },
            precioUnitario: { bsonType: 'number', minimum: 0 },
            subtotal: { bsonType: 'number', minimum: 0 },
          },
        },
      },
      subtotal: { bsonType: 'number', minimum: 0 },
      impuesto: { bsonType: 'number', minimum: 0 },
      monto: { bsonType: 'number', minimum: 0 },
    },
  },
  estadisticasTiendas: {
    bsonType: 'object',
    required: ['tienda', 'periodo', 'fechaGeneracion', 'montoVentaGlobal'],
    properties: {
      tienda: ref('idTienda'),
      periodo: {
        bsonType: 'object',
        required: ['fechaInicio', 'fechaFin'],
        properties: { fechaInicio: fecha, fechaFin: fecha },
      },
      fechaGeneracion: fecha,
      montoVentaGlobal: num,
    },
  },
  contadores: {
    bsonType: 'object',
    required: ['_id', 'seq'],
    properties: { _id: texto, seq: num },
  },
};

// Índices: los mismos que crea ensureIndexes() al conectar la app
const INDICES = [
  ['usuarios', { correo: 1 }, { unique: true }],
  ['productos', { 'categoria.idCategoria': 1, activo: 1 }, {}],
  ['inventario', { idTienda: 1, idProducto: 1 }, { unique: true }],
  ['ventas', { fecha: 1 }, {}],
  ['ventas', { 'tienda.idTienda': 1, fecha: 1 }, {}],
  ['ventas', { 'cliente.idCliente': 1, fecha: -1 }, {}],
  ['ventas', { numComprobante: 1 }, { unique: true }],
  ['estadisticasTiendas', { 'tienda.idTienda': 1, 'periodo.fechaInicio': 1, 'periodo.fechaFin': 1 }, { unique: true }],
];

module.exports = { ESQUEMAS, INDICES };
