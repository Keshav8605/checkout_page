import { Page, Locator } from '@playwright/test';

export class CheckoutFormPage {
  readonly page: Page;

  // Order summary breakdown
  readonly orderTotal: Locator;

  // Coupon controls
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly couponError: Locator;
  readonly couponAppliedStatus: Locator;
  readonly removeCouponButton: Locator;
  readonly availableCouponsToggle: Locator;
  readonly availableCouponApplyButton: Locator;

  // Address inputs & states
  readonly nameInput: Locator;
  readonly streetInput: Locator;
  readonly nameError: Locator;
  readonly streetError: Locator;
  readonly saveAddressButton: Locator;
  readonly savedAddressCard: Locator;
  readonly editAddressButton: Locator;

  // Payment methods
  readonly cardPaymentTab: Locator;
  readonly upiPaymentTab: Locator;
  readonly walletPaymentTab: Locator;

  // Submit & status
  readonly cartError: Locator;
  readonly processingStatus: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.orderTotal = page.getByTestId('order-total');

    // Coupon
    this.couponInput = page.getByTestId('coupon-input');
    this.applyCouponButton = page.getByTestId('btn-coupon-apply');
    this.couponError = page.getByTestId('coupon-error');
    this.couponAppliedStatus = page.getByTestId('coupon-applied-status');
    this.removeCouponButton = page.getByTestId('btn-remove-coupon');
    this.availableCouponsToggle = page.getByTestId('btn-toggle-available-coupons');
    this.availableCouponApplyButton = page.getByTestId('btn-apply-coupon-card');

    // Address
    this.nameInput = page.getByTestId('name-input');
    this.streetInput = page.getByTestId('street-address-input');
    this.nameError = page.getByTestId('name-error');
    this.streetError = page.getByTestId('address-error');
    this.saveAddressButton = page.getByTestId('btn-save-address');
    this.savedAddressCard = page.getByTestId('saved-address-card');
    this.editAddressButton = page.getByTestId('btn-edit-address');

    // Payment
    this.cardPaymentTab = page.getByTestId('payment-card');
    this.upiPaymentTab = page.getByTestId('payment-upi');
    this.walletPaymentTab = page.getByTestId('payment-wallet');

    // Submit
    this.cartError = page.getByTestId('cart-error');
    this.processingStatus = page.getByRole('status');
    this.placeOrderButton = page.getByRole('button', { name: 'Place Order' });
  }

  async applyCoupon(code: string): Promise<void> {
    await this.couponInput.fill(code);
    await this.applyCouponButton.click();
  }

  async removeCoupon(): Promise<void> {
    await this.removeCouponButton.click();
  }

  async fillName(text: string): Promise<void> {
    await this.nameInput.fill(text);
  }

  async fillStreet(text: string): Promise<void> {
    await this.streetInput.fill(text);
  }

  async saveAddress(): Promise<void> {
    await this.saveAddressButton.click();
  }

  async editAddress(): Promise<void> {
    await this.editAddressButton.click();
  }

  async selectPayment(method: 'card' | 'upi' | 'wallet'): Promise<void> {
    if (method === 'card') await this.cardPaymentTab.click();
    else if (method === 'upi') await this.upiPaymentTab.click();
    else if (method === 'wallet') await this.walletPaymentTab.click();
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }

  async pressEnterToSubmit(): Promise<void> {
    await this.nameInput.press('Enter');
  }
}
