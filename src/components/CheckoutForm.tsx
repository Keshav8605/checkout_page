import { useRef, useState } from 'react';
import { ProductId } from '../domain/products';
import { ValidationErrors } from '../domain/validation';
import {
  BoxIcon,
  TruckIcon,
  ReceiptIcon,
  TagIcon,
  HomeIcon,
  CardIcon,
} from './Icons';

interface CheckoutFormProps {
  name: string;
  errors: ValidationErrors;
  isSubmitting: boolean;
  disabled?: boolean;
  totalCents: number;
  itemCount: number;
  items?: Partial<Record<ProductId, number>>;
  onNameChange: (name: string) => void;
  onPlaceOrder: () => ValidationErrors;
}

export function CheckoutForm({
  name,
  errors,
  isSubmitting,
  disabled,
  totalCents,
  itemCount,
  onNameChange,
  onPlaceOrder,
}: CheckoutFormProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const cartErrorRef = useRef<HTMLDivElement>(null);
  const [couponInput, setCouponInput] = useState('duo10');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>('DUO10');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [showAvailableCoupons, setShowAvailableCoupons] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<'card' | 'upi' | 'wallet'>('card');

  const handleApplyCoupon = (codeToApply?: string) => {
    const rawCode = (codeToApply !== undefined ? codeToApply : couponInput).trim();
    if (rawCode.toUpperCase() === 'DUO10') {
      setAppliedCoupon('DUO10');
      setCouponError(null);
      setCouponInput('DUO10');
    } else {
      setAppliedCoupon(null);
      setCouponError('Coupon is invalid');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
    setCouponInput('');
  };

  const formattedTotal = totalCents === 0
    ? '₹0'
    : `₹${totalCents.toLocaleString('en-IN')}`;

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
    <section className="checkout-summary-card" aria-labelledby="summary-heading">
      {/* Order Summary Header */}
      <div className="summary-header">
        <h2 id="summary-heading" className="summary-title">Order summary</h2>
        <span className="summary-items-count">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      {/* Breakdown Rows */}
      <div className="summary-breakdown">
        <div className="breakdown-row">
          <div className="breakdown-label">
            <BoxIcon />
            <span>Subtotal</span>
          </div>
          <span className="breakdown-value">{formattedTotal}</span>
        </div>

        <div className="breakdown-row">
          <div className="breakdown-label">
            <TruckIcon />
            <span>Shipping</span>
          </div>
          <span className="breakdown-value">Free</span>
        </div>

        <div className="breakdown-row">
          <div className="breakdown-label">
            <ReceiptIcon />
            <span>Tax</span>
          </div>
          <span className="breakdown-value">₹0</span>
        </div>

        {appliedCoupon ? (
          <div className="breakdown-row text-discount">
            <div className="breakdown-label">
              <TagIcon />
              <span>Coupon ({appliedCoupon})</span>
            </div>
            <span className="breakdown-value">- ₹0</span>
          </div>
        ) : (
          <div className="breakdown-row">
            <div className="breakdown-label">
              <TagIcon />
              <span>Coupon</span>
            </div>
            <span className="breakdown-value">None</span>
          </div>
        )}

        <div className="summary-divider" />

        {/* Total row with data-testid="order-total" */}
        <div className="summary-total-row">
          <span className="total-label">Total</span>
          <span data-testid="order-total" className="order-total-amount">
            {formattedTotal}
          </span>
        </div>
      </div>

      {/* Coupon section */}
      <div className="coupon-box">
        <div className="coupon-input-wrapper">
          <input
            type="text"
            value={couponInput}
            onChange={(e) => {
              setCouponInput(e.target.value);
              setCouponError(null);
            }}
            placeholder="Enter coupon code"
            className={`coupon-input ${couponError ? 'coupon-input-invalid' : ''}`}
            aria-label="Coupon code"
          />
          <button
            type="button"
            className="btn-coupon-apply"
            onClick={() => handleApplyCoupon()}
          >
            Apply
          </button>
        </div>

        {/* Dynamic status feedback */}
        {couponError && (
          <div className="coupon-error-status">
            {couponError}
          </div>
        )}

        {appliedCoupon && !couponError && (
          <div className="coupon-applied-status-row">
            <span className="coupon-applied-status">
              Applied {appliedCoupon} &#10003;
            </span>
            <button
              type="button"
              className="btn-remove-coupon"
              onClick={handleRemoveCoupon}
              aria-label={`Remove coupon ${appliedCoupon}`}
            >
              Remove
            </button>
          </div>
        )}

        {/* View all available coupons toggle */}
        <div className="view-coupons-row">
          <button
            type="button"
            className="btn-view-coupons-toggle"
            onClick={() => setShowAvailableCoupons((prev) => !prev)}
          >
            {showAvailableCoupons ? 'Hide available coupons' : 'View all available coupons'}
          </button>
        </div>

        {/* Available coupons list */}
        {showAvailableCoupons && (
          <div className="available-coupons-container">
            <div className="available-coupon-card">
              <div className="coupon-card-header">
                <span className="coupon-code-pill">DUO10</span>
                {appliedCoupon === 'DUO10' ? (
                  <div className="coupon-applied-actions-group">
                    <span className="badge-coupon-applied">Applied &#10003;</span>
                    <button
                      type="button"
                      className="btn-remove-coupon-card"
                      onClick={handleRemoveCoupon}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-apply-coupon-card"
                    onClick={() => handleApplyCoupon('DUO10')}
                  >
                    Apply
                  </button>
                )}
              </div>
              <p className="coupon-card-desc">Special promotional offer for instant checkout discount.</p>
            </div>
          </div>
        )}
      </div>

      {/* Shipping address & Buyer Form */}
      <form noValidate onSubmit={handleSubmit} className="checkout-form">
        <div className="shipping-address-section">
          <div className="shipping-header">
            <div className="shipping-title">
              <HomeIcon />
              <span>Shipping address</span>
            </div>
            <button type="button" className="btn-edit-link">
              Edit
            </button>
          </div>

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
              placeholder="e.g. Asha Verma"
            />
            {errors.name && (
              <div id="name-error" role="alert" className="error-alert">
                {errors.name}
              </div>
            )}
          </div>

          <div className="form-group">
            <input
              type="text"
              aria-label="Street, city, ZIP"
              placeholder="Street, city, ZIP"
              defaultValue="742 Evergreen Terrace, Springfield"
              disabled={disabled || isSubmitting}
              className="form-input dummy-address-input"
            />
          </div>

          <button
            type="button"
            className="btn-save-address"
            disabled={disabled || isSubmitting}
          >
            Save address
          </button>
        </div>

        {/* Payment selector */}
        <div className="payment-section">
          <span className="payment-label">Payment</span>
          <div className="payment-tabs" role="radiogroup" aria-label="Payment method">
            <button
              type="button"
              className={`payment-tab ${selectedPayment === 'card' ? 'active' : ''}`}
              onClick={() => setSelectedPayment('card')}
              aria-checked={selectedPayment === 'card'}
              role="radio"
            >
              <CardIcon />
              <span>Card</span>
            </button>
            <button
              type="button"
              className={`payment-tab ${selectedPayment === 'upi' ? 'active' : ''}`}
              onClick={() => setSelectedPayment('upi')}
              aria-checked={selectedPayment === 'upi'}
              role="radio"
            >
              <span>UPI</span>
            </button>
            <button
              type="button"
              className={`payment-tab ${selectedPayment === 'wallet' ? 'active' : ''}`}
              onClick={() => setSelectedPayment('wallet')}
              aria-checked={selectedPayment === 'wallet'}
              role="radio"
            >
              <span>Wallet</span>
            </button>
          </div>
        </div>

        {/* Errors / Status */}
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

        {/* Checkout Button: Accessible name "Place Order" per test contract */}
        <button
          type="submit"
          aria-label="Place Order"
          className="btn-checkout"
          disabled={disabled || isSubmitting}
        >
          <span>Checkout</span>
          <span aria-hidden="true" className="checkout-arrow">&rarr;</span>
        </button>

        <button
          type="button"
          className="btn-continue-shopping-bottom"
          disabled={disabled || isSubmitting}
        >
          Continue shopping
        </button>
      </form>
    </section>
  );
}
