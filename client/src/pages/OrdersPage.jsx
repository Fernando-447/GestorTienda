import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { apiRequest, formatDate, formatMXN } from '../lib/api';
import { useAuth } from '../context/AuthContext';

// Historial de compras del cliente (GET /api/ventas) con acceso a cada comprobante.
export default function OrdersPage({ onViewReceipt, reloadTick }) {
  const { user } = useAuth();
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { setVentas([]); return; }
    setLoading(true);
    apiRequest('/api/ventas')
      .then((d) => setVentas(d.ventas || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, reloadTick]);

  const total = ventas.reduce((s, v) => s + Number(v.monto || 0), 0);

  return (
    <div className="animate-rise">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-5">
        <div>
          <h1 className="text-[2rem] font-extrabold leading-tight tracking-[-0.025em]">Mis compras</h1>
          <p className="mt-1 text-sm text-thermal">Cada compra con su comprobante, listo para imprimir.</p>
        </div>
        {ventas.length > 0 && (
          <p className="text-sm text-thermal">
            <span className="num font-semibold text-ink">{ventas.length}</span> {ventas.length === 1 ? 'compra' : 'compras'} ·{' '}
            <span className="num font-semibold text-ink">{formatMXN(total)}</span>
          </p>
        )}
      </div>

      {loading && ventas.length === 0 ? (
        <div className="h-48 animate-pulse rounded-[4px] bg-paper-2" />
      ) : ventas.length === 0 ? (
        <div className="panel px-6 py-16 text-center">
          <p className="font-semibold">Aún no tienes compras</p>
          <p className="mt-1 text-sm text-thermal">Cuando pagues un pedido, su comprobante aparecerá aquí.</p>
        </div>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Fecha</th>
                <th>Sucursal</th>
                <th className="r">Piezas</th>
                <th>Pago</th>
                <th className="r">Total</th>
                <th className="r"><span className="sr-only">Comprobante</span></th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((v) => (
                <tr key={v._id}>
                  <td className="num font-semibold">{v.numComprobante}</td>
                  <td className="text-thermal">{formatDate(v.fecha)}</td>
                  <td>{v.tienda?.nombre}</td>
                  <td className="num r">{(v.detalle || []).reduce((s, d) => s + d.cantidad, 0)}</td>
                  <td className="text-thermal">{v.pago?.ultimos4 ? `${v.pago.marca} •••• ${v.pago.ultimos4}` : v.formaPago}</td>
                  <td className="num r font-semibold">{formatMXN(v.monto)}</td>
                  <td className="r">
                    <button type="button" onClick={() => onViewReceipt(v)} className="btn btn-sm btn-ghost">
                      <Eye className="h-4 w-4" /> Comprobante
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
