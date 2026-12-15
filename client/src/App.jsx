import { useEffect, useState } from 'react';
import {
  addToCart,
  createProduct,
  deleteCartItem,
  deleteOrder,
  deleteProduct,
  getCart,
  getOrders,
  getProductById,
  getProducts,
  getUserOrders,
  placeOrder,
  updateCartItem,
  updateOrderStatus,
  updateProduct,
} from './api';
import CartPanel from './components/CartPanel';
import OrdersPanel from './components/OrdersPanel';
import ProductForm from './components/ProductForm';
import { formatDate, formatPrice } from './format';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [username, setUsername] = useState(() => localStorage.getItem('cartUser') || 'deepak');
  const [activeTab, setActiveTab] = useState('shop');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCart, setLoadingCart] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [saving, setSaving] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [notice, setNotice] = useState(null);

  async function loadProducts() {
    setLoadingProducts(true);
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoadingProducts(false);
    }
  }

  async function loadCart(user) {
    if (!user.trim()) {
      setCartItems([]);
      return;
    }
    setLoadingCart(true);
    try {
      const data = await getCart(user.trim());
      setCartItems(data);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoadingCart(false);
    }
  }

  async function loadOrders(user) {
    setLoadingOrders(true);
    try {
      const data = user.trim() ? await getUserOrders(user.trim()) : await getOrders();
      setOrders(data);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoadingOrders(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('cartUser', username);
    const timer = setTimeout(() => {
      loadCart(username);
      loadOrders(username);
    }, 250);
    return () => clearTimeout(timer);
  }, [username]);

  const categories = ['All', ...new Set(products.map((p) => p.category).filter(Boolean))];

  const visibleProducts = products.filter((p) => {
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      p.productName.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      (p.description || '').toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  async function handleSaveProduct(payload) {
    setSaving(true);
    setNotice(null);
    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct._id, payload);
        setProducts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
        setNotice({ type: 'success', text: `Updated "${updated.productName}".` });
      } else {
        const created = await createProduct(payload);
        setProducts((prev) => [created, ...prev]);
        setNotice({ type: 'success', text: `Added "${created.productName}".` });
      }
      setShowForm(false);
      setEditingProduct(null);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleEditClick(id) {
    setNotice(null);
    try {
      const product = await getProductById(id);
      setEditingProduct(product);
      setShowForm(true);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  async function handleDeleteProduct(product) {
    setNotice(null);
    try {
      await deleteProduct(product._id);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      if (editingProduct?._id === product._id) {
        setShowForm(false);
        setEditingProduct(null);
      }
      await loadCart(username);
      setNotice({ type: 'success', text: `Deleted "${product.productName}".` });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  async function handleAddToCart(product) {
    const activeUser = username.trim();
    if (!activeUser) {
      setNotice({ type: 'error', text: 'Please enter a username before adding to cart.' });
      return;
    }

    setNotice(null);
    try {
      const existing = cartItems.find((item) => item.productId?._id === product._id);
      if (existing) {
        await updateCartItem(existing._id, existing.quantity + 1);
      } else {
        await addToCart({ username: activeUser, productId: product._id, quantity: 1 });
      }
      await loadCart(activeUser);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  async function handleChangeQty(cartId, nextQty) {
    if (nextQty < 1) return;
    setNotice(null);
    try {
      await updateCartItem(cartId, nextQty);
      await loadCart(username);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  async function handleRemoveCartItem(cartId) {
    setNotice(null);
    try {
      await deleteCartItem(cartId);
      setCartItems((prev) => prev.filter((item) => item._id !== cartId));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  async function handlePlaceOrder() {
    const activeUser = username.trim();
    if (!activeUser) return;

    setPlacingOrder(true);
    setNotice(null);
    try {
      const created = await placeOrder(activeUser);
      setCartItems([]);
      setOrders((prev) => [created, ...prev]);
      await loadProducts();
      setNotice({ type: 'success', text: `Order placed for ${activeUser}!` });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setPlacingOrder(false);
    }
  }

  async function handleUpdateOrderStatus(orderId, status) {
    setNotice(null);
    try {
      const updated = await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  async function handleDeleteOrder(orderId) {
    setNotice(null);
    try {
      await deleteOrder(orderId);
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  }

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <div className="navbar-left">
            <h1>Ecommerce Store</h1>
            <nav className="nav-tabs" aria-label="Main navigation">
              <button
                type="button"
                className={`nav-tab ${activeTab === 'shop' ? 'active' : ''}`}
                onClick={() => setActiveTab('shop')}
              >
                Shop
              </button>
              <button
                type="button"
                className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => setActiveTab('orders')}
              >
                Orders ({orders.length})
              </button>
            </nav>
          </div>

          <div className="user-box">
            <label htmlFor="username">User</label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
            />
          </div>
        </div>
      </header>

      <div className="page">

      {notice && (
        <div className={`banner ${notice.type}`} role="status">
          <span>{notice.text}</span>
          <button type="button" className="btn btn-sm" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      )}

      {activeTab === 'orders' ? (
        <OrdersPanel
          username={username}
          orders={orders}
          loading={loadingOrders}
          onUpdateStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
        />
      ) : (
        <div className="workspace">
          <main>
          <div className="toolbar">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
            />

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingProduct(null);
                setShowForm((prev) => !prev || Boolean(editingProduct));
              }}
            >
              + New Product
            </button>
          </div>

          {showForm && (
            <ProductForm
              initialProduct={editingProduct}
              saving={saving}
              onSave={handleSaveProduct}
              onCancel={() => {
                setShowForm(false);
                setEditingProduct(null);
              }}
            />
          )}

          {loadingProducts ? (
            <div className="empty-state">Loading products...</div>
          ) : visibleProducts.length === 0 ? (
            <div className="empty-state">
              No products found. Click <strong>+ New Product</strong> to add one.
            </div>
          ) : (
            <div className="product-grid">
              {visibleProducts.map((product) => {
                const stockClass =
                  product.stock === 0 ? 'out' : product.stock <= 5 ? 'low' : '';

                return (
                  <article key={product._id} className="product-card">
                    <div>
                      <div className="product-top">
                        <div>
                          <span className="category-tag">{product.category}</span>
                          <h3>{product.productName}</h3>
                        </div>
                        <span className="price">{formatPrice(product.price)}</span>
                      </div>

                      {product.description && (
                        <p className="description" style={{ marginTop: 8 }}>
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="product-meta">
                        <span className={`stock-pill ${stockClass}`}>
                          {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
                        </span>
                        <span className="mono">{formatDate(product.createdAt)}</span>
                      </div>

                      <div className="card-actions" style={{ marginTop: 10 }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={product.stock === 0}
                          onClick={() => handleAddToCart(product)}
                        >
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleEditClick(product._id)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteProduct(product)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>

        <CartPanel
          username={username}
          items={cartItems}
          loading={loadingCart}
          placingOrder={placingOrder}
          onChangeQty={handleChangeQty}
          onRemove={handleRemoveCartItem}
          onPlaceOrder={handlePlaceOrder}
        />
      </div>
      )}
    </div>
    </>
  );
}
