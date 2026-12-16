import { useEffect } from 'react';
import { X, Plus, Minus, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatMXN } from '../lib/api';
import { Ticket, Leader, TicketCut } from './Ticket';

// Panel lateral del carrito ("Tu bolsa"): lista de productos, cantidades y totales.
export default function CartDrawer({ selectedTienda, onCheckout, onGoToLogin }) {
  const { items, isOpen, setIsOpen, updateQty, removeItem, clearCart, summary } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  // Para pagar se necesita sesión: si no hay usuario, manda al login
  const proceed = () => {
    setIsOpen(false);
    if (!user) onGoToLogin();
    else onCheckout();
  };

  return (
    <div
      className="animate-fade no-print fixed inset-0 z-50 flex justify-end bg-ink/45"
      onClick={(e) => e.target === e.currentTarget && setIsOpen(false)}
    >
      <aside className="animate-drawer flex h-full w-full max-w-md flex-col bg-ground" role="dialog" aria-modal="true" aria-label="Tu bolsa">
        <div className="flex items-center justify-between bg-ink px-5 py-4 text-paper">
          <div>
            <h2 className="text-base font-bold">Tu bolsa</h2>
            <p className="text-[13px] text-[#A9A9A2]">{selectedTienda?.nombre}</p>
          </div>
          <button type="button" onClick={() => setIsOpen(false)} className="btn btn-icon text-[#C9C9C3] hover:bg-white/10 hover:text-paper" aria-label="Cerrar bolsa">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-semibold">Tu bolsa está vacía</p>
            <p className="mt-1 text-sm text-thermal">Agrega productos del catálogo para comprarlos en línea.</p>
            <button type="button" onClick={() => setIsOpen(false)} className="btn btn-line btn-sm mt-5">Seguir comprando</button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-rule overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.idProducto} className="flex gap-3 py-4">
                  <img src={item.imagen} alt="" className="h-16 w-16 shrink-0 rounded-[3px] border border-rule-soft bg-paper object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold leading-snug line-clamp-2">{item.nombre}</span>
                      <button type="button" onClick={() => removeItem(item.idProducto)} className="text-thermal hover:text-alert" aria-label={`Quitar ${item.nombre}`}>
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-[3px] border border-rule bg-paper">
                        <button type="button" onClick={() => updateQty(item.idProducto, item.cantidad - 1)} className="flex h-7 w-7 items-center justify-center hover:bg-paper-2" aria-label="Quitar uno">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="num w-7 text-center text-sm">{item.cantidad}</span>
                        <button
                          type="button"
                          disabled={item.cantidad >= item.existencia}
                          onClick={() => updateQty(item.idProducto, item.cantidad + 1)}
                          className="flex h-7 w-7 items-center justify-center hover:bg-paper-2 disabled:opacity-30"
                          aria-label="Agregar uno"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="num text-sm font-semibold">{formatMXN(item.precioVenta * item.cantidad)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="px-5 pb-5">
              <Ticket topEdge className="pb-6">
                <Leader label={`Subtotal · ${summary.totalPiezas} pzs`} value={formatMXN(summary.subtotal)} />
                <Leader label="Impuestos" value={formatMXN(summary.impuesto)} />
                <TicketCut />
                <Leader className="leader-total" label="TOTAL" value={formatMXN(summary.total)} />
              </Ticket>
              <button type="button" onClick={proceed} className="btn btn-seal mt-3 h-11 w-full text-[15px]">
                {!user && <Lock className="h-4 w-4" />}
                {user ? 'Ir a pagar' : 'Inicia sesión para pagar'}
              </button>
              <button type="button" onClick={clearCart} className="btn btn-ghost btn-sm mt-1 w-full">Vaciar bolsa</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
