import { useReducer, useRef } from 'react';
import { checkoutReducer, initialState } from './domain/checkoutReducer';
import { generateReference } from './domain/reference';
import { validate } from './domain/validation';
import { formatCents } from './domain/money';
import { orderTotalCents } from './domain/cart';
import { Navbar } from './components/Navbar';
import { ProductList } from './components/ProductList';
import { Cart } from './components/Cart';
import { CheckoutForm } from './components/CheckoutForm';
import { CheckCircleIcon } from './components/Icons';

export default function App() {
  const [state, dispatch] = useReducer(checkoutReducer, initialState);
  const isSubmittingRef = useRef(false);

  const isSubmitting = state.status === 'submitting';
  const isConfirmed = state.status === 'confirmed';
  const isEditing = state.status === 'editing';

  const totalCents = orderTotalCents(state.items);
  const totalItemsCount = Object.values(state.items).reduce((sum, qty) => sum + qty, 0);

  const handlePlaceOrder = () => {
    // 1. Validate first
    const errors = validate({ items: state.items, name: state.name });
    if (errors.cart || errors.name) {
      dispatch({ type: 'SHOW_ERRORS', errors });
      return errors;
    }

    // 2. Synchronous useRef lock guard
    if (isSubmittingRef.current) {
      return {};
    }
    isSubmittingRef.current = true;

    // 3. Generate reference in submit handler (StrictMode-safe)
    const reference = generateReference();

    // 4. Seam: console.info exactly once on real submission
    console.info('[checkout] order submitted', reference);

    // 5. Reducer guard & transition to submitting
    dispatch({ type: 'SUBMIT_STARTED' });

    // 6. Simulated ~600ms processing delay
    setTimeout(() => {
      dispatch({ type: 'ORDER_CONFIRMED', reference });
    }, 600);

    return {};
  };

  const handleReset = () => {
    isSubmittingRef.current = false;
    dispatch({ type: 'RESET' });
  };

  if (isConfirmed && state.order) {
    const hasINR = state.order.lines.some((l) => l.product.currency === 'INR');
    const displayTotal = hasINR
      ? `₹${state.order.totalCents.toLocaleString('en-IN')}`
      : formatCents(state.order.totalCents);

    return (
      <div className="trosto-app">
        <Navbar cartCount={0} />

        <main className="trosto-main-container">
          <section
            data-testid="order-confirmation"
            aria-labelledby="confirmation-heading"
            className="confirmation-card-modern"
          >
            <div className="confirmation-header">
              <div className="confirmation-icon-wrapper">
                <CheckCircleIcon />
              </div>
              <h2 id="confirmation-heading" className="confirmation-title">
                Order confirmed
              </h2>
              <p className="confirmation-thank-you">
                Thank you, <span className="highlight-name">{state.order.name}</span>. We have received your order!
              </p>
            </div>

            <div className="confirmation-details-box">
              <div className="confirmation-row">
                <span className="confirmation-row-label">Order reference:</span>
                <span data-testid="order-reference" className="confirmation-ref-code">
                  {state.order.reference}
                </span>
              </div>
              <div className="confirmation-row">
                <span className="confirmation-row-label">Total:</span>
                <span className="confirmation-total-amount">
                  {displayTotal}
                </span>
              </div>
              <div className="confirmation-row">
                <span className="confirmation-row-label">Estimated delivery:</span>
                <span className="confirmation-delivery-info">3 &ndash; 5 business days</span>
              </div>
            </div>

            <button
              type="button"
              className="btn-start-new-order"
              onClick={handleReset}
            >
              Start new order
            </button>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="trosto-app">
      <Navbar cartCount={totalItemsCount} />

      <main className="trosto-main-container">
        <div className="trosto-grid-layout">
          {/* Left Column: Product Showcase + Cart */}
          <div className="trosto-left-column">
            <ProductList
              onAdd={(productId) => dispatch({ type: 'ADD_ITEM', productId })}
              disabled={!isEditing}
            />

            <Cart
              items={state.items}
              onQuantityChange={(productId, quantity) =>
                dispatch({ type: 'SET_QUANTITY', productId, quantity })
              }
              onRemove={(productId) =>
                dispatch({ type: 'REMOVE_ITEM', productId })
              }
              onClearCart={() => dispatch({ type: 'RESET' })}
              disabled={!isEditing}
            />
          </div>

          {/* Right Column: Order Summary + Checkout Form */}
          <div className="trosto-right-column">
            <CheckoutForm
              name={state.name}
              errors={state.errors}
              isSubmitting={isSubmitting}
              disabled={!isEditing}
              totalCents={totalCents}
              itemCount={totalItemsCount}
              items={state.items}
              onNameChange={(name) => dispatch({ type: 'SET_NAME', name })}
              onPlaceOrder={handlePlaceOrder}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
