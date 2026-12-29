import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const StoreContext = createContext(null);

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => load('vegam_cart', []));
  const [wishlist, setWishlist] = useState(() => load('vegam_wishlist', []));
  const [toast, setToast] = useState('');

  useEffect(() => localStorage.setItem('vegam_cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('vegam_wishlist', JSON.stringify(wishlist)), [wishlist]);

  const showToast = (msg) => { setToast(msg); window.clearTimeout(showToast._t); showToast._t = window.setTimeout(() => setToast(''), 2400); };

  const addToCart = (product, size = 'One Size', quantity = 1) => {
    const id = String(product._id || product.id);
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === id && i.size === size);
      if (existing) return prev.map((i) => (i === existing ? { ...i, quantity: Math.min(10, i.quantity + quantity) } : i));
      return [...prev, { productId: id, name: product.name, price: product.price, image: product.image, category: product.category, gender: product.gender, type: product.type, size: String(size), quantity }];
    });
    showToast(`Added ${product.name} (${size}) to bag`);
  };

  const updateQty = (productId, size, quantity) => {
    if (quantity < 1) return removeFromCart(productId, size);
    setCart((prev) => prev.map((i) => (i.productId === productId && i.size === size ? { ...i, quantity: Math.min(10, quantity) } : i)));
  };
  const removeFromCart = (productId, size) => setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  const clearCart = () => setCart([]);

  const toggleWishlist = (product) => {
    const id = String(product._id || product.id);
    setWishlist((prev) => {
      if (prev.some((p) => String(p._id || p.id) === id)) { showToast(`Removed ${product.name} from wishlist`); return prev.filter((p) => String(p._id || p.id) !== id); }
      showToast(`Saved ${product.name} to wishlist`);
      return [...prev, product];
    });
  };
  const isWishlisted = (id) => wishlist.some((p) => String(p._id || p.id) === String(id));

  const value = useMemo(() => ({
    cart, wishlist, toast, addToCart, updateQty, removeFromCart, clearCart, toggleWishlist, isWishlisted,
    cartCount: cart.reduce((n, i) => n + i.quantity, 0),
    cartSubtotal: cart.reduce((n, i) => n + i.price * i.quantity, 0),
  }), [cart, wishlist, toast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
export const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
export const FREE_SHIPPING_THRESHOLD = 7500;
