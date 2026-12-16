import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Estructura común del personal (vendedor, gerente, corporativo):
 * riel carbón a la izquierda en escritorio, barra superior con pestañas en pantallas chicas.
 */
// Estructura común de las pantallas del personal (vendedor, gerente, corporativo): menú lateral, encabezado y contenido.
export default function StaffShell({ roleLabel, context, nav, section, onSection, onLogout, children }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    onLogout();
  };

  return (
    <div className="flex min-h-screen bg-ground">
      <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-ink px-4 py-6 text-paper lg:flex">
        <div className="px-2">
          <div className="text-lg font-extrabold tracking-tight">InteliPro</div>
          <div className="mt-0.5 text-[13px] text-[#A9A9A2]">{roleLabel}</div>
        </div>

        {context && (
          <div className="mx-2 mt-6 border-y border-[#3A3A37] py-3.5 text-[13px] leading-snug text-[#A9A9A2]">
            {context}
          </div>
        )}

        <nav className="mt-6 space-y-1" aria-label="Secciones">
          {nav.map(({ id, label, icon: Icon, badge }) => (
            <button
              key={id}
              type="button"
              aria-current={section === id ? 'page' : undefined}
              onClick={() => onSection(id)}
              className="rail-link"
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span className="flex-1">{label}</span>
              {badge != null && <span className="num text-xs opacity-70">{badge}</span>}
            </button>
          ))}
        </nav>

        <div className="mt-auto border-t border-[#3A3A37] px-2 pt-4">
          <div className="truncate text-sm font-semibold">{user?.nombre}</div>
          <div className="truncate text-[13px] text-[#A9A9A2]">{user?.correo}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 inline-flex items-center gap-2 text-[13px] font-semibold text-[#C9C9C3] transition hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 bg-ink text-paper lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <div className="text-base font-extrabold">InteliPro</div>
              <div className="text-xs text-[#A9A9A2]">{roleLabel}</div>
            </div>
            <button type="button" onClick={handleLogout} className="btn btn-sm text-[#C9C9C3] hover:text-white">
              <LogOut className="h-4 w-4" /> Salir
            </button>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3" aria-label="Secciones">
            {nav.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-current={section === id ? 'page' : undefined}
                onClick={() => onSection(id)}
                className="rail-link w-auto whitespace-nowrap"
              >
                {label}
              </button>
            ))}
          </nav>
        </header>

        <main className="w-full flex-1 px-5 py-7 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}

// Título de cada sección con su información y botones de acción
export function PageHead({ title, meta, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-ink pb-4 xl:flex-row xl:items-end xl:justify-between">
      <div className="min-w-0">
        <h1 className="text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] text-ink text-balance">{title}</h1>
        {meta && <p className="mt-1 text-sm text-thermal">{meta}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-end gap-2">{actions}</div>}
    </div>
  );
}
