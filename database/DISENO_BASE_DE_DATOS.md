# Diseño de la base de datos · GestorTiendaNoSQL

Base de datos MongoDB de **Comercializadora InteliPro**, usada por la aplicación web de la Unidad 3. Parte del diseño de la Unidad 2 (`DatosParaElBrief/Exportacion.js`) y agrega lo necesario para el inicio de sesión, el catálogo con imágenes y la venta en línea.

- **Nombre de la base:** `GestorTiendaNoSQL`
- **Script de creación:** [`crear_bd_intelipro.js`](crear_bd_intelipro.js), que crea colecciones con validación, datos de prueba e índices.

---

## 1. Cómo crear la base en el shell de MongoDB

Requisito: tener instalado [mongosh](https://www.mongodb.com/try/download/shell). Ejecuta los comandos desde la raíz del proyecto.

**En MongoDB Atlas (nube):**
```bash
mongosh "mongodb+srv://USUARIO:CLAVE@tu-cluster.xxxxx.mongodb.net" --file database/crear_bd_intelipro.js
```

**En un MongoDB local:**
```bash
mongosh --file database/crear_bd_intelipro.js
```

**Desde una sesión de mongosh ya abierta:**
```js
load("database/crear_bd_intelipro.js")
```

Al terminar verás un resumen como este:
```
✓ Colecciones creadas: tiendas, proveedores, productos, empleados, clientes, usuarios, inventario, ventas, estadisticasTiendas, contadores
✓ tiendas: 10 documentos
✓ ventas: 160 documentos
✓ Índices creados
```

Notas:
- **Base con datos:** el script **no modifica** una base que ya tenga datos. Para recrearla desde cero, cambia `const REINICIAR = false;` a `true` al inicio del archivo. Esto **borra** la base.
- **Datos de la Unidad 2:** si ya cargaron la base con `Exportacion.js` y quieren conservarla, no usen este script; usen `npm run upgrade-db`. Agrega usuarios, imágenes, contadores, el cliente "Público en general" e índices sin borrar nada.
- **Contraseña de prueba:** todas las cuentas de prueba usan `InteliPro2026!`.
- **Conectar la app:** en el archivo `.env` pongan `MONGO_URI=<su cadena de conexión>` y `MONGO_DB=GestorTiendaNoSQL`, y luego `npm start`.
- **Si cambian los datos o las reglas:** el script se genera desde `server/src/db/seedData.js` y `server/src/db/esquemas.js`. Después de editarlos, regenérenlo con `npm run generar-mongosh` (en `/server`).

---

## 2. Vista general

```
                    ┌─────────────┐
                    │  usuarios   │  login y rol (cliente, vendedor, gerente, admin)
                    └──┬───────┬──┘
           idCliente   │       │  idEmpleado / idTienda
                ┌──────▼──┐  ┌─▼─────────┐        ┌────────────┐
                │clientes │  │ empleados │───────►│  tiendas   │◄──── zona (comisión) y ciudad incrustadas
                └────┬────┘  └─────┬─────┘idTienda└─────┬──────┘
                     │ cliente{}   │ vendedor{}         │ tienda{}
                     └──────┐      │      ┌─────────────┘
                          ┌─▼──────▼──────▼─┐
                          │     ventas      │  detalle[] = productos vendidos (array incrustado)
                          └────────┬────────┘
                                   │ detalle.idProducto
┌─────────────┐  proveedor{}  ┌────▼──────┐   idProducto   ┌────────────┐
│ proveedores │◄──────────────│ productos │◄───────────────│ inventario │  _id = "idTienda-idProducto"
└─────────────┘               └───────────┘                └────────────┘

estadisticasTiendas: cortes del Req. 8, uno por tienda y periodo
contadores: secuencias atómicas para los _id de ventas, clientes, usuarios y empleados
```

**Criterio de modelado:**
- **Se incrustan** los datos que forman parte del hecho histórico, como nombre del cliente, nombre de la tienda, productos y precios de una venta. Así un comprobante queda igual aunque después cambie un precio o un nombre.
- **Se referencian por id** las entidades que se consultan por separado, como inventario por tienda y empleados por tienda.

---

## 3. Colecciones

Los tipos son los de MongoDB. Las reglas de validación (`$jsonSchema`) exigen solo los campos marcados como obligatorios y permiten campos extra, para convivir con los documentos migrados de la Unidad 2.

### 3.1 `tiendas`: 10 sucursales
| Campo | Tipo | Oblig. | Descripción |
|---|---|---|---|
| `_id` | number | ✔ | Id de la tienda |
| `nombre` | string | ✔ | Ej. "InteliPro Monterrey Valle" |
| `direccion` | object | | `{ calle, numero, colonia, codigoPostal }` |
| `telefono` | string | | |
| `activa` | bool | ✔ | |
| `ciudad` | object | ✔ | `{ idCiudad, nombre, estado }` |
| `zona` | object | ✔ | `{ idZona, nombre, pctComision }`: **% de comisión por zona** (Req. 8) |

### 3.2 `proveedores`
| Campo | Tipo | Oblig. | Descripción |
|---|---|---|---|
| `_id` | number | ✔ | |
| `nombre` | string | ✔ | |
| `telefono`, `correo` | string | | |
| `ciudad` | object | | `{ idCiudad, nombre, estado }` |

### 3.3 `productos`
| Campo | Tipo | Oblig. | Descripción |
|---|---|---|---|
| `_id` | number | ✔ | |
| `nombre` | string | ✔ | |
| `descripcion` | string | | |
| `precioVenta` | number ≥ 0 | ✔ | Precio sin impuesto |
| `activo` | bool | ✔ | Solo se venden los activos |
| `categoria` | object | ✔ | `{ idCategoria, nombre }` |
| `proveedor` | object | | `{ idProveedor, nombre }` |
| `clasificacion` | enum | | `Baja`, `Media`, `Alta`, `Muy alta` (Req. 3) |
| `imagen` | string | | Ruta de la imagen del catálogo (**nuevo en U3**, Req. 10) |

### 3.4 `empleados`
| Campo | Tipo | Oblig. | Descripción |
|---|---|---|---|
| `_id` | number | ✔ | Número de empleado |
| `nombre` | object | | `{ nombre, apellidoPaterno, apellidoMaterno }` |
| `nombreCompleto` | string | ✔ | |
| `correo` | string | | |
| `telefonos` | array<string> | | |
| `puesto` | string | | "Asesor de Ventas", "Gerente de Tienda", "Dirección Corporativa" (se asigna según el rol al darlo de alta) |
| `esVendedor` | bool | ✔ | Solo los vendedores registran ventas físicas |
| `fechaContratacion` | date | | |
| `activo` | bool | ✔ | `false` al desactivar la cuenta desde el módulo Personal |
| `idTienda` | number | ✔ | Sucursal asignada → `tiendas._id` |

Los empleados con cuenta se dan de alta desde el módulo **Personal** de la app: se crean juntos el documento de `empleados` y el de `usuarios`.

### 3.5 `clientes`
| Campo | Tipo | Oblig. | Descripción |
|---|---|---|---|
| `_id` | number | ✔ | |
| `nombre` | object | | `{ nombre, apellidoPaterno, apellidoMaterno }` |
| `nombreCompleto` | string | ✔ | |
| `correo` | string/null | | |
| `telefonos` | array<string> | | |
| `direccion` | string/null | | Dirección de envío |
| `ciudad` | object/null | | `{ idCiudad, nombre, estado }`. El cliente la escribe al registrarse; si ya existe en la base (tiendas, clientes o proveedores) se reutiliza su `idCiudad`, si no, se le asigna el siguiente |
| `fechaRegistro` | date | | |
| `activo` | bool | ✔ | |
| `nivel` | enum | | `Básico`, `Frecuente`, `Preferente`, `VIP` (Req. 6) |
| `esPublicoGeneral` | bool | | `true` solo en el cliente genérico "Público en general" (`_id: 900`), usado en ventas de mostrador sin datos del cliente (**nuevo en U3**) |

### 3.6 `usuarios`: inicio de sesión y permisos (**nuevo en U3**)
| Campo | Tipo | Oblig. | Descripción |
|---|---|---|---|
| `_id` | number | ✔ | |
| `correo` | string | ✔ | Único (índice) |
| `nombre` | string | ✔ | |
| `rol` | enum | ✔ | `cliente`, `vendedor`, `gerente`, `admin` |
| `passwordHash` | string | ✔ | Contraseña cifrada con bcrypt; nunca se guarda en texto plano |
| `idCliente` | number/null | | → `clientes._id` (rol cliente) |
| `idEmpleado` | number/null | | → `empleados._id` (personal) |
| `idTienda` | number | | Sucursal del usuario → `tiendas._id` |
| `activo` | bool | ✔ | |

Permisos por rol (Req. 11), aplicados por el servidor de la aplicación:

| Rol | Puede |
|---|---|
| cliente | Ver catálogo, comprar en línea con tarjeta y ver **sus** comprobantes. Edita su nombre, teléfono, dirección y ciudad |
| vendedor | Registrar ventas en tienda **de su sucursal** y ver sus ventas. Edita su teléfono |
| gerente | Lo del vendedor, más analítica, inventario y cortes **de su sucursal**. Da de alta, desactiva y restablece la contraseña de los **vendedores de su sucursal** |
| admin | Analítica de cualquier sucursal, comparativa de la cadena y auditoría de todas las ventas. Da de alta vendedores, gerentes y corporativos **en cualquier sucursal** |

Todos cambian su propia contraseña. El correo no se edita porque es el usuario con el que se inicia sesión. Una cuenta desactivada no puede iniciar sesión y su sesión abierta se corta en la siguiente petición.

### 3.7 `inventario`: existencias por tienda
| Campo | Tipo | Oblig. | Descripción |
|---|---|---|---|
| `_id` | string | ✔ | **`"idTienda-idProducto"`** (ej. `"3-22"`), igual que en la U2 |
| `idTienda` | number | ✔ | → `tiendas._id` |
| `idProducto` | number | ✔ | → `productos._id` |
| `existencia` | number ≥ 0 | ✔ | Se descuenta en cada venta |
| `existenciaInicial` | number | | Existencia al inicio de 2025 (Req. 2) |
| `stockMinimo` | number ≥ 0 | ✔ | Para el estatus OK / Reordenar / Agotado (Req. 4) |
| `fechaActualiza` | date | | |

### 3.8 `ventas`: venta y comprobante (Req. 10)
| Campo | Tipo | Oblig. | Descripción |
|---|---|---|---|
| `_id` | number | ✔ | Consecutivo tomado de `contadores` |
| `numComprobante` | string | ✔ | `INT-AAAA-NNNNNN`, único |
| `fecha` | date | ✔ | |
| `tipoVenta` | enum | ✔ | `En linea` o `Fisica` |
| `cliente` | object | ✔ | `{ idCliente, nombre }` |
| `vendedor` | object/null | | `{ idEmpleado, nombre }`: **solo en ventas físicas**; `null` en línea |
| `tienda` | object | ✔ | `{ idTienda, nombre }` |
| `formaPago` | enum | ✔ | `Tarjeta`, `Efectivo`, `Transferencia` (en línea siempre `Tarjeta`) |
| `pago` | object | | `{ metodo, marca, ultimos4, titular, autorizacion, estatus }`: simulación de pago; **nunca** guarda el número completo ni el CVV (**nuevo en U3**) |
| `detalle` | array (≥ 1) | ✔ | Productos de la venta: `{ idProducto, nombre, cantidad, precioUnitario, subtotal }` |
| `subtotal` | number | ✔ | Suma del detalle |
| `impuesto` | number | ✔ | **4.3 %** del subtotal |
| `monto` | number | ✔ | subtotal + impuesto |

Ejemplo:
```js
{
  _id: 2,
  numComprobante: "INT-2025-000002",
  fecha: ISODate("2025-01-07T12:22:00Z"),
  tipoVenta: "En linea",
  cliente: { idCliente: 1, nombre: "Daniel Ramírez Ochoa" },
  vendedor: null,
  tienda: { idTienda: 7, nombre: "InteliPro Mérida Altabrisa" },
  formaPago: "Tarjeta",
  pago: { metodo: "Tarjeta", marca: "Mastercard", ultimos4: "7780", autorizacion: "AUTH-100002", estatus: "Aprobado" },
  detalle: [
    { idProducto: 13, nombre: "Router Mesh Wi-Fi 7 Tri-Banda", cantidad: 1, precioUnitario: 5490, subtotal: 5490 },
    { idProducto: 18, nombre: "Dock Thunderbolt 11-en-1",      cantidad: 3, precioUnitario: 3190, subtotal: 9570 }
  ],
  subtotal: 15060,
  impuesto: 647.58,
  monto: 15707.58
}
```

### 3.9 `estadisticasTiendas`: cortes del Req. 8
Se genera desde el panel del gerente o del corporativo ("Guardar corte"). Hay un documento por tienda y periodo; si se vuelve a guardar el mismo periodo, se actualiza.

| Campo | Tipo | Descripción |
|---|---|---|
| `tienda` | object | `{ idTienda, nombre }` |
| `periodo` | object | `{ fechaInicio: date, fechaFin: date }` |
| `fechaGeneracion` | date | Cuándo se guardó |
| `generadoPor` | string | Usuario que guardó el corte |
| `montoVentaGlobal` | number | Venta global de la tienda |
| `montoComision` | number | Comisión a vendedores (solo ventas físicas con vendedor × % de la zona) |
| `montoImpuesto`, `pctImpuesto` | number | Impuesto 4.3 % total |
| `impuestoPorVenta` | array | Impuesto de cada venta |
| `cantidadVentas`, `promedioSubtotal` | number | Cantidad y promedio de venta (sobre el subtotal) |
| `productoMasVendido`, `productoMenosVendido` | object | `{ idProducto, nombre, piezas, monto }` |
| `ventasPorCategoria` | array | `{ categoria, monto, piezas }` |
| `tendenciaMensual`, `topProductos` | array | Para las gráficas del panel (**nuevo en U3**) |

### 3.10 `contadores`: secuencias (**nuevo en U3**)
| `_id` | `seq` |
|---|---|
| `"ventas"` | Último `_id` de venta |
| `"clientes"` | Último `_id` de cliente registrado |
| `"usuarios"` | Último `_id` de usuario |
| `"empleados"` | Último número de empleado |

Se incrementan con `findOneAndUpdate({ $inc: { seq: 1 } })`, que es atómico. Esto evita que dos ventas simultáneas reciban el mismo folio, lo que sí podía pasar con el "buscar el último _id y sumar 1" de la Unidad 2. Si a una base le falta un contador, la app lo crea a partir del `_id` más alto de esa colección.

---

## 4. Índices
| Colección | Índice | Para qué |
|---|---|---|
| usuarios | `{ correo: 1 }` **único** | Login; impide correos repetidos |
| productos | `{ "categoria.idCategoria": 1, activo: 1 }` | Filtro por categoría del catálogo |
| inventario | `{ idTienda: 1, idProducto: 1 }` **único** | Existencia de un producto en una tienda |
| ventas | `{ fecha: 1 }` | Filtros por rango de fechas |
| ventas | `{ "tienda.idTienda": 1, fecha: 1 }` | Estadísticas por tienda y periodo (Req. 8) |
| ventas | `{ "cliente.idCliente": 1, fecha: -1 }` | "Mis compras" del cliente |
| ventas | `{ numComprobante: 1 }` **único** | Folio irrepetible |
| estadisticasTiendas | `{ "tienda.idTienda": 1, "periodo.fechaInicio": 1, "periodo.fechaFin": 1 }` **único** | Un corte por tienda y periodo |

---

## 5. Cambios respecto a la Unidad 2

| Cambio | Motivo |
|---|---|
| Impuesto **4.3 %** también en la venta (Req. 10 usaba `0.16`) | Coincidir con el caso práctico y con el Req. 8, que ya usaba 4.3 % |
| Colección **`usuarios`** con contraseña cifrada y rol | Login y permisos de la app web; los roles nativos de MongoDB del Req. 11 (`createRole`/`createUser`) siguen siendo válidos para quien entra directo a la base, pero el usuario de la app no se conecta a MongoDB |
| Colección **`contadores`** | Folios sin colisiones |
| `productos.imagen` | El Req. 10 de la U3 pide mostrar la imagen del producto |
| `ventas.pago` | Simulación de pago con tarjeta, guardando solo datos no sensibles |
| Cliente **"Público en general"** (`_id: 900`) | Ventas de mostrador sin datos del cliente, sin cargarlas a un cliente real |
| `estadisticasTiendas`: se actualiza el corte si ya existe el periodo | Antes, el script se detenía si el periodo ya existía |
| Fechas siempre como tipo **Date** | Los filtros por rango y `$dateToString` no funcionan con fechas guardadas como texto |

Las colecciones `evaluacionesTienda`, `campanias`, `ordenesCompra` y `revisionInventario` del diseño de la Unidad 2 siguen siendo parte del modelo, pero la aplicación de la Unidad 3 no las usa: el anexo solo pide los Req. 8, 10 y el login. Este script no las crea; si ya existen en su base, no se tocan.
