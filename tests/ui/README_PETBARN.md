# Petbarn UI Test (Playwright)

This folder contains a Playwright test and Page Object Model files that automate the Petbarn scenario described in `tests/testplan/ui-test.md`.

Files added
- `tests/ui/petbarn-search-and-add.spec.ts` - test spec implementing the scenario
- `tests/pages/PetbarnHomePage.ts` - Page object for the Petbarn home and search/results interactions
- `tests/pages/ProductPage.ts` - Page object for product page interactions (add to cart, view cart)
- `tests/pages/CartPage.ts` - Page object for cart interactions (count items)

Prerequisites
- Node.js (>=14)
- Playwright installed in the project

Install (PowerShell)

```powershell
npm install --save-dev @playwright/test
npx playwright install
```

Run the Petbarn test

```powershell
npx playwright test tests/ui/petbarn-search-and-add.spec.ts
```

Notes and tuning
- E-commerce sites change markup frequently. I used role-based and attribute-based locators for robustness. If the test fails to find elements (search box, results tiles, product names), open the page in a browser and inspect selectors. Update the selectors in the corresponding page object (`tests/pages/PetbarnHomePage.ts`, `ProductPage.ts`, `CartPage.ts`).
- The test asserts 8 results; if the site returns a different number due to promotions or indexing, update the expected count in the spec.
- Small waits (like toast/minicart updates) are used; you can replace `waitForTimeout` with a more precise wait for a minicart element if present.

Next steps (optional)
- Add retries or network stabilization logic for flaky environments.
- Add CI workflow to run tests and publish results.
- Add screenshot or recording on failure.

If you want, I can run the test in this environment to verify selectors and iterate until it passes.