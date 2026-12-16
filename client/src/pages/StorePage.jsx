import { useEffect, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { apiRequest } from '../lib/api';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';

// Requerimiento 10 - Catálogo de la tienda en línea con filtro por categoría y buscador.
export default function StorePage({ tiendas, selectedTiendaId, onChangeTienda, reloadTick }) {
  const [categoria, setCategoria] = useState('Todas');
  const [query, setQuery] = useState('');
  const [catalogo, setCatalogo] = useState({ productos: [], categorias: [] });
  const [loading, setLoading] = useState(true);
  const { clearCart, items } = useCart();

  const tienda = tiendas.find((t) => t._id === selectedTiendaId) || tiendas[0];

  useEffect(() => {
    if (!selectedTiendaId) return undefined;
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (categoria !== 'Todas') params.set('categoria', categoria);
    if (query.trim()) params.set('q', query.trim());
    // Pide el catálogo de la tienda elegida; la API lo arma con una agregación ($match + $lookup a inventario)
    apiRequest(`/api/tiendas/${selectedTiendaId}/catalogo?${params}`)
      .then((d) => active && setCatalogo(d))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [selectedTiendaId, categoria, query, reloadTick]);

  const cambiarTienda = (id) => {
    const n = Number(id);
    if (n !== selectedTiendaId && items.length > 0) clearCart();
    onChangeTienda(n);
  };

  return (
    <div className="animate-rise">
      <div className="mb-6 flex flex-col gap-5 border-b border-ink pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[2rem] font-extrabold leading-tight tracking-[-0.025em] text-balance">
            Catálogo de {tienda?.nombre?.replace('InteliPro ', '') || 'la sucursal'}
          </h1>
          <p className="mt-1 text-sm text-thermal">
            Existencias reales de la sucursal. Compra en línea y recibe tu comprobante al instante.
          </p>
        </div>
        <div className="w-full lg:w-80">
          <label htmlFor="sel-tienda" className="label flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> Sucursal de compra
          </label>
          <select id="sel-tienda" value={selectedTiendaId || ''} onChange={(e) => cambiarTienda(e.target.value)} className="field">
            {tiendas.map((t) => (
              <option key={t._id} value={t._id}>{t.nombre.replace('InteliPro ', '')} · {t.ciudad?.estado}</option>
            ))}
          </select>
          {items.length > 0 && <p className="mt-1.5 text-xs text-thermal">Cambiar de sucursal vacía tu bolsa.</p>}
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="tabs flex-1" role="tablist" aria-label="Categorías">
          {['Todas', ...(catalogo.categorias || [])].map((cat) => (
            <button key={cat} type="button" role="tab" aria-selected={categoria === cat} onClick={() => setCategoria(cat)} className="tab">
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-thermal" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar producto"
            aria-label="Buscar producto"
            className="field pl-9"
          />
        </div>
      </div>

      {loading && catalogo.productos.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-96 animate-pulse rounded-[4px] bg-paper-2" />)}
        </div>
      ) : catalogo.productos.length === 0 ? (
        <div className="panel px-6 py-16 text-center">
          <p className="font-semibold">No hay productos que coincidan.</p>
          <p className="mt-1 text-sm text-thermal">Prueba otra categoría o borra la búsqueda.</p>
          <button type="button" onClick={() => { setCategoria('Todas'); setQuery(''); }} className="btn btn-line btn-sm mt-4">
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
          {catalogo.productos.map((p) => <ProductCard key={p._id} producto={p} />)}
        </div>
      )}
    </div>
  );
}
