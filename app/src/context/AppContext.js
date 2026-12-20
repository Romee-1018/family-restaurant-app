import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [customerPhone, setCustomerPhone] = useState('03001234567');
  const [customerName, setCustomerName] = useState('Hamza Khan');
  const [cart, setCart] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [homeData, setHomeData] = useState({
    restaurant: null,
    featured: [],
    offers: [],
    categories: [],
    timeSlots: []
  });
  const [loadingHome, setLoadingHome] = useState(true);
  const [serverError, setServerError] = useState('');

  const loadHome = useCallback(async () => {
    setLoadingHome(true);
    setServerError('');
    try {
      const data = await api.getHome();
      setHomeData(data);
    } catch (err) {
      setServerError(err.message || 'Could not reach server');
    } finally {
      setLoadingHome(false);
    }
  }, []);

  const loadFavorites = useCallback(async (phoneToUse) => {
    const cleanPhone = String(phoneToUse || '').trim();
    if (!cleanPhone) {
      setFavoriteIds([]);
      return;
    }
    try {
      const res = await api.getFavorites(cleanPhone);
      setFavoriteIds(res.favoriteIds || []);
    } catch (_err) {
      // Ignore if offline during initial boot
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  useEffect(() => {
    loadFavorites(customerPhone);
  }, [customerPhone, loadFavorites]);

  const addToCart = (item, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + quantity } : c
        );
      }
      return [...prev, { ...item, quantity }];
    });
  };

  const updateCartQuantity = (itemId, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === itemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
  };

  const toggleFavorite = async (menuItemId) => {
    const phone = String(customerPhone || '').trim() || '03001234567';
    try {
      const res = await api.toggleFavorite(phone, menuItemId);
      setFavoriteIds(res.favoriteIds || []);
      return res.isFavorite;
    } catch (err) {
      throw err;
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        customerPhone,
        setCustomerPhone,
        customerName,
        setCustomerName,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQuantity,
        clearCart,
        promoCode,
        setPromoCode,
        favoriteIds,
        toggleFavorite,
        loadFavorites,
        homeData,
        loadingHome,
        serverError,
        loadHome
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
