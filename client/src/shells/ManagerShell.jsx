import { useEffect, useState } from 'react';
import { BarChart3, Boxes, Receipt, Eye, UserRound, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, formatDate, formatMXN } from '../lib/api';
import StaffShell, { PageHead } from '../components/StaffShell';
import DashboardPage from '../pages/DashboardPage';
import ReceiptModal from '../components/ReceiptModal';
import ProfilePage from '../pages/ProfilePage';
import PersonalPage from '../pages/PersonalPage';

// Colores y textos para el estatus del inventario
const ESTATUS = {
  OK: { label: 'En existencia', cls: 'chip-ok' },
  'Reordenar, por Agotarse': { label: 'Por agotarse', cls: 'chip-warn' },
  'Producto Agotado': { label: 'Agotado', cls: 'chip-alert' },
};

// Tabla de inventario de la tienda con el conteo de productos OK, por agotarse y agotados
export function InventoryView({ titulo, inventario }) {
  const [filtro, setFiltro] = useState('Todos');
  const conteo = (st) => inventario.filter((i) => i.estatus === st).length;
  const filtrado = inventario.filter((i) => filtro === 'Todos' || i.estatus === filtro);

  return (
    <div className="animate-rise">
      <PageHead title={titulo} meta="Existencias contra stock mínimo de cada producto" />

      <div className="tabs mb-5" role="tablist">
        {[['Todos', inventario.length], ...Object.keys(ESTATUS).map((k) => [k, conteo(k)])].map(([k, n]) => (
          <button key={k} type="button" role="tab" aria-selected={filtro === k} onClick={() => setFiltro(k)} className="tab">
            {k === 'Todos' ? 'Todos' : ESTATUS[k].label} <span className="num ml-1 text-thermal">{n}</span>
          </button>
        ))}
      </div>

      <div className="panel overflow-x-auto">
        <table className="tbl">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th className="r">Existencia</th>
              <th className="r">Stock mínimo</th>
              <th className="r">Diferencia</th>
              <th>Estatus</th>
            </tr>
          </thead>
          <tbody>
            {filtrado.length === 0 && (
              <tr><td colSpan={6} className="py-10 text-center text-thermal">No hay productos con este estatus.</td></tr>
            )}
            {filtrado.map((item) => {
              const st = ESTATUS[item.estatus] || { label: item.estatus, cls: 'chip-neutral' };
              return (
                <tr key={item.idProducto}>
                  <td className="font-semibold">{item.nombre}</td>
                  <td className="text-thermal">{item.categoria}</td>
                  <td className="num r font-semibold">{item.existencia}</td>
                  <td className="num r text-thermal">{item.stockMinimo}</td>
                  <td className={`num r ${item.diferencia < 0 ? 'text-alert' : ''}`}>
                    {item.diferencia > 0 ? `+${item.diferencia}` : item.diferencia}
                  </td>
                  <td><span className={`chip ${st.cls}`}>{st.label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Tabla de ventas con botón para ver el comprobante
export function SalesTable({ ventas, onView, showStore = false, empty = 'Sin ventas registradas.' }) {
  return (
    <div className="panel overflow-x-auto">
      <table className="tbl">
        <thead>
          <tr>
            <th>Folio</th>
            {showStore && <th>Sucursal</th>}
            <th>Fecha</th>
            <th>Cliente</th>
            <th>Modalidad</th>
            <th>Pago</th>
            <th className="r">Total</th>
            <th className="r"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          {ventas.length === 0 && (
            <tr><td colSpan={showStore ? 8 : 7} className="py-10 text-center text-thermal">{empty}</td></tr>
          )}
          {ventas.map((v) => (
            <tr key={v._id}>
              <td className="num whitespace-nowrap font-semibold">{v.numComprobante}</td>
              {showStore && <td>{v.tienda?.nombre}</td>}
              <td className="whitespace-nowrap text-thermal">{formatDate(v.fecha)}</td>
              <td>{v.cliente?.nombre}</td>
              <td>{v.tipoVenta === 'En linea' ? 'En línea' : 'En tienda'}</td>
              <td className="text-thermal">{v.formaPago}</td>
              <td className="num r font-semibold">{formatMXN(v.monto)}</td>
              <td className="r">
                <button type="button" onClick={() => onView(v)} className="btn btn-sm btn-ghost">
                  <Eye className="h-4 w-4" /> Comprobante
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Interfaz del gerente: dashboard de su tienda, inventario, ventas y personal (solo de su sucursal).
export default function ManagerShell({ tiendas, onGoToLogin }) {
  const { user } = useAuth();
  const [section, setSection] = useState('analytics');
  const [inventario, setInventario] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [activeReceipt, setActiveReceipt] = useState(null);

  const sucursal = tiendas.find((t) => t._id === user.idTienda);

  useEffect(() => {
    if (section === 'inventory') {
      apiRequest(`/api/tiendas/${user.idTienda}/inventario`).then((d) => setInventario(d.inventario || [])).catch(() => {});
    }
    if (section === 'sales') {
      apiRequest('/api/ventas').then((d) => setVentas(d.ventas || [])).catch(() => {});
    }
  }, [section, user.idTienda]);

  return (
    <StaffShell
      roleLabel="Gerencia de sucursal"
      context={
        <>
          <div className="font-semibold text-paper">{sucursal?.nombre || `Sucursal ${user.idTienda}`}</div>
          {sucursal && <div>{sucursal.ciudad?.nombre} · Zona {sucursal.zona?.nombre}</div>}
        </>
      }
      nav={[
        { id: 'analytics', label: 'Analítica', icon: BarChart3 },
        { id: 'inventory', label: 'Inventario', icon: Boxes },
        { id: 'sales', label: 'Ventas', icon: Receipt },
        { id: 'staff', label: 'Personal', icon: Users },
        { id: 'profile', label: 'Mi perfil', icon: UserRound },
      ]}
      section={section}
      onSection={setSection}
      onLogout={onGoToLogin}
    >
      {section === 'analytics' && (
        <DashboardPage tiendas={tiendas} tiendaId={user.idTienda} onChangeTienda={() => {}} allowStoreSwitch={false} />
      )}
      {section === 'inventory' && <InventoryView titulo={`Inventario · ${sucursal?.nombre || ''}`} inventario={inventario} />}
      {section === 'sales' && (
        <div className="animate-rise">
          <PageHead title={`Ventas · ${sucursal?.nombre || ''}`} meta="Comprobantes en línea y en tienda de tu sucursal" />
          <SalesTable ventas={ventas} onView={setActiveReceipt} />
        </div>
      )}
      {section === 'staff' && <PersonalPage tiendas={tiendas} />}
      {section === 'profile' && <ProfilePage />}
      <ReceiptModal venta={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </StaffShell>
  );
}
