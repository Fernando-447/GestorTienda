import { useState } from 'react';
import { ShoppingBag, LogIn, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatMXN } from '../lib/api';
import StorePage from '../pages/StorePage';
import OrdersPage from '../pages/OrdersPage';
import ProfilePage from '../pages/ProfilePage';
import CartDrawer from '../components/CartDrawer';
import CheckoutModal from '../components/CheckoutModal';
import ReceiptModal from '../components/ReceiptModal';

// Interfaz del cliente: tienda en línea, carrito, pago, historial de compras y perfil.
export default function CustomerShell({ tiendas, selectedTiendaId, onChangeTienda, onGoToLogin }) {
  const { user, logout } = useAuth();
  const { summary, setIsOpen } = useCart();
  const [view, setView] = useState('store');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const selectedTienda = tiendas.find((t) => t._id === selectedTiendaId) || tiendas[0];

  // Después de pagar: muestra el comprobante y recarga el catálogo para ver la existencia actualizada
  const handleVentaSuccess = (venta) => {
    setCheckoutOpen(false);
    setActiveReceipt(venta);
    setReloadTick((t) => t + 1);
  };

  const navItems = [['store', 'Catálogo'], ...(user ? [['orders', 'Mis compras'], ['profile', 'Mi perfil']] : [])];

  return (
    <div className="flex min-h-screen flex-col bg-ground">
      <header className="no-print sticky top-0 z-40 bg-ink text-paper">
        <div className="mx-auto flex h-16 max-w-7xl items-stretch gap-4 px-4 sm:gap-8 sm:px-8">
          <button type="button" onClick={() => setView('store')} className="flex items-center text-lg font-extrabold tracking-tight">
            InteliPro
          </button>

          <nav className="flex items-stretch gap-4 sm:gap-6" aria-label="Tienda">
            {navItems.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-current={view === id ? 'page' : undefined}
                onClick={() => setView(id)}
                className={`relative ${id === 'profile' ? 'hidden sm:flex' : 'flex'} items-center whitespace-nowrap text-sm font-semibold transition ${view === id ? 'text-paper' : 'text-[#A9A9A2] hover:text-paper'}`}
              >
                {label}
                {view === id && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-paper" />}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 self-center">
            {user ? (
              <>
                <span className="hidden text-sm text-[#C9C9C3] lg:inline">{user.nombre}</span>
                <button
                  type="button"
                  onClick={() => setView('profile')}
                  className="btn btn-icon text-[#C9C9C3] hover:bg-white/10 hover:text-paper sm:hidden"
                  aria-label="Mi perfil"
                >
                  <UserRound className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => { logout(); onGoToLogin(); }}
                  className="btn btn-sm hidden text-[#C9C9C3] hover:bg-white/10 hover:text-paper sm:inline-flex"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Salir</span>
                </button>
              </>
            ) : (
              <button type="button" onClick={onGoToLogin} className="btn btn-sm text-paper hover:bg-white/10">
                <LogIn className="h-4 w-4" /> Iniciar sesión
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="btn btn-sm bg-paper text-ink hover:bg-white"
              aria-label={`Abrir bolsa, ${summary.totalPiezas} artículos`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Bolsa</span>
              <span className="num min-w-5 rounded-[2px] bg-ink px-1.5 text-xs leading-5 text-paper">{summary.totalPiezas}</span>
              {summary.totalPiezas > 0 && <span className="num hidden text-[13px] md:inline">{formatMXN(summary.total)}</span>}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8">
        {view === 'store' ? (
          <StorePage tiendas={tiendas} selectedTiendaId={selectedTiendaId} onChangeTienda={onChangeTienda} reloadTick={reloadTick} />
        ) : view === 'profile' ? (
          <ProfilePage />
        ) : (
          <OrdersPage onViewReceipt={setActiveReceipt} reloadTick={reloadTick} />
        )}
      </main>

      <footer className="no-print border-t border-rule">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-5 py-6 text-[13px] text-thermal sm:px-8">
          <span>Comercializadora InteliPro · {tiendas.length} sucursales en México</span>
          <span>Pago con tarjeta · comprobante digital en cada compra</span>
        </div>
      </footer>

      <CartDrawer selectedTienda={selectedTienda} onCheckout={() => setCheckoutOpen(true)} onGoToLogin={onGoToLogin} />
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} selectedTienda={selectedTienda} onSuccess={handleVentaSuccess} />
      <ReceiptModal venta={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </div>
  );
}
