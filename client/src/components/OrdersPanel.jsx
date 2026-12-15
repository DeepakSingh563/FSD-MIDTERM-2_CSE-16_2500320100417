import { formatDate, formatPrice } from '../format';

const STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrdersPanel({
  username,
  orders,
  loading,
  onUpdateStatus,
  onDeleteOrder,
}) {
  return (
    <section>
      <div className="panel-header">
        <h2>{username.trim() ? `Orders for ${username}` : 'All Orders'}</h2>
        <span className="cart-count">{orders.length} orders</span>
      </div>

      {loading ? (
        <div className="empty-state">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          No orders yet. Add items to your cart and click <strong>Place Order</strong>.
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order._id} className="panel order-card">
              <div className="order-head">
                <div>
                  <div className="order-id">Order #{order._id.slice(-6).toUpperCase()}</div>
                  <div className="cart-item-meta">
                    {order.username} · {formatDate(order.createdAt)}
                  </div>
                </div>

                <div className="order-actions">
                  <select
                    aria-label="Order status"
                    className="status-select"
                    value={order.status}
                    onChange={(e) => onUpdateStatus(order._id, e.target.value)}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDeleteOrder(order._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="order-items">
                {order.items.map((item, idx) => (
                  <div key={`${order._id}-${idx}`} className="order-item-row">
                    <span>
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="price">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <span>Total</span>
                <span className="cart-total">{formatPrice(order.totalAmount)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
