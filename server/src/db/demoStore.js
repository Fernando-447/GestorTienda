'use strict';

// Modo demo: hace lo mismo que mongoRepository.js pero guardando los datos en un archivo JSON local
// (server/data/demo-db.json). Solo se usa cuando no hay MONGO_URI, para probar la app sin conexión a Atlas.
// Con Atlas configurado este archivo NO se usa; las consultas reales están en repositories/mongoRepository.js.

const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const { buildSeedData, CORREOS_DEMO } = require('../db/seedData');
const { resolverCiudad, PUESTO_POR_ROL } = require('../db/catalogos');
const {
  round2,
  consolidarCarrito,
  calcularTotalesVenta,
  validarPagoTarjeta,
  resolverRangoFechas,
} = require('../utils/calculations');

const DEFAULT_STORE_PATH = path.resolve(__dirname, '../../data/demo-db.json');

class DemoStore {
  constructor(filePath = DEFAULT_STORE_PATH) {
    this.filePath = filePath;
    this.mode = 'demo';
    this.data = null;
  }

  // Carga el archivo JSON; si no existe, lo crea con los datos de prueba
  ensureLoaded() {
    if (this.data) return this.data;
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    if (fs.existsSync(this.filePath)) {
      this.data = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
    } else {
      this.data = buildSeedData();
      this.save();
    }
    return this.data;
  }

  // Regresa los datos al estado inicial de prueba
  reset() {
    this.data = buildSeedData();
    this.save();
  }

  // Escribe los datos en el archivo JSON
  save() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
  }

  // Siguiente número consecutivo para una colección (equivale a la colección contadores de MongoDB)
  nextSeq(name) {
    const data = this.ensureLoaded();
    let c = data.contadores.find((x) => x._id === name);
    if (!c) {
      // Contador ausente (base anterior): arranca después del _id más alto de la colección
      const ids = (data[name] || []).map((d) => d._id).filter((id) => typeof id === 'number');
      c = { _id: name, seq: ids.length ? Math.max(...ids) : 0 };
      data.contadores.push(c);
    }
    c.seq += 1;
    return c.seq;
  }

  async findUserByEmail(correo) {
    const data = this.ensureLoaded();
    const emailNorm = String(correo).toLowerCase().trim();
    return data.usuarios.find((u) => u.correo.toLowerCase() === emailNorm) || null;
  }

  async findUserById(id) {
    const data = this.ensureLoaded();
    const u = data.usuarios.find((x) => x._id === Number(id));
    if (!u) return null;
    const { passwordHash: _omit, ...safe } = u;
    return safe;
  }

  async registerClientUser({ nombre, apellidoPaterno, apellidoMaterno, correo, passwordHash, direccion, telefono, ciudad, estado }) {
    const data = this.ensureLoaded();
    const emailNorm = String(correo).toLowerCase().trim();
    this.correoEnUso(emailNorm);

    const idCliente = this.nextSeq('clientes');
    const idUsuario = this.nextSeq('usuarios');
    const nombreCompleto = [nombre, apellidoPaterno, apellidoMaterno].filter(Boolean).join(' ');
    const ciudadRef = resolverCiudad(this.ciudadesConocidas(), ciudad, estado);

    data.clientes.push({
      _id: idCliente,
      nombre: { nombre, apellidoPaterno, apellidoMaterno: apellidoMaterno || null },
      nombreCompleto,
      correo: emailNorm,
      telefonos: telefono ? [telefono] : [],
      direccion: direccion || 'Por definir',
      ciudad: ciudadRef,
      fechaRegistro: new Date().toISOString(),
      activo: true,
      nivel: 'Básico',
    });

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
    data.usuarios.push(usuarioDoc);
    this.save();
    const { passwordHash: _omit, ...safe } = usuarioDoc;
    return safe;
  }

  async searchClientes(q) {
    const data = this.ensureLoaded();
    const term = String(q || '').toLowerCase().trim();
    if (term.length < 2) return [];
    return data.clientes
      .filter((c) => c.activo && !c.esPublicoGeneral)
      .filter((c) => c.nombreCompleto.toLowerCase().includes(term) || String(c.correo || '').toLowerCase().includes(term))
      .slice(0, 8)
      .map((c) => ({ _id: c._id, nombreCompleto: c.nombreCompleto, correo: c.correo, nivel: c.nivel }));
  }

  async getPerfil(user) {
    const data = this.ensureLoaded();
    const cliente = user.idCliente ? data.clientes.find((c) => c._id === Number(user.idCliente)) || null : null;
    const empleado = user.idEmpleado ? data.empleados.find((e) => e._id === Number(user.idEmpleado)) || null : null;
    const tienda = data.tiendas.find((t) => t._id === Number(user.idTienda)) || null;
    return { cliente, empleado, tienda };
  }

  ciudadesConocidas() {
    const data = this.ensureLoaded();
    return [...data.tiendas, ...data.clientes, ...data.proveedores].map((d) => d.ciudad).filter(Boolean);
  }

  correoEnUso(correo) {
    const data = this.ensureLoaded();
    if (data.usuarios.some((u) => u.correo.toLowerCase() === correo)) {
      const err = new Error('Ya existe una cuenta registrada con ese correo.');
      err.status = 409;
      throw err;
    }
  }

  async updatePerfilCliente(user, campos) {
    const data = this.ensureLoaded();
    const cliente = data.clientes.find((c) => c._id === Number(user.idCliente));
    if (!cliente) {
      const err = new Error('No se encontró el cliente.');
      err.status = 404;
      throw err;
    }
    const { nombre, apellidoPaterno, apellidoMaterno, telefono, direccion, ciudad, estado } = campos;
    if (nombre !== undefined) {
      cliente.nombre = { nombre, apellidoPaterno, apellidoMaterno: apellidoMaterno || null };
      cliente.nombreCompleto = [nombre, apellidoPaterno, apellidoMaterno].filter(Boolean).join(' ');
      const usuario = data.usuarios.find((u) => u._id === Number(user._id));
      if (usuario) usuario.nombre = cliente.nombreCompleto;
    }
    if (telefono !== undefined) cliente.telefonos = telefono ? [telefono] : [];
    if (direccion !== undefined) cliente.direccion = direccion || 'Por definir';
    if (ciudad !== undefined) cliente.ciudad = resolverCiudad(this.ciudadesConocidas(), ciudad, estado);
    this.save();
    return cliente;
  }

  async updateTelefonoEmpleado(idEmpleado, telefono) {
    const data = this.ensureLoaded();
    const empleado = data.empleados.find((e) => e._id === Number(idEmpleado));
    if (!empleado) {
      const err = new Error('No se encontró el empleado.');
      err.status = 404;
      throw err;
    }
    empleado.telefonos = telefono ? [telefono] : [];
    this.save();
    return empleado;
  }

  // ─── Personal (usuarios del staff) ───────────────────────────────────────
  async listPersonal({ idTienda } = {}) {
    const data = this.ensureLoaded();
    return data.usuarios
      .filter((u) => u.rol !== 'cliente' && (!idTienda || u.idTienda === Number(idTienda)))
      .map(({ passwordHash: _omit, ...u }) => {
        const empleado = data.empleados.find((e) => e._id === u.idEmpleado) || null;
        const tienda = data.tiendas.find((t) => t._id === u.idTienda);
        return { ...u, empleado, tienda: tienda ? { idTienda: tienda._id, nombre: tienda.nombre } : null };
      })
      .sort((a, b) => a.idTienda - b.idTienda || a._id - b._id);
  }

  async crearPersonal({ nombre, apellidoPaterno, apellidoMaterno, correo, telefono, rol, idTienda, passwordHash }) {
    const data = this.ensureLoaded();
    this.correoEnUso(correo);
    if (!data.tiendas.some((t) => t._id === Number(idTienda))) {
      const err = new Error('La sucursal no existe.');
      err.status = 400;
      throw err;
    }
    const idEmpleado = this.nextSeq('empleados');
    const idUsuario = this.nextSeq('usuarios');
    const nombreCompleto = [nombre, apellidoPaterno, apellidoMaterno].filter(Boolean).join(' ');
    data.empleados.push({
      _id: idEmpleado,
      nombre: { nombre, apellidoPaterno, apellidoMaterno: apellidoMaterno || null },
      nombreCompleto,
      correo,
      telefonos: telefono ? [telefono] : [],
      puesto: PUESTO_POR_ROL[rol],
      esVendedor: rol === 'vendedor',
      fechaContratacion: new Date().toISOString(),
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
    data.usuarios.push(usuarioDoc);
    this.save();
    const { passwordHash: _omit, ...safe } = usuarioDoc;
    return safe;
  }

  async setActivoUsuario(idUsuario, activo) {
    const data = this.ensureLoaded();
    const u = data.usuarios.find((x) => x._id === Number(idUsuario));
    if (!u) return null;
    u.activo = Boolean(activo);
    const empleado = data.empleados.find((e) => e._id === u.idEmpleado);
    if (empleado) empleado.activo = Boolean(activo);
    this.save();
    const { passwordHash: _omit, ...safe } = u;
    return safe;
  }

  async updatePasswordHash(idUsuario, passwordHash) {
    const data = this.ensureLoaded();
    const u = data.usuarios.find((x) => x._id === Number(idUsuario));
    if (u) {
      u.passwordHash = passwordHash;
      this.save();
    }
  }

  async listDemoAccounts() {
    const data = this.ensureLoaded();
    return data.usuarios.filter((u) => u.activo && CORREOS_DEMO.includes(u.correo)).map(({ passwordHash: _omit, ...safe }) => safe);
  }

  async listTiendas() {
    const data = this.ensureLoaded();
    return data.tiendas.filter((t) => t.activa).sort((a, b) => a._id - b._id);
  }

  async listVendedoresByTienda(idTienda) {
    const data = this.ensureLoaded();
    return data.empleados.filter((e) => e.idTienda === Number(idTienda) && e.esVendedor && e.activo);
  }

  async listCatalogo(idTienda, { categoria = '', q = '' } = {}) {
    const data = this.ensureLoaded();
    const tiendaId = Number(idTienda);
    const invMap = new Map(
      data.inventario.filter((i) => i.idTienda === tiendaId).map((i) => [i.idProducto, i])
    );

    const categorias = Array.from(new Set(data.productos.filter((p) => p.activo).map((p) => p.categoria.nombre))).sort();
    const term = q.trim().toLowerCase();

    const productos = data.productos
      .filter((p) => p.activo)
      .filter((p) => !categoria || categoria === 'Todas' || p.categoria.nombre === categoria)
      .filter((p) => !term || p.nombre.toLowerCase().includes(term) || p.descripcion.toLowerCase().includes(term) || p.categoria.nombre.toLowerCase().includes(term))
      .map((p) => {
        const inv = invMap.get(p._id);
        return {
          ...p,
          existencia: inv ? inv.existencia : 0,
          stockMinimo: inv ? inv.stockMinimo : 5,
        };
      });

    return { productos, categorias };
  }

  async crearVenta({ user, idTienda, tipoVenta = 'En linea', idVendedor = null, idCliente = null, productosSolicitados, datosPago, formaPago = 'Tarjeta' }) {
    const data = this.ensureLoaded();
    const tiendaId = Number(idTienda);
    const items = consolidarCarrito(productosSolicitados);

    const tienda = data.tiendas.find((t) => t._id === tiendaId && t.activa);
    if (!tienda) {
      const err = new Error('La tienda seleccionada no existe o está inactiva.');
      err.status = 404;
      throw err;
    }

    // Cliente en línea: siempre a su nombre. Personal: el cliente elegido o "Público en general".
    let cliente;
    if (user.rol === 'cliente') {
      cliente = data.clientes.find((c) => c._id === Number(user.idCliente) && c.activo);
    } else if (idCliente) {
      cliente = data.clientes.find((c) => c._id === Number(idCliente) && c.activo);
    } else {
      cliente = data.clientes.find((c) => c.esPublicoGeneral && c.activo);
    }
    if (!cliente) {
      const err = new Error('No se encontró un cliente activo para asociar la venta.');
      err.status = 404;
      throw err;
    }

    let vendedor = null;
    if (tipoVenta === 'Fisica') {
      const empId = Number(idVendedor || user.idEmpleado);
      const emp = data.empleados.find((e) => e._id === empId && e.esVendedor && e.activo);
      if (!emp) {
        const err = new Error('Una venta física requiere un vendedor válido y activo.');
        err.status = 400;
        throw err;
      }
      vendedor = { idEmpleado: emp._id, nombre: emp.nombreCompleto };
    }

    const pagoInfo = formaPago === 'Tarjeta'
      ? validarPagoTarjeta(datosPago)
      : { metodo: formaPago, estatus: 'Aprobado' };

    const detalle = [];
    for (const item of items) {
      const prod = data.productos.find((p) => p._id === item.idProducto && p.activo);
      if (!prod) {
        const err = new Error(`El producto #${item.idProducto} no existe o está inactivo.`);
        err.status = 404;
        throw err;
      }
      const inv = data.inventario.find((i) => i.idTienda === tiendaId && i.idProducto === item.idProducto);
      if (!inv || inv.existencia < item.cantidad) {
        const disp = inv ? inv.existencia : 0;
        const err = new Error(`Existencia insuficiente de "${prod.nombre}" en ${tienda.nombre} (disponible: ${disp}, solicitado: ${item.cantidad}).`);
        err.status = 409;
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

    const ahora = new Date();
    for (const d of detalle) {
      const inv = data.inventario.find((i) => i.idTienda === tiendaId && i.idProducto === d.idProducto);
      inv.existencia -= d.cantidad;
      inv.fechaActualiza = ahora.toISOString();
    }

    const totales = calcularTotalesVenta(detalle, config.tasaImpuesto);
    const idVenta = this.nextSeq('ventas');
    const numComprobante = `INT-${ahora.getFullYear()}-${String(idVenta).padStart(6, '0')}`;

    const ventaDoc = {
      _id: idVenta,
      numComprobante,
      fecha: ahora.toISOString(),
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

    data.ventas.push(ventaDoc);
    this.save();
    return ventaDoc;
  }

  async listVentasByUser(user, { idTienda } = {}) {
    const data = this.ensureLoaded();
    return data.ventas
      .filter((v) => {
        if (user.rol === 'cliente' && user.idCliente) return v.cliente?.idCliente === user.idCliente;
        if (user.rol === 'vendedor') {
          return user.idEmpleado ? v.vendedor?.idEmpleado === user.idEmpleado : v.tienda?.idTienda === user.idTienda;
        }
        if (user.rol === 'gerente') return v.tienda?.idTienda === user.idTienda;
        if (user.rol === 'admin' && idTienda) return v.tienda?.idTienda === Number(idTienda);
        return true;
      })
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
      .slice(0, 60);
  }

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
  }

  async getVentaById(idVenta, user) {
    const data = this.ensureLoaded();
    const venta = data.ventas.find((v) => v._id === Number(idVenta)) || null;
    if (!venta) return null;
    if (user.rol === 'cliente' && venta.cliente?.idCliente !== user.idCliente) {
      const err = new Error('No tienes permiso para ver este comprobante.');
      err.status = 403;
      throw err;
    }
    return venta;
  }

  async calcularEstadisticasTienda(idTienda, fechaInicioStr, fechaFinStr) {
    const data = this.ensureLoaded();
    const tiendaId = Number(idTienda);
    const { inicio, fin } = resolverRangoFechas(fechaInicioStr, fechaFinStr);

    const tienda = data.tiendas.find((t) => t._id === tiendaId);
    if (!tienda) {
      const err = new Error('Tienda no encontrada.');
      err.status = 404;
      throw err;
    }

    const ventasPeriodo = data.ventas
      .filter((v) => {
        const f = new Date(v.fecha);
        return v.tienda?.idTienda === tiendaId && f >= inicio && f <= fin;
      })
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    const prodMap = new Map(data.productos.map((p) => [p._id, p]));

    let montoVentaGlobal = 0;
    let subtotalGlobal = 0;
    let montoImpuesto = 0;
    let ventasEnLinea = 0;
    let ventasFisicas = 0;
    let montoBaseComision = 0;
    let ventasComisionables = 0;

    const impuestoPorVenta = [];
    const prodAgg = new Map();
    const catAgg = new Map();
    const mesAgg = new Map();

    for (const v of ventasPeriodo) {
      const sub = Number(v.subtotal || 0);
      const imp = round2(sub * config.tasaImpuesto);
      const mnt = Number(v.monto || 0);

      montoVentaGlobal += mnt;
      subtotalGlobal += sub;
      montoImpuesto += imp;

      if (v.tipoVenta === 'En linea') ventasEnLinea += 1;
      else ventasFisicas += 1;

      if (v.tipoVenta !== 'En linea' && v.vendedor) {
        montoBaseComision += mnt;
        ventasComisionables += 1;
      }

      impuestoPorVenta.push({
        idVenta: v._id,
        numComprobante: v.numComprobante,
        fecha: v.fecha,
        tipoVenta: v.tipoVenta,
        formaPago: v.formaPago,
        subtotal: round2(sub),
        impuesto: imp,
        monto: round2(mnt),
      });

      const mesKey = new Date(v.fecha).toISOString().slice(0, 7);
      const mesEntry = mesAgg.get(mesKey) || { mes: mesKey, monto: 0, ventas: 0 };
      mesEntry.monto += mnt;
      mesEntry.ventas += 1;
      mesAgg.set(mesKey, mesEntry);

      for (const d of v.detalle || []) {
        const pInfo = prodMap.get(d.idProducto);
        const catNombre = pInfo?.categoria?.nombre || 'Sin categoría';

        const pEntry = prodAgg.get(d.idProducto) || {
          idProducto: d.idProducto,
          nombre: d.nombre,
          piezas: 0,
          monto: 0,
          imagen: pInfo?.imagen || null,
          categoria: catNombre,
        };
        pEntry.piezas += Number(d.cantidad || 0);
        pEntry.monto += Number(d.subtotal || 0);
        prodAgg.set(d.idProducto, pEntry);

        const cEntry = catAgg.get(catNombre) || { categoria: catNombre, monto: 0, piezas: 0 };
        cEntry.monto += Number(d.subtotal || 0);
        cEntry.piezas += Number(d.cantidad || 0);
        catAgg.set(catNombre, cEntry);
      }
    }

    const ranking = Array.from(prodAgg.values())
      .map((p) => ({ ...p, monto: round2(p.monto) }))
      .sort((a, b) => b.piezas - a.piezas || b.monto - a.monto || a.idProducto - b.idProducto);

    const cantidadVentas = ventasPeriodo.length;
    const pctComision = Number(tienda.zona?.pctComision || 0);

    return {
      periodo: { fechaInicio: inicio.toISOString(), fechaFin: fin.toISOString() },
      fechaGeneracion: new Date().toISOString(),
      tienda: { idTienda: tienda._id, nombre: tienda.nombre, ciudad: tienda.ciudad },
      zona: tienda.zona,
      montoVentaGlobal: round2(montoVentaGlobal),
      subtotalGlobal: round2(subtotalGlobal),
      montoBaseComision: round2(montoBaseComision),
      ventasComisionables,
      montoComision: round2((montoBaseComision * pctComision) / 100),
      pctImpuesto: round2(config.tasaImpuesto * 100),
      montoImpuesto: round2(montoImpuesto),
      cantidadVentas,
      ventasEnLinea,
      ventasFisicas,
      promedioVenta: cantidadVentas ? round2(montoVentaGlobal / cantidadVentas) : 0,
      promedioSubtotal: cantidadVentas ? round2(subtotalGlobal / cantidadVentas) : 0,
      productoMasVendido: ranking[0] || null,
      productoMenosVendido: ranking.length ? ranking[ranking.length - 1] : null,
      topProductos: ranking.slice(0, 5),
      ventasPorCategoria: Array.from(catAgg.values())
        .map((c) => ({ ...c, monto: round2(c.monto) }))
        .sort((a, b) => b.monto - a.monto),
      tendenciaMensual: Array.from(mesAgg.values())
        .map((m) => ({ ...m, monto: round2(m.monto) }))
        .sort((a, b) => a.mes.localeCompare(b.mes)),
      impuestoPorVenta: impuestoPorVenta.slice(0, 25),
    };
  }

  async guardarCorteEstadistico(idTienda, fechaInicioStr, fechaFinStr, usuarioNombre) {
    const data = this.ensureLoaded();
    const stats = await this.calcularEstadisticasTienda(idTienda, fechaInicioStr, fechaFinStr);
    const doc = { ...stats, generadoPor: usuarioNombre, fechaGeneracion: new Date().toISOString() };

    const idx = data.estadisticasTiendas.findIndex(
      (e) =>
        e.tienda.idTienda === stats.tienda.idTienda &&
        e.periodo.fechaInicio === stats.periodo.fechaInicio &&
        e.periodo.fechaFin === stats.periodo.fechaFin
    );
    if (idx >= 0) data.estadisticasTiendas[idx] = doc;
    else data.estadisticasTiendas.push(doc);

    this.save();
    return doc;
  }

  async listCortesEstadisticos(idTienda) {
    const data = this.ensureLoaded();
    return data.estadisticasTiendas
      .filter((e) => !idTienda || e.tienda?.idTienda === Number(idTienda))
      .map(({ impuestoPorVenta: _omit, ...rest }) => rest)
      .sort((a, b) => new Date(b.fechaGeneracion) - new Date(a.fechaGeneracion))
      .slice(0, 20);
  }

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
  }
}

module.exports = { DemoStore };
