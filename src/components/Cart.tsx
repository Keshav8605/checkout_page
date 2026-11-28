import { AnyProductId } from '../domain/products';
import { cartLines, isCartEmpty } from '../domain/cart';
import { COPY_EMPTY_CART_INFO } from '../domain/validation';
import { CartLine } from './CartLine';

interface CartProps {
  items: Partial<Record<AnyProductId, number>>;
  disabled?: boolean;
  onQuantityChange: (productId: AnyProductId, qty: number) => void;
  onRemove: (productId: AnyProductId) => void;
  onClearCart?: () => void;
}

export function Cart({
  items,
  disabled,
  onQuantityChange,
  onRemove,
  onClearCart,
}: CartProps) {
  const empty = isCartEmpty(items);
  const lines = cartLines(items);

  return (
    <section className="cart-card" aria-labelledby="cart-heading">
      {/* Breadcrumb + Header */}
      <div className="cart-card-header">
        <div className="cart-header-main">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <span className="breadcrumb-item">Home</span>
            <span className="breadcrumb-separator" aria-hidden="true">&bull;&gt;</span>
            <span className="breadcrumb-item active">Shopping Cart</span>
          </nav>
          <h1 id="cart-heading" className="cart-title">Mini Store Checkout</h1>
          <p className="cart-subtitle">Make sure everything looks right before checkout.</p>
        </div>
        <button
          type="button"
          className="btn-continue-shopping"
          onClick={() => {}}
        >
          Continue shopping
        </button>
      </div>

      {/* Cart Content */}
      {empty ? (
        <div className="empty-cart-container">
          <p className="empty-cart-info">{COPY_EMPTY_CART_INFO}</p>
        </div>
      ) : (
        <div className="cart-lines-list">
          {lines.map((line) => (
            <CartLine
              key={line.product.id}
              product={line.product}
              quantity={line.quantity}
              disabled={disabled}
              onQuantityChange={onQuantityChange}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}

      {/* Bottom Actions */}
      <div className="cart-footer-actions">
        <button
          type="button"
          className="btn-save-cart"
          disabled={disabled || empty}
        >
          Save cart
        </button>
        <button
          type="button"
          className="btn-clear-cart"
          disabled={disabled || empty}
          onClick={onClearCart}
        >
          Clear
        </button>
      </div>
    </section>
  );
}
