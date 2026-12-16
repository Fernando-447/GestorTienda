import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { apiRequest, formatMXN } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { PageHead } from '../components/StaffShell';
import { Ticket, TicketHead, Leader, TicketCut } from '../components/Ticket';
import CiudadEstado from '../components/CiudadEstado';

const ROL = { cliente: 'Cliente', vendedor: 'Vendedor', gerente: 'Gerente de sucursal', admin: 'Dirección corporativa' };

// Permisos del esquema RBAC (Req. 11) en lenguaje de negocio
// Descripción en palabras de cada permiso que regresa la API
const PERMISO = {
  'catalogo:ver': 'Consultar el catálogo',
  'carrito:comprar': 'Comprar en línea',
  'pagos:tarjeta': 'Pagar con tarjeta',
  'comprobantes:propios': 'Ver sus comprobantes',
  'venta:fisica': 'Registrar ventas en tienda',
  'comprobantes:tienda': 'Ver comprobantes de su sucursal',
  'dashboard:ver': 'Consultar la analítica',
  'estadisticas:guardar': 'Guardar cortes estadísticos',
  'comprobantes:todos': 'Auditar ventas de toda la cadena',
  'personal:vendedores': 'Dar de alta vendedores de su sucursal',
  'personal:todos': 'Administrar el personal de la cadena',
};

// Criterio de nivel de cliente (Req. 6, Unidad 2)
const NIVELES = ['Básico', 'Frecuente', 'Preferente', 'VIP'];

const fecha = (iso) =>
  iso ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso)) : '—';

function Dato({ label, children }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-4 border-b border-rule-soft px-5 py-3 text-sm last:border-0">
      <dt className="text-thermal">{label}</dt>
      <dd className="min-w-0 font-medium text-ink">{children || '—'}</dd>
    </div>
  );
}

// Cambio de contraseña propia (pide la actual para confirmar)
function CambiarPassword() {
  const [form, setForm] = useState({ actual: '', nueva: '', confirmar: '' });
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (form.nueva !== form.confirmar) {
      setMsg({ ok: false, text: 'La confirmación no coincide con la nueva contraseña.' });
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest('/api/auth/password', { method: 'POST', body: { actual: form.actual, nueva: form.nueva } });
      setMsg({ ok: true, text: res.mensaje });
      setForm({ actual: '', nueva: '', confirmar: '' });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">Contraseña</h2>
        <span className="panel-note">mínimo 6 caracteres</span>
      </div>
      <form onSubmit={enviar} className="grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="pw-actual">Actual</label>
          <input id="pw-actual" type="password" required autoComplete="current-password" value={form.actual} onChange={set('actual')} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="pw-nueva">Nueva</label>
          <input id="pw-nueva" type="password" required minLength={6} autoComplete="new-password" value={form.nueva} onChange={set('nueva')} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="pw-conf">Confirmar</label>
          <input id="pw-conf" type="password" required minLength={6} autoComplete="new-password" value={form.confirmar} onChange={set('confirmar')} className="field" />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
          <button type="submit" disabled={saving} className="btn btn-seal">{saving ? 'Guardando…' : 'Cambiar contraseña'}</button>
          {msg && <span className={`text-sm font-semibold ${msg.ok ? 'text-ok' : 'text-alert'}`} role="status">{msg.text}</span>}
        </div>
      </form>
    </section>
  );
}

function Mensaje({ msg }) {
  if (!msg) return null;
  return <span className={`text-sm font-semibold ${msg.ok ? 'text-ok' : 'text-alert'}`} role="status">{msg.text}</span>;
}

// Guardado común de los formularios del perfil
// Envía los cambios del perfil a la API (PATCH /api/auth/perfil) y muestra el resultado
function useGuardar(onSaved) {
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const guardar = async (body) => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await apiRequest('/api/auth/perfil', { method: 'PATCH', body });
      setMsg({ ok: true, text: res.mensaje });
      onSaved(res);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };
  return { msg, saving, guardar };
}

// Datos editables del cliente: nombre, apellidos, teléfono, dirección y ciudad
function DatosCliente({ cliente, tiendas, onSaved }) {
  const [form, setForm] = useState({
    nombre: cliente?.nombre?.nombre || '',
    apellidoPaterno: cliente?.nombre?.apellidoPaterno || '',
    apellidoMaterno: cliente?.nombre?.apellidoMaterno || '',
    telefono: cliente?.telefonos?.[0] || '',
    direccion: cliente?.direccion === 'Por definir' ? '' : cliente?.direccion || '',
    ciudad: cliente?.ciudad?.nombre || '',
    estado: cliente?.ciudad?.estado || '',
  });
  const { msg, saving, guardar } = useGuardar((res) => onSaved(res.cliente));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">Tus datos</h2>
        <span className="panel-note">se usan en tus pedidos en línea</span>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); guardar(form); }} className="grid gap-4 p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="pf-nom">Nombre</label>
            <input id="pf-nom" required maxLength={60} autoComplete="given-name" value={form.nombre} onChange={set('nombre')} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="pf-ap">Apellido paterno</label>
            <input id="pf-ap" required maxLength={60} autoComplete="family-name" value={form.apellidoPaterno} onChange={set('apellidoPaterno')} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="pf-am">Apellido materno <span className="font-normal text-thermal">(opcional)</span></label>
            <input id="pf-am" maxLength={60} value={form.apellidoMaterno} onChange={set('apellidoMaterno')} className="field" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-[14rem_1fr]">
          <div>
            <label className="label" htmlFor="pf-tel">Teléfono</label>
            <input id="pf-tel" type="tel" autoComplete="tel" maxLength={20} value={form.telefono} onChange={set('telefono')} className="field num" />
          </div>
          <div>
            <label className="label" htmlFor="pf-dir">Dirección de envío</label>
            <input id="pf-dir" autoComplete="street-address" maxLength={160} value={form.direccion} onChange={set('direccion')} placeholder="Calle, número, colonia" className="field" />
          </div>
        </div>
        <CiudadEstado idPrefix="pf" ciudad={form.ciudad} estado={form.estado} tiendas={tiendas} onChange={(v) => setForm({ ...form, ...v })} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving} className="btn btn-seal">{saving ? 'Guardando…' : 'Guardar cambios'}</button>
          <Mensaje msg={msg} />
        </div>
      </form>
    </section>
  );
}

// El personal solo puede editar su teléfono
function TelefonoPersonal({ empleado, onSaved }) {
  const [telefono, setTelefono] = useState(empleado?.telefonos?.[0] || '');
  const { msg, saving, guardar } = useGuardar((res) => onSaved(res.empleado));

  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">Contacto</h2>
        <span className="panel-note">para que tu sucursal te localice</span>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); guardar({ telefono }); }} className="flex flex-wrap items-end gap-3 p-5">
        <div className="w-56">
          <label className="label" htmlFor="pf-tel">Teléfono</label>
          <input id="pf-tel" type="tel" autoComplete="tel" maxLength={20} value={telefono} onChange={(e) => setTelefono(e.target.value)} className="field num" />
        </div>
        <button type="submit" disabled={saving} className="btn btn-seal">{saving ? 'Guardando…' : 'Guardar'}</button>
        <Mensaje msg={msg} />
      </form>
    </section>
  );
}

// Página de perfil: datos de la cuenta, compras recientes y cambio de contraseña.
export default function ProfilePage() {
  const { logout, refreshMe } = useAuth();
  const [perfil, setPerfil] = useState(null);
  const [ventas, setVentas] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Carga el perfil, las tiendas y las ventas del usuario
    apiRequest('/api/auth/perfil').then(setPerfil).catch((e) => setError(e.message));
    apiRequest('/api/tiendas').then((d) => setTiendas(d.tiendas || [])).catch(() => {});
    apiRequest('/api/ventas').then((d) => setVentas(d.ventas || [])).catch(() => {});
  }, []);

  if (error) return <div className="notice notice-error">{error}</div>;
  if (!perfil) return <div className="h-96 animate-pulse rounded-[4px] bg-paper-2" />;

  const { usuario, cliente, empleado, tienda } = perfil;
  const rol = usuario.rol;
  const esPersonal = rol !== 'cliente';
  const montoVentas = ventas.reduce((s, v) => s + Number(v.monto || 0), 0);
  const pct = Number(tienda?.zona?.pctComision || 0);
  const comision = ventas.filter((v) => v.tipoVenta === 'Fisica').reduce((s, v) => s + (Number(v.monto || 0) * pct) / 100, 0);
  const nivelIdx = Math.max(0, NIVELES.indexOf(cliente?.nivel || 'Básico'));

  return (
    <div className="animate-rise">
      <PageHead
        title="Mi perfil"
        meta={`${usuario.nombre} · ${ROL[rol]}`}
        actions={
          <button type="button" onClick={logout} className="btn btn-line sm:hidden">
            <LogOut className="h-4 w-4" /> Cerrar sesión
          </button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">{esPersonal ? 'Datos del empleado' : 'Datos de la cuenta'}</h2>
              <span className="panel-note">{esPersonal ? 'los administra la empresa' : 'tu correo es tu usuario'}</span>
            </div>
            <dl>
              {esPersonal && <Dato label="Nombre">{empleado?.nombreCompleto || usuario.nombre}</Dato>}
              <Dato label="Correo"><span className="num">{usuario.correo}</span></Dato>
              {esPersonal && (
                <>
                  <Dato label="Puesto">{empleado?.puesto}</Dato>
                  <Dato label="Número de empleado"><span className="num">{empleado?._id}</span></Dato>
                  <Dato label="Fecha de ingreso">{fecha(empleado?.fechaContratacion)}</Dato>
                </>
              )}
              {!esPersonal && (
                <>
                  <Dato label="Nivel">{cliente?.nivel || 'Básico'}</Dato>
                  <Dato label="Cliente desde">{fecha(cliente?.fechaRegistro)}</Dato>
                </>
              )}
            </dl>
          </section>

          {rol === 'cliente' && cliente && (
            <DatosCliente
              cliente={cliente}
              tiendas={tiendas}
              onSaved={(c) => { setPerfil({ ...perfil, cliente: c, usuario: { ...usuario, nombre: c.nombreCompleto } }); refreshMe(); }}
            />
          )}

          {esPersonal && empleado && (
            <TelefonoPersonal empleado={empleado} onSaved={(e) => setPerfil({ ...perfil, empleado: e })} />
          )}

          {(rol === 'vendedor' || rol === 'gerente') && tienda && (
            <section className="panel">
              <div className="panel-head">
                <h2 className="panel-title">{rol === 'gerente' ? 'Sucursal a tu cargo' : 'Tu sucursal'}</h2>
                <span className="panel-note">Zona {tienda.zona?.nombre}</span>
              </div>
              <dl>
                <Dato label="Sucursal">{tienda.nombre}</Dato>
                <Dato label="Dirección">
                  {tienda.direccion ? `${tienda.direccion.calle} ${tienda.direccion.numero}, ${tienda.direccion.colonia}, C.P. ${tienda.direccion.codigoPostal}` : null}
                </Dato>
                <Dato label="Ciudad">{tienda.ciudad ? `${tienda.ciudad.nombre}, ${tienda.ciudad.estado}` : null}</Dato>
                <Dato label="Teléfono"><span className="num">{tienda.telefono}</span></Dato>
                <Dato label="Comisión de la zona"><span className="num">{pct}%</span> sobre cada venta en tienda</Dato>
              </dl>
            </section>
          )}

          {rol === 'admin' && (
            <section className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Alcance</h2>
              </div>
              <dl>
                <Dato label="Sucursales">Las 10 sucursales de la cadena</Dato>
                <Dato label="Ventas visibles"><span className="num">{ventas.length}</span> comprobantes · <span className="num">{formatMXN(montoVentas)}</span></Dato>
                <Dato label="Oficina base">{tienda?.nombre}</Dato>
              </dl>
            </section>
          )}

          <CambiarPassword />
        </div>

        {/* La credencial como ticket: rol y permisos (Req. 11) */}
        <aside className="xl:sticky xl:top-6 xl:self-start">
          <Ticket>
            <TicketHead title="Credencial">
              InteliPro
              <br />
              {usuario.nombre}
            </TicketHead>
            <TicketCut />
            <Leader label="Rol" value={ROL[rol]} />
            {rol === 'cliente' && (
              <>
                <Leader label="Nivel" value={cliente?.nivel || 'Básico'} />
                <Leader label="Compras" value={ventas.length} />
                <Leader label="Total comprado" value={formatMXN(montoVentas)} />
              </>
            )}
            {rol === 'vendedor' && (
              <>
                <Leader label="Sucursal" value={tienda?.nombre?.replace('InteliPro ', '')} />
                <Leader label="Ventas" value={ventas.length} />
                <Leader label={`Comisión ${pct}%`} value={formatMXN(comision)} />
              </>
            )}
            {rol === 'gerente' && (
              <>
                <Leader label="Sucursal" value={tienda?.nombre?.replace('InteliPro ', '')} />
                <Leader label="Ventas" value={ventas.length} />
                <Leader label="Venta global" value={formatMXN(montoVentas)} />
              </>
            )}
            {rol === 'admin' && <Leader label="Alcance" value="Cadena completa" />}
            <TicketCut />
            <div className="mb-1 text-xs text-thermal">PERMISOS</div>
            <ul className="space-y-1">
              {(usuario.permisos || []).map((p) => (
                <li key={p} className="flex gap-2">
                  <span aria-hidden="true">·</span>
                  {PERMISO[p] || p}
                </li>
              ))}
            </ul>
            {rol === 'cliente' && (
              <>
                <TicketCut />
                <div className="mb-2 text-xs text-thermal">NIVEL DE CLIENTE</div>
                <div className="grid grid-cols-4 gap-1" aria-label={`Nivel ${cliente?.nivel || 'Básico'}`}>
                  {NIVELES.map((n, i) => (
                    <div key={n} className="text-center">
                      <div className={`h-1.5 ${i <= nivelIdx ? 'bg-ink' : 'bg-rule'}`} />
                      <div className={`mt-1 text-[11px] ${i === nivelIdx ? 'font-bold text-ink' : 'text-thermal'}`}>{n}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
            <div className="mt-5 text-center">
              <span className="stamp text-seal">{usuario.activo === false ? 'Inactivo' : 'Activo'}</span>
            </div>
          </Ticket>
        </aside>
      </div>
    </div>
  );
}
