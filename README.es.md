# Comercializadora InteliPro — Sistema Web (Unidad 3)

Aplicativo web conectado a **MongoDB en la Nube** para la gestión comercial y analítica de las 10 sucursales de **Comercializadora InteliPro**, integrando las correcciones de arquitectura detectadas en la Unidad 2.

## Requerimientos implementados (Unidad 3)
1. **Validación de usuario (Login y Permisos RBAC):**
   - Colección `usuarios` con contraseñas cifradas (`bcryptjs`), tokens JWT y control por rol (`cliente`, `vendedor`, `gerente`, `admin`).
   - Página dedicada de inicio de sesión, con registro de nuevos clientes y accesos rápidos a las cuentas de prueba.
   - Cada rol entra a su propia interfaz: tienda en línea (cliente), punto de venta (vendedor), analítica, inventario y ventas de su sucursal (gerente) y comparativa de las 10 sucursales con auditoría de ventas (corporativo).
   - Módulo **Personal**: el corporativo da de alta vendedores, gerentes y corporativos en cualquier sucursal; el gerente, vendedores de su sucursal. Ambos pueden desactivar cuentas y restablecer contraseñas. Los clientes se registran solos desde la pantalla de inicio (con su ciudad y estado).
2. **Requerimiento 10 — Venta en línea, carrito, pago con tarjeta y comprobante:**
   - Selector de sucursal con existencias reales de `inventario`.
   - Catálogo categorizado con **imagen**, precio, clasificación de demanda y búsqueda en tiempo real.
   - Carrito de compras que guarda los artículos en el array `detalle` dentro de la colección `ventas`.
   - Simulación interactiva de pago con tarjeta (validación de formato/expiración/CVV y tarjeta de prueba declinada terminada en `0000`, sin guardar número completo ni CVV).
   - Emisión de comprobante imprimible (`INT-YYYY-NNNNNN`).
3. **Requerimiento 8 — Dashboard estadístico por tienda:**
   - Protegido para roles `gerente` y `admin`.
   - Filtro por sucursal específica y rango de fechas, más botón para persistir cortes en `estadisticasTiendas`.
   - Muestra Venta Global, Comisión a vendedores por zona, Impuesto (4.3%) global y por venta, Cantidad y Promedio de ventas, Producto más/menos vendido, Ventas por categoría y Evolución mensual.

## Mejoras aplicadas respecto a la Unidad 2
- **Impuesto unificado al `4.3%` (`0.043`)** entre ventas (`Req 10`) y estadísticas (`Req 8`), corrigiendo el `0.16` del script anterior.
- **Campo `imagen`** integrado en `productos` para renderizar el catálogo web.
- **Descuento atómico de inventario y consolidación de duplicados** en el carrito, con rollback automático si algún artículo no tiene existencia suficiente.
- **Secuencias atómicas (`contadores`)** para generar `_id` y `numComprobante` sin colisiones.
- **Pipelines `$lookup` unificados** para ventas por categoría y ranking de productos.

## Cómo ejecutar el sistema

### 0. Primera vez después de clonar o descargar el repositorio
Las dependencias (`node_modules`) no se guardan en el repositorio. Antes de ejecutar por primera vez, instala las del servidor y del cliente con un solo comando desde la raíz del proyecto (requiere Node.js 18 o superior):

```bash
npm run install:all
```

Vuelve a ejecutarlo si un compañero agrega o actualiza dependencias (cambios en `client/package.json` o `server/package.json`).

### 1. Modo Demo Local (sin configurar MongoDB Atlas todavía)
Si no existe `.env` o `MONGO_URI` está vacío, el servidor usa almacenamiento local en `server/data/demo-db.json` con las mismas colecciones del modelo corregido:

```bash
npm run build
npm start
```
Luego abre `http://localhost:4000` (o en desarrollo ejecuta `npm run dev:server` y `npm run dev:client` en dos terminales para abrir `http://localhost:5173`).

### 2. Conectar a MongoDB Atlas (Nube)
> El diseño completo de la base (colecciones, campos, relaciones e índices) está en [`database/DISENO_BASE_DE_DATOS.md`](database/DISENO_BASE_DE_DATOS.md). Para crear la base desde el shell de MongoDB: `mongosh "<cadena de conexión>" --file database/crear_bd_intelipro.js`.

1. Copia `.env.example` a `.env` en la raíz del proyecto.
2. Coloca tu cadena de conexión de MongoDB Atlas en `MONGO_URI`.
3. Pobla una base nueva con:
   ```bash
   npm run seed
   ```
   *(O si ya tienes tu base de datos de la Unidad 2 cargada con `Exportacion.js`, ejecútale el script de actualización para agregar imágenes, usuarios y contadores sin borrar tus datos: `npm run upgrade-db`)*.
4. Inicia el sistema con `npm start`.

## Cuentas de prueba incluidas (contraseña: `InteliPro2026!`)
- `cliente@intelipro.mx` — Rol **cliente** (solo compras y comprobantes propios)
- `vip@intelipro.mx` — Rol **cliente** VIP
- `vendedor.mty@intelipro.mx` — Rol **vendedor** (permite registrar ventas físicas con comisión)
- `gerente.mty@intelipro.mx` — Rol **gerente** (acceso al Dashboard estadístico)
- `admin@intelipro.mx` — Rol **admin** (acceso completo)
