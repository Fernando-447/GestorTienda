import { ESTADOS, estadoDeCiudad } from '../lib/estados';

// Ciudad (texto libre con sugerencias de las ciudades con sucursal) + estado
export default function CiudadEstado({ idPrefix, ciudad, estado, onChange, tiendas = [], required = true }) {
  const ciudades = [...new Set(tiendas.map((t) => t.ciudad?.nombre).filter(Boolean))];
  // Si la ciudad escrita tiene sucursal, se elige su estado automáticamente
  const cambiarCiudad = (valor) => {
    const sugerido = estadoDeCiudad(valor, tiendas);
    onChange({ ciudad: valor, estado: sugerido || estado });
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="label" htmlFor={`${idPrefix}-ciudad`}>Ciudad</label>
        <input
          id={`${idPrefix}-ciudad`}
          required={required}
          maxLength={60}
          autoComplete="address-level2"
          list={`${idPrefix}-ciudades`}
          value={ciudad}
          onChange={(e) => cambiarCiudad(e.target.value)}
          className="field"
        />
        <datalist id={`${idPrefix}-ciudades`}>
          {ciudades.map((c) => <option key={c} value={c} />)}
        </datalist>
      </div>
      <div>
        <label className="label" htmlFor={`${idPrefix}-estado`}>Estado</label>
        <select
          id={`${idPrefix}-estado`}
          required={required}
          autoComplete="address-level1"
          value={estado}
          onChange={(e) => onChange({ ciudad, estado: e.target.value })}
          className="field"
        >
          <option value="" disabled>Elige…</option>
          {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>
    </div>
  );
}
