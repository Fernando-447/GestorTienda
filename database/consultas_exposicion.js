// Consultas del sistema InteliPro listas para mongosh (exposición Unidad 3).
//
// Cómo usarlas:
//   1. Conéctense a Atlas desde una terminal:
//        mongosh "mongodb+srv://cluster0.9qamify.mongodb.net/" --username <su_usuario>
//      (pide la contraseña). También sirve la pestaña "_MONGOSH" de MongoDB Compass.
//   2. Elijan la base de datos:   use GestorTiendaNoSQL
//   3. Copien y peguen UNA consulta a la vez y presionen Enter.
//
// Si una consulta regresa vacío o null, cambien el valor de ejemplo (correo, _id, idTienda)
// por uno que exista en su base, por ejemplo con: db.usuarios.find({}, { correo: 1, rol: 1 })
// Las consultas marcadas "PRUEBA" crean un cliente y una venta de prueba (_id 900001);
// al terminar ejecuten la LIMPIEZA del final.

use GestorTiendaNoSQL


// ==================== CONEXIÓN CON MONGODB ATLAS ====================

// 1. Conectar y comprobar el clúster (ping)
//    Proyecto: server/src/db/mongoClient.js, connectMongo() líneas 19-26
//    Solo lectura: se puede ejecutar sin problema.
db.runCommand({ ping: 1 })

// 2. Crear los índices
//    Proyecto: server/src/db/mongoClient.js, ensureIndexes() líneas 35-47
//    Solo lectura: se puede ejecutar sin problema.
db.usuarios.getIndexes()

db.ventas.getIndexes()


// ==================== INICIO DE SESIÓN Y CUENTAS ====================

// 3. Iniciar sesión: buscar el usuario por correo
//    Proyecto: server/src/repositories/mongoRepository.js, findUserByEmail() líneas 71-71
//    Solo lectura: se puede ejecutar sin problema.
db.usuarios.findOne({ correo: "cliente@intelipro.mx" })

// 4. Validar la sesión: usuario por _id sin contraseña
//    Proyecto: server/src/repositories/mongoRepository.js, findUserById() líneas 77-77
//    Solo lectura: se puede ejecutar sin problema.
db.usuarios.findOne({ _id: 1 }, { passwordHash: 0 })

// 5. Cuentas de prueba del login
//    Proyecto: server/src/repositories/mongoRepository.js, listDemoAccounts() líneas 278-281
//    Solo lectura: se puede ejecutar sin problema.
db.usuarios.find(
  { activo: true, correo: { $in: ["cliente@intelipro.mx", "vip@intelipro.mx", "vendedor.mty@intelipro.mx", "gerente.mty@intelipro.mx", "admin@intelipro.mx"] } },
  { passwordHash: 0 }
).sort({ _id: 1 })

// 6. Registro de cliente: revisar correo y generar el _id
//    Proyecto: server/src/repositories/mongoRepository.js, nextSequence() líneas 25-36
//    Solo lectura: se puede ejecutar sin problema.
//    Nota: La consulta que suma 1 (findOneAndUpdate con $inc) no se pone aquí para no gastar un folio; su código está en el fragmento de arriba.
db.usuarios.findOne({ correo: "cliente@intelipro.mx" }, { correo: 1 })

db.contadores.find()

// 7. Registro de cliente: ciudades conocidas
//    Proyecto: server/src/repositories/mongoRepository.js, ciudadesConocidas() líneas 41-42
//    Solo lectura: se puede ejecutar sin problema.
db.tiendas.distinct("ciudad")

// 8. Registro de cliente: insertar el cliente y su cuenta
//    Proyecto: server/src/repositories/mongoRepository.js, registerClientUser() líneas 92-121
//    PRUEBA - Modifica datos de prueba: al final ejecuten la LIMPIEZA.
db.clientes.insertOne({
  _id: 900001,
  nombre: { nombre: "Prueba", apellidoPaterno: "Exposición", apellidoMaterno: "Demo" },
  nombreCompleto: "Prueba Exposición Demo",
  correo: "prueba.expo@correo.mx",
  telefonos: [],
  direccion: "Por definir",
  ciudad: { idCiudad: 4, nombre: "León", estado: "Guanajuato" },
  fechaRegistro: new Date(),
  activo: true,
  nivel: "Básico"
})

db.clientes.findOne({ _id: 900001 })

// 9. Perfil: cliente, empleado y tienda
//    Proyecto: server/src/repositories/mongoRepository.js, getPerfil() líneas 146-150
//    Solo lectura: se puede ejecutar sin problema.
db.clientes.findOne({ _id: 1 })

db.tiendas.findOne({ _id: 1 })

// 10. Editar perfil del cliente
//    Proyecto: server/src/repositories/mongoRepository.js, updatePerfilCliente() líneas 166-175
//    PRUEBA - Modifica datos de prueba: al final ejecuten la LIMPIEZA.
db.clientes.findOneAndUpdate(
  { _id: 900001 },
  { $set: { telefonos: ["418-123-4567"], direccion: "Calle Hidalgo 10" } },
  { returnDocument: "after" }
)

// 11. Cambiar contraseña y teléfono del personal
//    Proyecto: server/src/repositories/mongoRepository.js, updatePasswordHash() líneas 272-272
//    NO ejecutar: solo para mostrar cómo es la consulta.
//    Nota: No ejecutar: dejaría la cuenta sin una contraseña válida. Se muestra solo para explicar.
db.usuarios.updateOne({ _id: 1 }, { $set: { passwordHash: "<contraseña cifrada con bcrypt>" } })


// ==================== MÓDULO PERSONAL ====================

// 12. Listar al personal
//    Proyecto: server/src/repositories/mongoRepository.js, listPersonal() líneas 195-205
//    Solo lectura: se puede ejecutar sin problema.
db.usuarios.find({ rol: { $ne: "cliente" }, idTienda: 1 }, { passwordHash: 0 }).sort({ idTienda: 1, _id: 1 })

db.empleados.find({ _id: { $in: [1, 11] } }, { nombreCompleto: 1, puesto: 1, idTienda: 1 })

// 13. Dar de alta a una persona del personal
//    Proyecto: server/src/repositories/mongoRepository.js, crearPersonal() líneas 220-251
//    Solo lectura: se puede ejecutar sin problema.
db.tiendas.findOne({ _id: 1 }, { nombre: 1, activa: 1 })

// 14. Activar o desactivar una cuenta
//    Proyecto: server/src/repositories/mongoRepository.js, setActivoUsuario() líneas 259-265
//    NO ejecutar: solo para mostrar cómo es la consulta.
//    Nota: Si la ejecutan, el vendedor de prueba ya no podrá entrar. Para regresarlo: cambien false por true y vuelvan a ejecutarla.
db.usuarios.findOneAndUpdate(
  { _id: 3 },
  { $set: { activo: false } },
  { returnDocument: "after", projection: { passwordHash: 0 } }
)


// ==================== TIENDAS Y CATÁLOGO (REQUERIMIENTO 10) ====================

// 15. Lista de tiendas activas
//    Proyecto: server/src/repositories/mongoRepository.js, listTiendas() líneas 287-287
//    Solo lectura: se puede ejecutar sin problema.
db.tiendas.find({ activa: true }, { nombre: 1, "ciudad.nombre": 1, "zona.nombre": 1 }).sort({ _id: 1 })

// 16. Vendedores de una tienda
//    Proyecto: server/src/repositories/mongoRepository.js, listVendedoresByTienda() líneas 293-296
//    Solo lectura: se puede ejecutar sin problema.
db.empleados.find({ idTienda: 1, esVendedor: true, activo: true }).sort({ _id: 1 })

// 17. Catálogo con existencia por tienda
//    Proyecto: server/src/repositories/mongoRepository.js, listCatalogo() líneas 304-345
//    Solo lectura: se puede ejecutar sin problema.
db.productos.aggregate([
  { $match: { activo: true, "categoria.nombre": "Cómputo" } },
  { $lookup: {
      from: "inventario",
      let: { prodId: "$_id" },
      pipeline: [
        { $match: { $expr: { $and: [
          { $eq: ["$idProducto", "$$prodId"] },
          { $eq: ["$idTienda", 1] }
        ] } } }
      ],
      as: "inv"
  } },
  { $addFields: {
      existencia: { $ifNull: [{ $arrayElemAt: ["$inv.existencia", 0] }, 0] },
      stockMinimo: { $ifNull: [{ $arrayElemAt: ["$inv.stockMinimo", 0] }, 5] }
  } },
  { $project: { inv: 0, descripcion: 0, proveedor: 0 } },
  { $sort: { _id: 1 } }
])

// 18. Categorías para el filtro del catálogo
//    Proyecto: server/src/repositories/mongoRepository.js, listCatalogo() líneas 347-348
//    Solo lectura: se puede ejecutar sin problema.
db.productos.distinct("categoria.nombre", { activo: true })

// 19. Inventario de una tienda
//    Proyecto: server/src/repositories/mongoRepository.js, listInventarioTienda() líneas 504-509
//    Solo lectura: se puede ejecutar sin problema.
//    Nota: Esta versión consulta directo la colección inventario, ordenada de menor a mayor existencia, para ver rápido qué está por agotarse.
db.inventario.find({ idTienda: 1 }, { _id: 0, idProducto: 1, existencia: 1, stockMinimo: 1 }).sort({ existencia: 1 })

// 20. Buscar clientes en la caja
//    Proyecto: server/src/repositories/mongoRepository.js, searchClientes() líneas 132-140
//    Solo lectura: se puede ejecutar sin problema.
db.clientes.find(
  { activo: true, esPublicoGeneral: { $ne: true }, $or: [{ nombreCompleto: /dan/i }, { correo: /dan/i }] },
  { nombreCompleto: 1, correo: 1, nivel: 1 }
).limit(8)


// ==================== PROCESO DE VENTA (REQUERIMIENTO 10) ====================

// 21. Validar tienda, cliente y vendedor
//    Proyecto: server/src/repositories/mongoRepository.js, crearVenta() líneas 362-389
//    Solo lectura: se puede ejecutar sin problema.
db.tiendas.findOne({ _id: 1, activa: true }, { nombre: 1 })

db.clientes.findOne({ esPublicoGeneral: true, activo: true }, { nombreCompleto: 1 })

// 22. Precios reales de los productos del carrito
//    Proyecto: server/src/repositories/mongoRepository.js, crearVenta() líneas 403-406
//    Solo lectura: se puede ejecutar sin problema.
db.productos.find({ _id: { $in: [1, 5] }, activo: true }, { nombre: 1, precioVenta: 1 })

// 23. Descontar el inventario solo si alcanza
//    Proyecto: server/src/repositories/mongoRepository.js, crearVenta() líneas 433-437
//    PRUEBA - Modifica datos de prueba: al final ejecuten la LIMPIEZA.
//    Nota: Orden de la demostración: (1) ver la existencia; (2) descontar 1 pieza: regresa el documento con una pieza menos; (3) intentar descontar 100000: regresa null porque no alcanza; (4) regresar la pieza para dejar todo como estaba.
db.inventario.findOne({ idTienda: 1, idProducto: 1 }, { _id: 0, existencia: 1 })

db.inventario.findOneAndUpdate(
  { idTienda: 1, idProducto: 1, existencia: { $gte: 1 } },
  { $inc: { existencia: -1 }, $set: { fechaActualiza: new Date() } },
  { returnDocument: "after" }
)

db.inventario.findOneAndUpdate(
  { idTienda: 1, idProducto: 1, existencia: { $gte: 100000 } },
  { $inc: { existencia: -100000 } },
  { returnDocument: "after" }
)

db.inventario.updateOne({ idTienda: 1, idProducto: 1 }, { $inc: { existencia: 1 } })

// 24. Guardar la venta con su arreglo de productos
//    Proyecto: server/src/repositories/mongoRepository.js, crearVenta() líneas 462-479
//    PRUEBA - Modifica datos de prueba: al final ejecuten la LIMPIEZA.
db.ventas.insertOne({
  _id: 900001,
  numComprobante: "INT-2026-900001",
  fecha: new Date(),
  tipoVenta: "En linea",
  cliente: { idCliente: 900001, nombre: "Prueba Exposición Demo" },
  vendedor: null,
  tienda: { idTienda: 1, nombre: "InteliPro Monterrey Valle" },
  formaPago: "Tarjeta",
  pago: { metodo: "Tarjeta", marca: "Visa", ultimos4: "1111", estatus: "Aprobado" },
  detalle: [
    { idProducto: 5, nombre: "Audífonos ANC Studio Pro", cantidad: 2, precioUnitario: 4290, subtotal: 8580 },
    { idProducto: 12, nombre: "Kit Focos RGBW Smart (x4)", cantidad: 1, precioUnitario: 1120, subtotal: 1120 }
  ],
  subtotal: 9700,
  impuesto: 417.1,
  monto: 10117.1
})

db.ventas.findOne({ numComprobante: "INT-2026-900001" })

// 25. Historial de compras y comprobante
//    Proyecto: server/src/repositories/mongoRepository.js, listVentasByUser() líneas 486-499
//    Solo lectura: se puede ejecutar sin problema.
db.ventas.find({ "cliente.idCliente": 1 }, { numComprobante: 1, fecha: 1, monto: 1 }).sort({ fecha: -1, _id: -1 }).limit(60)

db.ventas.find({}, { numComprobante: 1, cliente: 1, detalle: 1, monto: 1 }).sort({ fecha: -1 }).limit(1)


// ==================== DASHBOARD ESTADÍSTICO (REQUERIMIENTO 8) ====================

// 26. Resumen: total, promedio, impuesto y tipo de venta
//    Proyecto: server/src/repositories/mongoRepository.js, calcularEstadisticasTienda() líneas 559-589
//    Solo lectura: se puede ejecutar sin problema.
db.ventas.aggregate([
  { $match: { "tienda.idTienda": 1, fecha: { $gte: ISODate("2026-01-01T00:00:00Z"), $lte: ISODate("2026-12-31T23:59:59.999Z") } } },
  { $group: {
      _id: null,
      montoVentaGlobal: { $sum: "$monto" },
      cantidadVentas: { $sum: 1 },
      promedioVenta: { $avg: "$monto" },
      montoImpuesto: { $sum: { $multiply: ["$subtotal", 0.043] } },
      ventasEnLinea: { $sum: { $cond: [{ $eq: ["$tipoVenta", "En linea"] }, 1, 0] } },
      ventasFisicas: { $sum: { $cond: [{ $eq: ["$tipoVenta", "Fisica"] }, 1, 0] } }
  } }
])

// 27. Comisión del vendedor según la zona
//    Proyecto: server/src/repositories/mongoRepository.js, calcularEstadisticasTienda() líneas 591-605
//    Solo lectura: se puede ejecutar sin problema.
db.tiendas.findOne({ _id: 1 }, { nombre: 1, zona: 1 })

db.ventas.aggregate([
  { $match: { "tienda.idTienda": 1, fecha: { $gte: ISODate("2026-01-01T00:00:00Z"), $lte: ISODate("2026-12-31T23:59:59.999Z") }, tipoVenta: { $ne: "En linea" }, vendedor: { $ne: null } } },
  { $group: { _id: null, montoBase: { $sum: "$monto" }, ventasComisionables: { $sum: 1 } } }
])

// 28. Producto más y menos vendido
//    Proyecto: server/src/repositories/mongoRepository.js, calcularEstadisticasTienda() líneas 607-640
//    Solo lectura: se puede ejecutar sin problema.
db.ventas.aggregate([
  { $match: { "tienda.idTienda": 1, fecha: { $gte: ISODate("2026-01-01T00:00:00Z"), $lte: ISODate("2026-12-31T23:59:59.999Z") } } },
  { $unwind: "$detalle" },
  { $group: {
      _id: "$detalle.idProducto",
      nombre: { $first: "$detalle.nombre" },
      piezas: { $sum: "$detalle.cantidad" },
      monto: { $sum: "$detalle.subtotal" }
  } },
  { $lookup: { from: "productos", localField: "_id", foreignField: "_id", as: "prod" } },
  { $project: { _id: 0, idProducto: "$_id", nombre: 1, piezas: 1, monto: 1,
      categoria: { $arrayElemAt: ["$prod.categoria.nombre", 0] } } },
  { $sort: { piezas: -1, monto: -1 } }
])

// 29. Ventas por categoría
//    Proyecto: server/src/repositories/mongoRepository.js, calcularEstadisticasTienda() líneas 645-673
//    Solo lectura: se puede ejecutar sin problema.
db.ventas.aggregate([
  { $match: { "tienda.idTienda": 1, fecha: { $gte: ISODate("2026-01-01T00:00:00Z"), $lte: ISODate("2026-12-31T23:59:59.999Z") } } },
  { $unwind: "$detalle" },
  { $lookup: { from: "productos", localField: "detalle.idProducto", foreignField: "_id", as: "prod" } },
  { $group: {
      _id: { $ifNull: [{ $arrayElemAt: ["$prod.categoria.nombre", 0] }, "Sin categoría"] },
      monto: { $sum: "$detalle.subtotal" },
      piezas: { $sum: "$detalle.cantidad" }
  } },
  { $sort: { monto: -1 } }
])

// 30. Tendencia mensual (gráfica)
//    Proyecto: server/src/repositories/mongoRepository.js, calcularEstadisticasTienda() líneas 675-687
//    Solo lectura: se puede ejecutar sin problema.
db.ventas.aggregate([
  { $match: { "tienda.idTienda": 1, fecha: { $gte: ISODate("2026-01-01T00:00:00Z"), $lte: ISODate("2026-12-31T23:59:59.999Z") } } },
  { $group: {
      _id: { $dateToString: { format: "%Y-%m", date: "$fecha" } },
      monto: { $sum: "$monto" },
      ventas: { $sum: 1 }
  } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, mes: "$_id", monto: { $round: ["$monto", 2] }, ventas: 1 } }
])

// 31. Guardar el corte estadístico
//    Proyecto: server/src/repositories/mongoRepository.js, guardarCorteEstadistico() líneas 729-737
//    Solo lectura: se puede ejecutar sin problema.
//    Nota: Para la demostración: guarden un corte con el botón "Guardar corte" del dashboard (como gerente) y luego ejecuten esta consulta; el corte nuevo aparece primero. No se crea a mano porque le faltarían las estadísticas.
db.estadisticasTiendas.find(
  { "tienda.idTienda": 1 },
  { "tienda.nombre": 1, periodo: 1, montoVentaGlobal: 1, cantidadVentas: 1, generadoPor: 1, fechaGeneracion: 1 }
).sort({ fechaGeneracion: -1 }).limit(20)

// 32. Panorama de toda la cadena (corporativo)
//    Proyecto: server/src/repositories/mongoRepository.js, calcularPanoramaCadena() líneas 754-757
//    Solo lectura: se puede ejecutar sin problema.
db.ventas.aggregate([
  { $match: { fecha: { $gte: ISODate("2026-01-01T00:00:00Z"), $lte: ISODate("2026-12-31T23:59:59.999Z") } } },
  { $group: { _id: "$tienda.nombre", total: { $sum: "$monto" }, ventas: { $sum: 1 } } },
  { $sort: { total: -1 } }
])


// ==================== LIMPIEZA (ejecutar al final) ====================
// Borra el cliente y la venta de prueba creados en las consultas marcadas PRUEBA.
db.ventas.deleteOne({ _id: 900001 })

db.clientes.deleteOne({ _id: 900001 })
