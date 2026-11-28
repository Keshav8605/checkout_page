import { useRef } from 'react';
import { ValidationErrors } from '../domain/validation';

interface CheckoutFormProps {
  name: string;
  errors: ValidationErrors;
  isSubmitting: boolean;
  disabled?: boolean;
  onNameChange: (name: string) => void;
  onPlaceOrder: () => ValidationErrors;
}

export function CheckoutForm({
  name,
  errors,
  isSubmitting,
  disabled,
  onNameChange,
  onPlaceOrder,
}: CheckoutFormProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const cartErrorRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || isSubmitting) return;

    const validationErrors = onPlaceOrder();

    if (validationErrors.name) {
      nameInputRef.current?.focus();
    } else if (validationErrors.cart) {
      requestAnimationFrame(() => {
        cartErrorRef.current?.focus();
      });
    }
  };

  return (
    <section className="checkout-form-section" aria-labelledby="checkout-heading">
      <h2 id="checkout-heading">Checkout Details</h2>

      <form noValidate onSubmit={handleSubmit} className="checkout-form">
        <div className="form-group">
          <label htmlFor="full-name" className="form-label">
            Full name
          </label>
          <input
            id="full-name"
            ref={nameInputRef}
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            maxLength={80}
            disabled={disabled || isSubmitting}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={`form-input ${errors.name ? 'input-error' : ''}`}
            autoComplete="name"
          />
          {errors.name && (
            <div id="name-error" role="alert" className="error-alert">
              {errors.name}
            </div>
          )}
        </div>

        {errors.cart && (
          <div
            id="cart-error"
            ref={cartErrorRef}
            role="alert"
            tabIndex={-1}
            className="error-alert cart-error-alert"
          >
            {errors.cart}
          </div>
        )}

        {isSubmitting && (
          <div role="status" className="status-processing">
            Processing your order...
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary submit-btn"
          disabled={disabled || isSubmitting}
        >
          Place Order
        </button>
      </form>
    </section>
  );
}
