import { Page, Locator } from '@playwright/test';

export class ConfirmationPage {
  readonly page: Page;
  readonly section: Locator;
  readonly heading: Locator;
  readonly orderReference: Locator;
  readonly startNewOrderButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.section = page.getByTestId('order-confirmation');
    this.heading = page.getByRole('heading', { level: 2, name: 'Order confirmed' });
    this.orderReference = page.getByTestId('order-reference');
    this.startNewOrderButton = page.getByRole('button', { name: 'Start new order' });
  }

  async startNewOrder(): Promise<void> {
    await this.startNewOrderButton.click();
  }
}
