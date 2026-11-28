import { test, expect } from '@playwright/test';
import { CheckoutPage } from './pages/CheckoutPage';

test.describe('Mini Store Checkout - Core E2E Tests', () => {
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    checkoutPage = new CheckoutPage(page);
    await checkoutPage.open();

    // Assert clean initial state
    await expect(checkoutPage.orderTotal).toHaveText('₹0');
    await expect(checkoutPage.emptyCartInfo).toBeVisible();
    await expect(checkoutPage.nameInput).toHaveValue('');
    await expect(checkoutPage.confirmationSection).toHaveCount(0);
  });

  /**
   * TC-01: Successful checkout produces a confirmation
   * Verifies complete checkout flow with Wireless Headphones and Smart Watch.
   */
  test('TC-01 Successful checkout produces a confirmation', async () => {
    await test.step('Add Wireless Headphones and Smart Watch and verify order total', async () => {
      await checkoutPage.addProduct('Wireless Headphones');
      await expect(checkoutPage.cartLine('headphones')).toBeVisible();
      await expect(checkoutPage.lineTotal('headphones')).toHaveText('₹2,499');

      await checkoutPage.addProduct('Smart Watch');
      await expect(checkoutPage.cartLine('smartwatch')).toBeVisible();
      await expect(checkoutPage.lineTotal('smartwatch')).toHaveText('₹3,499');

      await expect(checkoutPage.orderTotal).toHaveText('₹5,998');
    });

    await test.step('Fill buyer name and place order', async () => {
      await checkoutPage.fillName('Asha Verma');
      await expect(checkoutPage.nameInput).toHaveValue('Asha Verma');

      await checkoutPage.placeOrder();
    });

    await test.step('Verify confirmation heading, details, and reference format', async () => {
      await expect(checkoutPage.confirmationHeading).toBeVisible();
      await expect(checkoutPage.orderReference).toHaveText(/^ORD-[A-HJ-NP-Z2-9]{8}$/);
      await expect(checkoutPage.confirmationSection).toContainText('Asha Verma');
      await expect(checkoutPage.confirmationSection).toContainText('₹5,998');
      await expect(checkoutPage.confirmationSection).toHaveCount(1);
    });
  });

  /**
   * TC-02: Missing required field blocks checkout
   * Verifies form validation blocks order without losing entered items or quantities.
   */
  test('TC-02 Missing required field blocks checkout', async () => {
    await test.step('Add Wireless Headphones, set quantity to 2, and verify totals', async () => {
      await checkoutPage.addProduct('Wireless Headphones');
      await expect(checkoutPage.cartLine('headphones')).toBeVisible();

      await checkoutPage.setQuantity('Wireless Headphones', 2);
      await expect(checkoutPage.quantityInput('Wireless Headphones')).toHaveValue('2');
      await expect(checkoutPage.lineTotal('headphones')).toHaveText('₹4,998');
      await expect(checkoutPage.orderTotal).toHaveText('₹4,998');
    });

    await test.step('Leave name blank and attempt to place order', async () => {
      await expect(checkoutPage.nameInput).toHaveValue('');
      await checkoutPage.placeOrder();
    });

    await test.step('Verify validation error shown, order blocked, and cart preserved', async () => {
      await expect(checkoutPage.nameError).toHaveText('Please enter your name.');
      await expect(checkoutPage.nameError).toBeVisible();
      await expect(checkoutPage.confirmationHeading).toBeHidden();

      // Cart line still shows quantity 2 and total "₹4,998"
      await expect(checkoutPage.quantityInput('Wireless Headphones')).toHaveValue('2');
      await expect(checkoutPage.lineTotal('headphones')).toHaveText('₹4,998');

      // Zero order submitted console messages
      expect(checkoutPage.getOrderSubmittedMessages()).toHaveLength(0);
    });

    await test.step('Fill valid name and place order to confirm block was the only obstacle', async () => {
      await checkoutPage.fillName('Asha Verma');
      await expect(checkoutPage.nameInput).toHaveValue('Asha Verma');
      await expect(checkoutPage.nameError).toBeHidden();

      await checkoutPage.placeOrder();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
      await expect(checkoutPage.confirmationSection).toContainText('Asha Verma');
      await expect(checkoutPage.confirmationSection).toContainText('₹4,998');
    });
  });

  /**
   * TC-03: Quantity change updates the exact total
   * Verifies quantity increment, decrement, and removal arithmetic.
   */
  test('TC-03 Quantity change updates the exact total', async () => {
    await test.step('Add Wireless Headphones and Smart Watch and verify total is ₹5,998', async () => {
      await checkoutPage.addProduct('Wireless Headphones');
      await expect(checkoutPage.cartLine('headphones')).toBeVisible();

      await checkoutPage.addProduct('Smart Watch');
      await expect(checkoutPage.cartLine('smartwatch')).toBeVisible();

      await expect(checkoutPage.orderTotal).toHaveText('₹5,998');
    });

    await test.step('Set Wireless Headphones quantity to 3 -> line total ₹7,497, order total ₹10,996', async () => {
      await checkoutPage.setQuantity('Wireless Headphones', 3);
      await expect(checkoutPage.quantityInput('Wireless Headphones')).toHaveValue('3');
      await expect(checkoutPage.lineTotal('headphones')).toHaveText('₹7,497');
      await expect(checkoutPage.orderTotal).toHaveText('₹10,996');
    });

    await test.step('Increase Smart Watch to 2 -> line total ₹6,998, order total ₹14,495', async () => {
      await checkoutPage.increase('Smart Watch');
      await expect(checkoutPage.quantityInput('Smart Watch')).toHaveValue('2');
      await expect(checkoutPage.lineTotal('smartwatch')).toHaveText('₹6,998');
      await expect(checkoutPage.orderTotal).toHaveText('₹14,495');
    });

    await test.step('Decrease Wireless Headphones to 2 -> line total ₹4,998, order total ₹11,996', async () => {
      await checkoutPage.decrease('Wireless Headphones');
      await expect(checkoutPage.quantityInput('Wireless Headphones')).toHaveValue('2');
      await expect(checkoutPage.lineTotal('headphones')).toHaveText('₹4,998');
      await expect(checkoutPage.orderTotal).toHaveText('₹11,996');
    });

    await test.step('Remove Smart Watch -> order total ₹4,998', async () => {
      await checkoutPage.remove('Smart Watch');
      await expect(checkoutPage.cartLine('smartwatch')).toBeHidden();
      await expect(checkoutPage.orderTotal).toHaveText('₹4,998');
    });
  });
});
