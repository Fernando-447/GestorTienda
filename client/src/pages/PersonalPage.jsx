import { useEffect, useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { PageHead } from '../components/StaffShell';

const ROL = { vendedor: 'Vendedor', gerente: 'Gerente', admin: 'Corporativo' };
const FORM_INICIAL = { nombre: '', apellidoPaterno: '', apellidoMaterno: '', correo: '', telefono: '', rol: 'vendedor', idTienda: '', password: '' };

const fecha = (iso) =>
  iso ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso)) : '—';

// Formulario para dar de alta a una persona del personal (POST /api/personal)
function AltaPersonal({ esAdmin, tiendas, sucursal, onCreado, onCerrar }) {
  const [form, setForm] = useState({ ...FORM_INICIAL, idTienda: String(tiendas[0]?._id || '') });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await apiRequest('/api/personal', { method: 'POST', body: { ...form, idTienda: Number(form.idTienda) } });
      onCreado(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel animate-rise mb-6">
      <div className="panel-head">
        <h2 className="panel-title">Nueva cuenta de personal</h2>
        <button type="button" onClick={onCerrar} className="btn btn-icon btn-ghost" aria-label="Cerrar">
          <X className="h-4 w-4" />
        </button>
      </div>
      <form onSubmit={enviar} className="grid gap-4 p-5">
        {!esAdmin && (
          <p className="text-sm text-ink-2">
            La cuenta será de <strong>vendedor</strong> en {sucursal?.nombre || 'tu sucursal'}.
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="ps-nom">Nombre</label>
            <input id="ps-nom" required maxLength={60} value={form.nombre} onChange={set('nombre')} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="ps-ap">Apellido paterno</label>
            <input id="ps-ap" required maxLength={60} value={form.apellidoPaterno} onChange={set('apellidoPaterno')} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="ps-am">Apellido materno <span className="font-normal text-thermal">(opcional)</span></label>
            <input id="ps-am" maxLength={60} value={form.apellidoMaterno} onChange={set('apellidoMaterno')} className="field" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="ps-mail">Correo (será su usuario)</label>
            <input id="ps-mail" type="email" required maxLength={120} value={form.correo} onChange={set('correo')} placeholder="nombre@intelipro.mx" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="ps-tel">Teléfono <span className="font-normal text-thermal">(opcional)</span></label>
            <input id="ps-tel" type="tel" maxLength={20} value={form.telefono} onChange={set('telefono')} className="field num" />
          </div>
          <div>
            <label className="label" htmlFor="ps-pass">Contraseña inicial</label>
            <input id="ps-pass" type="text" required minLength={6} autoComplete="off" value={form.password} onChange={set('password')} className="field num" />
            <p className="mt-1.5 text-xs text-thermal">Mínimo 6 caracteres. Pídele que la cambie en Mi perfil.</p>
          </div>
        </div>
        {esAdmin && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="ps-rol">Rol</label>
              <select id="ps-rol" value={form.rol} onChange={set('rol')} className="field">
                {Object.entries(ROL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="ps-tienda">Sucursal</label>
              <select id="ps-tienda" value={form.idTienda} onChange={set('idTienda')} className="field">
                {tiendas.map((t) => <option key={t._id} value={t._id}>{t.nombre}</option>)}
              </select>
            </div>
          </div>
        )}
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn btn-seal">{saving ? 'Creando…' : 'Crear cuenta'}</button>
          <button type="button" onClick={onCerrar} className="btn btn-line">Cancelar</button>
        </div>
      </form>
    </section>
  );
}

// Formulario para poner una contraseña nueva a otra persona del personal
function RestablecerPassword({ persona, onListo, onCancelar }) {
  const [nueva, setNueva] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await apiRequest(`/api/personal/${persona._id}/password`, { method: 'POST', body: { nueva } });
      onListo(res.mensaje);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={enviar} className="flex flex-wrap items-end gap-3 bg-paper-2 px-4 py-3">
      <div className="w-60">
        <label className="label" htmlFor={`rp-${persona._id}`}>Nueva contraseña para {persona.nombre.split(' ')[0]}</label>
        <input id={`rp-${persona._id}`} type="text" required minLength={6} autoComplete="off" autoFocus value={nueva} onChange={(e) => setNueva(e.target.value)} className="field num" />
      </div>
      <button type="submit" disabled={saving} className="btn btn-ink btn-sm">{saving ? 'Guardando…' : 'Restablecer'}</button>
      <button type="button" onClick={onCancelar} className="btn btn-ghost btn-sm">Cancelar</button>
      {error && <span className="text-sm font-semibold text-alert" role="alert">{error}</span>}
    </form>
  );
}

// Módulo Personal: el corporativo administra a todo el personal; el gerente solo a los vendedores de su tienda.
export default function PersonalPage({ tiendas = [] }) {
  const { user } = useAuth();
  const esAdmin = user.rol === 'admin';
  const sucursal = tiendas.find((t) => t._id === user.idTienda);
  const [personal, setPersonal] = useState(null);
  const [filtroTienda, setFiltroTienda] = useState('');
  const [alta, setAlta] = useState(false);
  const [resetId, setResetId] = useState(null);
  const [aviso, setAviso] = useState(null);

  const cargar = () => apiRequest('/api/personal').then((d) => setPersonal(d.personal || [])).catch((e) => setAviso({ ok: false, text: e.message }));
  useEffect(() => { cargar(); }, []);

  // Activa o desactiva la cuenta (una cuenta desactivada ya no puede iniciar sesión)
  const cambiarEstado = async (p) => {
    if (p.activo && !window.confirm(`¿Desactivar la cuenta de ${p.nombre}? Ya no podrá iniciar sesión.`)) return;
    try {
      const res = await apiRequest(`/api/personal/${p._id}/estado`, { method: 'PATCH', body: { activo: !p.activo } });
      setAviso({ ok: true, text: res.mensaje });
      cargar();
    } catch (err) {
      setAviso({ ok: false, text: err.message });
    }
  };

  const visibles = (personal || []).filter((p) => !filtroTienda || p.idTienda === Number(filtroTienda));
  const columnas = esAdmin ? 6 : 5;

  return (
    <div className="animate-rise">
      <PageHead
        title="Personal"
        meta={esAdmin ? 'Cuentas del personal de toda la cadena' : `Vendedores de ${sucursal?.nombre || 'tu sucursal'}`}
        actions={
          <div className="flex flex-wrap items-end gap-3">
            {esAdmin && (
              <div>
                <label className="label" htmlFor="ps-filtro">Sucursal</label>
                <select id="ps-filtro" value={filtroTienda} onChange={(e) => setFiltroTienda(e.target.value)} className="field w-56">
                  <option value="">Todas</option>
                  {tiendas.map((t) => <option key={t._id} value={t._id}>{t.nombre.replace(/^InteliPro\s+/, '')}</option>)}
                </select>
              </div>
            )}
            {!alta && (
              <button type="button" onClick={() => { setAlta(true); setAviso(null); }} className="btn btn-seal">
                <UserPlus className="h-4 w-4" /> {esAdmin ? 'Dar de alta' : 'Dar de alta vendedor'}
              </button>
            )}
          </div>
        }
      />

      {alta && (
        <AltaPersonal
          esAdmin={esAdmin}
          tiendas={tiendas}
          sucursal={sucursal}
          onCerrar={() => setAlta(false)}
          onCreado={(res) => { setAlta(false); setAviso({ ok: true, text: res.mensaje }); cargar(); }}
        />
      )}

      {aviso && (
        <div className={`notice mb-5 ${aviso.ok ? 'notice-ok' : 'notice-error'}`} role="status">{aviso.text}</div>
      )}

      {!personal ? (
        <div className="h-72 animate-pulse rounded-[4px] bg-paper-2" />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Rol</th>
                {esAdmin && <th>Sucursal</th>}
                <th>Ingreso</th>
                <th>Estado</th>
                <th className="r"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {visibles.length === 0 && (
                <tr><td colSpan={columnas} className="py-10 text-center text-thermal">No hay personal registrado aquí.</td></tr>
              )}
              {visibles.map((p) => {
                const yo = p._id === user._id;
                const administrable = !yo && (esAdmin || p.rol === 'vendedor');
                return [
                  <tr key={p._id} className={p.activo ? '' : 'text-thermal'}>
                    <td>
                      <div className="font-semibold">{p.nombre}{yo && <span className="ml-2 text-xs font-normal text-thermal">(tú)</span>}</div>
                      <div className="num text-xs text-thermal">{p.correo}</div>
                    </td>
                    <td><span className="chip chip-neutral">{ROL[p.rol] || p.rol}</span></td>
                    {esAdmin && <td className="whitespace-nowrap">{p.tienda?.nombre?.replace(/^InteliPro\s+/, '') || '—'}</td>}
                    <td className="whitespace-nowrap">{fecha(p.empleado?.fechaContratacion)}</td>
                    <td><span className={`chip ${p.activo ? 'chip-ok' : 'chip-alert'}`}>{p.activo ? 'Activa' : 'Desactivada'}</span></td>
                    <td className="r whitespace-nowrap">
                      {administrable && (
                        <div className="inline-flex gap-1">
                          <button type="button" onClick={() => { setResetId(resetId === p._id ? null : p._id); setAviso(null); }} className="btn btn-ghost btn-sm">
                            Contraseña
                          </button>
                          <button type="button" onClick={() => cambiarEstado(p)} className="btn btn-line btn-sm">
                            {p.activo ? 'Desactivar' : 'Reactivar'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>,
                  resetId === p._id && (
                    <tr key={`${p._id}-reset`}>
                      <td colSpan={columnas} className="p-0">
                        <RestablecerPassword
                          persona={p}
                          onCancelar={() => setResetId(null)}
                          onListo={(mensaje) => { setResetId(null); setAviso({ ok: true, text: mensaje }); }}
                        />
                      </td>
                    </tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
