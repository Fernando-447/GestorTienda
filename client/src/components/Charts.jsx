import { useState } from 'react';
import { formatMXN } from '../lib/api';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

/** "2026-03" -> "Mar 26" */
// Convierte '2026-03' en 'Mar 26' para las etiquetas de la gráfica
export function etiquetaMes(mes) {
  const [anio, m] = String(mes).split('-');
  return `${MESES[Number(m) - 1] || m} ${anio?.slice(2) || ''}`;
}

/**
 * Barras verticales de una sola serie (venta por mes).
 * Barras finas ancladas a la base, 2px de separación, tooltip por barra.
 */
/** Completa los meses sin ventas entre el primero y el último para que el eje de tiempo sea continuo. */
// Agrega en cero los meses sin ventas para que la gráfica no tenga huecos
function rellenarMeses(data) {
  if (!data.length) return data;
  const porMes = new Map(data.map((d) => [d.mes, d]));
  const [y0, m0] = data[0].mes.split('-').map(Number);
  const [y1, m1] = data[data.length - 1].mes.split('-').map(Number);
  const out = [];
  for (let y = y0, m = m0; y < y1 || (y === y1 && m <= m1); m === 12 ? (y += 1, m = 1) : (m += 1)) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    out.push(porMes.get(key) || { mes: key, monto: 0, ventas: 0 });
  }
  return out;
}

const compacto = (v) =>
  v >= 1e6 ? `$${(v / 1e6).toFixed(1).replace('.0', '')}M` : v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${Math.round(v)}`;

// Gráfica de barras de ventas por mes (dashboard). Se dibuja con SVG, sin librerías.
export function MonthlyBars({ data: raw, height = 220 }) {
  const [hover, setHover] = useState(null);
  if (!raw?.length) {
    return <p className="py-16 text-center text-sm text-thermal">Sin ventas en este rango de fechas.</p>;
  }
  const data = rellenarMeses(raw);
  const max = Math.max(...data.map((d) => d.monto), 1);
  const showEvery = Math.max(1, Math.ceil(data.length / 6));

  return (
    <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-2">
      <div className="relative" style={{ height }} aria-hidden="true">
        {[0, 0.5, 1].map((f) => (
          <span key={f} className="num absolute right-0 translate-y-1/2 text-[11px] text-thermal" style={{ bottom: `${f * 100}%` }}>
            {compacto(max * f)}
          </span>
        ))}
      </div>
      <div className="relative flex items-end gap-[2px] border-b border-ink" style={{ height }}>
        {[0.5, 1].map((f) => (
          <div key={f} className="pointer-events-none absolute inset-x-0 border-t border-rule-soft" style={{ bottom: `${f * 100}%` }} />
        ))}
        {data.map((d, i) => {
          const h = d.monto > 0 ? Math.max(1.5, (d.monto / max) * 100) : 0;
          const active = hover === i;
          return (
            <div
              key={d.mes}
              className="relative flex h-full flex-1 items-end justify-center"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div
                className={`w-full max-w-10 rounded-t-[4px] transition-colors ${active ? 'bg-seal' : 'bg-ink-2'}`}
                style={{ height: `${h}%` }}
              />
              {active && (
                <div className="num pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-[3px] bg-ink px-2.5 py-1.5 text-xs text-paper">
                  <div className="font-sans font-semibold">{etiquetaMes(d.mes)}</div>
                  {formatMXN(d.monto)} · {d.ventas} {d.ventas === 1 ? 'venta' : 'ventas'}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div />
      <div className="mt-2 flex gap-[2px]">
        {data.map((d, i) => (
          <span key={d.mes} className="num min-w-0 flex-1 overflow-visible whitespace-nowrap text-center text-[11px] text-thermal">
            {i % showEvery === 0 ? etiquetaMes(d.mes) : ''}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Barras horizontales de una sola serie con valor directo.
 * rows: [{ key, label, value, detail }]
 */
// Barras horizontales (por ejemplo, ventas por categoría)
export function HBars({ rows, format = formatMXN, highlightKey }) {
  if (!rows?.length) {
    return <p className="py-10 text-center text-sm text-thermal">Sin movimientos en el periodo.</p>;
  }
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.key} title={`${r.label}: ${format(r.value)}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-semibold text-ink">{r.label}</span>
            <span className="num shrink-0 text-ink-2">
              {format(r.value)}
              {r.detail && <span className="ml-1.5 text-thermal">{r.detail}</span>}
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full bg-paper-2">
            <div
              className={`h-full rounded-r-[4px] ${r.key === highlightKey ? 'bg-seal' : 'bg-ink-2'}`}
              style={{ width: `${Math.max(1, (r.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
