import { useEffect, useRef, useState } from 'react';
import { ProductId } from '../domain/products';
import { ValidationErrors, validateStreetAddress } from '../domain/validation';
import { formatCents } from '../domain/money';
import { calculateCouponDiscount } from '../domain/cart';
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
  const streetInputRef = useRef<HTMLInputElement>(null);
  const cartErrorRef = useRef<HTMLDivElement>(null);

  // Address state: editing by default; saved view once "Save address" clicked
  const [isAddressSaved, setIsAddressSaved] = useState(false);
  const [streetAddress, setStreetAddress] = useState('');
  const [nameValidationError, setNameValidationError] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);

  // Coupon state: unapplied at start by user request
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [showAvailableCoupons, setShowAvailableCoupons] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<'card' | 'upi' | 'wallet'>('card');

  // 10% discount up to ₹500 (50,000 cents) when DUO10 is applied
  const discountCents = calculateCouponDiscount(totalCents, appliedCoupon);
  const finalTotalCents = Math.max(0, totalCents - discountCents);

  const formattedSubtotal = formatCents(totalCents);
  const formattedTotal = formatCents(finalTotalCents);

  useEffect(() => {
    if (errors.cart) {
      cartErrorRef.current?.focus();
    }
  }, [errors.cart]);

  // If cart becomes empty, automatically unapply any active coupon
  useEffect(() => {
    if (itemCount === 0 && appliedCoupon) {
      setAppliedCoupon(null);
      setCouponError(null);
    }
  }, [itemCount, appliedCoupon]);

  const handleApplyCoupon = (codeToApply?: string) => {
    if (itemCount === 0 || totalCents === 0) {
      setAppliedCoupon(null);
      setCouponError('Add at least one item to apply a coupon');
      return;
    }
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

  const handleSaveAddress = () => {
    let hasError = false;

    if (!name.trim()) {
      setNameValidationError('Please enter your name.');
      nameInputRef.current?.focus();
      hasError = true;
    } else {
      setNameValidationError(null);
    }

    const streetValidationError = validateStreetAddress(streetAddress);
    if (streetValidationError) {
      setAddressError(streetValidationError);
      if (!hasError) {
        streetInputRef.current?.focus();
      }
      hasError = true;
    } else {
      setAddressError(null);
    }

    if (hasError) return;

    setIsAddressSaved(true);
  };

  const handleEditAddress = () => {
    setIsAddressSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || isSubmitting) return;

    const validationErrors = onPlaceOrder();

    if (validationErrors.name) {
      // If address was in saved mode, open edit mode so user sees and can correct name
      if (isAddressSaved) {
        setIsAddressSaved(false);
      }
      requestAnimationFrame(() => {
        nameInputRef.current?.focus();
      });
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
          <span className="breakdown-value">{formattedSubtotal}</span>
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

        {appliedCoupon && discountCents > 0 ? (
          <div className="breakdown-row text-discount">
            <div className="breakdown-label">
              <TagIcon />
              <span>Coupon ({appliedCoupon} &middot; 10% off)</span>
            </div>
            <span className="breakdown-value">- {formatCents(discountCents)}</span>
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
            data-testid="coupon-input"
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
            data-testid="btn-coupon-apply"
            className="btn-coupon-apply"
            disabled={!couponInput.trim() || itemCount === 0}
            onClick={() => handleApplyCoupon()}
          >
            Apply
          </button>
        </div>

        {/* Dynamic status feedback */}
        {couponError && (
          <div data-testid="coupon-error" className="coupon-error-status">
            {couponError}
          </div>
        )}

        {appliedCoupon && !couponError && (
          <div className="coupon-applied-status-row">
            <span data-testid="coupon-applied-status" className="coupon-applied-status">
              Applied {appliedCoupon} (10% off up to ₹500) &#10003;
            </span>
            <button
              type="button"
              data-testid="btn-remove-coupon"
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
            data-testid="btn-toggle-available-coupons"
            className="btn-view-coupons-toggle"
            onClick={() => setShowAvailableCoupons((prev) => !prev)}
          >
            {showAvailableCoupons ? 'Hide available coupons' : 'View all available coupons'}
          </button>
        </div>

        {/* Available coupons list */}
        {showAvailableCoupons && (
          <div className="available-coupons-container">
            <div className={`available-coupon-card ${itemCount === 0 ? 'coupon-card-disabled' : ''}`}>
              <div className="coupon-card-header">
                <span className="coupon-code-pill">DUO10</span>
                {appliedCoupon === 'DUO10' ? (
                  <span className="badge-coupon-applied">Applied &#10003;</span>
                ) : (
                  <button
                    type="button"
                    data-testid="btn-apply-coupon-card"
                    className="btn-apply-coupon-card"
                    disabled={itemCount === 0}
                    onClick={() => handleApplyCoupon('DUO10')}
                  >
                    Apply
                  </button>
                )}
              </div>
              <p className="coupon-card-desc">
                Get 10% off up to ₹500 on your order.
              </p>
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
            {isAddressSaved && (
              <button
                type="button"
                data-testid="btn-edit-address"
                className="btn-edit-link"
                onClick={handleEditAddress}
              >
                Edit
              </button>
            )}
          </div>

          {!isAddressSaved ? (
            /* Editing State: inputs & Save address button visible */
            <div className="address-fields-edit-group">
              <div className="form-group">
                <label htmlFor="full-name" className="form-label">
                  Full name
                </label>
                <input
                  id="full-name"
                  data-testid="name-input"
                  ref={nameInputRef}
                  type="text"
                  value={name}
                  onChange={(e) => {
                    onNameChange(e.target.value);
                    if (nameValidationError) setNameValidationError(null);
                  }}
                  maxLength={80}
                  disabled={disabled || isSubmitting}
                  aria-invalid={Boolean(errors.name || nameValidationError)}
                  aria-describedby={(errors.name || nameValidationError) ? 'name-error' : undefined}
                  className={`form-input ${(errors.name || nameValidationError) ? 'input-error' : ''}`}
                  autoComplete="name"
                  placeholder="e.g. Asha Verma"
                />
                {(errors.name || nameValidationError) && (
                  <div id="name-error" data-testid="name-error" role="alert" className="error-alert">
                    {errors.name || nameValidationError}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="street-address" className="form-label">
                  Street address
                </label>
                <input
                  id="street-address"
                  data-testid="street-address-input"
                  ref={streetInputRef}
                  type="text"
                  aria-label="Street, city, ZIP"
                  placeholder="Street, city, ZIP"
                  value={streetAddress}
                  onChange={(e) => {
                    setStreetAddress(e.target.value);
                    if (addressError) setAddressError(null);
                  }}
                  disabled={disabled || isSubmitting}
                  aria-invalid={Boolean(addressError)}
                  aria-describedby={addressError ? 'address-error' : undefined}
                  className={`form-input ${addressError ? 'input-error' : ''}`}
                />
                {addressError && (
                  <div id="address-error" data-testid="address-error" role="alert" className="error-alert">
                    {addressError}
                  </div>
                )}
              </div>

              <button
                type="button"
                data-testid="btn-save-address"
                className="btn-save-address"
                disabled={disabled || isSubmitting}
                onClick={handleSaveAddress}
              >
                Save address
              </button>
            </div>
          ) : (
            /* Saved State: Save address button removed, shows shipping to & address */
            <div data-testid="saved-address-card" className="saved-address-card">
              <div className="saved-address-content">
                <div className="saved-recipient-line">
                  <span className="saved-label">Shipping to:</span>
                  <span className="saved-recipient-name">
                    {name.trim()}
                  </span>
                </div>
                <p className="saved-street-line">{streetAddress}</p>
                <div className="saved-status-badge">
                  Address saved &#10003;
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Payment selector */}
        <div className="payment-section">
          <span className="payment-label">Payment</span>
          <div className="payment-tabs" role="radiogroup" aria-label="Payment method">
            <button
              type="button"
              data-testid="payment-card"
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
              data-testid="payment-upi"
              className={`payment-tab ${selectedPayment === 'upi' ? 'active' : ''}`}
              onClick={() => setSelectedPayment('upi')}
              aria-checked={selectedPayment === 'upi'}
              role="radio"
            >
              <span>UPI</span>
            </button>
            <button
              type="button"
              data-testid="payment-wallet"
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
            data-testid="cart-error"
            ref={cartErrorRef}
            role="alert"
            tabIndex={-1}
            className="error-alert cart-error-alert"
          >
            {errors.cart}
          </div>
        )}

        {isSubmitting && (
          <div role="status" data-testid="processing-status" className="status-processing">
            Processing your order...
          </div>
        )}

        {/* Checkout Button: Accessible name "Place Order" per test contract */}
        <button
          type="submit"
          data-testid="btn-place-order"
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
