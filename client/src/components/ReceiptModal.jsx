import { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { formatDate, formatMXN } from '../lib/api';
import { Ticket, TicketHead, Leader, TicketCut } from './Ticket';

// Comprobante de venta: muestra el documento de la venta que regresó la API (folio, productos del arreglo detalle y totales).
export default function ReceiptModal({ venta, onClose }) {
  // Permite cerrar el comprobante con la tecla Esc
  useEffect(() => {
    if (!venta) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [venta, onClose]);

  if (!venta) return null;

  const pago = venta.pago?.ultimos4 ? `${venta.pago.marca} •••• ${venta.pago.ultimos4}` : venta.formaPago;
  const piezas = (venta.detalle || []).reduce((s, d) => s + d.cantidad, 0);

  return (
    <div
      className="animate-fade fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/55 px-4 py-10"
      role="dialog"
      aria-modal="true"
      aria-label={`Comprobante ${venta.numComprobante}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm">
        <div className="no-print mb-3 flex justify-end">
          <button type="button" onClick={onClose} className="btn btn-sm text-paper hover:bg-white/10" aria-label="Cerrar comprobante">
            <X className="h-4 w-4" /> Cerrar
          </button>
        </div>

        <Ticket id="receipt-printable" topEdge className="animate-print">
          <TicketHead title="InteliPro">
            Comercializadora InteliPro
            <br />
            {venta.tienda?.nombre}
          </TicketHead>
          <TicketCut />
          <Leader label="Folio" value={<span className="font-bold">{venta.numComprobante}</span>} />
          <Leader label="Fecha" value={formatDate(venta.fecha)} />
          <Leader label="Cliente" value={venta.cliente?.nombre || 'Público en general'} />
          <Leader label="Modalidad" value={venta.tipoVenta === 'En linea' ? 'En línea' : 'En tienda'} />
          {venta.vendedor?.nombre && <Leader label="Atendió" value={venta.vendedor.nombre} />}
          <TicketCut />

          <ul className="space-y-2">
            {(venta.detalle || []).map((item, idx) => (
              <li key={`${item.idProducto}-${idx}`}>
                <div className="truncate font-semibold">{item.nombre}</div>
                <div className="flex justify-between text-thermal">
                  <span>{item.cantidad} × {formatMXN(item.precioUnitario)}</span>
                  <span className="text-ink">{formatMXN(item.subtotal)}</span>
                </div>
              </li>
            ))}
          </ul>

          <TicketCut />
          <Leader label={`Subtotal · ${piezas} pzs`} value={formatMXN(venta.subtotal)} />
          <Leader label="Impuestos" value={formatMXN(venta.impuesto)} />
          <Leader className="leader-total" label="TOTAL" value={formatMXN(venta.monto)} />
          <TicketCut />
          <Leader label="Pago" value={pago} />
          {venta.pago?.autorizacion && <Leader label="Autorización" value={venta.pago.autorizacion} />}

          <div className="mt-5 text-center">
            <span className="stamp text-ok">Pagado</span>
          </div>
          <p className="mt-5 text-center text-xs text-thermal">Gracias por tu compra</p>
        </Ticket>

        <div className="no-print mt-4 flex gap-2">
          <button type="button" onClick={() => window.print()} className="btn btn-seal flex-1">
            <Printer className="h-4 w-4" /> Imprimir o guardar PDF
          </button>
        </div>
      </div>
    </div>
  );
}
