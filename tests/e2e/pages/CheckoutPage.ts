import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;

  // Header
  readonly heading: Locator;

  // Product actions & locators
  readonly addHeadphonesButton: Locator;
  readonly addWatchButton: Locator;
  readonly addNotebookButton: Locator;
  readonly addMugButton: Locator;

  // Cart
  readonly emptyCartInfo: Locator;
  readonly orderTotal: Locator;

  // Checkout Form
  readonly nameInput: Locator;
  readonly nameError: Locator;
  readonly cartError: Locator;
  readonly processingStatus: Locator;
  readonly placeOrderButton: Locator;

  // Confirmation
  readonly confirmationSection: Locator;
  readonly confirmationHeading: Locator;
  readonly orderReference: Locator;
  readonly startNewOrderButton: Locator;

  // Console messages listener
  readonly submittedOrderMessages: string[] = [];

  constructor(page: Page) {
    this.page = page;

    // Header
    this.heading = page.getByRole('heading', { level: 1, name: 'Mini Store Checkout' });

    // Products
    this.addHeadphonesButton = page.getByRole('button', { name: 'Add Wireless Headphones to cart' });
    this.addWatchButton = page.getByRole('button', { name: 'Add Smart Watch to cart' });
    this.addNotebookButton = this.addHeadphonesButton;
    this.addMugButton = this.addWatchButton;

    // Cart
    this.emptyCartInfo = page.getByText('No items yet. Add a product to get started.');
    this.orderTotal = page.getByTestId('order-total');

    // Form
    this.nameInput = page.getByLabel('Full name');
    this.nameError = page.getByText('Please enter your name.');
    this.cartError = page.getByText('Your cart is empty. Add at least one item before placing your order.');
    this.processingStatus = page.getByRole('status');
    this.placeOrderButton = page.getByRole('button', { name: 'Place Order' });

    // Confirmation
    this.confirmationSection = page.getByTestId('order-confirmation');
    this.confirmationHeading = page.getByRole('heading', { level: 2, name: 'Order confirmed' });
    this.orderReference = page.getByTestId('order-reference');
    this.startNewOrderButton = page.getByRole('button', { name: 'Start new order' });

    // Track console messages matching "[checkout] order submitted"
    this.page.on('console', (msg) => {
      const text = msg.text();
      if (text.includes('[checkout] order submitted')) {
        this.submittedOrderMessages.push(text);
      }
    });
  }

  // Locators by product name/id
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

  // Actions
  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async addProduct(name: string): Promise<void> {
    await this.page.getByRole('button', { name: `Add ${name} to cart` }).click();
  }

  async setQuantity(name: string, n: number): Promise<void> {
    await this.quantityInput(name).fill(String(n));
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

  async fillName(text: string): Promise<void> {
    await this.nameInput.fill(text);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }

  getOrderSubmittedMessages(): string[] {
    return [...this.submittedOrderMessages];
  }
}
