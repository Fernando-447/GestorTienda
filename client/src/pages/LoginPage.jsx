import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Ticket, TicketHead, Leader, TicketCut } from '../components/Ticket';
import CiudadEstado from '../components/CiudadEstado';

const ROLES = { cliente: 'Cliente', vendedor: 'Vendedor', gerente: 'Gerente', admin: 'Corporativo' };
// Contraseña de las cuentas de prueba (se muestran en el panel izquierdo del login)
const PASSWORD_PRUEBA = 'InteliPro2026!';

const REG_INICIAL = { nombre: '', apellidoPaterno: '', apellidoMaterno: '', correo: '', password: '', telefono: '', direccion: '', ciudad: '', estado: '' };

// Pantalla de inicio de sesión y de registro de clientes nuevos.
export default function LoginPage({ tiendas = [], onSuccess, onBrowseGuest }) {
  const { login, register, demoAccounts } = useAuth();
  const [mode, setMode] = useState('login');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [reg, setReg] = useState(REG_INICIAL);
  const [showCuentas, setShowCuentas] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Ejecuta login o registro mostrando el estado de carga y el mensaje de error si falla
  const run = async (fn) => {
    setError('');
    setSubmitting(true);
    try {
      onSuccess(await fn());
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (m) => { setMode(m); setError(''); };
  const setR = (k) => (e) => setReg({ ...reg, [k]: e.target.value });

  return (
    <div className="grid min-h-screen bg-ground lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Marca y red de sucursales */}
      <aside className="relative hidden flex-col bg-ink px-12 py-10 text-paper lg:flex">
        <div className="text-xl font-extrabold tracking-tight">InteliPro</div>
        <div className="mt-1 text-sm text-[#A9A9A2]">Comercializadora InteliPro</div>

        <div className="my-auto max-w-sm py-10">
          <h1 className="text-[2.5rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-balance">
            Tecnología en varias ciudades de México.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#C9C9C3]">
            Compra en línea, cobra en mostrador o revisa los números de tu sucursal, cada quien desde su propio espacio.
          </p>
        </div>

        {tiendas.length > 0 && (
          <Ticket className="max-w-sm -rotate-1">
            <TicketHead title="Sucursales">Red InteliPro</TicketHead>
            <TicketCut />
            {tiendas.map((t) => (
              <Leader key={t._id} label={t.ciudad?.nombre} value={`Zona ${t.zona?.nombre}`} className="text-[12px]" />
            ))}
          </Ticket>
        )}
      </aside>

      {/* Formulario */}
      <main className="flex flex-col px-6 py-8 sm:px-12 lg:px-20">
        <div className="flex items-center justify-between">
          <button type="button" onClick={onBrowseGuest} className="btn btn-ghost btn-sm -ml-3">
            <ArrowLeft className="h-4 w-4" /> Ver el catálogo sin cuenta
          </button>
          <span className="text-lg font-extrabold lg:hidden">InteliPro</span>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <h2 className="text-[1.75rem] font-extrabold tracking-[-0.02em]">
            {mode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}
          </h2>
          <p className="mt-1 text-sm text-thermal">
            {mode === 'login'
              ? 'Entra con tu correo para continuar en tu espacio.'
              : 'Con tu cuenta compras en línea y guardas tus comprobantes.'}
          </p>

          <div className="tabs mt-6" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => switchMode('login')} className="tab">
              Ya tengo cuenta
            </button>
            <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => switchMode('register')} className="tab">
              Soy cliente nuevo
            </button>
          </div>

          {error && <div className="notice notice-error mt-5" role="alert">{error}</div>}

          {mode === 'login' ? (
            <form onSubmit={(e) => { e.preventDefault(); run(() => login(correo, password)); }} className="mt-6 space-y-4">
              <div>
                <label className="label" htmlFor="lg-correo">Correo electrónico</label>
                <input id="lg-correo" type="email" required autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@correo.com" className="field h-11" />
              </div>
              <div>
                <label className="label" htmlFor="lg-pass">Contraseña</label>
                <input id="lg-pass" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field h-11" />
              </div>
              <button type="submit" disabled={submitting} className="btn btn-seal h-11 w-full text-[15px]">
                {submitting ? 'Verificando…' : 'Entrar'} {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); run(() => register(reg)); }} className="mt-6 space-y-4">
              <div>
                <label className="label" htmlFor="rg-nom">Nombre</label>
                <input id="rg-nom" required maxLength={60} autoComplete="given-name" value={reg.nombre} onChange={setR('nombre')} className="field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="rg-ap">Apellido paterno</label>
                  <input id="rg-ap" required maxLength={60} autoComplete="family-name" value={reg.apellidoPaterno} onChange={setR('apellidoPaterno')} className="field" />
                </div>
                <div>
                  <label className="label" htmlFor="rg-am">Apellido materno <span className="font-normal text-thermal">(opcional)</span></label>
                  <input id="rg-am" maxLength={60} value={reg.apellidoMaterno} onChange={setR('apellidoMaterno')} className="field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="rg-mail">Correo</label>
                  <input id="rg-mail" type="email" required autoComplete="email" value={reg.correo} onChange={setR('correo')} className="field" />
                </div>
                <div>
                  <label className="label" htmlFor="rg-tel">Teléfono <span className="font-normal text-thermal">(opcional)</span></label>
                  <input id="rg-tel" type="tel" autoComplete="tel" value={reg.telefono} onChange={setR('telefono')} className="field" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="rg-dir">Dirección de envío <span className="font-normal text-thermal">(opcional)</span></label>
                <input id="rg-dir" autoComplete="street-address" value={reg.direccion} onChange={setR('direccion')} placeholder="Calle, número, colonia" className="field" />
              </div>
              <CiudadEstado
                idPrefix="rg"
                ciudad={reg.ciudad}
                estado={reg.estado}
                tiendas={tiendas}
                onChange={(v) => setReg({ ...reg, ...v })}
              />
              <div>
                <label className="label" htmlFor="rg-pass">Contraseña</label>
                <input id="rg-pass" type="password" required minLength={6} autoComplete="new-password" value={reg.password} onChange={setR('password')} className="field" />
                <p className="mt-1.5 text-xs text-thermal">Mínimo 6 caracteres.</p>
              </div>
              <button type="submit" disabled={submitting} className="btn btn-seal h-11 w-full text-[15px]">
                {submitting ? 'Creando cuenta…' : 'Crear cuenta y entrar'}
              </button>
            </form>
          )}

          {demoAccounts.length > 0 && (
            <div className="mt-10 border-t border-rule pt-4">
              <button
                type="button"
                aria-expanded={showCuentas}
                onClick={() => setShowCuentas((v) => !v)}
                className="flex w-full items-center justify-between text-sm font-semibold text-ink-2 hover:text-ink"
              >
                Cuentas de prueba por rol
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${showCuentas ? 'rotate-180' : ''}`} />
              </button>
              {showCuentas && (
                <ul className="animate-rise mt-3 divide-y divide-rule-soft rounded-[4px] border border-rule bg-paper">
                  {demoAccounts.map((acc) => (
                    <li key={acc._id}>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => run(() => login(acc.correo, PASSWORD_PRUEBA))}
                        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-paper-2 disabled:opacity-50"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{acc.nombre}</span>
                          <span className="num block truncate text-xs text-thermal">{acc.correo}</span>
                        </span>
                        <span className="chip chip-neutral shrink-0">{ROLES[acc.rol] || acc.rol}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <p className="text-xs text-thermal">Comercializadora InteliPro S.A. de C.V.</p>
      </main>
    </div>
  );
}
