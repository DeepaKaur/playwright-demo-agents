// spec: tests/testplan/ui-test.md

import { test, expect } from '@playwright/test';
import { PetbarnHomePage } from '../pages/PetbarnHomePage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';

// Scenario: search and add products to cart (Page Object Model)

test.describe('Petbarn - search and add to cart', () => {
  test('Search for product, add products', async ({ page }) => {
    const home = new PetbarnHomePage(page);
    const product = new ProductPage(page);
    const cart = new CartPage(page);

    // 1. Navigate to https://www.petbarn.com.au/
    await home.goto();

    // 2. Search for 'Royal Canine German Shepherd Adult food'
    // (keep the exact search text from the test plan; if misspelled, you may want to correct it)
    const searchTerm = 'Royal Canine German Shepherd Adult food';
    await home.searchFor(searchTerm);

    // 3. Click on 'German Shepherd Adult Dog Food 11kg' and add to cart
    const primaryProductName = 'German Shepherd Adult Dog Food 11kg';
    await home.openProductByName(primaryProductName);
    await product.addToCart();

    // 4. Click on 'Dog' menu
    // Using page-level selector to click the main 'Dog' category
    await home.clickDogMenu();

    // 5. Click on 'Dog treats' menu.
    await home.clickDogTreatsMenu();

    // 6. Click on 'Dog dental treats'
    await home.clickDogDentalTreats();

    // 7. Look for 'Canine Dental Dog Treats Original Teenie' and add it to cart
    const treatName = 'Canine Dental Dog Treats Original Teenie';
    await home.openProductByName(treatName);
    await product.addToCart();
  });
});
