import { formatDate, formatPrice } from '../format';

export default function CartPanel({
  username,
  items,
  loading,
  placingOrder,
  onChangeQty,
  onRemove,
  onPlaceOrder,
}) {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => {
    const price = item.productId?.price || 0;
    return sum + price * item.quantity;
  }, 0);

  return (
    <aside className="panel cart-panel">
      <div className="panel-header">
        <h2>Cart</h2>
        <span className="cart-count">{totalItems} items</span>
      </div>

      {!username.trim() ? (
        <div className="empty-state">Enter a username above to view or edit their cart.</div>
      ) : loading ? (
        <div className="empty-state">Loading cart...</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          No items in <strong>{username}</strong>&apos;s cart yet.
        </div>
      ) : (
        <>
          <div className="cart-list">
            {items.map((item) => {
              const product = item.productId;
              const unitPrice = product ? product.price : 0;

              return (
                <div key={item._id} className="cart-item">
                  <div className="cart-item-top">
                    <div>
                      <div className="cart-item-title">
                        {product ? product.productName : 'Unavailable product'}
                      </div>
                      <div className="cart-item-meta">
                        {product ? `${formatPrice(unitPrice)} each · ` : ''}
                        Added {formatDate(item.addedAt)}
                      </div>
                    </div>
                    <span className="price">{formatPrice(unitPrice * item.quantity)}</span>
                  </div>

                  <div className="cart-item-controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={item.quantity <= 1}
                        onClick={() => onChangeQty(item._id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => onChangeQty(item._id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => onRemove(item._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <span>Subtotal</span>
            <span className="cart-total">{formatPrice(subtotal)}</span>
          </div>

          <button
            type="button"
            className="btn btn-primary place-order-btn"
            disabled={placingOrder}
            onClick={onPlaceOrder}
          >
            {placingOrder ? 'Placing Order...' : 'Place Order'}
          </button>
        </>
      )}
    </aside>
  );
}
