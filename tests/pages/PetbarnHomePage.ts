import { Page, Locator } from '@playwright/test';
import { time } from 'console';

export class PetbarnHomePage {
  readonly page: Page;
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly resultsLocator: Locator;
  readonly dogTreatsMenu: Locator;
  readonly dogDentalTreatsLink: Locator;

  constructor(page: Page) {
    this.page = page;
    // Use role-based and common attribute fallbacks for robustness
    this.searchBox = page.getByRole('textbox', { name: 'Search' })
    this.searchButton = page.getByRole('button', { name: 'Search' }).first();
    // Updated product tile selector to match Petbarn's current markup
    this.resultsLocator = page.locator('article, [data-testid="product-tile"]');

  // menu locators — text-based for reliability
  this.dogTreatsMenu = page.getByRole('link', { name: /Dog treats/i }).first();
  // Dental treats is a specific sub-link; prefer a role-based, text-matching locator
  this.dogDentalTreatsLink = page.getByRole('link', { name: /Dog dental treats/i }).first();
  }

  async goto() {
    await this.page.goto('https://www.petbarn.com.au/');
  }

  async searchFor(term: string) {
      try {
        // Clear existing value if any
        await this.page.keyboard.press('Escape');
      
        // Wait for search box to be ready
        await this.page.waitForLoadState('domcontentloaded');
      
        // Fill search using dynamic input
        await this.searchBox.click();
        await this.searchBox.fill(term);
        await this.searchBox.press('Enter');
      
        // Wait for results to load
        await this.page.waitForTimeout(3000);
      } catch (error) {
        console.error('Error during search:', error);
        throw error;
      }
    }

  async getResultsCount(): Promise<number> {
    // Count items using the resultsLocator
    return await this.resultsLocator.count();
  }
  async clickDogMenu() {
    try {
      const dogLink = this.page.getByRole('link', { name: /^Dog$/i }).first();
      if (await dogLink.count() > 0) {
        await Promise.all([
          this.page.waitForLoadState().catch(() => {}),
          dogLink.click(),
        ]);
        return;
      }

      // fallback: click any nav text matching 'Dog'
      const navDog = this.page.locator('nav >> text=Dog').first();
      if (await navDog.count() > 0) {
        await Promise.all([
          this.page.waitForLoadState().catch(() => {}),
          navDog.click(),
        ]);
        return;
      }
    } catch (err) {
      console.warn('clickDogMenu failed:', err);
    }
  }
  async openProductByName(name: string) {
    // Find product tile by name text and click
    const product = this.page.locator(`text=${name}`).first();
    if (await product.count() === 0) {
      // Try partial match
      const partial = this.page.locator(`text=${name.split(' ').slice(0,3).join(' ')}`).first();
      await partial.click();
      return;
    }
    await product.click();
  }

  async clickDogTreatsMenu() {
      
    await this.dogTreatsMenu.click();
    // add timeout of 5 seconds for page load
    await this.page.waitForTimeout(5000);
    }

  async clickDogDentalTreats() {
    await this.dogDentalTreatsLink.click();
    // add timeout of 5 seconds for page load
    await this.page.waitForTimeout(5000);
      }
    }
