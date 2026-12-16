import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { apiRequest } from './lib/api';
import LoginPage from './pages/LoginPage';
import CustomerShell from './shells/CustomerShell';
import SellerShell from './shells/SellerShell';
import ManagerShell from './shells/ManagerShell';
import AdminShell from './shells/AdminShell';

// Decide qué pantalla mostrar: login, o la interfaz que corresponde al rol del usuario.
function AppRouter() {
  const { user, loading } = useAuth();
  const [tiendas, setTiendas] = useState([]);
  const [selectedTiendaId, setSelectedTiendaId] = useState(1);
  const [guestBrowsing, setGuestBrowsing] = useState(false);

  // Al abrir la app pide la lista de tiendas a la API (se usa en el login, la tienda y el dashboard)
  useEffect(() => {
    apiRequest('/api/tiendas')
      .then((d) => {
        const list = d.tiendas || [];
        setTiendas(list);
        if (list[0]) setSelectedTiendaId(list[0]._id);
      })
      .catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ground text-sm font-semibold text-thermal">
        Cargando InteliPro…
      </div>
    );
  }

  // Página dedicada de inicio de sesión cuando no hay sesión ni modo visitante activo
  if (!user && !guestBrowsing) {
    return (
      <LoginPage
        tiendas={tiendas}
        onSuccess={() => setGuestBrowsing(false)}
        onBrowseGuest={() => setGuestBrowsing(true)}
      />
    );
  }

  // Enrutamiento exclusivo por rol (cada rol tiene su propia interfaz y navegación)
  if (user?.rol === 'vendedor') {
    return <SellerShell tiendas={tiendas} onGoToLogin={() => setGuestBrowsing(false)} />;
  }

  if (user?.rol === 'gerente') {
    return <ManagerShell tiendas={tiendas} onGoToLogin={() => setGuestBrowsing(false)} />;
  }

  if (user?.rol === 'admin') {
    return <AdminShell tiendas={tiendas} onGoToLogin={() => setGuestBrowsing(false)} />;
  }

  // Cliente (o visitante sin cuenta): tienda en línea
  return (
    <CustomerShell
      tiendas={tiendas}
      selectedTiendaId={selectedTiendaId}
      onChangeTienda={setSelectedTiendaId}
      onGoToLogin={() => setGuestBrowsing(false)}
    />
  );
}

// Componente raíz: comparte la sesión (AuthProvider) y el carrito (CartProvider) con toda la app
export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppRouter />
      </CartProvider>
    </AuthProvider>
  );
}
