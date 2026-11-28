import { AnyProductId, Product } from '../domain/products';
import { formatProductPrice, formatCents } from '../domain/money';
import { lineTotalCents } from '../domain/cart';
import { NotebookIcon, MugIcon, TrashIcon, BookmarkIcon } from './Icons';

interface CartLineProps {
  product: Product;
  quantity: number;
  disabled?: boolean;
  onQuantityChange: (productId: AnyProductId, qty: number) => void;
  onRemove: (productId: AnyProductId) => void;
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
    <div data-testid={`cart-line-${product.id}`} className="cart-line-item">
      {/* Product Image / Icon Box */}
      <div className="cart-item-thumbnail">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="cart-item-photo"
          />
        ) : product.id === 'notebook' ? (
          <NotebookIcon />
        ) : (
          <MugIcon />
        )}
      </div>

      {/* Main details and controls */}
      <div className="cart-item-content">
        <div className="cart-item-top">
          <div className="cart-item-details">
            <h4 className="cart-item-title">{product.name}</h4>
            <p className="cart-item-subtitle">{product.subtitle}</p>
          </div>
          <div className="cart-item-unit-price">
            {formatProductPrice(product)}
          </div>
        </div>

        <div className="cart-item-bottom">
          <div className="cart-item-actions-left">
            {/* Stepper */}
            <div className="stepper-pill">
              <button
                type="button"
                data-testid={`btn-decrease-${product.id}`}
                className="stepper-btn"
                aria-label={`Decrease quantity of ${product.name}`}
                disabled={disabled || quantity <= 1}
                onClick={() => onQuantityChange(product.id, Math.max(1, quantity - 1))}
              >
                &minus;
              </button>

              <label
                htmlFor={`qty-${product.id}`}
                className="visually-hidden"
              >
                Quantity of {product.name}
              </label>
              <input
                id={`qty-${product.id}`}
                data-testid={`quantity-input-${product.id}`}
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
                data-testid={`btn-increase-${product.id}`}
                className="stepper-btn"
                aria-label={`Increase quantity of ${product.name}`}
                disabled={disabled || quantity >= 99}
                onClick={() => onQuantityChange(product.id, Math.min(99, quantity + 1))}
              >
                +
              </button>
            </div>

            {/* Remove button */}
            <button
              type="button"
              data-testid={`btn-remove-${product.id}`}
              className="btn-line-remove"
              aria-label={`Remove ${product.name}`}
              disabled={disabled}
              onClick={() => onRemove(product.id)}
            >
              <TrashIcon />
              <span>Remove</span>
            </button>

            {/* Bookmark button */}
            <button
              type="button"
              className="btn-line-bookmark"
              aria-label="Save for later"
              disabled={disabled}
            >
              <BookmarkIcon />
            </button>
          </div>

          {/* Line total (data-testid="line-total-{product.id}") */}
          <div
            data-testid={`line-total-${product.id}`}
            className="cart-line-total"
          >
            {formatCents(lineTotal)}
          </div>
        </div>
      </div>
    </div>
  );
}
