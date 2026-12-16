import { useEffect, useState } from 'react';
import { X, Lock, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest, formatMXN } from '../lib/api';
import { Ticket, TicketHead, Leader, TicketCut } from './Ticket';

// Agrupa el número de tarjeta de 4 en 4 dígitos mientras se escribe
const fmtCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

// Ventana de pago con tarjeta (simulado) para la compra en línea del cliente.
export default function CheckoutModal({ open, onClose, selectedTienda, onSuccess }) {
  const { items, summary, clearCart } = useCart();
  const { user } = useAuth();

  const [numero, setNumero] = useState('');
  const [titular, setTitular] = useState(user?.nombre || '');
  const [expiracion, setExpiracion] = useState('');
  const [cvv, setCvv] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (user?.nombre) setTitular(user.nombre); }, [user]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && !processing && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, processing, onClose]);

  if (!open) return null;

  const digits = numero.replace(/\D/g, '');
  const marca = digits.startsWith('4') ? 'Visa' : /^5[1-5]/.test(digits) ? 'Mastercard' : /^3[47]/.test(digits) ? 'American Express' : '';

  const usarPrueba = (num, exp, c) => { setNumero(num); setExpiracion(exp); setCvv(c); setError(''); };

  // Envía la venta a la API (POST /api/ventas) con los productos del carrito y los datos de la tarjeta.
  // El servidor valida todo, descuenta inventario y guarda la venta en MongoDB.
  const pagar = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing(true);
    try {
      const res = await apiRequest('/api/ventas', {
        method: 'POST',
        body: {
          idTienda: selectedTienda._id,
          tipoVenta: 'En linea',
          formaPago: 'Tarjeta',
          productosSolicitados: items.map((i) => ({ idProducto: i.idProducto, cantidad: i.cantidad })),
          datosPago: { numero: digits, titular, expiracion, cvv },
        },
      });
      clearCart();
      onSuccess(res.venta);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="animate-fade no-print fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/55 px-4 py-10" role="dialog" aria-modal="true" aria-label="Pago con tarjeta">
      <div className="animate-rise grid w-full max-w-4xl overflow-hidden rounded-[4px] bg-ground md:grid-cols-[340px_1fr]">
        {/* Resumen como ticket */}
        <div className="bg-paper-2 p-5">
          <Ticket topEdge>
            <TicketHead title="Tu pedido">{selectedTienda?.nombre}</TicketHead>
            <TicketCut />
            <ul className="max-h-56 space-y-2 overflow-y-auto">
              {items.map((i) => (
                <li key={i.idProducto}>
                  <div className="truncate font-semibold">{i.nombre}</div>
                  <div className="flex justify-between text-thermal">
                    <span>{i.cantidad} × {formatMXN(i.precioVenta)}</span>
                    <span className="text-ink">{formatMXN(i.precioVenta * i.cantidad)}</span>
                  </div>
                </li>
              ))}
            </ul>
            <TicketCut />
            <Leader label="Subtotal" value={formatMXN(summary.subtotal)} />
            <Leader label="Impuestos" value={formatMXN(summary.impuesto)} />
            <Leader className="leader-total" label="TOTAL" value={formatMXN(summary.total)} />
          </Ticket>
        </div>

        <form onSubmit={pagar} className="relative bg-paper p-6 sm:p-8">
          <button type="button" onClick={onClose} disabled={processing} className="btn btn-icon btn-ghost absolute right-4 top-4" aria-label="Cerrar pago">
            <X className="h-5 w-5" />
          </button>

          <h2 className="text-xl font-extrabold tracking-[-0.02em]">Pago con tarjeta</h2>
          <p className="mt-1 text-sm text-thermal">Al confirmar se descuenta la existencia y se emite tu comprobante.</p>

          {error && <div className="notice notice-error mt-5">{error}</div>}

          <div className="mt-6 space-y-4">
            <div>
              <div className="flex items-baseline justify-between">
                <label className="label" htmlFor="co-num">Número de tarjeta</label>
                {marca && <span className="text-xs font-semibold text-thermal">{marca}</span>}
              </div>
              <input id="co-num" required inputMode="numeric" autoComplete="cc-number" value={fmtCard(numero)} onChange={(e) => setNumero(e.target.value)} placeholder="0000 0000 0000 0000" className="field num" />
            </div>
            <div>
              <label className="label" htmlFor="co-tit">Nombre del titular</label>
              <input id="co-tit" required autoComplete="cc-name" value={titular} onChange={(e) => setTitular(e.target.value)} placeholder="Como aparece en la tarjeta" className="field" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="co-exp">Vencimiento</label>
                <input id="co-exp" required autoComplete="cc-exp" value={expiracion} onChange={(e) => setExpiracion(e.target.value.slice(0, 5))} placeholder="MM/AA" className="field num" />
              </div>
              <div>
                <label className="label" htmlFor="co-cvv">CVV</label>
                <input id="co-cvv" required type="password" inputMode="numeric" autoComplete="cc-csc" maxLength={4} value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="123" className="field num" />
              </div>
            </div>
          </div>

          <button type="submit" disabled={processing} className="btn btn-seal mt-6 h-12 w-full text-base">
            <Lock className="h-4 w-4" />
            {processing ? 'Procesando pago…' : `Pagar ${formatMXN(summary.total)}`}
          </button>

          <details className="group mt-6 border-t border-rule-soft pt-4 text-[13px] text-thermal">
            <summary className="flex cursor-pointer select-none list-none items-center justify-between font-semibold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
              Tarjetas de prueba
              <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="mt-2 flex gap-4">
              <button type="button" onClick={() => usarPrueba('4532891022344242', '09/28', '842')} className="font-semibold text-seal underline hover:text-seal-dark">Usar tarjeta aprobada</button>
              <button type="button" onClick={() => usarPrueba('4111111111110000', '09/28', '111')} className="font-semibold text-seal underline hover:text-seal-dark">Usar tarjeta rechazada</button>
            </div>
          </details>
        </form>
      </div>
    </div>
  );
}
