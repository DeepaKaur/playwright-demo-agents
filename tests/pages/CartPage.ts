import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly cartItemsLocator: Locator;

  constructor(page: Page) {
    this.page = page;
    // Common cart item selectors; adjust if markup differs
    this.cartItemsLocator = page.locator('.cart-item, [data-test="cart-item"], .cart-line-item');
  }

  async getCartItemsCount(): Promise<number> {
    // Wait for cart page to load
    await this.page.waitForLoadState('domcontentloaded');
    return await this.cartItemsLocator.count();
  }
}
