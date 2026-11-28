import { useReducer, useRef } from 'react';
import { checkoutReducer, initialState } from './domain/checkoutReducer';
import { generateReference } from './domain/reference';
import { validate } from './domain/validation';
import { formatCents } from './domain/money';
import { ProductList } from './components/ProductList';
import { Cart } from './components/Cart';
import { CheckoutForm } from './components/CheckoutForm';

export default function App() {
  const [state, dispatch] = useReducer(checkoutReducer, initialState);
  const isSubmittingRef = useRef(false);

  const isSubmitting = state.status === 'submitting';
  const isConfirmed = state.status === 'confirmed';
  const isEditing = state.status === 'editing';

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
    return (
      <div className="app-container">
        <header className="app-header">
          <h1 className="app-title">Mini Store Checkout</h1>
        </header>

        <main className="app-main">
          <section
            data-testid="order-confirmation"
            aria-labelledby="confirmation-heading"
            className="confirmation-card"
          >
            <h2 id="confirmation-heading">Order confirmed</h2>
            <p className="confirmation-thank-you">
              Thank you, {state.order.name}.
            </p>
            <p className="confirmation-reference">
              Order reference: <span data-testid="order-reference">{state.order.reference}</span>
            </p>
            <p className="confirmation-total">
              Total: {formatCents(state.order.totalCents)}
            </p>
            <button
              type="button"
              className="btn btn-primary reset-button"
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
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">Mini Store Checkout</h1>
      </header>

      <main className="app-main">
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
          disabled={!isEditing}
        />

        <CheckoutForm
          name={state.name}
          errors={state.errors}
          isSubmitting={isSubmitting}
          disabled={!isEditing}
          onNameChange={(name) => dispatch({ type: 'SET_NAME', name })}
          onPlaceOrder={handlePlaceOrder}
        />
      </main>
    </div>
  );
}
