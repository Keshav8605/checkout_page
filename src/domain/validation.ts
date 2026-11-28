import { AnyProductId } from './products';
import { isCartEmpty } from './cart';

// Exact copy strings from docs/PROJECT_SPEC.md
export const COPY_H1 = 'Mini Store Checkout';
export const COPY_EMPTY_CART_INFO = 'No items yet. Add a product to get started.';
export const COPY_EMPTY_CART_ERROR = 'Your cart is empty. Add at least one item before placing your order.';
export const COPY_CART_EMPTY_ERROR = COPY_EMPTY_CART_ERROR;
export const COPY_NAME_ERROR = 'Please enter your name.';
export const COPY_STREET_ADDRESS_ERROR = 'Please enter your street address.';
export const COPY_PROCESSING_STATUS = 'Processing your order...';
export const COPY_CONFIRMATION_HEADING = 'Order confirmed';

export interface ValidationErrors {
  cart?: string;
  name?: string;
  streetAddress?: string;
}

export function validateStreetAddress(streetAddress: string): string | undefined {
  if (streetAddress.trim().length === 0) {
    return COPY_STREET_ADDRESS_ERROR;
  }
  return undefined;
}

export function validate(state: {
  items: Partial<Record<AnyProductId, number>>;
  name: string;
  streetAddress?: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};

  if (isCartEmpty(state.items)) {
    errors.cart = COPY_EMPTY_CART_ERROR;
  }

  const trimmedName = state.name.trim();
  if (trimmedName.length === 0 || trimmedName.length > 80) {
    errors.name = COPY_NAME_ERROR;
  }

  if (state.streetAddress !== undefined) {
    const addressError = validateStreetAddress(state.streetAddress);
    if (addressError) {
      errors.streetAddress = addressError;
    }
  }

  return errors;
}
