import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScanLine, Receipt, Search, Plus, Minus, X, Banknote, CreditCard, ArrowLeftRight, UserRound, UserSearch } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, formatMXN } from '../lib/api';
import StaffShell, { PageHead } from '../components/StaffShell';
import ReceiptModal from '../components/ReceiptModal';
import ProfilePage from '../pages/ProfilePage';
import { SalesTable } from './ManagerShell';
import { Ticket, TicketHead, Leader, TicketCut } from '../components/Ticket';

const round2 = (n) => Math.round(Number(n) * 100) / 100;
const TASA = 0.043;
// Formas de pago disponibles en la venta de mostrador
const PAGOS = [
  ['Efectivo', Banknote],
  ['Tarjeta', CreditCard],
  ['Transferencia', ArrowLeftRight],
];

/** Cliente de la venta de mostrador: "Público en general" o un cliente registrado. */
// Selector de cliente para la venta: busca clientes registrados o deja "Público en general"
function ClienteVenta({ cliente, onChange }) {
  const [buscando, setBuscando] = useState(false);
  const [q, setQ] = useState('');
  const [resultados, setResultados] = useState([]);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!buscando || q.trim().length < 2) {
      setResultados([]);
      return undefined;
    }
    setCargando(true);
    const t = setTimeout(() => {
      // Busca clientes mientras se escribe (la API usa una expresión regular sobre nombre y correo)
      apiRequest(`/api/clientes?q=${encodeURIComponent(q.trim())}`)
        .then((d) => setResultados(d.clientes || []))
        .catch(() => setResultados([]))
        .finally(() => setCargando(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q, buscando]);

  const elegir = (c) => {
    onChange(c);
    setBuscando(false);
    setQ('');
  };

  if (cliente) {
    return (
      <div className="flex items-start justify-between gap-3 font-sans">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{cliente.nombreCompleto}</div>
          <div className="truncate text-xs text-thermal">{cliente.correo}{cliente.nivel ? ` · ${cliente.nivel}` : ''}</div>
        </div>
        <button type="button" onClick={() => onChange(null)} className="shrink-0 text-xs font-semibold text-seal underline hover:text-seal-dark">
          Quitar
        </button>
      </div>
    );
  }

  if (!buscando) {
    return (
      <div className="flex items-center justify-between gap-3 font-sans">
        <span className="text-sm font-semibold">Público en general</span>
        <button type="button" onClick={() => setBuscando(true)} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-seal underline hover:text-seal-dark">
          <UserSearch className="h-3.5 w-3.5" /> Cliente registrado
        </button>
      </div>
    );
  }

  return (
    <div className="font-sans">
      <div className="flex gap-2">
        <input
          autoFocus
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setBuscando(false)}
          placeholder="Nombre o correo"
          aria-label="Buscar cliente por nombre o correo"
          className="field h-9"
        />
        <button type="button" onClick={() => { setBuscando(false); setQ(''); }} className="btn btn-ghost btn-sm h-9">Cancelar</button>
      </div>
      {q.trim().length >= 2 && (
        <ul className="mt-2 max-h-48 divide-y divide-rule-soft overflow-y-auto rounded-[3px] border border-rule bg-paper" role="listbox">
          {cargando && resultados.length === 0 && <li className="px-3 py-2 text-xs text-thermal">Buscando…</li>}
          {!cargando && resultados.length === 0 && <li className="px-3 py-2 text-xs text-thermal">Sin coincidencias. Puedes cobrar como público en general.</li>}
          {resultados.map((c) => (
            <li key={c._id}>
              <button type="button" onClick={() => elegir(c)} className="w-full px-3 py-2 text-left hover:bg-paper-2">
                <div className="truncate text-sm font-semibold">{c.nombreCompleto}</div>
                <div className="truncate text-xs text-thermal">{c.correo}{c.nivel ? ` · ${c.nivel}` : ''}</div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Interfaz del vendedor: punto de venta (caja) de su tienda y sus ventas registradas.
export default function SellerShell({ tiendas, onGoToLogin }) {
  const { user } = useAuth();
  const [section, setSection] = useState('pos');
  const [catalogo, setCatalogo] = useState({ productos: [], categorias: [] });
  const [categoria, setCategoria] = useState('Todas');
  const [query, setQuery] = useState('');
  const [ticket, setTicket] = useState([]);
  const [cliente, setCliente] = useState(null);
  const [formaPago, setFormaPago] = useState('Efectivo');
  const [card, setCard] = useState({ numero: '4532891022344242', titular: 'Cliente mostrador', expiracion: '09/28', cvv: '842' });
  const [misVentas, setMisVentas] = useState([]);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const tienda = tiendas.find((t) => t._id === user.idTienda);
  const pctComision = Number(tienda?.zona?.pctComision || 0);

  const loadCatalogo = useCallback(async () => {
    const params = new URLSearchParams();
    if (categoria !== 'Todas') params.set('categoria', categoria);
    if (query.trim()) params.set('q', query.trim());
    const data = await apiRequest(`/api/tiendas/${user.idTienda}/catalogo?${params}`);
    setCatalogo(data);
  }, [user.idTienda, categoria, query]);

  const loadMisVentas = useCallback(async () => {
    const data = await apiRequest('/api/ventas');
    setMisVentas(data.ventas || []);
  }, []);

  useEffect(() => { loadCatalogo().catch(() => {}); }, [loadCatalogo]);
  useEffect(() => { loadMisVentas().catch(() => {}); }, [loadMisVentas]);

  const enTicket = (id) => ticket.find((i) => i.idProducto === id)?.cantidad || 0;

  // Agrega un producto al ticket sin pasar de la existencia
  const add = (p) => {
    if (p.existencia <= 0) return;
    setTicket((prev) => {
      const idx = prev.findIndex((i) => i.idProducto === p._id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], cantidad: Math.min(p.existencia, next[idx].cantidad + 1) };
        return next;
      }
      return [...prev, { idProducto: p._id, nombre: p.nombre, precioVenta: p.precioVenta, existencia: p.existencia, cantidad: 1 }];
    });
  };

  const setQty = (id, qty) =>
    setTicket((prev) =>
      prev.map((i) => (i.idProducto === id ? { ...i, cantidad: Math.max(0, Math.min(i.existencia, qty)) } : i)).filter((i) => i.cantidad > 0)
    );

  const totales = useMemo(() => {
    const subtotal = round2(ticket.reduce((s, i) => s + i.precioVenta * i.cantidad, 0));
    const impuesto = round2(subtotal * TASA);
    const total = round2(subtotal + impuesto);
    return { subtotal, impuesto, total, piezas: ticket.reduce((s, i) => s + i.cantidad, 0), comision: round2((total * pctComision) / 100) };
  }, [ticket, pctComision]);

  // Registra la venta física (POST /api/ventas); el servidor descuenta inventario y genera el comprobante
  const cobrar = async (e) => {
    e.preventDefault();
    if (!ticket.length) return;
    setError('');
    setProcessing(true);
    try {
      const res = await apiRequest('/api/ventas', {
        method: 'POST',
        body: {
          idTienda: user.idTienda,
          tipoVenta: 'Fisica',
          idVendedor: user.idEmpleado,
          formaPago,
          idCliente: cliente?._id,
          productosSolicitados: ticket.map((i) => ({ idProducto: i.idProducto, cantidad: i.cantidad })),
          datosPago: formaPago === 'Tarjeta' ? card : undefined,
        },
      });
      setTicket([]);
      setCliente(null);
      setActiveReceipt(res.venta);
      await Promise.all([loadCatalogo(), loadMisVentas()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const montoTurno = misVentas.reduce((s, v) => s + Number(v.monto || 0), 0);

  return (
    <StaffShell
      roleLabel="Punto de venta"
      context={
        <>
          <div className="font-semibold text-paper">{tienda?.nombre || `Sucursal ${user.idTienda}`}</div>
          <div>Zona {tienda?.zona?.nombre} · comisión {pctComision}%</div>
        </>
      }
      nav={[
        { id: 'pos', label: 'Nueva venta', icon: ScanLine },
        { id: 'history', label: 'Mis ventas', icon: Receipt, badge: misVentas.length },
        { id: 'profile', label: 'Mi perfil', icon: UserRound },
      ]}
      section={section}
      onSection={setSection}
      onLogout={onGoToLogin}
    >
      {section === 'pos' ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <section className="min-w-0 animate-rise">
            <PageHead title="Nueva venta en tienda" meta={`${catalogo.productos.length} artículos con existencia en ${tienda?.nombre || 'tu sucursal'}`} />

            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-thermal" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar artículo por nombre"
                  aria-label="Buscar artículo"
                  className="field pl-9"
                />
              </div>
              <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoría" className="field sm:w-56">
                <option value="Todas">Todas las categorías</option>
                {(catalogo.categorias || []).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="panel overflow-hidden">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Artículo</th>
                    <th className="hidden md:table-cell">Categoría</th>
                    <th className="r">Existencia</th>
                    <th className="r">Precio</th>
                    <th className="r"><span className="sr-only">Agregar</span></th>
                  </tr>
                </thead>
                <tbody>
                  {catalogo.productos.length === 0 && (
                    <tr><td colSpan={5} className="py-10 text-center text-thermal">No hay artículos con ese filtro.</td></tr>
                  )}
                  {catalogo.productos.map((p) => {
                    const sin = p.existencia <= 0;
                    const n = enTicket(p._id);
                    return (
                      <tr key={p._id} className={sin ? 'opacity-55' : ''}>
                        <td>
                          <div className="flex items-center gap-3">
                            <img src={p.imagen} alt="" className="h-10 w-10 shrink-0 rounded-[3px] bg-paper-2 object-cover" />
                            <span className="font-semibold">{p.nombre}</span>
                          </div>
                        </td>
                        <td className="hidden text-thermal md:table-cell">{p.categoria?.nombre}</td>
                        <td className="num r">
                          {sin ? <span className="chip chip-alert">Agotado</span> : p.existencia}
                        </td>
                        <td className="num r font-semibold">{formatMXN(p.precioVenta)}</td>
                        <td className="r">
                          <button
                            type="button"
                            disabled={sin || n >= p.existencia}
                            onClick={() => add(p)}
                            className={`btn btn-sm ${n > 0 ? 'btn-ink' : 'btn-line'}`}
                            aria-label={`Agregar ${p.nombre}`}
                          >
                            <Plus className="h-4 w-4" />
                            {n > 0 ? <span className="num">{n}</span> : 'Agregar'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* El ticket en curso */}
          <aside className="xl:sticky xl:top-6 xl:self-start">
            <form onSubmit={cobrar}>
              <Ticket>
                <TicketHead title="Ticket de mostrador">
                  {tienda?.nombre}
                  <br />
                  Atiende: {user.nombre}
                </TicketHead>
                <TicketCut />
                <div className="label font-sans">Cliente</div>
                <ClienteVenta cliente={cliente} onChange={setCliente} />
                <TicketCut />

                {ticket.length === 0 ? (
                  <p className="py-8 text-center font-sans text-sm text-thermal">
                    Agrega artículos de la lista para iniciar la venta.
                  </p>
                ) : (
                  <ul className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                    {ticket.map((i) => (
                      <li key={i.idProducto}>
                        <div className="flex items-start justify-between gap-2">
                          <span className="min-w-0 flex-1 truncate font-sans text-[13px] font-semibold">{i.nombre}</span>
                          <button type="button" onClick={() => setQty(i.idProducto, 0)} className="text-thermal hover:text-alert" aria-label={`Quitar ${i.nombre}`}>
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-1 flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => setQty(i.idProducto, i.cantidad - 1)} className="btn btn-line h-6 w-6 p-0" aria-label="Menos">
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center">{i.cantidad}</span>
                            <button type="button" disabled={i.cantidad >= i.existencia} onClick={() => setQty(i.idProducto, i.cantidad + 1)} className="btn btn-line h-6 w-6 p-0" aria-label="Más">
                              <Plus className="h-3 w-3" />
                            </button>
                            <span className="ml-1 text-thermal">× {formatMXN(i.precioVenta)}</span>
                          </div>
                          <span>{formatMXN(i.precioVenta * i.cantidad)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <TicketCut />
                <Leader label={`Subtotal · ${totales.piezas} pzs`} value={formatMXN(totales.subtotal)} />
                <Leader label="Impuesto 4.3%" value={formatMXN(totales.impuesto)} />
                <Leader className="leader-total" label="TOTAL" value={formatMXN(totales.total)} />
                <Leader className="text-thermal" label={`Tu comisión ${pctComision}%`} value={formatMXN(totales.comision)} />
                <TicketCut />

                <fieldset className="font-sans">
                  <legend className="label">Forma de pago</legend>
                  <div className="grid grid-cols-3 gap-1">
                    {PAGOS.map(([m, Icon]) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={formaPago === m}
                        onClick={() => setFormaPago(m)}
                        className={`btn btn-sm px-1 text-xs ${formaPago === m ? 'btn-ink' : 'btn-line'}`}
                      >
                        <Icon className="h-3.5 w-3.5" /> {m}
                      </button>
                    ))}
                  </div>
                  {formaPago === 'Tarjeta' && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <input required aria-label="Número de tarjeta" value={card.numero} onChange={(e) => setCard({ ...card, numero: e.target.value })} className="field num col-span-2 h-9" />
                      <input required aria-label="Expiración" value={card.expiracion} onChange={(e) => setCard({ ...card, expiracion: e.target.value })} className="field num h-9" placeholder="MM/AA" />
                      <input required aria-label="CVV" type="password" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} className="field num h-9" placeholder="CVV" />
                    </div>
                  )}
                </fieldset>

                {error && <div className="notice notice-error mt-3 font-sans">{error}</div>}

                <button type="submit" disabled={!ticket.length || processing} className="btn btn-seal mt-4 h-11 w-full font-sans text-[15px]">
                  {processing ? 'Registrando venta…' : `Cobrar ${formatMXN(totales.total)}`}
                </button>
                {ticket.length > 0 && (
                  <button type="button" onClick={() => { setTicket([]); setCliente(null); }} className="btn btn-ghost btn-sm mt-2 w-full font-sans">
                    Cancelar ticket
                  </button>
                )}
              </Ticket>
            </form>
          </aside>
        </div>
      ) : section === 'profile' ? (
        <ProfilePage />
      ) : (
        <div className="animate-rise">
          <PageHead title="Mis ventas" meta={`${tienda?.nombre || ''} · comisión ${pctComision}% sobre cada venta en tienda`} />
          <section className="mb-6 grid grid-cols-1 gap-px overflow-hidden rounded-[4px] border border-rule bg-rule sm:grid-cols-3">
            {[
              ['Ventas registradas', misVentas.length],
              ['Monto vendido', formatMXN(montoTurno)],
              [`Comisión acumulada`, formatMXN(round2((montoTurno * pctComision) / 100))],
            ].map(([l, v]) => (
              <div key={l} className="bg-paper px-5 py-4">
                <div className="text-[13px] font-semibold text-thermal">{l}</div>
                <div className="num mt-1.5 text-2xl font-bold tracking-[-0.03em]">{v}</div>
              </div>
            ))}
          </section>
          <SalesTable ventas={misVentas} onView={setActiveReceipt} empty="Aún no registras ventas. Cobra un ticket en Nueva venta." />
        </div>
      )}
      <ReceiptModal venta={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </StaffShell>
  );
}
