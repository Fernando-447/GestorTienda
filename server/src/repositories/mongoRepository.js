'use strict';

// Repositorio de MongoDB: aquí están TODAS las consultas que la aplicación hace a la base de datos en la nube (Atlas).
// Las rutas de la API (carpeta routes) llaman a estas funciones; ningún otro archivo consulta la base directamente.

const config = require('../config/env');
const { connectMongo } = require('../db/mongoClient');
const { CORREOS_DEMO } = require('../db/seedData');
const { resolverCiudad, PUESTO_POR_ROL } = require('../db/catalogos');
const {
  round2,
  consolidarCarrito,
  calcularTotalesVenta,
  validarPagoTarjeta,
  resolverRangoFechas,
} = require('../utils/calculations');

// Regresa la conexión ya abierta con Atlas (se abre una sola vez y se reutiliza).
async function getDb() {
  return connectMongo();
}

// Genera el siguiente número consecutivo (_id) para una colección, usando la colección "contadores".
async function nextSequence(db, name) {
  // Si el contador no existe (por ejemplo, en la base de la Unidad 2), arranca después del _id más alto de la colección
  if (!(await db.collection('contadores').findOne({ _id: name }))) {
    const [top] = await db.collection(name).find({ _id: { $type: 'number' } }).sort({ _id: -1 }).limit(1).toArray();
    await db.collection('contadores').updateOne({ _id: name }, { $setOnInsert: { seq: top ? top._id : 0 } }, { upsert: true });
  }
  // $inc suma 1 al contador de forma atómica: dos operaciones al mismo tiempo nunca reciben el mismo número
  const res = await db.collection('contadores').findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return res.seq;
}

// Junta las ciudades ya registradas (distinct) para reutilizar su idCiudad al dar de alta una ciudad.
async function ciudadesConocidas(db) {
  const listas = await Promise.all(['tiendas', 'clientes', 'proveedores'].map((c) => db.collection(c).distinct('ciudad')));
  return listas.flat().filter(Boolean);
}

// Revisa si ya existe un usuario con ese correo; si existe, detiene el registro con un error.
async function correoEnUso(db, correo) {
  if (await db.collection('usuarios').findOne({ correo })) {
    const err = new Error('Ya existe una cuenta registrada con ese correo.');
    err.status = 409;
    throw err;
  }
}

// Crea un error 404 (no encontrado) con el mensaje indicado.
function sinResultado(mensaje) {
  const err = new Error(mensaje);
  err.status = 404;
  return err;
}

// findOneAndUpdate devuelve { value } en el driver 5 y el documento directo en el 6; esto acepta ambos casos
const docDe = (res) => (res && res.value !== undefined ? res.value : res);

const mongoRepository = {
  // Indica que la app trabaja con MongoDB (y no con el modo demo en archivo JSON)
  mode: 'mongodb',

  // Inicio de sesión: busca un usuario por su correo (en minúsculas y sin espacios).
  async findUserByEmail(correo) {
    const db = await getDb();
    return db.collection('usuarios').findOne({ correo: String(correo).toLowerCase().trim() });
  },

  // Busca un usuario por su _id. La proyección { passwordHash: 0 } evita regresar la contraseña cifrada.
  async findUserById(id) {
    const db = await getDb();
    return db.collection('usuarios').findOne({ _id: Number(id) }, { projection: { passwordHash: 0 } });
  },

  // Registro de un cliente nuevo: crea su documento en "clientes" y su cuenta de acceso en "usuarios".
  async registerClientUser({ nombre, apellidoPaterno, apellidoMaterno, correo, passwordHash, direccion, telefono, ciudad, estado }) {
    const db = await getDb();
    const emailNorm = String(correo).toLowerCase().trim();
    await correoEnUso(db, emailNorm);

    // Obtiene los nuevos _id consecutivos
    const idCliente = await nextSequence(db, 'clientes');
    const idUsuario = await nextSequence(db, 'usuarios');
    const nombreCompleto = [nombre, apellidoPaterno, apellidoMaterno].filter(Boolean).join(' ');
    const ciudadRef = resolverCiudad(await ciudadesConocidas(db), ciudad, estado);

    // Datos personales del cliente (el nombre se guarda como subdocumento)
    const clienteDoc = {
      _id: idCliente,
      nombre: { nombre, apellidoPaterno, apellidoMaterno: apellidoMaterno || null },
      nombreCompleto,
      correo: emailNorm,
      telefonos: telefono ? [telefono] : [],
      direccion: direccion || 'Por definir',
      ciudad: ciudadRef,
      fechaRegistro: new Date(),
      activo: true,
      nivel: 'Básico',
    };

    // Cuenta para iniciar sesión, ligada al cliente por idCliente
    const usuarioDoc = {
      _id: idUsuario,
      correo: emailNorm,
      nombre: nombreCompleto,
      rol: 'cliente',
      passwordHash,
      idCliente,
      idEmpleado: null,
      idTienda: 1,
      activo: true,
    };

    // Inserta ambos documentos en la nube
    await db.collection('clientes').insertOne(clienteDoc);
    await db.collection('usuarios').insertOne(usuarioDoc);
    // Se regresa el usuario sin la contraseña cifrada
    const { passwordHash: _omit, ...safeUser } = usuarioDoc;
    return safeUser;
  },

  // Buscador de clientes en la caja: busca por nombre o correo usando una expresión regular (sin distinguir mayúsculas).
  async searchClientes(q) {
    const term = String(q || '').trim();
    if (term.length < 2) return [];
    const db = await getDb();
    // Se escapan los caracteres especiales para que el texto se busque tal cual
    const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    return db.collection('clientes')
      .find(
        { activo: true, esPublicoGeneral: { $ne: true }, $or: [{ nombreCompleto: rx }, { correo: rx }] },
        { projection: { nombreCompleto: 1, correo: 1, nivel: 1 } }
      )
      .limit(8)
      .toArray();
  },

  // Perfil: trae al mismo tiempo (Promise.all) el cliente, el empleado y la tienda del usuario.
  async getPerfil(user) {
    const db = await getDb();
    const [cliente, empleado, tienda] = await Promise.all([
      user.idCliente ? db.collection('clientes').findOne({ _id: Number(user.idCliente) }) : null,
      user.idEmpleado ? db.collection('empleados').findOne({ _id: Number(user.idEmpleado) }) : null,
      db.collection('tiendas').findOne({ _id: Number(user.idTienda) }),
    ]);
    return { cliente, empleado, tienda };
  },

  // Edita el perfil del cliente: arma un $set solo con los campos que se enviaron.
  async updatePerfilCliente(user, campos) {
    const db = await getDb();
    const { nombre, apellidoPaterno, apellidoMaterno, telefono, direccion, ciudad, estado } = campos;
    const set = {};
    if (nombre !== undefined) {
      set.nombre = { nombre, apellidoPaterno, apellidoMaterno: apellidoMaterno || null };
      set.nombreCompleto = [nombre, apellidoPaterno, apellidoMaterno].filter(Boolean).join(' ');
    }
    if (telefono !== undefined) set.telefonos = telefono ? [telefono] : [];
    if (direccion !== undefined) set.direccion = direccion || 'Por definir';
    if (ciudad !== undefined) set.ciudad = resolverCiudad(await ciudadesConocidas(db), ciudad, estado);
    // Actualiza el cliente y regresa el documento ya modificado (returnDocument: 'after')
    const cliente = docDe(await db.collection('clientes').findOneAndUpdate(
      { _id: Number(user.idCliente) },
      { $set: set },
      { returnDocument: 'after' }
    ));
    if (!cliente) throw sinResultado('No se encontró el cliente.');
    // Si cambió el nombre, también se actualiza en su cuenta de usuario
    if (set.nombreCompleto) {
      await db.collection('usuarios').updateOne({ _id: Number(user._id) }, { $set: { nombre: set.nombreCompleto } });
    }
    return cliente;
  },

  // El personal solo puede cambiar su teléfono desde su perfil.
  async updateTelefonoEmpleado(idEmpleado, telefono) {
    const db = await getDb();
    const empleado = docDe(await db.collection('empleados').findOneAndUpdate(
      { _id: Number(idEmpleado) },
      { $set: { telefonos: telefono ? [telefono] : [] } },
      { returnDocument: 'after' }
    ));
    if (!empleado) throw sinResultado('No se encontró el empleado.');
    return empleado;
  },

  // Módulo Personal: lista las cuentas del personal (todo rol excepto cliente); el gerente solo ve su tienda.
  async listPersonal({ idTienda } = {}) {
    const db = await getDb();
    const filtro = { rol: { $ne: 'cliente' } };
    if (idTienda) filtro.idTienda = Number(idTienda);
    const usuarios = await db.collection('usuarios')
      .find(filtro, { projection: { passwordHash: 0 } })
      .sort({ idTienda: 1, _id: 1 })
      .toArray();
    // Trae los empleados ($in con sus ids) y los nombres de las tiendas para completar cada registro
    const [empleados, tiendas] = await Promise.all([
      db.collection('empleados').find({ _id: { $in: usuarios.map((u) => u.idEmpleado).filter(Boolean) } }).toArray(),
      db.collection('tiendas').find({}, { projection: { nombre: 1 } }).toArray(),
    ]);
    return usuarios.map((u) => {
      const tienda = tiendas.find((t) => t._id === u.idTienda);
      return {
        ...u,
        empleado: empleados.find((e) => e._id === u.idEmpleado) || null,
        tienda: tienda ? { idTienda: tienda._id, nombre: tienda.nombre } : null,
      };
    });
  },

  // Alta de personal: valida correo y sucursal, y crea el documento en "empleados" y su cuenta en "usuarios".
  async crearPersonal({ nombre, apellidoPaterno, apellidoMaterno, correo, telefono, rol, idTienda, passwordHash }) {
    const db = await getDb();
    await correoEnUso(db, correo);
    if (!(await db.collection('tiendas').findOne({ _id: Number(idTienda) }))) {
      const err = new Error('La sucursal no existe.');
      err.status = 400;
      throw err;
    }
    const idEmpleado = await nextSequence(db, 'empleados');
    const idUsuario = await nextSequence(db, 'usuarios');
    const nombreCompleto = [nombre, apellidoPaterno, apellidoMaterno].filter(Boolean).join(' ');
    await db.collection('empleados').insertOne({
      _id: idEmpleado,
      nombre: { nombre, apellidoPaterno, apellidoMaterno: apellidoMaterno || null },
      nombreCompleto,
      correo,
      telefonos: telefono ? [telefono] : [],
      puesto: PUESTO_POR_ROL[rol],
      esVendedor: rol === 'vendedor',
      fechaContratacion: new Date(),
      activo: true,
      idTienda: Number(idTienda),
    });
    const usuarioDoc = {
      _id: idUsuario,
      correo,
      nombre: nombreCompleto,
      rol,
      passwordHash,
      idCliente: null,
      idEmpleado,
      idTienda: Number(idTienda),
      activo: true,
    };
    await db.collection('usuarios').insertOne(usuarioDoc);
    const { passwordHash: _omit, ...safe } = usuarioDoc;
    return safe;
  },

  // Activa o desactiva una cuenta (no se borra, solo se marca activo: true/false). También se refleja en "empleados".
  async setActivoUsuario(idUsuario, activo) {
    const db = await getDb();
    const u = docDe(await db.collection('usuarios').findOneAndUpdate(
      { _id: Number(idUsuario) },
      { $set: { activo: Boolean(activo) } },
      { returnDocument: 'after', projection: { passwordHash: 0 } }
    ));
    if (!u) return null;
    if (u.idEmpleado) await db.collection('empleados').updateOne({ _id: u.idEmpleado }, { $set: { activo: Boolean(activo) } });
    return u;
  },

  // Guarda una nueva contraseña (ya cifrada con bcrypt).
  async updatePasswordHash(idUsuario, passwordHash) {
    const db = await getDb();
    await db.collection('usuarios').updateOne({ _id: Number(idUsuario) }, { $set: { passwordHash } });
  },

  // Cuentas de prueba que se muestran en el login ($in: el correo está dentro de la lista).
  async listDemoAccounts() {
    const db = await getDb();
    return db.collection('usuarios')
      .find({ activo: true, correo: { $in: CORREOS_DEMO } }, { projection: { passwordHash: 0 } })
      .sort({ _id: 1 })
      .toArray();
  },

  // Lista las tiendas activas ordenadas por _id.
  async listTiendas() {
    const db = await getDb();
    return db.collection('tiendas').find({ activa: true }).sort({ _id: 1 }).toArray();
  },

  // Vendedores activos de una tienda (para asignar la venta en mostrador).
  async listVendedoresByTienda(idTienda) {
    const db = await getDb();
    return db.collection('empleados')
      .find({ idTienda: Number(idTienda), esVendedor: true, activo: true })
      .sort({ _id: 1 })
      .toArray();
  },

  // Requerimiento 10 - Catálogo: productos activos con su existencia en la tienda elegida.
  async listCatalogo(idTienda, { categoria = '', q = '' } = {}) {
    const db = await getDb();
    const tiendaId = Number(idTienda);

    // Filtro: solo productos activos; opcionalmente por categoría o por texto buscado
    const matchStage = { activo: true };
    if (categoria && categoria !== 'Todas') {
      matchStage['categoria.nombre'] = categoria;
    }
    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      matchStage.$or = [{ nombre: regex }, { descripcion: regex }, { 'categoria.nombre': regex }];
    }

    // aggregate: $match filtra, $lookup une cada producto con su registro de "inventario" de ESA tienda (similar a un JOIN)
    const productos = await db.collection('productos').aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: 'inventario',
          let: { prodId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$idProducto', '$$prodId'] },
                    { $eq: ['$idTienda', tiendaId] },
                  ],
                },
              },
            },
          ],
          as: 'inv',
        },
      },
      // $addFields copia la existencia y el stock mínimo al producto (0 y 5 si no hay registro)
      {
        $addFields: {
          existencia: { $ifNull: [{ $arrayElemAt: ['$inv.existencia', 0] }, 0] },
          stockMinimo: { $ifNull: [{ $arrayElemAt: ['$inv.stockMinimo', 0] }, 5] },
        },
      },
      { $project: { inv: 0 } },
      { $sort: { _id: 1 } },
    ]).toArray();

    // distinct: lista de categorías sin repetir, para los filtros del catálogo
    const categoriasDocs = await db.collection('productos').distinct('categoria.nombre', { activo: true });
    return {
      productos,
      categorias: categoriasDocs.sort(),
    };
  },

  // Requerimiento 10 - Venta: valida todo, descuenta inventario y guarda la venta con su arreglo de productos.
  async crearVenta({ user, idTienda, tipoVenta = 'En linea', idVendedor = null, idCliente = null, productosSolicitados, datosPago, formaPago = 'Tarjeta' }) {
    const db = await getDb();
    const tiendaId = Number(idTienda);
    // Junta productos repetidos del carrito y valida cantidades
    const items = consolidarCarrito(productosSolicitados);

    // La tienda debe existir y estar activa
    const tienda = await db.collection('tiendas').findOne({ _id: tiendaId, activa: true });
    if (!tienda) {
      const err = new Error('La tienda seleccionada no existe o está inactiva.');
      err.status = 404;
      throw err;
    }

    // Cliente en línea: siempre a su nombre. Personal: el cliente elegido o "Público en general".
    let cliente = null;
    if (user.rol === 'cliente') {
      cliente = await db.collection('clientes').findOne({ _id: Number(user.idCliente), activo: true });
    } else if (idCliente) {
      cliente = await db.collection('clientes').findOne({ _id: Number(idCliente), activo: true });
    } else {
      cliente = await db.collection('clientes').findOne({ esPublicoGeneral: true, activo: true });
    }
    if (!cliente) {
      const err = new Error('No se encontró un cliente activo para asociar la venta.');
      err.status = 404;
      throw err;
    }

    // En una venta física (mostrador) se registra el vendedor, que debe ser válido y estar activo
    let vendedor = null;
    if (tipoVenta === 'Fisica') {
      const empId = Number(idVendedor || user.idEmpleado);
      const emp = await db.collection('empleados').findOne({ _id: empId, esVendedor: true, activo: true });
      if (!emp) {
        const err = new Error('Una venta física requiere un vendedor válido y activo.');
        err.status = 400;
        throw err;
      }
      vendedor = { idEmpleado: emp._id, nombre: emp.nombreCompleto };
    }

    // Simulación del pago: valida los datos de la tarjeta (solo se guardan los últimos 4 dígitos)
    const pagoInfo = formaPago === 'Tarjeta'
      ? validarPagoTarjeta(datosPago)
      : { metodo: formaPago, estatus: 'Aprobado' };

    // Trae de una sola vez todos los productos del carrito ($in) para tomar su precio real de la base
    const idsProductos = items.map((i) => i.idProducto);
    const productosDb = await db.collection('productos').find({ _id: { $in: idsProductos }, activo: true }).toArray();
    const prodMap = new Map(productosDb.map((p) => [p._id, p]));

    // Arma el arreglo "detalle": un elemento por producto comprado, con su precio y subtotal
    const detalle = [];
    for (const item of items) {
      const prod = prodMap.get(item.idProducto);
      if (!prod) {
        const err = new Error(`El producto #${item.idProducto} no existe o está inactivo.`);
        err.status = 404;
        throw err;
      }
      detalle.push({
        idProducto: prod._id,
        nombre: prod.nombre,
        imagen: prod.imagen,
        cantidad: item.cantidad,
        precioUnitario: round2(prod.precioVenta),
        subtotal: round2(prod.precioVenta * item.cantidad),
      });
    }

    // Descuenta el inventario producto por producto. El filtro existencia >= cantidad hace que Mongo
    // solo reste si hay piezas suficientes. Si alguno falla, se regresan las piezas ya descontadas (rollback).
    const ahora = new Date();
    const descontados = [];
    try {
      for (const d of detalle) {
        const updated = await db.collection('inventario').findOneAndUpdate(
          { idTienda: tiendaId, idProducto: d.idProducto, existencia: { $gte: d.cantidad } },
          { $inc: { existencia: -d.cantidad }, $set: { fechaActualiza: ahora } },
          { returnDocument: 'after' }
        );
        if (!updated) {
          const invActual = await db.collection('inventario').findOne({ idTienda: tiendaId, idProducto: d.idProducto });
          const disp = invActual ? invActual.existencia : 0;
          const err = new Error(`Existencia insuficiente de "${d.nombre}" en ${tienda.nombre} (disponible: ${disp}, solicitado: ${d.cantidad}).`);
          err.status = 409;
          throw err;
        }
        descontados.push(d);
      }
    } catch (err) {
      for (const rev of descontados) {
        await db.collection('inventario').updateOne(
          { idTienda: tiendaId, idProducto: rev.idProducto },
          { $inc: { existencia: rev.cantidad } }
        );
      }
      throw err;
    }

    // Calcula subtotal, impuesto (4.3%) y total; genera el folio del comprobante
    const totales = calcularTotalesVenta(detalle, config.tasaImpuesto);
    const idVenta = await nextSequence(db, 'ventas');
    const numComprobante = `INT-${ahora.getFullYear()}-${String(idVenta).padStart(6, '0')}`;

    const ventaDoc = {
      _id: idVenta,
      numComprobante,
      fecha: ahora,
      tipoVenta,
      cliente: { idCliente: cliente._id, nombre: cliente.nombreCompleto },
      vendedor,
      tienda: { idTienda: tienda._id, nombre: tienda.nombre },
      formaPago: pagoInfo.metodo,
      pago: pagoInfo,
      detalle,
      subtotal: totales.subtotal,
      impuesto: totales.impuesto,
      monto: totales.monto,
    };

    // Guarda la venta completa en la colección "ventas"
    await db.collection('ventas').insertOne(ventaDoc);
    return ventaDoc;
  },

  // Historial de ventas según el rol: el cliente ve sus compras, el vendedor las suyas, el gerente las de su tienda.
  async listVentasByUser(user, { idTienda } = {}) {
    const db = await getDb();
    let filtro = {};
    if (user.rol === 'cliente' && user.idCliente) {
      filtro = { 'cliente.idCliente': user.idCliente };
    } else if (user.rol === 'vendedor') {
      filtro = user.idEmpleado
        ? { 'vendedor.idEmpleado': user.idEmpleado }
        : { 'tienda.idTienda': user.idTienda };
    } else if (user.rol === 'gerente') {
      filtro = { 'tienda.idTienda': user.idTienda };
    } else if (user.rol === 'admin' && idTienda) {
      filtro = { 'tienda.idTienda': Number(idTienda) };
    }
    // Las más recientes primero (sort fecha -1), máximo 60
    return db.collection('ventas').find(filtro).sort({ fecha: -1, _id: -1 }).limit(60).toArray();
  },

  // Inventario de una tienda: reutiliza el catálogo y calcula el estatus de cada producto (OK, por agotarse, agotado).
  async listInventarioTienda(idTienda) {
    const { productos } = await this.listCatalogo(idTienda);
    return productos.map((p) => {
      const existencia = Number(p.existencia || 0);
      const stockMinimo = Number(p.stockMinimo || 5);
      const estatus = existencia <= 0
        ? 'Producto Agotado'
        : existencia <= stockMinimo
          ? 'Reordenar, por Agotarse'
          : 'OK';
      return {
        idProducto: p._id,
        nombre: p.nombre,
        imagen: p.imagen,
        categoria: p.categoria?.nombre || 'General',
        precioVenta: p.precioVenta,
        existencia,
        stockMinimo,
        diferencia: existencia - stockMinimo,
        estatus,
      };
    });
  },

  // Consulta una venta (comprobante) por su _id.
  async getVentaById(idVenta, user) {
    const db = await getDb();
    const venta = await db.collection('ventas').findOne({ _id: Number(idVenta) });
    if (!venta) return null;
    if (user.rol === 'cliente' && venta.cliente?.idCliente !== user.idCliente) {
      const err = new Error('No tienes permiso para ver este comprobante.');
      err.status = 403;
      throw err;
    }
    return venta;
  },

  // Requerimiento 8 - Dashboard: calcula las estadísticas de UNA tienda en un periodo con varias agregaciones.
  async calcularEstadisticasTienda(idTienda, fechaInicioStr, fechaFinStr) {
    const db = await getDb();
    const tiendaId = Number(idTienda);
    const { inicio, fin } = resolverRangoFechas(fechaInicioStr, fechaFinStr);

    const tienda = await db.collection('tiendas').findOne({ _id: tiendaId });
    if (!tienda) {
      const err = new Error('Tienda no encontrada.');
      err.status = 404;
      throw err;
    }

    // Filtro común: ventas de esta tienda entre la fecha de inicio y la de fin
    const matchPeriodo = {
      'tienda.idTienda': tiendaId,
      fecha: { $gte: inicio, $lte: fin },
    };

    // 1. Resumen: $group junta todas las ventas y calcula total ($sum), promedio ($avg), impuesto (4.3%)
    //    y cuántas fueron en línea o físicas ($cond). $push arma la lista del impuesto por venta.
    const [resumen] = await db.collection('ventas').aggregate([
      { $match: matchPeriodo },
      { $sort: { fecha: -1 } },
      {
        $group: {
          _id: null,
          montoVentaGlobal: { $sum: '$monto' },
          subtotalGlobal: { $sum: '$subtotal' },
          cantidadVentas: { $sum: 1 },
          promedioVenta: { $avg: '$monto' },
          promedioSubtotal: { $avg: '$subtotal' },
          montoImpuesto: { $sum: { $multiply: ['$subtotal', config.tasaImpuesto] } },
          ventasEnLinea: { $sum: { $cond: [{ $eq: ['$tipoVenta', 'En linea'] }, 1, 0] } },
          ventasFisicas: { $sum: { $cond: [{ $eq: ['$tipoVenta', 'Fisica'] }, 1, 0] } },
          impuestoPorVenta: {
            $push: {
              idVenta: '$_id',
              numComprobante: '$numComprobante',
              fecha: '$fecha',
              tipoVenta: '$tipoVenta',
              formaPago: '$formaPago',
              subtotal: '$subtotal',
              impuesto: { $round: [{ $multiply: ['$subtotal', config.tasaImpuesto] }, 2] },
              monto: '$monto',
            },
          },
        },
      },
    ]).toArray();

    // 2. Comisión del vendedor: suma solo las ventas físicas con vendedor; el porcentaje depende de la zona de la tienda
    const [comisionAgg] = await db.collection('ventas').aggregate([
      {
        $match: {
          ...matchPeriodo,
          tipoVenta: { $ne: 'En linea' },
          vendedor: { $ne: null },
        },
      },
      { $group: { _id: null, montoBase: { $sum: '$monto' }, ventasComisionables: { $sum: 1 } } },
    ]).toArray();

    const pctComision = Number(tienda.zona?.pctComision || 0);
    const montoBaseComision = round2(comisionAgg?.montoBase || 0);
    const montoComision = round2((montoBaseComision * pctComision) / 100);

    // 3. Producto más y menos vendido: $unwind separa el arreglo detalle, $group suma piezas por producto,
    //    $lookup trae su imagen y categoría, y $sort los ordena de más a menos vendido
    const rankingProductos = await db.collection('ventas').aggregate([
      { $match: matchPeriodo },
      { $unwind: '$detalle' },
      {
        $group: {
          _id: '$detalle.idProducto',
          nombre: { $first: '$detalle.nombre' },
          piezas: { $sum: '$detalle.cantidad' },
          monto: { $sum: '$detalle.subtotal' },
        },
      },
      {
        $lookup: {
          from: 'productos',
          localField: '_id',
          foreignField: '_id',
          as: 'prod',
        },
      },
      {
        $project: {
          _id: 0,
          idProducto: '$_id',
          nombre: 1,
          piezas: 1,
          monto: { $round: ['$monto', 2] },
          imagen: { $ifNull: [{ $arrayElemAt: ['$prod.imagen', 0] }, null] },
          categoria: { $ifNull: [{ $arrayElemAt: ['$prod.categoria.nombre', 0] }, 'General'] },
        },
      },
      { $sort: { piezas: -1, monto: -1, idProducto: 1 } },
    ]).toArray();

    const productoMasVendido = rankingProductos.length > 0 ? rankingProductos[0] : null;
    const productoMenosVendido = rankingProductos.length > 0 ? rankingProductos[rankingProductos.length - 1] : null;

    // 4. Ventas por categoría: igual que el anterior, pero agrupando por la categoría del producto
    const ventasPorCategoria = await db.collection('ventas').aggregate([
      { $match: matchPeriodo },
      { $unwind: '$detalle' },
      {
        $lookup: {
          from: 'productos',
          localField: 'detalle.idProducto',
          foreignField: '_id',
          as: 'prod',
        },
      },
      {
        $group: {
          _id: { $ifNull: [{ $arrayElemAt: ['$prod.categoria.nombre', 0] }, 'Sin categoría'] },
          monto: { $sum: '$detalle.subtotal' },
          piezas: { $sum: '$detalle.cantidad' },
        },
      },
      {
        $project: {
          _id: 0,
          categoria: '$_id',
          monto: { $round: ['$monto', 2] },
          piezas: 1,
        },
      },
      { $sort: { monto: -1 } },
    ]).toArray();

    // 5. Tendencia mensual: agrupa por mes ($dateToString con formato año-mes) para la gráfica
    const tendenciaMensual = await db.collection('ventas').aggregate([
      { $match: matchPeriodo },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$fecha' } },
          monto: { $sum: '$monto' },
          ventas: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, mes: '$_id', monto: { $round: ['$monto', 2] }, ventas: 1 } },
    ]).toArray();

    // Resultado que recibe el dashboard (los valores se redondean a 2 decimales)
    return {
      periodo: { fechaInicio: inicio, fechaFin: fin },
      fechaGeneracion: new Date(),
      tienda: {
        idTienda: tienda._id,
        nombre: tienda.nombre,
        ciudad: tienda.ciudad,
      },
      zona: tienda.zona,
      montoVentaGlobal: round2(resumen?.montoVentaGlobal || 0),
      subtotalGlobal: round2(resumen?.subtotalGlobal || 0),
      montoBaseComision,
      ventasComisionables: comisionAgg?.ventasComisionables || 0,
      montoComision,
      pctImpuesto: round2(config.tasaImpuesto * 100),
      montoImpuesto: round2(resumen?.montoImpuesto || 0),
      cantidadVentas: resumen?.cantidadVentas || 0,
      ventasEnLinea: resumen?.ventasEnLinea || 0,
      ventasFisicas: resumen?.ventasFisicas || 0,
      promedioVenta: round2(resumen?.promedioVenta || 0),
      promedioSubtotal: round2(resumen?.promedioSubtotal || 0),
      productoMasVendido,
      productoMenosVendido,
      topProductos: rankingProductos.slice(0, 5),
      ventasPorCategoria,
      tendenciaMensual,
      impuestoPorVenta: (resumen?.impuestoPorVenta || []).slice(0, 25),
    };
  },

  // Guarda el corte del periodo en "estadisticasTiendas". upsert: si ya existe ese corte lo actualiza, si no lo crea.
  async guardarCorteEstadistico(idTienda, fechaInicioStr, fechaFinStr, usuarioNombre) {
    const db = await getDb();
    const stats = await this.calcularEstadisticasTienda(idTienda, fechaInicioStr, fechaFinStr);
    const doc = {
      ...stats,
      generadoPor: usuarioNombre,
      fechaGeneracion: new Date(),
    };
    await db.collection('estadisticasTiendas').updateOne(
      {
        'tienda.idTienda': stats.tienda.idTienda,
        'periodo.fechaInicio': stats.periodo.fechaInicio,
        'periodo.fechaFin': stats.periodo.fechaFin,
      },
      { $set: doc },
      { upsert: true }
    );
    return doc;
  },

  // Historial de cortes guardados (los 20 más recientes), sin la lista larga de impuestos por venta.
  async listCortesEstadisticos(idTienda) {
    const db = await getDb();
    const filtro = idTienda ? { 'tienda.idTienda': Number(idTienda) } : {};
    return db.collection('estadisticasTiendas')
      .find(filtro, { projection: { impuestoPorVenta: 0 } })
      .sort({ fechaGeneracion: -1 })
      .limit(20)
      .toArray();
  },

  // Vista del corporativo: calcula las estadísticas de cada tienda y suma los totales de toda la cadena.
  async calcularPanoramaCadena(fechaInicioStr, fechaFinStr) {
    const tiendas = await this.listTiendas();
    const porTienda = await Promise.all(
      tiendas.map((t) => this.calcularEstadisticasTienda(t._id, fechaInicioStr, fechaFinStr))
    );
    const resumen = porTienda.reduce(
      (acc, s) => ({
        montoVentaGlobal: round2(acc.montoVentaGlobal + s.montoVentaGlobal),
        montoComision: round2(acc.montoComision + s.montoComision),
        montoImpuesto: round2(acc.montoImpuesto + s.montoImpuesto),
        cantidadVentas: acc.cantidadVentas + s.cantidadVentas,
      }),
      { montoVentaGlobal: 0, montoComision: 0, montoImpuesto: 0, cantidadVentas: 0 }
    );
    return {
      resumen,
      tiendas: porTienda.map((s) => ({
        tienda: s.tienda,
        zona: s.zona,
        montoVentaGlobal: s.montoVentaGlobal,
        montoComision: s.montoComision,
        montoImpuesto: s.montoImpuesto,
        cantidadVentas: s.cantidadVentas,
        promedioVenta: s.promedioVenta,
        promedioSubtotal: s.promedioSubtotal,
      })).sort((a, b) => b.montoVentaGlobal - a.montoVentaGlobal),
    };
  },
};

module.exports = mongoRepository;
