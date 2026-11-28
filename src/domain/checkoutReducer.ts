import { ProductId, AnyProductId, DummyProductId } from './products';
import { cartLines, orderTotalCents, sanitizeQuantity } from './cart';
import { validate, ValidationErrors } from './validation';

export type Status = 'editing' | 'submitting' | 'confirmed';

export interface OrderConfirmation {
  reference: string;
  name: string;
  lines: ReturnType<typeof cartLines>;
  totalCents: number;
}

export type CartItems = Record<ProductId, number> & Partial<Record<DummyProductId, number>>;

export interface State {
  items: CartItems;
  name: string;
  errors: ValidationErrors;
  status: Status;
  order: OrderConfirmation | null;
}

export type Action =
  | { type: 'ADD_ITEM'; productId: AnyProductId }
  | { type: 'REMOVE_ITEM'; productId: AnyProductId }
  | { type: 'SET_QUANTITY'; productId: AnyProductId; quantity: number }
  | { type: 'SET_NAME'; name: string }
  | { type: 'SHOW_ERRORS'; errors?: ValidationErrors }
  | { type: 'SUBMIT_STARTED' }
  | { type: 'ORDER_CONFIRMED'; reference: string }
  | { type: 'RESET' };

export const initialState: State = {
  items: {} as CartItems,
  name: '',
  errors: {},
  status: 'editing',
  order: null,
};

export function checkoutReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_ITEM': {
      if (state.status !== 'editing') return state;
      const currentQty = state.items[action.productId] ?? 0;
      const nextQty = Math.min(99, currentQty + 1);
      const nextItems: CartItems = {
        ...state.items,
        [action.productId]: nextQty,
      };

      // Clear cart error if it now has at least one valid item
      let nextErrors = state.errors;
      if (state.errors.cart) {
        const validation = validate({ items: nextItems, name: state.name });
        if (!validation.cart) {
          nextErrors = { ...state.errors };
          delete nextErrors.cart;
        }
      }

      return {
        ...state,
        items: nextItems,
        errors: nextErrors,
      };
    }

    case 'REMOVE_ITEM': {
      if (state.status !== 'editing') return state;
      if (!(action.productId in state.items)) return state;
      const nextItems: CartItems = { ...state.items };
      delete nextItems[action.productId];

      return {
        ...state,
        items: nextItems,
      };
    }

    case 'SET_QUANTITY': {
      if (state.status !== 'editing') return state;
      const currentQty = state.items[action.productId] ?? 1;
      const nextQty = sanitizeQuantity(action.quantity, currentQty);

      const nextItems: CartItems = {
        ...state.items,
        [action.productId]: nextQty,
      };

      return {
        ...state,
        items: nextItems,
      };
    }

    case 'SET_NAME': {
      if (state.status !== 'editing') return state;
      const nextName = action.name;

      // Clear name error if it becomes valid
      let nextErrors = state.errors;
      if (state.errors.name) {
        const validation = validate({ items: state.items, name: nextName });
        if (!validation.name) {
          nextErrors = { ...state.errors };
          delete nextErrors.name;
        }
      }

      return {
        ...state,
        name: nextName,
        errors: nextErrors,
      };
    }

    case 'SHOW_ERRORS': {
      if (state.status !== 'editing') return state;
      const errors = action.errors ?? validate({ items: state.items, name: state.name });
      return {
        ...state,
        errors: { ...errors },
      };
    }

    case 'SUBMIT_STARTED': {
      if (state.status !== 'editing') return state;
      return {
        ...state,
        status: 'submitting',
      };
    }

    case 'ORDER_CONFIRMED': {
      if (state.status !== 'submitting') return state;

      const lines = cartLines(state.items);
      const totalCents = orderTotalCents(state.items);

      return {
        ...state,
        status: 'confirmed',
        order: {
          reference: action.reference,
          name: state.name.trim(),
          lines,
          totalCents,
        },
      };
    }

    case 'RESET': {
      return initialState;
    }

    default: {
      return state;
    }
  }
}
