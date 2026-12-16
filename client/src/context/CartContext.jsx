import { createContext, useContext, useMemo, useState } from 'react';

// Contexto del carrito de compras: productos agregados, cantidades y totales.
// Los totales aquí son solo para mostrar; el servidor los vuelve a calcular al registrar la venta.
const CartContext = createContext(null);
const TASA_IMPUESTO = 0.043;

const round2 = (n) => Math.round(Number(n) * 100) / 100;

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  // Agrega un producto; si ya estaba, suma la cantidad sin pasar de la existencia disponible
  const addItem = (producto, cantidad = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.idProducto === producto._id);
      if (idx >= 0) {
        const next = [...prev];
        const nuevaCant = Math.min(producto.existencia, next[idx].cantidad + cantidad);
        next[idx] = { ...next[idx], cantidad: nuevaCant, existencia: producto.existencia };
        return next;
      }
      if (producto.existencia <= 0) return prev;
      return [
        ...prev,
        {
          idProducto: producto._id,
          nombre: producto.nombre,
          precioVenta: producto.precioVenta,
          imagen: producto.imagen,
          categoria: producto.categoria?.nombre,
          existencia: producto.existencia,
          cantidad: Math.min(producto.existencia, cantidad),
        },
      ];
    });
  };

  // Cambia la cantidad de un producto; si queda en 0 se quita del carrito
  const updateQty = (idProducto, cantidad) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.idProducto === idProducto
            ? { ...i, cantidad: Math.max(0, Math.min(i.existencia, cantidad)) }
            : i
        )
        .filter((i) => i.cantidad > 0)
    );
  };

  const removeItem = (idProducto) => {
    setItems((prev) => prev.filter((i) => i.idProducto !== idProducto));
  };

  const clearCart = () => setItems([]);

  // Resumen del carrito: piezas, subtotal, impuesto de 4.3% y total
  const summary = useMemo(() => {
    const totalPiezas = items.reduce((acc, i) => acc + i.cantidad, 0);
    const subtotal = round2(items.reduce((acc, i) => acc + i.precioVenta * i.cantidad, 0));
    const impuesto = round2(subtotal * TASA_IMPUESTO);
    const total = round2(subtotal + impuesto);
    return { totalPiezas, subtotal, impuesto, total, tasaImpuestoPct: 4.3 };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}
