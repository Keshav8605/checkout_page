import { test, expect } from '@playwright/test';
import { CheckoutPage } from './pages/CheckoutPage';

test.describe('Mini Store Checkout - Core E2E Tests', () => {
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    checkoutPage = new CheckoutPage(page);
    await checkoutPage.open();

    // Assert clean initial state
    await expect(checkoutPage.orderTotal).toHaveText('$0.00');
    await expect(checkoutPage.emptyCartInfo).toBeVisible();
    await expect(checkoutPage.nameInput).toHaveValue('');
    await expect(checkoutPage.confirmationSection).toHaveCount(0);
  });

  /**
   * TC-01: Successful checkout produces a confirmation
   * Risk: Ensures the complete happy path works end-to-end (adding items, verifying totals,
   * submitting buyer details, and receiving confirmation with a valid reference).
   * Expected Result: Single confirmation section displayed with buyer name, order total,
   * and an order reference matching the spec format /^ORD-[A-HJ-NP-Z2-9]{8}$/.
   */
  test('TC-01 Successful checkout produces a confirmation', async () => {
    await test.step('Add Notebook and Mug and verify order total', async () => {
      await checkoutPage.addProduct('Notebook');
      await expect(checkoutPage.cartLine('notebook')).toBeVisible();
      await expect(checkoutPage.lineTotal('notebook')).toHaveText('$19.99');

      await checkoutPage.addProduct('Mug');
      await expect(checkoutPage.cartLine('mug')).toBeVisible();
      await expect(checkoutPage.lineTotal('mug')).toHaveText('$7.49');

      await expect(checkoutPage.orderTotal).toHaveText('$27.48');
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
      await expect(checkoutPage.confirmationSection).toContainText('$27.48');
      await expect(checkoutPage.confirmationSection).toHaveCount(1);
    });
  });

  /**
   * TC-02: Missing required field blocks checkout
   * Risk: Ensures that form validation prevents orders when required fields are missing,
   * while preserving all entered items and quantities without logging fake submissions.
   * Expected Result: Displays exact validation error "Please enter your name.", does not confirm,
   * emits zero console submissions, and cleanly confirms once valid name is provided.
   */
  test('TC-02 Missing required field blocks checkout', async () => {
    await test.step('Add Notebook, set quantity to 2, and verify totals', async () => {
      await checkoutPage.addProduct('Notebook');
      await expect(checkoutPage.cartLine('notebook')).toBeVisible();

      await checkoutPage.setQuantity('Notebook', 2);
      await expect(checkoutPage.quantityInput('Notebook')).toHaveValue('2');
      await expect(checkoutPage.lineTotal('notebook')).toHaveText('$39.98');
      await expect(checkoutPage.orderTotal).toHaveText('$39.98');
    });

    await test.step('Leave name blank and attempt to place order', async () => {
      await expect(checkoutPage.nameInput).toHaveValue('');
      await checkoutPage.placeOrder();
    });

    await test.step('Verify validation error shown, order blocked, and cart preserved', async () => {
      await expect(checkoutPage.nameError).toHaveText('Please enter your name.');
      await expect(checkoutPage.nameError).toBeVisible();
      await expect(checkoutPage.confirmationHeading).toBeHidden();

      // Cart line still shows quantity 2 and total "$39.98"
      await expect(checkoutPage.quantityInput('Notebook')).toHaveValue('2');
      await expect(checkoutPage.lineTotal('notebook')).toHaveText('$39.98');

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
      await expect(checkoutPage.confirmationSection).toContainText('$39.98');
    });
  });

  /**
   * TC-03: Quantity change updates the exact total
   * Risk: Verifies that mathematical calculations across multiple line additions, quantity edits,
   * stepper increments/decrements, and removals remain exact with zero floating-point drift.
   * Expected Result: All line totals and order totals update immediately to exact expected values.
   */
  test('TC-03 Quantity change updates the exact total', async () => {
    await test.step('Add Notebook and Mug and verify total is $27.48', async () => {
      await checkoutPage.addProduct('Notebook');
      await expect(checkoutPage.cartLine('notebook')).toBeVisible();

      await checkoutPage.addProduct('Mug');
      await expect(checkoutPage.cartLine('mug')).toBeVisible();

      await expect(checkoutPage.orderTotal).toHaveText('$27.48');
    });

    await test.step('Set Notebook quantity to 3 -> line total $59.97, order total $67.46', async () => {
      await checkoutPage.setQuantity('Notebook', 3);
      await expect(checkoutPage.quantityInput('Notebook')).toHaveValue('3');
      await expect(checkoutPage.lineTotal('notebook')).toHaveText('$59.97');
      await expect(checkoutPage.orderTotal).toHaveText('$67.46');
    });

    await test.step('Increase Mug to 2 -> line total $14.98, order total $74.95', async () => {
      await checkoutPage.increase('Mug');
      await expect(checkoutPage.quantityInput('Mug')).toHaveValue('2');
      await expect(checkoutPage.lineTotal('mug')).toHaveText('$14.98');
      await expect(checkoutPage.orderTotal).toHaveText('$74.95');
    });

    await test.step('Decrease Notebook to 2 -> line total $39.98, order total $54.96', async () => {
      await checkoutPage.decrease('Notebook');
      await expect(checkoutPage.quantityInput('Notebook')).toHaveValue('2');
      await expect(checkoutPage.lineTotal('notebook')).toHaveText('$39.98');
      await expect(checkoutPage.orderTotal).toHaveText('$54.96');
    });

    await test.step('Remove Mug -> order total $39.98', async () => {
      await checkoutPage.remove('Mug');
      await expect(checkoutPage.cartLine('mug')).toBeHidden();
      await expect(checkoutPage.orderTotal).toHaveText('$39.98');
    });
  });
});
