// Giỏ hàng lưu ở localStorage -> khách chưa đăng nhập vẫn dùng được
import {
  createContext, useContext, useEffect, useMemo, useState,
} from 'react';

const CartContext = createContext(null);
const CART_KEY = 'itshop_cart';

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  // Mỗi phần tử: { id, name, slug, image, price (giá thực tế), originalPrice, stock, quantity }
  const [items, setItems] = useState(loadCart);

  // Mỗi khi giỏ thay đổi thì lưu lại
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    setItems((prev) => {
      const exist = prev.find((i) => i.id === product.id);
      if (exist) {
        return prev.map((i) => (i.id === product.id
          ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) }
          : i));
      }
      return [...prev, {
        id: product.id,
        name: product.name,
        slug: product.slug,
        image: product.image,
        price: product.salePrice || product.price,
        originalPrice: product.price,
        stock: product.stock,
        quantity: Math.min(quantity, product.stock),
      }];
    });
  };

  const updateQuantity = (id, quantity) => {
    setItems((prev) => prev.map((i) => (i.id === id
      ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) }
      : i)));
  };

  const removeFromCart = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clearCart = () => setItems([]);

  // Tổng số lượng và tổng tiền
  const totalQuantity = items.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const value = useMemo(() => ({
    items, addToCart, updateQuantity, removeFromCart, clearCart, totalQuantity, totalPrice,
  }), [items, totalQuantity, totalPrice]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
