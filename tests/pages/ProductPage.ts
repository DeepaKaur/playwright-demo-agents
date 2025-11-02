import { Page, Locator } from '@playwright/test';

export class ProductPage {
  readonly page: Page;
  readonly addToCartButton: Locator;
  readonly viewCartButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // selectors for add to cart and view cart — tune if site differs
    this.addToCartButton = page.getByRole('button', { name: /add to cart|add to bag|add to basket/i }).first();
    this.viewCartButton = page.getByTestId('mobile-user-actions').getByTestId('header-cart-badge-button');
  }

  async addToCart() {
    if ((await this.addToCartButton.count()) > 0) {
      await this.addToCartButton.click();
      // Optionally wait for mini-cart or toast
      await this.page.waitForTimeout(5000).catch(() => {}); // small wait to allow cart update
    } else {
      // fallback generic button
      const fallback = this.page.locator('button:has-text("Add to cart"), button:has-text("Add to bag")').first();
      await fallback.click();
    }
  }
}
