import { useEffect, useState } from 'react';
import { Building2, BarChart3, Receipt, ArrowRight, UserRound, Users } from 'lucide-react';
import { apiRequest, formatMXN } from '../lib/api';
import StaffShell, { PageHead } from '../components/StaffShell';
import DashboardPage from '../pages/DashboardPage';
import ReceiptModal from '../components/ReceiptModal';
import ProfilePage from '../pages/ProfilePage';
import PersonalPage from '../pages/PersonalPage';
import { SalesTable } from './ManagerShell';
import { Ticket, TicketHead, Leader, TicketCut } from '../components/Ticket';

// Interfaz del corporativo: panorama de toda la cadena, dashboard por tienda, ventas y personal.
export default function AdminShell({ tiendas, onGoToLogin }) {
  const [section, setSection] = useState('chain');
  const [selectedTiendaId, setSelectedTiendaId] = useState(tiendas[0]?._id || 1);
  const [panorama, setPanorama] = useState(null);
  const [ventas, setVentas] = useState([]);
  const [filterTienda, setFilterTienda] = useState('');
  const [activeReceipt, setActiveReceipt] = useState(null);

  useEffect(() => {
    if (section === 'chain' && !panorama) {
      // Totales de todas las tiendas
      apiRequest('/api/estadisticas/cadena?fechaInicio=2025-01-01&fechaFin=2026-12-31').then(setPanorama).catch(() => {});
    }
    if (section === 'sales') {
      const qs = filterTienda ? `?idTienda=${filterTienda}` : '';
      apiRequest(`/api/ventas${qs}`).then((d) => setVentas(d.ventas || [])).catch(() => {});
    }
  }, [section, filterTienda, panorama]);

  const max = Math.max(1, ...(panorama?.tiendas || []).map((r) => r.montoVentaGlobal));
  // Posición compartida cuando dos sucursales empatan en venta global
  const lugar = (i) => {
    const filas = panorama.tiendas;
    let k = i;
    while (k > 0 && filas[k - 1].montoVentaGlobal === filas[i].montoVentaGlobal) k -= 1;
    return k + 1;
  };

  return (
    <StaffShell
      roleLabel="Dirección corporativa"
      context={<><div className="font-semibold text-paper">Cadena completa</div><div>{tiendas.length} sucursales</div></>}
      nav={[
        { id: 'chain', label: 'Sucursales', icon: Building2 },
        { id: 'store', label: 'Analítica por sucursal', icon: BarChart3 },
        { id: 'sales', label: 'Auditoría de ventas', icon: Receipt },
        { id: 'staff', label: 'Personal', icon: Users },
        { id: 'profile', label: 'Mi perfil', icon: UserRound },
      ]}
      section={section}
      onSection={setSection}
      onLogout={onGoToLogin}
    >
      {section === 'chain' && (
        <div className="animate-rise">
          <PageHead title="Desempeño de las sucursales" meta="Del 1 de enero de 2025 al 31 de diciembre de 2026 · ordenadas por venta global" />

          {!panorama ? (
            <div className="h-96 animate-pulse rounded-[4px] bg-paper-2" />
          ) : (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
              <section className="panel overflow-x-auto">
                <table className="tbl tbl-tight">
                  <thead>
                    <tr>
                      <th className="r">#</th>
                      <th>Sucursal</th>
                      <th className="r">Ventas</th>
                      <th className="r">Promedio</th>
                      <th className="r">Comisión</th>
                      <th className="r">Impuesto</th>
                      <th className="min-w-44">Venta global</th>
                    </tr>
                  </thead>
                  <tbody>
                    {panorama.tiendas.map((row, i) => (
                      <tr key={row.tienda.idTienda}>
                        <td className="num r text-thermal">{lugar(i)}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => { setSelectedTiendaId(row.tienda.idTienda); setSection('store'); }}
                            className="group inline-flex items-center gap-1 whitespace-nowrap font-semibold text-seal hover:underline"
                            title="Ver analítica de la sucursal"
                          >
                            {row.tienda.nombre.replace(/^InteliPro\s+/, '')}
                            <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                          </button>
                          <div className="whitespace-nowrap text-xs text-thermal">{row.tienda.ciudad?.nombre} · Zona {row.zona?.nombre} {row.zona?.pctComision}%</div>
                        </td>
                        <td className="num r">{row.cantidadVentas}</td>
                        <td className="num r">{formatMXN(row.promedioSubtotal ?? row.promedioVenta)}</td>
                        <td className="num r">{formatMXN(row.montoComision)}</td>
                        <td className="num r">{formatMXN(row.montoImpuesto)}</td>
                        <td>
                          <div className="num text-right font-semibold">{formatMXN(row.montoVentaGlobal)}</div>
                          <div className="mt-1 h-1.5 bg-paper-2" title={formatMXN(row.montoVentaGlobal)}>
                            <div className="h-full rounded-r-[4px] bg-ink-2" style={{ width: `${(row.montoVentaGlobal / max) * 100}%` }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <aside className="xl:sticky xl:top-6 xl:self-start">
                <Ticket className="animate-print">
                  <TicketHead title="Consolidado de cadena">InteliPro · {panorama.tiendas.length} sucursales<br />2025 – 2026</TicketHead>
                  <TicketCut />
                  <Leader label="Ventas" value={panorama.resumen.cantidadVentas} />
                  <Leader label="Comisiones" value={formatMXN(panorama.resumen.montoComision)} />
                  <Leader label="Impuesto 4.3%" value={formatMXN(panorama.resumen.montoImpuesto)} />
                  <TicketCut />
                  {panorama.tiendas.slice(0, 3).map((r, i) => (
                    <Leader key={r.tienda.idTienda} label={`${lugar(i)}. ${r.tienda.ciudad?.nombre}`} value={formatMXN(r.montoVentaGlobal)} />
                  ))}
                  <TicketCut />
                  <Leader className="leader-total" label="TOTAL" value={formatMXN(panorama.resumen.montoVentaGlobal)} />
                </Ticket>
              </aside>
            </div>
          )}
        </div>
      )}

      {section === 'store' && (
        <DashboardPage tiendas={tiendas} tiendaId={selectedTiendaId} onChangeTienda={setSelectedTiendaId} allowStoreSwitch />
      )}

      {section === 'sales' && (
        <div className="animate-rise">
          <PageHead
            title="Auditoría de ventas"
            meta="Comprobantes de cualquier sucursal"
            actions={
              <div>
                <label className="label" htmlFor="aud-tienda">Sucursal</label>
                <select id="aud-tienda" value={filterTienda} onChange={(e) => setFilterTienda(e.target.value)} className="field w-64">
                  <option value="">Todas las sucursales</option>
                  {tiendas.map((t) => <option key={t._id} value={t._id}>{t.nombre}</option>)}
                </select>
              </div>
            }
          />
          <SalesTable ventas={ventas} onView={setActiveReceipt} showStore empty="No hay ventas para esta sucursal." />
        </div>
      )}

      {section === 'staff' && <PersonalPage tiendas={tiendas} />}
      {section === 'profile' && <ProfilePage />}
      <ReceiptModal venta={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </StaffShell>
  );
}
