import { Plus, Minus } from 'lucide-react';
import { formatMXN } from '../lib/api';
import { useCart } from '../context/CartContext';

// Tarjeta de un producto del catálogo: imagen, categoría, existencia, precio y botón para agregarlo al carrito.
export default function ProductCard({ producto }) {
  const { items, addItem, updateQty } = useCart();
  const qty = items.find((i) => i.idProducto === producto._id)?.cantidad || 0;

  // Avisos de existencia: agotado o pocas piezas (por debajo del stock mínimo)
  const agotado = producto.existencia <= 0;
  const bajo = !agotado && producto.existencia <= producto.stockMinimo;

  return (
    <article className="panel group flex flex-col overflow-hidden transition-colors hover:border-ink">
      <div className="aspect-[4/3] overflow-hidden border-b border-rule-soft bg-paper-2">
        <img
          src={producto.imagen}
          alt={producto.nombre}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${agotado ? 'opacity-50 grayscale' : ''}`}
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-thermal">{producto.categoria?.nombre}</span>
          {agotado ? (
            <span className="chip chip-alert">Agotado</span>
          ) : bajo ? (
            <span className="chip chip-warn">Últimas {producto.existencia}</span>
          ) : (
            <span className="num text-thermal">{producto.existencia} disponibles</span>
          )}
        </div>

        <h3 className="mt-2 font-bold leading-snug text-ink line-clamp-2">{producto.nombre}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-thermal line-clamp-2">{producto.descripcion}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="num text-lg font-bold tracking-[-0.02em]">{formatMXN(producto.precioVenta)}</span>

          {qty > 0 ? (
            <div className="flex items-center rounded-[3px] border border-ink" role="group" aria-label={`Cantidad de ${producto.nombre}`}>
              <button type="button" onClick={() => updateQty(producto._id, qty - 1)} className="flex h-9 w-9 items-center justify-center hover:bg-paper-2" aria-label="Quitar uno">
                <Minus className="h-4 w-4" />
              </button>
              <span className="num w-7 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                disabled={qty >= producto.existencia}
                onClick={() => updateQty(producto._id, qty + 1)}
                className="flex h-9 w-9 items-center justify-center hover:bg-paper-2 disabled:opacity-30"
                aria-label="Agregar uno"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button type="button" disabled={agotado} onClick={() => addItem(producto, 1)} className="btn btn-seal btn-sm h-9">
              <Plus className="h-4 w-4" /> Agregar
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
