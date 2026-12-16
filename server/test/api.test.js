'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const os = require('os');

const { DemoStore } = require('../src/db/demoStore');
const { setRepository } = require('../src/repositories');
const { createApp } = require('../src/app');

async function startTestServer() {
  const tmpFile = path.join(os.tmpdir(), `intelipro-test-${Date.now()}.json`);
  const store = new DemoStore(tmpFile);
  store.reset();
  setRepository(store);

  const app = createApp();
  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    store,
    cleanup: () =>
      new Promise((resolve) => {
        server.close(() => {
          if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
          resolve();
        });
      }),
  };
}

async function api(baseUrl, route, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('Flujo integral: Auth, Permisos por rol, Venta con tarjeta (4.3% impuesto), Stock atómico y Dashboard', async () => {
  const ctx = await startTestServer();
  try {
    // 1. Login de cliente
    const loginCli = await api(ctx.baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { correo: 'cliente@intelipro.mx', password: 'InteliPro2026!' },
    });
    assert.equal(loginCli.status, 200);
    assert.equal(loginCli.data.usuario.rol, 'cliente');
    const clienteToken = loginCli.data.token;

    // 2. Permiso denegado: cliente NO puede acceder al Dashboard (Req 8)
    const dashDenegado = await api(ctx.baseUrl, '/api/estadisticas/tienda/1', { token: clienteToken });
    assert.equal(dashDenegado.status, 403);

    // 3. Catálogo de tienda incluye imagen y existencia
    const cat = await api(ctx.baseUrl, '/api/tiendas/1/catalogo');
    assert.equal(cat.status, 200);
    assert.ok(cat.data.productos.length >= 18);
    assert.ok(cat.data.productos[0].imagen.startsWith('/images/products/'));

    const prod1 = cat.data.productos.find((p) => p._id === 1);
    const stockInicial = prod1.existencia;

    // 4. Compra (Req 10): consolida duplicados en carrito, aplica 4.3% impuesto y descuenta inventario
    const ventaRes = await api(ctx.baseUrl, '/api/ventas', {
      method: 'POST',
      token: clienteToken,
      body: {
        idTienda: 1,
        productosSolicitados: [
          { idProducto: 1, cantidad: 1 },
          { idProducto: 1, cantidad: 1 },
        ],
        datosPago: {
          numero: '4111111111114242',
          titular: 'Daniel Ramirez',
          expiracion: '12/28',
          cvv: '123',
        },
      },
    });

    assert.equal(ventaRes.status, 201);
    const v = ventaRes.data.venta;
    assert.equal(v.detalle.length, 1);
    assert.equal(v.detalle[0].cantidad, 2);
    const esperadoSubtotal = prod1.precioVenta * 2;
    const esperadoImpuesto = Math.round(esperadoSubtotal * 0.043 * 100) / 100;
    assert.equal(v.subtotal, esperadoSubtotal);
    assert.equal(v.impuesto, esperadoImpuesto);
    assert.equal(v.monto, Math.round((esperadoSubtotal + esperadoImpuesto) * 100) / 100);
    assert.equal(v.pago.ultimos4, '4242');

    // Verificar descuento real de inventario
    const catDespues = await api(ctx.baseUrl, '/api/tiendas/1/catalogo');
    const prod1Despues = catDespues.data.productos.find((p) => p._id === 1);
    assert.equal(prod1Despues.existencia, stockInicial - 2);

    // 5. Venta falla con tarjeta terminada en 0000 sin descontar inventario
    const ventaDeclinada = await api(ctx.baseUrl, '/api/ventas', {
      method: 'POST',
      token: clienteToken,
      body: {
        idTienda: 1,
        productosSolicitados: [{ idProducto: 1, cantidad: 1 }],
        datosPago: {
          numero: '4111111111110000',
          titular: 'Daniel Ramirez',
          expiracion: '12/28',
          cvv: '123',
        },
      },
    });
    assert.equal(ventaDeclinada.status, 402);

    // 6. Login de Gerente y consulta + guardado de Dashboard (Req 8)
    const loginGer = await api(ctx.baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { correo: 'gerente.mty@intelipro.mx', password: 'InteliPro2026!' },
    });
    assert.equal(loginGer.status, 200);
    const gerenteToken = loginGer.data.token;

    const dash = await api(ctx.baseUrl, '/api/estadisticas/tienda/1?fechaInicio=2025-01-01&fechaFin=2026-12-31', {
      token: gerenteToken,
    });
    assert.equal(dash.status, 200);
    const stats = dash.data.estadisticas;
    assert.equal(stats.pctImpuesto, 4.3);
    assert.ok(stats.cantidadVentas >= 1);
    assert.ok(stats.ventasPorCategoria.length > 0);
    assert.ok(stats.productoMasVendido !== null);

    const guardarCorte = await api(ctx.baseUrl, '/api/estadisticas/tienda/1/guardar', {
      method: 'POST',
      token: gerenteToken,
      body: { fechaInicio: '2025-01-01', fechaFin: '2026-12-31' },
    });
    assert.equal(guardarCorte.status, 201);
  } finally {
    await ctx.cleanup();
  }
});
