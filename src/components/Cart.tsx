import { ProductId } from '../domain/products';
import { cartLines, isCartEmpty, orderTotalCents } from '../domain/cart';
import { formatCents } from '../domain/money';
import { COPY_EMPTY_CART_INFO } from '../domain/validation';
import { CartLine } from './CartLine';

interface CartProps {
  items: Record<ProductId, number>;
  disabled?: boolean;
  onQuantityChange: (productId: ProductId, qty: number) => void;
  onRemove: (productId: ProductId) => void;
}

export function Cart({ items, disabled, onQuantityChange, onRemove }: CartProps) {
  const empty = isCartEmpty(items);
  const lines = cartLines(items);
  const totalCents = orderTotalCents(items);

  return (
    <section className="cart-section" aria-labelledby="cart-heading">
      <h2 id="cart-heading">Your Cart</h2>

      {empty ? (
        <p className="empty-cart-info">{COPY_EMPTY_CART_INFO}</p>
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

      <div className="order-total-bar">
        <span className="order-total-label">Order total:</span>
        <span data-testid="order-total" className="order-total-amount">
          {formatCents(totalCents)}
        </span>
      </div>
    </section>
  );
}
