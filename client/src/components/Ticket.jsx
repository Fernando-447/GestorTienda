// Piezas visuales con forma de ticket de caja (la identidad visual de InteliPro).

export function Ticket({ children, className = '', topEdge = false, ...rest }) {
  return (
    <div className={`ticket ${topEdge ? 'ticket-top' : ''} ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function TicketHead({ title, children }) {
  return (
    <div className="ticket-head">
      <div className="ticket-title">{title}</div>
      {children && <div className="ticket-meta">{children}</div>}
    </div>
  );
}

// Renglón con texto a la izquierda, puntos y valor a la derecha (como en un ticket)
export function Leader({ label, value, className = '', valueClassName = '' }) {
  return (
    <div className={`leader ${className}`}>
      <span className="min-w-0 truncate">{label}</span>
      <span className="dots" aria-hidden="true" />
      <span className={valueClassName}>{value}</span>
    </div>
  );
}

export function TicketCut() {
  return <hr className="ticket-cut" />;
}
