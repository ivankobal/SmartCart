import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import { storageService } from '../services/storageService';
import { cartApi } from '../api/cartApi';
import { calculateCartSummary } from '../utils/cartHelper';
import { useAuth } from './AuthContext.jsx';

const ShopContext = createContext();

export function ShopProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [compareList, setCompareList] = useState(() =>
    storageService.getCompareList(),
  );
  const [cart, setCart] = useState(() => storageService.getCart());

  useEffect(() => {
    storageService.saveCompareList(compareList);
  }, [compareList]);

  useEffect(() => {
    storageService.saveCart(cart);
  }, [cart]);

  const syncCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(storageService.getCart());
      return;
    }

    try {
      const serverCart = await cartApi.getCart();
      setCart(Array.isArray(serverCart) ? serverCart : []);
    } catch (err) {
      console.error('Failed to sync cart:', err);
      setCart([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let isMounted = true;

    if (isAuthenticated) {
      cartApi
        .getCart()
        .then((serverCart) => {
          if (isMounted) {
            setCart(Array.isArray(serverCart) ? serverCart : []);
          }
        })
        .catch((err) => {
          console.error('Failed to sync cart:', err);
          if (isMounted) setCart([]);
        });
    }

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  const addToCompare = (product) => {
    setCompareList((prev) => {
      if (prev.find((p) => p.id === product.id)) return prev;
      return [...prev, product];
    });
  };

  const removeFromCompare = (productId) => {
    setCompareList((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearCompare = () => setCompareList([]);

  const addToCart = async (product) => {
    if (isAuthenticated) {
      try {
        const updatedCart = await cartApi.addToCart(product.id, 1);
        setCart(updatedCart);
        return;
      } catch (err) {
        console.error('Failed to add to cart:', err);
      }
    }

    setCart((prev) => {
      const existing = prev.find((p) => p.id === product.id);
      if (existing) {
        return prev.map((p) =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p,
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = async (productId, delta) => {
    if (isAuthenticated) {
      try {
        const updatedCart = await cartApi.updateQuantity(productId, delta);
        setCart(updatedCart);
        return;
      } catch (err) {
        console.error('Failed to update cart quantity:', err);
      }
    }

    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = async (productId) => {
    if (isAuthenticated) {
      try {
        const updatedCart = await cartApi.removeFromCart(productId);
        setCart(updatedCart);
        return;
      } catch (err) {
        console.error('Failed to remove from cart:', err);
      }
    }

    setCart((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await cartApi.clearCart();
        setCart([]);
        return;
      } catch (err) {
        console.error('Failed to clear cart:', err);
      }
    }

    setCart([]);
  };

  const cartSummary = useMemo(() => calculateCartSummary(cart), [cart]);

  return (
    <ShopContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        syncCart,
        cartSummary,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

/* eslint-disable react-refresh/only-export-components */
export function useShop() {
  return useContext(ShopContext);
}
/* eslint-enable react-refresh/only-export-components */
