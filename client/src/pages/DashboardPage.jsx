import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { apiRequest, formatDate, formatMXN } from '../lib/api';
import { PageHead } from '../components/StaffShell';
import { Ticket, TicketHead, Leader, TicketCut } from '../components/Ticket';
import { MonthlyBars, HBars } from '../components/Charts';

// Periodos rápidos para el filtro de fechas del dashboard
const PRESETS = [
  ['todo', '2025–2026', '2025-01-01', '2026-12-31'],
  ['2026', '2026', '2026-01-01', '2026-12-31'],
  ['2025', '2025', '2025-01-01', '2025-12-31'],
];

const fechaCorta = (iso) =>
  new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

// Requerimiento 8 - Dashboard: estadísticas de una tienda en el periodo elegido y cortes guardados.
export default function DashboardPage({ tiendas, tiendaId, onChangeTienda, allowStoreSwitch = true }) {
  const [fechaInicio, setFechaInicio] = useState('2025-01-01');
  const [fechaFin, setFechaFin] = useState('2026-12-31');
  const [stats, setStats] = useState(null);
  const [cortes, setCortes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!tiendaId) return;
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ fechaInicio, fechaFin }).toString();
      const [sRes, cRes] = await Promise.all([
        // Pide al mismo tiempo las estadísticas del periodo y el historial de cortes
        apiRequest(`/api/estadisticas/tienda/${tiendaId}?${qs}`),
        apiRequest(`/api/estadisticas/cortes?idTienda=${tiendaId}`),
      ]);
      setStats(sRes.estadisticas);
      setCortes(cRes.cortes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tiendaId, fechaInicio, fechaFin]);

  useEffect(() => {
    loadData();
    setNotice('');
  }, [loadData]);

  // Guarda el corte del periodo en la base (colección estadisticasTiendas) y recarga el historial
  const handleSave = async () => {
    setSaving(true);
    setNotice('');
    setError('');
    try {
      const res = await apiRequest(`/api/estadisticas/tienda/${tiendaId}/guardar`, {
        method: 'POST',
        body: { fechaInicio, fechaFin },
      });
      setNotice(res.mensaje || 'Corte guardado.');
      const cRes = await apiRequest(`/api/estadisticas/cortes?idTienda=${tiendaId}`);
      setCortes(cRes.cortes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tienda = tiendas.find((t) => t._id === tiendaId);
  const periodoGuardado = stats && cortes.some(
    (c) => c.periodo?.fechaInicio === stats.periodo?.fechaInicio && c.periodo?.fechaFin === stats.periodo?.fechaFin
  );

  return (
    <div className="animate-rise">
      <PageHead
        title={stats?.tienda?.nombre || tienda?.nombre || 'Sucursal'}
        meta={
          stats
            ? `${stats.tienda?.ciudad?.nombre}, ${stats.tienda?.ciudad?.estado ?? ''} · Zona ${stats.zona?.nombre} · comisión ${stats.zona?.pctComision}%`
            : 'Cargando estadísticas…'
        }
        actions={
          <>
            {allowStoreSwitch && (
              <div>
                <label className="label" htmlFor="dash-tienda">Sucursal</label>
                <select
                  id="dash-tienda"
                  value={tiendaId}
                  onChange={(e) => onChangeTienda(Number(e.target.value))}
                  className="field w-60"
                >
                  {tiendas.map((t) => (
                    <option key={t._id} value={t._id}>{t.nombre}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="label" htmlFor="dash-desde">Desde</label>
              <input id="dash-desde" type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className="field num w-40" />
            </div>
            <div>
              <label className="label" htmlFor="dash-hasta">Hasta</label>
              <input id="dash-hasta" type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="field num w-40" />
            </div>
            <div className="flex h-10 items-center rounded-[3px] border border-rule bg-paper p-0.5" role="group" aria-label="Periodos rápidos">
              {PRESETS.map(([k, lbl, ini, fin]) => {
                const on = fechaInicio === ini && fechaFin === fin;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={on}
                    onClick={() => { setFechaInicio(ini); setFechaFin(fin); }}
                    className={`num h-full rounded-[2px] px-3 text-[13px] font-semibold transition ${on ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-paper-2'}`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
          </>
        }
      />

      {error && <div className="notice notice-error mb-5">{error}</div>}

      {!stats ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="h-96 animate-pulse rounded-[4px] bg-paper-2" />
          <div className="h-96 animate-pulse rounded-[4px] bg-paper-2" />
        </div>
      ) : (
        <div className={`grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] ${loading ? 'opacity-60 transition-opacity' : ''}`}>
          <div className="min-w-0 space-y-6">
            {/* Cifras del periodo */}
            <section className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-rule bg-rule md:grid-cols-4" aria-label="Indicadores del periodo">
              {[
                ['Venta global', formatMXN(stats.montoVentaGlobal), `Subtotal ${formatMXN(stats.subtotalGlobal)}`],
                ['Ventas', stats.cantidadVentas, `${stats.ventasEnLinea} en línea · ${stats.ventasFisicas} en tienda`],
                ['Venta promedio', formatMXN(stats.promedioSubtotal ?? stats.promedioVenta), 'subtotal por comprobante'],
                [`Comisión ${stats.zona?.pctComision}%`, formatMXN(stats.montoComision), `${stats.ventasComisionables} ventas en tienda`],
              ].map(([l, v, d]) => (
                <div key={l} className="min-w-0 bg-paper px-4 py-4 sm:px-5">
                  <div className="text-[13px] font-semibold text-thermal">{l}</div>
                  <div className="num mt-1.5 text-xl font-bold leading-none tracking-[-0.03em] text-ink sm:text-2xl">{v}</div>
                  <div className="mt-2 text-xs text-thermal">{d}</div>
                </div>
              ))}
            </section>

            <section className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Venta global por mes</h2>
                <span className="panel-note">MXN, impuestos incluidos</span>
              </div>
              <div className="px-5 pb-4 pt-8">
                <MonthlyBars data={stats.tendenciaMensual} />
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="panel">
                <div className="panel-head">
                  <h2 className="panel-title">Ventas por categoría</h2>
                  <span className="panel-note">subtotal</span>
                </div>
                <div className="p-5">
                  <HBars
                    rows={stats.ventasPorCategoria.map((c) => ({
                      key: c.categoria,
                      label: c.categoria,
                      value: c.monto,
                      detail: `${c.piezas} pzs`,
                    }))}
                  />
                </div>
              </section>

              <section className="panel">
                <div className="panel-head">
                  <h2 className="panel-title">Productos más vendidos</h2>
                  <span className="panel-note">piezas</span>
                </div>
                <div className="p-5">
                  <HBars
                    format={(v) => `${v} pzs`}
                    rows={(stats.topProductos || []).map((p) => ({
                      key: p.idProducto,
                      label: p.nombre,
                      value: p.piezas,
                    }))}
                  />
                  {stats.productoMenosVendido && (
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-rule-soft pt-4 text-sm">
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-thermal">Menos vendido</div>
                        <div className="truncate font-semibold text-ink">{stats.productoMenosVendido.nombre}</div>
                      </div>
                      <span className="chip chip-warn num">{stats.productoMenosVendido.piezas} pzs</span>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <section className="panel overflow-hidden">
              <div className="panel-head">
                <h2 className="panel-title">Impuesto por venta</h2>
                <span className="panel-note">{stats.pctImpuesto}% sobre el subtotal · últimas {stats.impuestoPorVenta.length}</span>
              </div>
              <div className="max-h-80 overflow-auto">
                <table className="tbl tbl-tight text-[13px] sm:text-sm">
                  <thead>
                    <tr>
                      <th>Folio</th>
                      <th className="hidden sm:table-cell">Fecha</th>
                      <th className="hidden sm:table-cell">Modalidad</th>
                      <th className="r hidden sm:table-cell">Subtotal</th>
                      <th className="r">Impuesto</th>
                      <th className="r">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.impuestoPorVenta.length === 0 && (
                      <tr><td colSpan={6} className="py-10 text-center text-thermal">Sin ventas en el periodo.</td></tr>
                    )}
                    {stats.impuestoPorVenta.map((v) => (
                      <tr key={v.idVenta}>
                        <td className="num whitespace-nowrap font-semibold">{v.numComprobante}</td>
                        <td className="hidden whitespace-nowrap text-thermal sm:table-cell">{v.fecha ? fechaCorta(v.fecha) : '—'}</td>
                        <td className="hidden sm:table-cell">{v.tipoVenta === 'En linea' ? 'En línea' : 'En tienda'}</td>
                        <td className="num r hidden sm:table-cell">{formatMXN(v.subtotal)}</td>
                        <td className="num r">{formatMXN(v.impuesto)}</td>
                        <td className="num r font-semibold">{formatMXN(v.monto)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Corte de periodo: el ticket */}
          <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
            <Ticket key={`${tiendaId}-${fechaInicio}-${fechaFin}`} className="animate-print">
              <TicketHead title="Corte de periodo">
                {stats.tienda?.nombre}
                <br />
                {fechaCorta(stats.periodo.fechaInicio)} – {fechaCorta(stats.periodo.fechaFin)}
              </TicketHead>
              <TicketCut />
              <Leader label="Ventas" value={stats.cantidadVentas} />
              <Leader label="Subtotal" value={formatMXN(stats.subtotalGlobal)} />
              <Leader label={`Impuesto ${stats.pctImpuesto}%`} value={formatMXN(stats.montoImpuesto)} />
              <Leader label={`Comisión ${stats.zona?.pctComision}%`} value={formatMXN(stats.montoComision)} />
              <Leader label="Promedio" value={formatMXN(stats.promedioSubtotal ?? stats.promedioVenta)} />
              <TicketCut />
              {stats.ventasPorCategoria.map((c) => (
                <Leader key={c.categoria} label={c.categoria} value={formatMXN(c.monto)} />
              ))}
              <TicketCut />
              <Leader label="Más vendido" value={stats.productoMasVendido ? `${stats.productoMasVendido.piezas} pzs` : '—'} />
              <div className="truncate text-xs text-thermal">{stats.productoMasVendido?.nombre}</div>
              <Leader label="Menos vendido" value={stats.productoMenosVendido ? `${stats.productoMenosVendido.piezas} pzs` : '—'} />
              <div className="truncate text-xs text-thermal">{stats.productoMenosVendido?.nombre}</div>
              <TicketCut />
              <Leader className="leader-total" label="VENTA GLOBAL" value={formatMXN(stats.montoVentaGlobal)} />

              <div className="mt-5 text-center">
                <span className={`stamp ${periodoGuardado ? 'text-ok' : 'text-seal'}`}>
                  {periodoGuardado ? 'Corte guardado' : 'Sin guardar'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || loading}
                className="btn btn-seal mt-5 w-full font-sans"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Guardando…' : periodoGuardado ? 'Actualizar corte' : 'Guardar corte'}
              </button>
            </Ticket>

            {notice && <div className="notice notice-ok">{notice}</div>}

            <section className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Cortes guardados</h2>
                <span className="panel-note num">{cortes.length}</span>
              </div>
              {cortes.length === 0 ? (
                <p className="px-5 py-6 text-sm text-thermal">Aún no hay cortes de esta sucursal. Guarda el periodo actual para registrarlo.</p>
              ) : (
                <ul className="max-h-72 divide-y divide-rule-soft overflow-y-auto">
                  {cortes.map((c, idx) => (
                    <li key={idx} className="px-5 py-3 text-sm">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="num text-ink-2">
                          {c.periodo ? `${fechaCorta(c.periodo.fechaInicio)} – ${fechaCorta(c.periodo.fechaFin)}` : '—'}
                        </span>
                        <span className="num font-semibold">{formatMXN(c.montoVentaGlobal)}</span>
                      </div>
                      <div className="mt-0.5 text-xs text-thermal">
                        {formatDate(c.fechaGeneracion)}{c.generadoPor ? ` · ${c.generadoPor}` : ''} · {c.cantidadVentas} ventas
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
