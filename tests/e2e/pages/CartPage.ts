import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly addHeadphonesButton: Locator;
  readonly addWatchButton: Locator;
  readonly clearCartButton: Locator;
  readonly emptyCartInfo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1, name: 'Mini Store Checkout' });
    this.addHeadphonesButton = page.getByRole('button', { name: 'Add Wireless Headphones to cart' });
    this.addWatchButton = page.getByRole('button', { name: 'Add Smart Watch to cart' });
    this.clearCartButton = page.getByTestId('btn-clear-cart');
    this.emptyCartInfo = page.getByText('No items yet. Add a product to get started.');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async addProduct(name: 'Wireless Headphones' | 'Smart Watch' | string): Promise<void> {
    await this.page.getByRole('button', { name: `Add ${name} to cart` }).click();
  }

  cartLine(productId: string): Locator {
    return this.page.getByTestId(`cart-line-${productId}`);
  }

  lineTotal(productId: string): Locator {
    return this.page.getByTestId(`line-total-${productId}`);
  }

  quantityInput(name: string): Locator {
    return this.page.getByLabel(`Quantity of ${name}`, { exact: true });
  }

  increaseButton(name: string): Locator {
    return this.page.getByRole('button', { name: `Increase quantity of ${name}`, exact: true });
  }

  decreaseButton(name: string): Locator {
    return this.page.getByRole('button', { name: `Decrease quantity of ${name}`, exact: true });
  }

  removeButton(name: string): Locator {
    return this.page.getByRole('button', { name: `Remove ${name}`, exact: true });
  }

  async setQuantity(name: string, n: number | string): Promise<void> {
    const input = this.quantityInput(name);
    const str = String(n);
    if (/^-?\d+(\.\d+)?$/.test(str)) {
      await input.fill(str);
    } else {
      await input.focus();
      await input.pressSequentially(str);
    }
  }

  async increase(name: string): Promise<void> {
    await this.increaseButton(name).click();
  }

  async decrease(name: string): Promise<void> {
    await this.decreaseButton(name).click();
  }

  async remove(name: string): Promise<void> {
    await this.removeButton(name).click();
  }

  async clearCart(): Promise<void> {
    await this.clearCartButton.click();
  }
}
