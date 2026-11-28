import { describe, it, expect } from 'vitest';
import {
  checkoutReducer,
  initialState,
  State,
} from './checkoutReducer';
import { COPY_CART_EMPTY_ERROR, COPY_NAME_ERROR } from './validation';

describe('checkoutReducer domain module', () => {
  it('ADD_ITEM adds then increments', () => {
    const s1 = checkoutReducer(initialState, {
      type: 'ADD_ITEM',
      productId: 'headphones',
    });
    expect(s1.items.headphones).toBe(1);

    const s2 = checkoutReducer(s1, {
      type: 'ADD_ITEM',
      productId: 'headphones',
    });
    expect(s2.items.headphones).toBe(2);

    const s3 = checkoutReducer(s2, {
      type: 'ADD_ITEM',
      productId: 'smartwatch',
    });
    expect(s3.items.headphones).toBe(2);
    expect(s3.items.smartwatch).toBe(1);
  });

  it('REMOVE_ITEM removes', () => {
    const s1 = checkoutReducer(initialState, {
      type: 'ADD_ITEM',
      productId: 'headphones',
    });
    expect(s1.items.headphones).toBe(1);

    const s2 = checkoutReducer(s1, {
      type: 'REMOVE_ITEM',
      productId: 'headphones',
    });
    expect(s1.items.headphones).toBe(1);
    expect(s2.items.headphones).toBeUndefined();
    expect('headphones' in s2.items).toBe(false);
  });

  it('SET_QUANTITY clamps (0, -1, NaN, 100, 3.7)', () => {
    const stateWithOne = checkoutReducer(initialState, {
      type: 'ADD_ITEM',
      productId: 'headphones',
    });
    expect(stateWithOne.items.headphones).toBe(1);

    // 0 reverts to last valid value (1)
    const sZero = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'headphones',
      quantity: 0,
    });
    expect(sZero.items.headphones).toBe(1);

    // -1 reverts to last valid value (1)
    const sNeg = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'headphones',
      quantity: -1,
    });
    expect(sNeg.items.headphones).toBe(1);

    // NaN reverts to last valid value (1)
    const sNan = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'headphones',
      quantity: NaN,
    });
    expect(sNan.items.headphones).toBe(1);

    // 100 clamps to 99
    const sHundred = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'headphones',
      quantity: 100,
    });
    expect(sHundred.items.headphones).toBe(99);

    // 3.7 floors to 3
    const sFloat = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'headphones',
      quantity: 3.7,
    });
    expect(sFloat.items.headphones).toBe(3);

    // Reverts to existing valid value when invalid
    const stateWithFive = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'headphones',
      quantity: 5,
    });
    expect(stateWithFive.items.headphones).toBe(5);

    const sZeroRevert = checkoutReducer(stateWithFive, {
      type: 'SET_QUANTITY',
      productId: 'headphones',
      quantity: 0,
    });
    expect(sZeroRevert.items.headphones).toBe(5);
  });

  it('SET_NAME updates name and clears name error when non-empty', () => {
    const stateWithError: State = {
      ...initialState,
      name: '',
      errors: { name: COPY_NAME_ERROR },
    };

    const sUpdated = checkoutReducer(stateWithError, {
      type: 'SET_NAME',
      name: 'Asha Verma',
    });
    expect(sUpdated.name).toBe('Asha Verma');
    expect(sUpdated.errors.name).toBeUndefined();

    // Adding item also clears cart error
    const stateWithCartError: State = {
      ...initialState,
      items: {},
      errors: { cart: COPY_CART_EMPTY_ERROR },
    };
    const sAdded = checkoutReducer(stateWithCartError, {
      type: 'ADD_ITEM',
      productId: 'headphones',
    });
    expect(sAdded.items.headphones).toBe(1);
    expect(sAdded.errors.cart).toBeUndefined();
  });

  it('SHOW_ERRORS preserves existing state and sets errors', () => {
    const sWithData: State = {
      ...initialState,
      items: { headphones: 2 },
      name: '',
      errors: {},
    };

    const sWithErrors = checkoutReducer(sWithData, {
      type: 'SHOW_ERRORS',
      errors: { name: COPY_NAME_ERROR },
    });

    expect(sWithErrors.items.headphones).toBe(2);
    expect(sWithErrors.name).toBe('');
    expect(sWithErrors.errors.name).toBe(COPY_NAME_ERROR);
    expect(sWithErrors.status).toBe('editing');
  });

  describe('status transitions and order confirmation', () => {
    it('SUBMIT_STARTED transitions editing -> submitting, ignored otherwise', () => {
      // From editing -> transitions to submitting
      const sSubmitting = checkoutReducer(initialState, {
        type: 'SUBMIT_STARTED',
      });
      expect(sSubmitting.status).toBe('submitting');

      // From submitting -> ignored (duplicate submit rejected)
      const sDuplicate = checkoutReducer(sSubmitting, {
        type: 'SUBMIT_STARTED',
      });
      expect(sDuplicate).toBe(sSubmitting);
      expect(sDuplicate.status).toBe('submitting');
    });

    it('ORDER_CONFIRMED sets order snapshot and transitions to confirmed only from submitting', () => {
      // From editing -> ignored
      const sFromEditing = checkoutReducer(initialState, {
        type: 'ORDER_CONFIRMED',
        reference: 'ORD-ABCDEFGH',
      });
      expect(sFromEditing).toBe(initialState);
      expect(sFromEditing.status).toBe('editing');

      // From submitting -> transitions to confirmed with order details
      const sSubmitting = checkoutReducer(
        {
          ...initialState,
          items: { headphones: 2 },
          name: '  Jane Doe  ',
          status: 'submitting',
        },
        {
          type: 'ORDER_CONFIRMED',
          reference: 'ORD-XYZ12345',
        },
      );

      expect(sSubmitting.status).toBe('confirmed');
      expect(sSubmitting.order).not.toBeNull();
      expect(sSubmitting.order?.reference).toBe('ORD-XYZ12345');
      expect(sSubmitting.order?.name).toBe('Jane Doe');
      expect(sSubmitting.order?.totalCents).toBe(499800);
      expect(sSubmitting.order?.lines).toHaveLength(1);

      // From confirmed -> ignored
      const sConfirmedAgain = checkoutReducer(sSubmitting, {
        type: 'ORDER_CONFIRMED',
        reference: 'ORD-ANOTHER1',
      });
      expect(sConfirmedAgain).toBe(sSubmitting);
    });

    it('RESET returns initialState', () => {
      const sConfirmed = checkoutReducer(
        {
          ...initialState,
          items: { headphones: 1 },
          name: 'Alice',
          status: 'submitting',
        },
        {
          type: 'ORDER_CONFIRMED',
          reference: 'ORD-REF12345',
        },
      );
      expect(sConfirmed.status).toBe('confirmed');

      const sReset = checkoutReducer(sConfirmed, { type: 'RESET' });
      expect(sReset).toEqual(initialState);
    });
  });

  describe('reducer purity', () => {
    it('reducer purity: same input state + action twice gives deeply equal output, input not mutated', () => {
      const baseState: State = {
        items: { headphones: 2, smartwatch: 1 },
        name: 'Test User',
        errors: { cart: 'some cart error', name: 'some name error' },
        status: 'editing',
        order: null,
      };

      // Deeply freeze baseState to ensure mutation throws
      Object.freeze(baseState);
      Object.freeze(baseState.items);
      Object.freeze(baseState.errors);

      const action = { type: 'ADD_ITEM' as const, productId: 'headphones' as const };

      const result1 = checkoutReducer(baseState, action);
      const result2 = checkoutReducer(baseState, action);

      expect(result1).toEqual(result2);
      expect(result1).not.toBe(baseState);
      expect(baseState.items.headphones).toBe(2);
      expect(result1.items.headphones).toBe(3);
    });
  });
});
