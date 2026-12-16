import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../lib/api';

// Contexto de sesión: guarda al usuario conectado y ofrece login, registro y cerrar sesión a toda la app.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoAccounts, setDemoAccounts] = useState([]);

  // Si hay un token guardado en el navegador, pregunta a la API quién es el usuario para recuperar la sesión
  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me', { token });
      setUser(data.usuario);
    } catch (_err) {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
    apiRequest('/api/auth/demo-accounts')
      .then((d) => setDemoAccounts(d.cuentas || []))
      .catch(() => {});
  }, [refreshMe]);

  // Inicia sesión: la API valida el correo y la contraseña y regresa un token que se guarda en el navegador
  const login = async (correo, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { correo, password },
    });
    setStoredToken(data.token);
    setUser(data.usuario);
    return data.usuario;
  };

  // Crea la cuenta de cliente y deja la sesión iniciada
  const register = async (form) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: form,
    });
    setStoredToken(data.token);
    setUser(data.usuario);
    return data.usuario;
  };

  // Cerrar sesión: borra el token guardado
  const logout = () => {
    setStoredToken(null);
    setUser(null);
  };

  const canAccessDashboard = Boolean(user && ['gerente', 'admin'].includes(user.rol));
  const isStaff = Boolean(user && ['vendedor', 'gerente', 'admin'].includes(user.rol));

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        demoAccounts,
        login,
        register,
        logout,
        refreshMe,
        canAccessDashboard,
        isStaff,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Atajo para usar la sesión desde cualquier componente
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
