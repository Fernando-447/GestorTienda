'use strict';

// Datos de prueba del sistema: 10 tiendas, proveedores, 15 productos, empleados, clientes, usuarios,
// inventario por tienda y ventas de ejemplo. Los usan "npm run seed" (para Atlas) y el modo demo.

const bcrypt = require('bcryptjs');
const config = require('../config/env');

const round2 = (n) => Math.round(Number(n) * 100) / 100;

function buildSeedData() {
  // Todas las cuentas de prueba usan la misma contraseña, guardada cifrada con bcrypt
  const passwordHash = bcrypt.hashSync('InteliPro2026!', 10);

  const tiendas = [
    { _id: 1, nombre: 'InteliPro Monterrey Valle', direccion: { calle: 'Av. Gómez Morín', numero: '955', colonia: 'Del Valle', codigoPostal: '66220' }, telefono: '81-8356-1010', activa: true, ciudad: { idCiudad: 1, nombre: 'Monterrey', estado: 'Nuevo León' }, zona: { idZona: 1, nombre: 'Norte', pctComision: 5.0 } },
    { _id: 2, nombre: 'InteliPro CDMX Polanco', direccion: { calle: 'Av. Masaryk', numero: '412', colonia: 'Polanco', codigoPostal: '11560' }, telefono: '55-5280-2020', activa: true, ciudad: { idCiudad: 2, nombre: 'Ciudad de México', estado: 'CDMX' }, zona: { idZona: 2, nombre: 'Centro', pctComision: 4.0 } },
    { _id: 3, nombre: 'InteliPro Guadalajara Andares', direccion: { calle: 'Blvd. Puerta de Hierro', numero: '4965', colonia: 'Zapopan', codigoPostal: '45116' }, telefono: '33-3611-3030', activa: true, ciudad: { idCiudad: 3, nombre: 'Guadalajara', estado: 'Jalisco' }, zona: { idZona: 3, nombre: 'Occidente', pctComision: 4.5 } },
    { _id: 4, nombre: 'InteliPro León Campestre', direccion: { calle: 'Blvd. Campestre', numero: '2150', colonia: 'Lomas del Campestre', codigoPostal: '37150' }, telefono: '477-717-4040', activa: true, ciudad: { idCiudad: 4, nombre: 'León', estado: 'Guanajuato' }, zona: { idZona: 4, nombre: 'Bajío', pctComision: 4.5 } },
    { _id: 5, nombre: 'InteliPro Querétaro Antea', direccion: { calle: 'Carr. Querétaro-SLP', numero: '12401', colonia: 'Jurica', codigoPostal: '76100' }, telefono: '442-218-5050', activa: true, ciudad: { idCiudad: 5, nombre: 'Querétaro', estado: 'Querétaro' }, zona: { idZona: 4, nombre: 'Bajío', pctComision: 4.5 } },
    { _id: 6, nombre: 'InteliPro Puebla Angelópolis', direccion: { calle: 'Blvd. del Niño Poblano', numero: '2510', colonia: 'Concepción', codigoPostal: '72197' }, telefono: '222-225-6060', activa: true, ciudad: { idCiudad: 6, nombre: 'Puebla', estado: 'Puebla' }, zona: { idZona: 2, nombre: 'Centro', pctComision: 4.0 } },
    { _id: 7, nombre: 'InteliPro Mérida Altabrisa', direccion: { calle: 'Calle 7', numero: '451', colonia: 'Altabrisa', codigoPostal: '97130' }, telefono: '999-943-7070', activa: true, ciudad: { idCiudad: 7, nombre: 'Mérida', estado: 'Yucatán' }, zona: { idZona: 5, nombre: 'Sureste', pctComision: 5.5 } },
    { _id: 8, nombre: 'InteliPro Tijuana Río', direccion: { calle: 'Paseo de los Héroes', numero: '9211', colonia: 'Zona Urbana Río', codigoPostal: '22010' }, telefono: '664-634-8080', activa: true, ciudad: { idCiudad: 8, nombre: 'Tijuana', estado: 'Baja California' }, zona: { idZona: 1, nombre: 'Norte', pctComision: 5.0 } },
    { _id: 9, nombre: 'InteliPro Cancún Marina', direccion: { calle: 'Blvd. Kukulcán', numero: 'Km 1.5', colonia: 'Puerto Cancún', codigoPostal: '77500' }, telefono: '998-884-9090', activa: true, ciudad: { idCiudad: 9, nombre: 'Cancún', estado: 'Quintana Roo' }, zona: { idZona: 5, nombre: 'Sureste', pctComision: 5.5 } },
    { _id: 10, nombre: 'InteliPro San Luis Lomas', direccion: { calle: 'Av. Sierra Leona', numero: '360', colonia: 'Lomas 3ra Secc.', codigoPostal: '78216' }, telefono: '444-825-0101', activa: true, ciudad: { idCiudad: 10, nombre: 'San Luis Potosí', estado: 'SLP' }, zona: { idZona: 4, nombre: 'Bajío', pctComision: 4.5 } },
  ];

  const proveedores = [
    { _id: 1, nombre: 'TecnoImport México', telefono: '55-4000-1100', correo: 'contacto@tecnoimport.mx', ciudad: { idCiudad: 2, nombre: 'Ciudad de México', estado: 'CDMX' } },
    { _id: 2, nombre: 'AudioLab Distribución', telefono: '33-3800-2200', correo: 'ventas@audiolab.mx', ciudad: { idCiudad: 3, nombre: 'Guadalajara', estado: 'Jalisco' } },
    { _id: 3, nombre: 'NorteDigital Mayorista', telefono: '81-8100-3300', correo: 'ordenes@nortedigital.mx', ciudad: { idCiudad: 1, nombre: 'Monterrey', estado: 'Nuevo León' } },
    { _id: 4, nombre: 'DomoSmart Bajío', telefono: '477-700-4400', correo: 'suministros@domosmart.mx', ciudad: { idCiudad: 4, nombre: 'León', estado: 'Guanajuato' } },
    { _id: 5, nombre: 'NetCore Infraestructura', telefono: '442-200-5500', correo: 'canal@netcore.mx', ciudad: { idCiudad: 5, nombre: 'Querétaro', estado: 'Querétaro' } },
  ];

  const productos = [
    { _id: 1, nombre: 'Laptop ProBook G14 OLED', descripcion: 'Ultrabook 14" OLED 2.8K, Ryzen 7, 16GB RAM y SSD NVMe de 1TB con chasis de aluminio.', precioVenta: 21490, activo: true, categoria: { idCategoria: 1, nombre: 'Cómputo' }, proveedor: { idProveedor: 1, nombre: 'TecnoImport México' }, clasificacion: 'Muy alta', imagen: '/images/products/prod-1.svg' },
    { _id: 2, nombre: 'Monitor Curvo Ultrawide 34"', descripcion: 'Panel WQHD 144Hz USB-C Power Delivery 90W ideal para análisis y productividad.', precioVenta: 11290, activo: true, categoria: { idCategoria: 1, nombre: 'Cómputo' }, proveedor: { idProveedor: 3, nombre: 'NorteDigital Mayorista' }, clasificacion: 'Alta', imagen: '/images/products/prod-2.svg' },
    { _id: 3, nombre: 'Mini PC Workstation M4', descripcion: 'Estación compacta de alto rendimiento con doble HDMI 2.1 y Wi-Fi 6E integrado.', precioVenta: 14850, activo: true, categoria: { idCategoria: 1, nombre: 'Cómputo' }, proveedor: { idProveedor: 1, nombre: 'TecnoImport México' }, clasificacion: 'Media', imagen: '/images/products/prod-3.svg' },
    { _id: 4, nombre: 'Tablet Studio Pen 12.4"', descripcion: 'Pantalla antirreflejo 120Hz con lápiz magnético de baja latencia incluido.', precioVenta: 9790, activo: true, categoria: { idCategoria: 1, nombre: 'Cómputo' }, proveedor: { idProveedor: 3, nombre: 'NorteDigital Mayorista' }, clasificacion: 'Alta', imagen: '/images/products/prod-4.svg' },
    { _id: 5, nombre: 'Audífonos ANC Studio Pro', descripcion: 'Cancelación activa híbrida de ruido hasta 45dB, 40h de batería y audio espacial.', precioVenta: 4290, activo: true, categoria: { idCategoria: 2, nombre: 'Audio y Video' }, proveedor: { idProveedor: 2, nombre: 'AudioLab Distribución' }, clasificacion: 'Muy alta', imagen: '/images/products/prod-5.svg' },
    { _id: 6, nombre: 'Barra de Sonido Dolby Atmos', descripcion: 'Sistema 3.1.2 canales con subwoofer inalámbrico y calibración acústica automática.', precioVenta: 6890, activo: true, categoria: { idCategoria: 2, nombre: 'Audio y Video' }, proveedor: { idProveedor: 2, nombre: 'AudioLab Distribución' }, clasificacion: 'Alta', imagen: '/images/products/prod-6.svg' },
    { _id: 7, nombre: 'Micrófono Podcast USB-XLR', descripcion: 'Cápsula dinámica cardioide con filtro antipop integrado y monitoreo sin latencia.', precioVenta: 2650, activo: true, categoria: { idCategoria: 2, nombre: 'Audio y Video' }, proveedor: { idProveedor: 2, nombre: 'AudioLab Distribución' }, clasificacion: 'Media', imagen: '/images/products/prod-7.svg' },
    { _id: 8, nombre: 'Webcam 4K HDR Autoframe', descripcion: 'Sensor Sony CMOS 4K con enfoque automático dual y micrófonos estéreo.', precioVenta: 2190, activo: true, categoria: { idCategoria: 2, nombre: 'Audio y Video' }, proveedor: { idProveedor: 1, nombre: 'TecnoImport México' }, clasificacion: 'Alta', imagen: '/images/products/prod-8.svg' },
    { _id: 9, nombre: 'Hub Domótico Matter Central', descripcion: 'Controlador Zigbee, Thread y Matter para automatización completa del hogar.', precioVenta: 1890, activo: true, categoria: { idCategoria: 3, nombre: 'Hogar Inteligente' }, proveedor: { idProveedor: 4, nombre: 'DomoSmart Bajío' }, clasificacion: 'Media', imagen: '/images/products/prod-9.svg' },
    { _id: 10, nombre: 'Cámara Seguridad 2K Pan-Tilt', descripcion: 'Visión nocturna a color, detección inteligente de personas y cifrado local.', precioVenta: 1450, activo: true, categoria: { idCategoria: 3, nombre: 'Hogar Inteligente' }, proveedor: { idProveedor: 4, nombre: 'DomoSmart Bajío' }, clasificacion: 'Muy alta', imagen: '/images/products/prod-10.svg' },
    { _id: 11, nombre: 'Cerradura Biométrica Wi-Fi', descripcion: 'Apertura por huella dactilar, PIN temporal, NFC y llave mecánica de respaldo.', precioVenta: 3990, activo: true, categoria: { idCategoria: 3, nombre: 'Hogar Inteligente' }, proveedor: { idProveedor: 4, nombre: 'DomoSmart Bajío' }, clasificacion: 'Alta', imagen: '/images/products/prod-11.svg' },
    { _id: 12, nombre: 'Kit Focos RGBW Smart (x4)', descripcion: 'Iluminación regulable 16M colores compatible con Alexa, Google Home y Apple Home.', precioVenta: 1120, activo: true, categoria: { idCategoria: 3, nombre: 'Hogar Inteligente' }, proveedor: { idProveedor: 4, nombre: 'DomoSmart Bajío' }, clasificacion: 'Baja', imagen: '/images/products/prod-12.svg' },
    { _id: 13, nombre: 'Router Mesh Wi-Fi 7 Tri-Banda', descripcion: 'Cobertura hasta 420m² con puertos 2.5Gbps y protección de red en tiempo real.', precioVenta: 5490, activo: true, categoria: { idCategoria: 4, nombre: 'Redes y Conectividad' }, proveedor: { idProveedor: 5, nombre: 'NetCore Infraestructura' }, clasificacion: 'Muy alta', imagen: '/images/products/prod-13.svg' },
    { _id: 14, nombre: 'Switch Administrable 8P PoE+', descripcion: '8 puertos Gigabit PoE+ de 120W en gabinete metálico silencioso sin ventilador.', precioVenta: 2890, activo: true, categoria: { idCategoria: 4, nombre: 'Redes y Conectividad' }, proveedor: { idProveedor: 5, nombre: 'NetCore Infraestructura' }, clasificacion: 'Baja', imagen: '/images/products/prod-14.svg' },
    { _id: 15, nombre: 'NAS Cloud 2 Bahías Gigabit', descripcion: 'Servidor personal de respaldo en nube privada con RAID 1 y acceso remoto cifrado.', precioVenta: 6250, activo: true, categoria: { idCategoria: 4, nombre: 'Redes y Conectividad' }, proveedor: { idProveedor: 5, nombre: 'NetCore Infraestructura' }, clasificacion: 'Media', imagen: '/images/products/prod-15.svg' },
    { _id: 16, nombre: 'Teclado Mecánico Low-Profile', descripcion: 'Switches táctiles silenciosos, triple conectividad Bluetooth/2.4GHz y aluminio.', precioVenta: 2390, activo: true, categoria: { idCategoria: 5, nombre: 'Accesorios Pro' }, proveedor: { idProveedor: 3, nombre: 'NorteDigital Mayorista' }, clasificacion: 'Muy alta', imagen: '/images/products/prod-16.svg' },
    { _id: 17, nombre: 'Mouse Ergonómico Precision 8K', descripcion: 'Rueda electromagnética de alta velocidad y carga rápida USB-C hasta 70 días.', precioVenta: 1790, activo: true, categoria: { idCategoria: 5, nombre: 'Accesorios Pro' }, proveedor: { idProveedor: 3, nombre: 'NorteDigital Mayorista' }, clasificacion: 'Alta', imagen: '/images/products/prod-17.svg' },
    { _id: 18, nombre: 'Dock Thunderbolt 11-en-1', descripcion: 'Expansión profesional con doble salida 4K, Ethernet 2.5G, lector SD y carga 100W.', precioVenta: 3190, activo: true, categoria: { idCategoria: 5, nombre: 'Accesorios Pro' }, proveedor: { idProveedor: 1, nombre: 'TecnoImport México' }, clasificacion: 'Baja', imagen: '/images/products/prod-18.svg' },
  ];

  const empleados = [
    { _id: 1, nombre: { nombre: 'Verónica', apellidoPaterno: 'Salazar', apellidoMaterno: 'Méndez' }, nombreCompleto: 'Verónica Salazar Méndez', correo: 'vendedor.mty@intelipro.mx', telefonos: ['81-1100-0001'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2023-03-15T00:00:00.000Z', activo: true, idTienda: 1 },
    { _id: 2, nombre: { nombre: 'Carlos', apellidoPaterno: 'Herrera', apellidoMaterno: 'Ríos' }, nombreCompleto: 'Carlos Herrera Ríos', correo: 'vendedor.cdmx@intelipro.mx', telefonos: ['55-1100-0002'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2023-06-01T00:00:00.000Z', activo: true, idTienda: 2 },
    { _id: 3, nombre: { nombre: 'Sofía', apellidoPaterno: 'Navarro', apellidoMaterno: 'Cruz' }, nombreCompleto: 'Sofía Navarro Cruz', correo: 'vendedor.gdl@intelipro.mx', telefonos: ['33-1100-0003'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2023-08-20T00:00:00.000Z', activo: true, idTienda: 3 },
    { _id: 4, nombre: { nombre: 'Diego', apellidoPaterno: 'Vázquez', apellidoMaterno: 'Luna' }, nombreCompleto: 'Diego Vázquez Luna', correo: 'vendedor.leon@intelipro.mx', telefonos: ['477-110-0004'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2024-01-10T00:00:00.000Z', activo: true, idTienda: 4 },
    { _id: 5, nombre: { nombre: 'Mariana', apellidoPaterno: 'Ortega', apellidoMaterno: 'Paredes' }, nombreCompleto: 'Mariana Ortega Paredes', correo: 'vendedor.qro@intelipro.mx', telefonos: ['442-110-0005'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2024-02-14T00:00:00.000Z', activo: true, idTienda: 5 },
    { _id: 6, nombre: { nombre: 'Andrés', apellidoPaterno: 'Castro', apellidoMaterno: 'Silva' }, nombreCompleto: 'Andrés Castro Silva', correo: 'vendedor.pue@intelipro.mx', telefonos: ['222-110-0006'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2024-03-01T00:00:00.000Z', activo: true, idTienda: 6 },
    { _id: 7, nombre: { nombre: 'Valeria', apellidoPaterno: 'Pech', apellidoMaterno: 'Gómez' }, nombreCompleto: 'Valeria Pech Gómez', correo: 'vendedor.mid@intelipro.mx', telefonos: ['999-110-0007'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2024-04-18T00:00:00.000Z', activo: true, idTienda: 7 },
    { _id: 8, nombre: { nombre: 'Ricardo', apellidoPaterno: 'Ibarra', apellidoMaterno: 'Soto' }, nombreCompleto: 'Ricardo Ibarra Soto', correo: 'vendedor.tij@intelipro.mx', telefonos: ['664-110-0008'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2024-05-05T00:00:00.000Z', activo: true, idTienda: 8 },
    { _id: 9, nombre: { nombre: 'Lucía', apellidoPaterno: 'Reyes', apellidoMaterno: 'Morales' }, nombreCompleto: 'Lucía Reyes Morales', correo: 'vendedor.cun@intelipro.mx', telefonos: ['998-110-0009'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2024-07-01T00:00:00.000Z', activo: true, idTienda: 9 },
    { _id: 10, nombre: { nombre: 'Jorge', apellidoPaterno: 'Medina', apellidoMaterno: 'Flores' }, nombreCompleto: 'Jorge Medina Flores', correo: 'vendedor.slp@intelipro.mx', telefonos: ['444-110-0010'], puesto: 'Asesor de Ventas', esVendedor: true, fechaContratacion: '2024-08-12T00:00:00.000Z', activo: true, idTienda: 10 },
    { _id: 11, nombre: { nombre: 'Roberto', apellidoPaterno: 'Mendoza', apellidoMaterno: 'Garza' }, nombreCompleto: 'Roberto Mendoza Garza', correo: 'gerente.mty@intelipro.mx', telefonos: ['81-9900-1000'], puesto: 'Gerente de Tienda', esVendedor: false, fechaContratacion: '2022-01-15T00:00:00.000Z', activo: true, idTienda: 1 },
    { _id: 12, nombre: { nombre: 'Elena', apellidoPaterno: 'Torres', apellidoMaterno: 'Vega' }, nombreCompleto: 'Elena Torres Vega', correo: 'admin@intelipro.mx', telefonos: ['55-9900-2000'], puesto: 'Directora Administrativa', esVendedor: false, fechaContratacion: '2021-05-10T00:00:00.000Z', activo: true, idTienda: 2 },
  ];

  const clientes = [
    { _id: 1, nombre: { nombre: 'Daniel', apellidoPaterno: 'Ramírez', apellidoMaterno: 'Ochoa' }, nombreCompleto: 'Daniel Ramírez Ochoa', correo: 'cliente@intelipro.mx', telefonos: ['81-2040-1122'], direccion: 'Calz. del Valle 420', ciudad: { idCiudad: 1, nombre: 'Monterrey', estado: 'Nuevo León' }, fechaRegistro: '2024-02-11T00:00:00.000Z', activo: true, nivel: 'Frecuente' },
    { _id: 2, nombre: { nombre: 'Camila', apellidoPaterno: 'Fernández', apellidoMaterno: 'Duarte' }, nombreCompleto: 'Camila Fernández Duarte', correo: 'vip@intelipro.mx', telefonos: ['55-3050-2233'], direccion: 'Av. Álvaro Obregón 185', ciudad: { idCiudad: 2, nombre: 'Ciudad de México', estado: 'CDMX' }, fechaRegistro: '2023-09-04T00:00:00.000Z', activo: true, nivel: 'VIP' },
    { _id: 3, nombre: { nombre: 'Mateo', apellidoPaterno: 'Guzmán', apellidoMaterno: 'Solís' }, nombreCompleto: 'Mateo Guzmán Solís', correo: 'mateo.guzman@correo.mx', telefonos: ['33-4060-3344'], direccion: 'Av. Providencia 2450', ciudad: { idCiudad: 3, nombre: 'Guadalajara', estado: 'Jalisco' }, fechaRegistro: '2024-05-19T00:00:00.000Z', activo: true, nivel: 'Preferente' },
    { _id: 4, nombre: { nombre: 'Renata', apellidoPaterno: 'Aguilar', apellidoMaterno: 'Pérez' }, nombreCompleto: 'Renata Aguilar Pérez', correo: 'renata.aguilar@correo.mx', telefonos: ['477-507-4455'], direccion: 'Paseo de los Insurgentes 810', ciudad: { idCiudad: 4, nombre: 'León', estado: 'Guanajuato' }, fechaRegistro: '2024-08-22T00:00:00.000Z', activo: true, nivel: 'Básico' },
    { _id: 5, nombre: { nombre: 'Sebastián', apellidoPaterno: 'Lozano', apellidoMaterno: 'Rojas' }, nombreCompleto: 'Sebastián Lozano Rojas', correo: 'sebastian.lozano@correo.mx', telefonos: ['442-608-5566'], direccion: 'Av. Bernardo Quintana 320', ciudad: { idCiudad: 5, nombre: 'Querétaro', estado: 'Querétaro' }, fechaRegistro: '2024-11-03T00:00:00.000Z', activo: true, nivel: 'Frecuente' },
  ];

  // Cliente genérico para ventas de mostrador de quien no da sus datos
  const publicoGeneral = {
    _id: 900,
    nombre: { nombre: 'Público', apellidoPaterno: 'en general', apellidoMaterno: null },
    nombreCompleto: 'Público en general',
    correo: null,
    telefonos: [],
    direccion: null,
    ciudad: null,
    fechaRegistro: '2022-01-01T00:00:00.000Z',
    activo: true,
    esPublicoGeneral: true,
  };
  const clientesRegistrados = [...clientes];
  clientes.push(publicoGeneral);

  // Usuarios para Login y Control de Permisos (RBAC corregido para App Web)
  const usuarios = [
    { _id: 1, correo: 'cliente@intelipro.mx', nombre: 'Daniel Ramírez Ochoa', rol: 'cliente', passwordHash, idCliente: 1, idEmpleado: null, idTienda: 1, activo: true },
    { _id: 2, correo: 'vip@intelipro.mx', nombre: 'Camila Fernández Duarte', rol: 'cliente', passwordHash, idCliente: 2, idEmpleado: null, idTienda: 2, activo: true },
    { _id: 3, correo: 'vendedor.mty@intelipro.mx', nombre: 'Verónica Salazar Méndez', rol: 'vendedor', passwordHash, idCliente: null, idEmpleado: 1, idTienda: 1, activo: true },
    { _id: 4, correo: 'gerente.mty@intelipro.mx', nombre: 'Roberto Mendoza Garza', rol: 'gerente', passwordHash, idCliente: null, idEmpleado: 11, idTienda: 1, activo: true },
    { _id: 5, correo: 'admin@intelipro.mx', nombre: 'Elena Torres Vega', rol: 'admin', passwordHash, idCliente: null, idEmpleado: 12, idTienda: 2, activo: true },
  ];

  // Inventario por tienda (10 x 18 = 180 documentos)
  const inventario = [];
  for (const tienda of tiendas) {
    for (const prod of productos) {
      // Patrón determinista para tener variedad de OK, por agotarse y agotado
      const seed = (tienda._id * 7 + prod._id * 13) % 25;
      let existencia = 8 + seed;
      const stockMinimo = 6;
      if ((tienda._id + prod._id) % 17 === 0) existencia = 0; // Agotado
      else if ((tienda._id + prod._id) % 9 === 0) existencia = 4; // Por agotarse

      inventario.push({
        _id: `${tienda._id}-${prod._id}`,
        idTienda: tienda._id,
        idProducto: prod._id,
        existencia,
        existenciaInicial: existencia + ((tienda._id + prod._id) % 5) + 2,
        stockMinimo,
        fechaActualiza: '2026-11-28T10:00:00.000Z',
      });
    }
  }

  // Generar ventas 2025–2026 con un generador pseudoaleatorio de semilla fija:
  // los datos son reproducibles, pero cada sucursal tiene su propio volumen y mezcla.
  let semilla = 20260115;
  const rand = () => {
    semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const entre = (min, max) => min + Math.floor(rand() * (max - min + 1));
  const elegir = (arr) => arr[Math.floor(rand() * arr.length)];

  // Peso relativo de cada sucursal (tráfico distinto por plaza)
  const pesos = tiendas.map((t, idx) => [1.9, 1.5, 1.2, 1.0, 0.85, 1.65, 0.7, 1.1, 0.6, 0.9][idx % 10]);
  const pesoTotal = pesos.reduce((a, b) => a + b, 0);
  const elegirTienda = () => {
    let r = rand() * pesoTotal;
    for (let k = 0; k < tiendas.length; k++) {
      r -= pesos[k];
      if (r <= 0) return tiendas[k];
    }
    return tiendas[tiendas.length - 1];
  };

  const ventas = [];
  let idVenta = 1;
  const formas = ['Tarjeta', 'Tarjeta', 'Efectivo', 'Transferencia'];
  const TOTAL_VENTAS = 160;

  const fechas = Array.from({ length: TOTAL_VENTAS }, () => {
    const anio = rand() < 0.45 ? 2025 : 2026;
    const mes = anio === 2026 ? entre(1, 11) : entre(1, 12);
    return Date.UTC(anio, mes - 1, entre(1, 28), entre(10, 20), entre(0, 59), 0);
  }).sort((a, b) => a - b);

  for (let i = 0; i < TOTAL_VENTAS; i++) {
    const tienda = elegirTienda();
    const esEnLinea = rand() < 0.62; // mayoría en línea, como dice el caso práctico
    // En línea siempre compra un cliente registrado; en mostrador la mayoría no da sus datos
    const cliente = esEnLinea || rand() < 0.35 ? elegir(clientesRegistrados) : publicoGeneral;
    const vendedorEmp = esEnLinea ? null : empleados.find((e) => e.idTienda === tienda._id && e.esVendedor);
    const fechaMs = fechas[i];
    const anio = new Date(fechaMs).getUTCFullYear();
    const fecha = new Date(fechaMs).toISOString();

    const numItems = rand() < 0.55 ? 1 : rand() < 0.8 ? 2 : 3;
    const elegidos = [];
    while (elegidos.length < numItems) {
      const p = elegir(productos);
      if (!elegidos.includes(p)) elegidos.push(p);
    }

    const detalle = elegidos.map((p) => {
      const cantidad = p.precioVenta > 8000 ? entre(1, 2) : entre(1, 4);
      const subtotalItem = round2(p.precioVenta * cantidad);
      return {
        idProducto: p._id,
        nombre: p.nombre,
        cantidad,
        precioUnitario: p.precioVenta,
        subtotal: subtotalItem,
      };
    });

    const subtotal = round2(detalle.reduce((acc, d) => acc + d.subtotal, 0));
    const impuesto = round2(subtotal * config.tasaImpuesto);
    const monto = round2(subtotal + impuesto);
    const formaPago = esEnLinea ? 'Tarjeta' : elegir(formas);

    ventas.push({
      _id: idVenta,
      numComprobante: `INT-${anio}-${String(idVenta).padStart(6, '0')}`,
      fecha,
      tipoVenta: esEnLinea ? 'En linea' : 'Fisica',
      cliente: { idCliente: cliente._id, nombre: cliente.nombreCompleto },
      vendedor: vendedorEmp ? { idEmpleado: vendedorEmp._id, nombre: vendedorEmp.nombreCompleto } : null,
      tienda: { idTienda: tienda._id, nombre: tienda.nombre },
      formaPago,
      pago: formaPago === 'Tarjeta'
        ? { metodo: 'Tarjeta', marca: rand() < 0.55 ? 'Visa' : 'Mastercard', ultimos4: String(entre(1000, 9999)), titular: cliente.nombreCompleto, autorizacion: `AUTH-${100000 + idVenta}`, estatus: 'Aprobado' }
        : { metodo: formaPago, estatus: 'Aprobado' },
      detalle,
      subtotal,
      impuesto,
      monto,
    });
    idVenta++;
  }

  const contadores = [
    { _id: 'ventas', seq: ventas.length },
    { _id: 'clientes', seq: clientesRegistrados.length },
    { _id: 'usuarios', seq: usuarios.length },
    { _id: 'empleados', seq: empleados.length },
  ];

  return {
    tiendas,
    proveedores,
    productos,
    empleados,
    clientes,
    usuarios,
    inventario,
    ventas,
    estadisticasTiendas: [],
    contadores,
  };
}

// Cuentas de prueba que aparecen en la pantalla de inicio de sesión
// Correos de las cuentas de prueba que se muestran en el login
const CORREOS_DEMO = [
  'cliente@intelipro.mx',
  'vip@intelipro.mx',
  'vendedor.mty@intelipro.mx',
  'gerente.mty@intelipro.mx',
  'admin@intelipro.mx',
];

module.exports = { buildSeedData, CORREOS_DEMO };
