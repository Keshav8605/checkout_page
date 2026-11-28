import { ProductId } from './products';
import {
  Line,
  cartLines,
  orderTotalCents,
  sanitizeQuantity,
  isCartEmpty,
  MAX_QUANTITY,
} from './cart';
import { ValidationErrors, validate } from './validation';

export type Status = 'editing' | 'submitting' | 'confirmed';

export interface Order {
  reference: string;
  name: string;
  lines: Line[];
  totalCents: number;
}

export interface State {
  items: Record<ProductId, number>;
  name: string;
  errors: ValidationErrors;
  status: Status;
  order: Order | null;
}

export type Action =
  | { type: 'ADD_ITEM'; productId: ProductId }
  | { type: 'REMOVE_ITEM'; productId: ProductId }
  | { type: 'SET_QUANTITY'; productId: ProductId; quantity: number }
  | { type: 'SET_NAME'; name: string }
  | { type: 'SHOW_ERRORS'; errors?: ValidationErrors }
  | { type: 'SUBMIT_STARTED' }
  | { type: 'ORDER_CONFIRMED'; reference: string }
  | { type: 'RESET' };

export const initialState: State = {
  items: {} as Record<ProductId, number>,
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
      const nextQty = Math.min(MAX_QUANTITY, currentQty + 1);
      const nextItems: Record<ProductId, number> = {
        ...state.items,
        [action.productId]: nextQty,
      };

      const nextErrors: ValidationErrors = { ...state.errors };
      if (nextErrors.cart && !isCartEmpty(nextItems)) {
        delete nextErrors.cart;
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
      const nextItems: Record<ProductId, number> = { ...state.items };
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

      const nextItems: Record<ProductId, number> = {
        ...state.items,
        [action.productId]: nextQty,
      };

      const nextErrors: ValidationErrors = { ...state.errors };
      if (nextErrors.cart && !isCartEmpty(nextItems)) {
        delete nextErrors.cart;
      }

      return {
        ...state,
        items: nextItems,
        errors: nextErrors,
      };
    }

    case 'SET_NAME': {
      if (state.status !== 'editing') return state;
      const nextName = action.name;
      const nextErrors: ValidationErrors = { ...state.errors };
      const trimmed = nextName.trim();
      if (nextErrors.name && trimmed.length > 0 && trimmed.length <= 80) {
        delete nextErrors.name;
      }

      return {
        ...state,
        name: nextName,
        errors: nextErrors,
      };
    }

    case 'SHOW_ERRORS': {
      if (state.status !== 'editing') return state;
      const errors = action.errors ?? validate(state);
      return {
        ...state,
        errors,
      };
    }

    case 'SUBMIT_STARTED': {
      if (state.status !== 'editing') {
        return state;
      }
      return {
        ...state,
        status: 'submitting',
        errors: {},
      };
    }

    case 'ORDER_CONFIRMED': {
      if (state.status !== 'submitting') {
        return state;
      }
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

    default:
      return state;
  }
}
