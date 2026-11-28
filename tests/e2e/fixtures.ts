import { test as base, expect } from '@playwright/test';
import { CartPage } from './pages/CartPage';
import { CheckoutFormPage } from './pages/CheckoutFormPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { CheckoutPage } from './pages/CheckoutPage';

export type CheckoutFixtures = {
  cartPage: CartPage;
  checkoutFormPage: CheckoutFormPage;
  confirmationPage: ConfirmationPage;
  checkoutPage: CheckoutPage;
  orderLogger: { getSubmittedOrders(): string[] };
};

export const test = base.extend<CheckoutFixtures>({
  cartPage: async ({ page }, use) => {
    const cartPage = new CartPage(page);
    await cartPage.open();
    await use(cartPage);
  },

  checkoutFormPage: async ({ page }, use) => {
    const checkoutFormPage = new CheckoutFormPage(page);
    await use(checkoutFormPage);
  },

  confirmationPage: async ({ page }, use) => {
    const confirmationPage = new ConfirmationPage(page);
    await use(confirmationPage);
  },

  checkoutPage: async ({ page }, use) => {
    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.open();
    await use(checkoutPage);
  },

  orderLogger: async ({ page }, use) => {
    const submittedOrders: string[] = [];
    page.on('console', (msg) => {
      const text = msg.text();
      if (text.includes('[checkout] order submitted')) {
        submittedOrders.push(text);
      }
    });
    await use({
      getSubmittedOrders: () => [...submittedOrders],
    });
  },
});

export { expect };
