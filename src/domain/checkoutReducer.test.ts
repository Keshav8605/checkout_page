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
      productId: 'notebook',
    });
    expect(s1.items.notebook).toBe(1);

    const s2 = checkoutReducer(s1, {
      type: 'ADD_ITEM',
      productId: 'notebook',
    });
    expect(s2.items.notebook).toBe(2);

    const s3 = checkoutReducer(s2, {
      type: 'ADD_ITEM',
      productId: 'mug',
    });
    expect(s3.items.notebook).toBe(2);
    expect(s3.items.mug).toBe(1);
  });

  it('REMOVE_ITEM removes', () => {
    const s1 = checkoutReducer(initialState, {
      type: 'ADD_ITEM',
      productId: 'notebook',
    });
    expect(s1.items.notebook).toBe(1);

    const s2 = checkoutReducer(s1, {
      type: 'REMOVE_ITEM',
      productId: 'notebook',
    });
    expect(s2.items.notebook).toBeUndefined();
    expect('notebook' in s2.items).toBe(false);
  });

  it('SET_QUANTITY clamps (0, -1, NaN, 100, 3.7)', () => {
    // Starting with 1 item in cart
    const stateWithOne = checkoutReducer(initialState, {
      type: 'ADD_ITEM',
      productId: 'notebook',
    });
    expect(stateWithOne.items.notebook).toBe(1);

    // 0 reverts to last valid value (1)
    const sZero = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'notebook',
      quantity: 0,
    });
    expect(sZero.items.notebook).toBe(1);

    // -1 reverts to last valid value (1)
    const sNeg = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'notebook',
      quantity: -1,
    });
    expect(sNeg.items.notebook).toBe(1);

    // NaN reverts to last valid value (1)
    const sNan = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'notebook',
      quantity: NaN,
    });
    expect(sNan.items.notebook).toBe(1);

    // 100 clamps to 99
    const sHundred = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'notebook',
      quantity: 100,
    });
    expect(sHundred.items.notebook).toBe(99);

    // 3.7 clamps/floors to 3
    const sFloat = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'notebook',
      quantity: 3.7,
    });
    expect(sFloat.items.notebook).toBe(3);

    // Starting with 5 items in cart: 0 reverts to 5
    const stateWithFive = checkoutReducer(stateWithOne, {
      type: 'SET_QUANTITY',
      productId: 'notebook',
      quantity: 5,
    });
    expect(stateWithFive.items.notebook).toBe(5);

    const sZeroRevert = checkoutReducer(stateWithFive, {
      type: 'SET_QUANTITY',
      productId: 'notebook',
      quantity: 0,
    });
    expect(sZeroRevert.items.notebook).toBe(5);
  });

  describe('validation and error clearing in reducer', () => {
    it('SHOW_ERRORS populates validation errors for empty state', () => {
      const s = checkoutReducer(initialState, { type: 'SHOW_ERRORS' });
      expect(s.errors.cart).toBe(COPY_CART_EMPTY_ERROR);
      expect(s.errors.name).toBe(COPY_NAME_ERROR);
    });

    it('clears cart error when cart becomes valid via ADD_ITEM', () => {
      const sWithErrors = checkoutReducer(initialState, { type: 'SHOW_ERRORS' });
      expect(sWithErrors.errors.cart).toBeDefined();

      const sAdded = checkoutReducer(sWithErrors, {
        type: 'ADD_ITEM',
        productId: 'notebook',
      });
      expect(sAdded.errors.cart).toBeUndefined();
      expect(sAdded.errors.name).toBe(COPY_NAME_ERROR);
    });

    it('clears name error when name becomes valid via SET_NAME', () => {
      const sWithErrors = checkoutReducer(initialState, { type: 'SHOW_ERRORS' });
      expect(sWithErrors.errors.name).toBeDefined();

      const sNamed = checkoutReducer(sWithErrors, {
        type: 'SET_NAME',
        name: 'John Doe',
      });
      expect(sNamed.errors.name).toBeUndefined();
      expect(sNamed.errors.cart).toBe(COPY_CART_EMPTY_ERROR);
    });
  });

  describe('status transitions and guards', () => {
    it('SUBMIT_STARTED ignored unless status is "editing"', () => {
      // From editing -> moves to submitting
      const sSubmitting = checkoutReducer(initialState, { type: 'SUBMIT_STARTED' });
      expect(sSubmitting.status).toBe('submitting');

      // From submitting -> ignored
      const sSubmittingAgain = checkoutReducer(sSubmitting, { type: 'SUBMIT_STARTED' });
      expect(sSubmittingAgain).toBe(sSubmitting);

      // From confirmed -> ignored
      const sConfirmed = checkoutReducer(sSubmitting, {
        type: 'ORDER_CONFIRMED',
        reference: 'ORD-ABCDEFGH',
      });
      expect(sConfirmed.status).toBe('confirmed');

      const sAfterConfirmed = checkoutReducer(sConfirmed, { type: 'SUBMIT_STARTED' });
      expect(sAfterConfirmed).toBe(sConfirmed);
    });

    it('reducer returns the same state for a duplicate SUBMIT_STARTED', () => {
      const sSubmitting = checkoutReducer(initialState, { type: 'SUBMIT_STARTED' });
      const sDuplicate = checkoutReducer(sSubmitting, { type: 'SUBMIT_STARTED' });
      expect(sDuplicate).toBe(sSubmitting);
    });

    it('ORDER_CONFIRMED ignored unless "submitting"', () => {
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
          items: { notebook: 2 } as Record<'notebook' | 'mug', number>,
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
      expect(sSubmitting.order?.totalCents).toBe(3998);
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
          items: { notebook: 1 } as Record<'notebook' | 'mug', number>,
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
        items: { notebook: 2, mug: 1 } as Record<'notebook' | 'mug', number>,
        name: 'Test User',
        errors: { cart: 'some cart error', name: 'some name error' },
        status: 'editing',
        order: null,
      };

      // Deeply freeze baseState to ensure mutation throws
      Object.freeze(baseState);
      Object.freeze(baseState.items);
      Object.freeze(baseState.errors);

      const action = { type: 'ADD_ITEM' as const, productId: 'notebook' as const };

      const result1 = checkoutReducer(baseState, action);
      const result2 = checkoutReducer(baseState, action);

      expect(result1).toEqual(result2);
      expect(result1).not.toBe(baseState);
      expect(baseState.items.notebook).toBe(2);
      expect(result1.items.notebook).toBe(3);
    });
  });
});
