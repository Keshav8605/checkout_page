import { Page, Locator } from '@playwright/test';
import { CartPage } from './CartPage';
import { CheckoutFormPage } from './CheckoutFormPage';
import { ConfirmationPage } from './ConfirmationPage';

export class CheckoutPage {
  readonly page: Page;
  readonly cart: CartPage;
  readonly form: CheckoutFormPage;
  readonly confirmation: ConfirmationPage;

  // Track console messages matching "[checkout] order submitted"
  private readonly submittedOrderMessages: string[] = [];

  constructor(page: Page) {
    this.page = page;
    this.cart = new CartPage(page);
    this.form = new CheckoutFormPage(page);
    this.confirmation = new ConfirmationPage(page);

    this.page.on('console', (msg) => {
      const text = msg.text();
      if (text.includes('[checkout] order submitted')) {
        this.submittedOrderMessages.push(text);
      }
    });
  }

  // Delegated getters for backwards compatibility
  get heading(): Locator { return this.cart.heading; }
  get addHeadphonesButton(): Locator { return this.cart.addHeadphonesButton; }
  get addWatchButton(): Locator { return this.cart.addWatchButton; }
  get emptyCartInfo(): Locator { return this.cart.emptyCartInfo; }
  get orderTotal(): Locator { return this.form.orderTotal; }
  get nameInput(): Locator { return this.form.nameInput; }
  get streetInput(): Locator { return this.form.streetInput; }
  get nameError(): Locator { return this.form.nameError; }
  get streetError(): Locator { return this.form.streetError; }
  get cartError(): Locator { return this.form.cartError; }
  get processingStatus(): Locator { return this.form.processingStatus; }
  get placeOrderButton(): Locator { return this.form.placeOrderButton; }
  get confirmationSection(): Locator { return this.confirmation.section; }
  get confirmationHeading(): Locator { return this.confirmation.heading; }
  get orderReference(): Locator { return this.confirmation.orderReference; }
  get startNewOrderButton(): Locator { return this.confirmation.startNewOrderButton; }

  cartLine(productId: string): Locator { return this.cart.cartLine(productId); }
  lineTotal(productId: string): Locator { return this.cart.lineTotal(productId); }
  quantityInput(name: string): Locator { return this.cart.quantityInput(name); }
  increaseButton(name: string): Locator { return this.cart.increaseButton(name); }
  decreaseButton(name: string): Locator { return this.cart.decreaseButton(name); }
  removeButton(name: string): Locator { return this.cart.removeButton(name); }

  async open(): Promise<void> { return this.cart.open(); }
  async addProduct(name: string): Promise<void> { return this.cart.addProduct(name); }
  async setQuantity(name: string, n: number | string): Promise<void> { return this.cart.setQuantity(name, n); }
  async increase(name: string): Promise<void> { return this.cart.increase(name); }
  async decrease(name: string): Promise<void> { return this.cart.decrease(name); }
  async remove(name: string): Promise<void> { return this.cart.remove(name); }
  async fillName(text: string): Promise<void> { return this.form.fillName(text); }
  async fillStreet(text: string): Promise<void> { return this.form.fillStreet(text); }
  async saveAddress(): Promise<void> { return this.form.saveAddress(); }
  async editAddress(): Promise<void> { return this.form.editAddress(); }
  async applyCoupon(code: string): Promise<void> { return this.form.applyCoupon(code); }
  async removeCoupon(): Promise<void> { return this.form.removeCoupon(); }
  async selectPayment(method: 'card' | 'upi' | 'wallet'): Promise<void> { return this.form.selectPayment(method); }
  async placeOrder(): Promise<void> { return this.form.placeOrder(); }
  async startNewOrder(): Promise<void> { return this.confirmation.startNewOrder(); }

  getOrderSubmittedMessages(): string[] {
    return [...this.submittedOrderMessages];
  }
}
