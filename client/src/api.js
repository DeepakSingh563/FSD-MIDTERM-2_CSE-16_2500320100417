async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

// Product API
export const getProducts = () => request('/api/products');
export const getProductById = (id) => request(`/api/products/${id}`);
export const createProduct = (product) =>
  request('/api/products', { method: 'POST', body: JSON.stringify(product) });
export const updateProduct = (id, product) =>
  request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(product) });
export const deleteProduct = (id) =>
  request(`/api/products/${id}`, { method: 'DELETE' });

// Cart API
export const getCart = (username) =>
  request(`/api/cart/${encodeURIComponent(username)}`);
export const addToCart = (item) =>
  request('/api/cart', { method: 'POST', body: JSON.stringify(item) });
export const updateCartItem = (id, quantity) =>
  request(`/api/cart/${id}`, { method: 'PUT', body: JSON.stringify({ quantity }) });
export const deleteCartItem = (id) =>
  request(`/api/cart/${id}`, { method: 'DELETE' });

// Order API
export const getOrders = () => request('/api/orders');
export const getUserOrders = (username) =>
  request(`/api/orders/${encodeURIComponent(username)}`);
export const placeOrder = (username) =>
  request('/api/orders', { method: 'POST', body: JSON.stringify({ username }) });
export const updateOrderStatus = (id, status) =>
  request(`/api/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
export const deleteOrder = (id) =>
  request(`/api/orders/${id}`, { method: 'DELETE' });
