import { ProductId, Product } from '../domain/products';
import { formatCents } from '../domain/money';
import { lineTotalCents } from '../domain/cart';

interface CartLineProps {
  product: Product;
  quantity: number;
  disabled?: boolean;
  onQuantityChange: (productId: ProductId, qty: number) => void;
  onRemove: (productId: ProductId) => void;
}

export function CartLine({
  product,
  quantity,
  disabled,
  onQuantityChange,
  onRemove,
}: CartLineProps) {
  const lineTotal = lineTotalCents(product.id, quantity);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    const raw = e.target.value;
    if (raw === '') {
      onQuantityChange(product.id, quantity);
      return;
    }
    const num = Number(raw);
    if (Number.isNaN(num) || num < 1) {
      onQuantityChange(product.id, quantity);
      return;
    }
    if (num > 99) {
      onQuantityChange(product.id, 99);
      return;
    }
    onQuantityChange(product.id, Math.floor(num));
  };

  return (
    <div data-testid={`cart-line-${product.id}`} className="cart-line">
      <div className="cart-line-info">
        <span className="cart-line-name">{product.name}</span>
        <span className="cart-line-unit-price">
          {formatCents(product.priceCents)} each
        </span>
      </div>

      <div className="cart-line-controls">
        <div className="stepper">
          <button
            type="button"
            className="stepper-btn"
            aria-label={`Decrease quantity of ${product.name}`}
            disabled={disabled || quantity <= 1}
            onClick={() => onQuantityChange(product.id, Math.max(1, quantity - 1))}
          >
            -
          </button>

          <label
            htmlFor={`qty-${product.id}`}
            className="visually-hidden"
          >
            Quantity of {product.name}
          </label>
          <input
            id={`qty-${product.id}`}
            type="number"
            min={1}
            max={99}
            value={quantity}
            disabled={disabled}
            aria-label={`Quantity of ${product.name}`}
            onChange={handleInputChange}
            className="stepper-input"
          />

          <button
            type="button"
            className="stepper-btn"
            aria-label={`Increase quantity of ${product.name}`}
            disabled={disabled || quantity >= 99}
            onClick={() => onQuantityChange(product.id, Math.min(99, quantity + 1))}
          >
            +
          </button>
        </div>

        <span
          data-testid={`line-total-${product.id}`}
          className="cart-line-total"
        >
          {formatCents(lineTotal)}
        </span>

        <button
          type="button"
          className="btn btn-secondary remove-btn"
          aria-label={`Remove ${product.name}`}
          disabled={disabled}
          onClick={() => onRemove(product.id)}
        >
          Remove
        </button>
      </div>
    </div>
  );
}
