import { apiFetch } from './clients.js';

export const cartApi = {
  getCart: () => apiFetch('/cart'),

  addToCart: (productId, quantity = 1) =>
    apiFetch('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    }),

  updateQuantity: (productId, delta) =>
    apiFetch(`/cart/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ delta }),
    }),

  removeFromCart: (productId) =>
    apiFetch(`/cart/${productId}`, {
      method: 'DELETE',
    }),

  clearCart: () =>
    apiFetch('/cart', {
      method: 'DELETE',
    }),
};
