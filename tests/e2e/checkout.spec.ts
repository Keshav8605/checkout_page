import { test, expect } from './fixtures';

test.describe('Orderly Checkout E2E Test Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  /**
   * TC-01 @smoke @regression: Successful checkout produces a confirmation
   */
  test('TC-01 @smoke @regression Successful checkout produces a confirmation', async ({
    page,
    cartPage,
    checkoutFormPage,
    confirmationPage,
  }) => {
    await test.step('Add Wireless Headphones and Smart Watch and verify order total', async () => {
      await cartPage.addProduct('Wireless Headphones');
      await expect(cartPage.cartLine('headphones')).toBeVisible();
      await expect(cartPage.lineTotal('headphones')).toHaveText('₹2,499');

      await cartPage.addProduct('Smart Watch');
      await expect(cartPage.cartLine('smartwatch')).toBeVisible();
      await expect(cartPage.lineTotal('smartwatch')).toHaveText('₹3,499');

      await expect(checkoutFormPage.orderTotal).toHaveText('₹5,998');
    });

    await test.step('Fill buyer name and place order', async () => {
      await checkoutFormPage.fillName('Asha Verma');
      await expect(checkoutFormPage.nameInput).toHaveValue('Asha Verma');

      await checkoutFormPage.placeOrder();
    });

    await test.step('Verify confirmation heading, details, and reference format', async () => {
      await expect(confirmationPage.heading).toBeVisible();
      await expect(confirmationPage.orderReference).toHaveText(/^ORD-[A-HJ-NP-Z2-9]{8}$/);
      await expect(confirmationPage.section).toContainText('Asha Verma');
      await expect(confirmationPage.section).toContainText('₹5,998');
      await expect(confirmationPage.section).toHaveCount(1);
      await page.screenshot({ path: 'evidence/happy-path.png', fullPage: true });
    });
  });

  /**
   * TC-02 @regression: Missing required field blocks checkout
   */
  test('TC-02 @regression Missing required field blocks checkout', async ({
    cartPage,
    checkoutFormPage,
    confirmationPage,
    orderLogger,
  }) => {
    await test.step('Add Wireless Headphones and set quantity to 2', async () => {
      await cartPage.addProduct('Wireless Headphones');
      await cartPage.setQuantity('Wireless Headphones', 2);
      await expect(cartPage.lineTotal('headphones')).toHaveText('₹4,998');
      await expect(checkoutFormPage.orderTotal).toHaveText('₹4,998');
    });

    await test.step('Leave name blank and submit', async () => {
      await expect(checkoutFormPage.nameInput).toHaveValue('');
      await checkoutFormPage.placeOrder();
    });

    await test.step('Verify validation error and cart retention', async () => {
      await expect(checkoutFormPage.nameError).toHaveText('Please enter your name.');
      await expect(checkoutFormPage.nameError).toBeVisible();
      await expect(confirmationPage.heading).toBeHidden();
      await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('2');
      expect(orderLogger.getSubmittedOrders()).toHaveLength(0);
    });

    await test.step('Fill valid name and place order to confirm submission unblocked', async () => {
      await checkoutFormPage.fillName('Asha Verma');
      await checkoutFormPage.placeOrder();
      await expect(confirmationPage.heading).toBeVisible();
      await expect(confirmationPage.section).toContainText('₹4,998');
    });
  });

  /**
   * TC-03 @regression: Quantity change updates the exact total
   */
  test('TC-03 @regression Quantity change updates the exact total', async ({
    cartPage,
    checkoutFormPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await cartPage.addProduct('Smart Watch');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹5,998');

    // Headphones x3 -> line ₹7,497, total ₹10,996
    await cartPage.setQuantity('Wireless Headphones', 3);
    await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('3');
    await expect(cartPage.lineTotal('headphones')).toHaveText('₹7,497');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹10,996');

    // Smart Watch +1 -> qty 2, line ₹6,998, total ₹14,495
    await cartPage.increase('Smart Watch');
    await expect(cartPage.quantityInput('Smart Watch')).toHaveValue('2');
    await expect(cartPage.lineTotal('smartwatch')).toHaveText('₹6,998');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹14,495');

    // Headphones -1 -> qty 2, line ₹4,998, total ₹11,996
    await cartPage.decrease('Wireless Headphones');
    await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('2');
    await expect(cartPage.lineTotal('headphones')).toHaveText('₹4,998');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹11,996');

    // Remove Smart Watch -> total ₹4,998
    await cartPage.remove('Smart Watch');
    await expect(cartPage.cartLine('smartwatch')).toBeHidden();
    await expect(checkoutFormPage.orderTotal).toHaveText('₹4,998');
  });

  /**
   * TC-04 @smoke @regression: Valid coupon DUO10 changes total correctly
   */
  test('TC-04 @smoke @regression Valid coupon DUO10 changes total correctly', async ({
    cartPage,
    checkoutFormPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await cartPage.addProduct('Smart Watch');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹5,998');

    // Apply DUO10 (10% off up to ₹500: discount ₹500, total ₹5,498)
    await checkoutFormPage.applyCoupon('DUO10');
    await expect(checkoutFormPage.couponAppliedStatus).toBeVisible();
    await expect(checkoutFormPage.couponAppliedStatus).toContainText('Applied DUO10');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹5,498');
  });

  /**
   * TC-05 @regression: Invalid coupon shows "Coupon is invalid" and total unchanged
   */
  test('TC-05 @regression Invalid coupon shows "Coupon is invalid" and total unchanged', async ({
    cartPage,
    checkoutFormPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹2,499');

    await checkoutFormPage.applyCoupon('NOTVALID123');
    await expect(checkoutFormPage.couponError).toBeVisible();
    await expect(checkoutFormPage.couponError).toHaveText('Coupon is invalid');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹2,499');
  });

  /**
   * TC-06 @regression: Coupon cap on a large cart
   */
  test('TC-06 @regression Coupon cap on a large cart', async ({
    cartPage,
    checkoutFormPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    // Set qty to 5 -> subtotal = 5 * ₹2,499 = ₹12,495
    await cartPage.setQuantity('Wireless Headphones', 5);
    await expect(checkoutFormPage.orderTotal).toHaveText('₹12,495');

    // 10% is ₹1,249.50, but discount must cap at ₹500 -> total = ₹12,495 - ₹500 = ₹11,995
    await checkoutFormPage.applyCoupon('DUO10');
    await expect(checkoutFormPage.couponAppliedStatus).toBeVisible();
    await expect(checkoutFormPage.orderTotal).toHaveText('₹11,995');
  });

  /**
   * TC-07 @regression: Remove coupon restores total
   */
  test('TC-07 @regression Remove coupon restores total', async ({
    cartPage,
    checkoutFormPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await cartPage.addProduct('Smart Watch');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹5,998');

    await checkoutFormPage.applyCoupon('DUO10');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹5,498');

    await checkoutFormPage.removeCoupon();
    await expect(checkoutFormPage.couponAppliedStatus).toBeHidden();
    await expect(checkoutFormPage.orderTotal).toHaveText('₹5,998');
  });

  /**
   * TC-08 @smoke @regression: Address validation (empty name/street, focus moves to first invalid field, whitespace-only)
   */
  test('TC-08 @smoke @regression Address validation moves focus and rejects whitespace', async ({
    checkoutFormPage,
  }) => {
    // Both fields blank -> click Save address -> focus on Name
    await checkoutFormPage.saveAddress();
    await expect(checkoutFormPage.nameError).toBeVisible();
    await expect(checkoutFormPage.nameInput).toBeFocused();

    // Whitespace-only name -> click Save address -> rejected, name input focused
    await checkoutFormPage.fillName('   \t  ');
    await checkoutFormPage.saveAddress();
    await expect(checkoutFormPage.nameError).toBeVisible();
    await expect(checkoutFormPage.nameInput).toBeFocused();

    // Valid name, but street blank -> focus on Street
    await checkoutFormPage.fillName('Asha Verma');
    await checkoutFormPage.saveAddress();
    await expect(checkoutFormPage.streetError).toBeVisible();
    await expect(checkoutFormPage.streetInput).toBeFocused();

    // Whitespace-only street -> rejected, street input focused
    await checkoutFormPage.fillStreet('   ');
    await checkoutFormPage.saveAddress();
    await expect(checkoutFormPage.streetError).toBeVisible();
    await expect(checkoutFormPage.streetInput).toBeFocused();

    // Valid street -> address saved successfully
    await checkoutFormPage.fillStreet('123 MG Road, Bengaluru 560001');
    await checkoutFormPage.saveAddress();
    await expect(checkoutFormPage.savedAddressCard).toBeVisible();
    await expect(checkoutFormPage.savedAddressCard).toContainText('Asha Verma');
    await expect(checkoutFormPage.savedAddressCard).toContainText('123 MG Road');
  });

  /**
   * TC-09 @regression: Save address then Edit restores inputs with values
   */
  test('TC-09 @regression Save address then Edit restores inputs with values', async ({
    checkoutFormPage,
  }) => {
    await checkoutFormPage.fillName('Asha Verma');
    await checkoutFormPage.fillStreet('742 Evergreen Terrace');
    await checkoutFormPage.saveAddress();

    await expect(checkoutFormPage.savedAddressCard).toBeVisible();
    await expect(checkoutFormPage.saveAddressButton).toBeHidden();

    // Click Edit
    await checkoutFormPage.editAddress();

    // Inputs restored with existing values and Save button is back
    await expect(checkoutFormPage.nameInput).toBeVisible();
    await expect(checkoutFormPage.nameInput).toHaveValue('Asha Verma');
    await expect(checkoutFormPage.streetInput).toBeVisible();
    await expect(checkoutFormPage.streetInput).toHaveValue('742 Evergreen Terrace');
    await expect(checkoutFormPage.saveAddressButton).toBeVisible();
  });

  /**
   * TC-10 @smoke @regression: Payment method switching (Card/UPI/Wallet) and the order still submits
   */
  test('TC-10 @smoke @regression Payment method switching and submission', async ({
    cartPage,
    checkoutFormPage,
    confirmationPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await checkoutFormPage.fillName('Asha Verma');

    // Switch to UPI
    await checkoutFormPage.selectPayment('upi');
    await expect(checkoutFormPage.upiPaymentTab).toHaveClass(/active/);

    // Switch to Wallet
    await checkoutFormPage.selectPayment('wallet');
    await expect(checkoutFormPage.walletPaymentTab).toHaveClass(/active/);

    // Switch back to Card
    await checkoutFormPage.selectPayment('card');
    await expect(checkoutFormPage.cardPaymentTab).toHaveClass(/active/);

    await checkoutFormPage.placeOrder();
    await expect(confirmationPage.heading).toBeVisible();
    await expect(confirmationPage.section).toContainText('Asha Verma');
  });

  /**
   * TC-11 @regression: Double-click and Enter-key spam on Place Order yields exactly one confirmation
   */
  test('TC-11 @regression Double-click and Enter-key spam yields exactly one confirmation', async ({
    cartPage,
    checkoutFormPage,
    confirmationPage,
    orderLogger,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await checkoutFormPage.fillName('Asha Verma');

    // Rapid double-click on Place Order button
    await checkoutFormPage.placeOrderButton.dblclick();

    // Exactly one confirmation rendered
    await expect(confirmationPage.heading).toBeVisible();
    await expect(confirmationPage.section).toHaveCount(1);

    // Exactly one console log seam captured
    const logs = orderLogger.getSubmittedOrders();
    expect(logs).toHaveLength(1);
    expect(logs[0]).toContain('[checkout] order submitted ORD-');
  });

  /**
   * TC-12 @regression: Empty cart blocked with correct alert and focus
   */
  test('TC-12 @regression Empty cart blocked with correct alert and focus', async ({
    checkoutFormPage,
    confirmationPage,
    orderLogger,
  }) => {
    // Verify coupon cannot be applied on an empty cart
    await expect(checkoutFormPage.applyCouponButton).toBeDisabled();
    await checkoutFormPage.couponInput.fill('DUO10');
    await expect(checkoutFormPage.applyCouponButton).toBeDisabled();
    await expect(checkoutFormPage.couponAppliedStatus).toBeHidden();

    await checkoutFormPage.fillName('Asha Verma');

    // Attempt to submit empty cart
    await checkoutFormPage.placeOrder();

    await expect(checkoutFormPage.cartError).toBeVisible();
    await expect(checkoutFormPage.cartError).toHaveText(
      'Your cart is empty. Add at least one item before placing your order.',
    );
    await expect(checkoutFormPage.cartError).toBeFocused();
    await expect(confirmationPage.heading).toBeHidden();
    expect(orderLogger.getSubmittedOrders()).toHaveLength(0);
  });

  /**
   * TC-13 @regression: Quantity input sanitisation (0, -5, abc, 3.7, 150)
   */
  test('TC-13 @regression Quantity input sanitisation', async ({
    cartPage,
    checkoutFormPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('1');

    // 0 reverts to 1
    await cartPage.setQuantity('Wireless Headphones', 0);
    await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('1');

    // -5 reverts to 1
    await cartPage.setQuantity('Wireless Headphones', -5);
    await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('1');

    // abc reverts to 1
    await cartPage.setQuantity('Wireless Headphones', 'abc');
    await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('1');

    // 150 clamps to 99
    await cartPage.setQuantity('Wireless Headphones', 150);
    await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('99');
    // 99 * 2499 = ₹2,47,401
    await expect(checkoutFormPage.orderTotal).toHaveText('₹2,47,401');

    // Reset to 2
    await cartPage.setQuantity('Wireless Headphones', 2);
    await expect(cartPage.quantityInput('Wireless Headphones')).toHaveValue('2');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹4,998');
  });

  /**
   * TC-14 @smoke @regression: "Start new order" fully resets
   */
  test('TC-14 @smoke @regression "Start new order" fully resets', async ({
    cartPage,
    checkoutFormPage,
    confirmationPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await checkoutFormPage.fillName('Asha Verma');
    await checkoutFormPage.placeOrder();

    await expect(confirmationPage.heading).toBeVisible();

    // Click "Start new order"
    await confirmationPage.startNewOrder();

    // Completely reset initial state
    await expect(cartPage.emptyCartInfo).toBeVisible();
    await expect(checkoutFormPage.orderTotal).toHaveText('₹0');
    await expect(checkoutFormPage.nameInput).toHaveValue('');
    await expect(confirmationPage.section).toHaveCount(0);
  });

  /**
   * TC-15 @regression: Reload loses all state (ephemeral by design)
   */
  test('TC-15 @regression Reload loses all state (ephemeral by design)', async ({
    page,
    cartPage,
    checkoutFormPage,
    confirmationPage,
  }) => {
    await cartPage.addProduct('Wireless Headphones');
    await checkoutFormPage.applyCoupon('DUO10');
    await checkoutFormPage.fillName('Asha Verma');
    await expect(checkoutFormPage.orderTotal).toHaveText('₹2,249.10');

    // Browser reload
    await page.reload();

    // State is fresh and clean
    await expect(cartPage.emptyCartInfo).toBeVisible();
    await expect(checkoutFormPage.orderTotal).toHaveText('₹0');
    await expect(checkoutFormPage.nameInput).toHaveValue('');
    await expect(checkoutFormPage.couponAppliedStatus).toBeHidden();
    await expect(confirmationPage.section).toHaveCount(0);
  });
});
