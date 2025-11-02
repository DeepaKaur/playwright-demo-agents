# Petbarn — Search and Add to Cart — Test Plan

## Executive summary
This test plan covers the end-to-end UI scenario: a user searches for a dog food product, adds a primary product to the cart, navigates to the Dog → Dog treats → Dog dental treats category, selects a dental treat product and adds it to the cart, then verifies the cart contains two items.

This plan provides: a short application overview, assumptions, detailed scenarios (happy path, negative and edge cases), test data, preconditions, test steps with expected results, success/failure criteria, and practical execution notes for automation and manual QA.

Target files (automation):
- Test spec: `tests/ui/petbarn-search-and-add.spec.ts`
- Page object: `tests/pages/PetbarnHomePage.ts`

## Application / page under test
- URL: https://www.petbarn.com.au/
- Functionality exercised: global search, product listing, product details page, add-to-cart, site navigation (top menu and category navigation), and cart view.

## Assumptions / starting state
- Tests run against an uncached, fresh browser session (no prior cart items, not logged in). Assume a blank/fresh state unless a scenario explicitly requires persisted state.
- Test environment has network access to the public site and is not blocked by captchas or geo-restrictions.
- The selectors used in page objects are kept resilient (role-based or stable attribute-based). If the site changes, update selectors in `PetbarnHomePage` and `ProductPage`.
- Tests run with a headed browser when debugging (see `playwright.config.ts`), but CI runs can use headless mode.

## Success criteria
- All happy path scenarios pass without manual intervention.
- Expected elements become visible within reasonable timeouts (recommended: 10s element wait; 30s test timeout).
- Cart shows correct item count and items added are the same items selected during the test.

## Failure conditions
- Search returns 0 results for the known search term used in the plan.
- Product cannot be located or added to the cart.
- Navigation to Dog → Dog treats → Dog dental treats fails or lands on an unexpected page.
- UI unexpected modal/popups (login, cookie consent) block interaction and the test cannot recover.

## Test data
- Search term: `Royal Canine German Shepherd Adult food` (use exact text from plan)
- Primary product name: `German Shepherd Adult Dog Food 11kg`
- Treat product name: `Canine Dental Dog Treats Original Large`

(If product names change frequently, tests should support partial name matching or search by SKU/product id.)

## Environment matrix
- Browser: Chromium (Desktop Chrome) — primary
- Optional: Desktop Edge, Chrome channel, mobile viewports for regression
- Playwright version: as defined in `package.json` devDependencies

## Test scenarios
Each scenario below is independent and assumes blank/fresh state unless stated otherwise.

---

### Scenario 1 — Happy path: Search, add two items and verify cart count
- Purpose: Verify the full end-to-end user flow described in the UI test plan.
- Starting state: Fresh browser, no items in cart, not logged in.
- Steps:
  1. Open `https://www.petbarn.com.au/`.
  2. Focus the global search input and enter `Royal Canine German Shepherd Adult food`.
  3. Submit search (Enter or search button).
  4. Verify search results load.
  5. Click on the product `German Shepherd Adult Dog Food 11kg` from the results.
  6. On the product page, click `Add to cart` (choose default size if required).
  7. Navigate to the top-level `Dog` menu (click).
  8. From the Dog category page or navigation, click `Dog treats`.
  9. Click `Dog dental treats` (subcategory) and wait for the product listing to load.
  10. Verify exactly 8 results are displayed (or adjust the expected count if data update; log count if variable).
  11. Locate `Canine Dental Dog Treats Original Large` from the results and open it.
  12. Add the treat to cart.
  13. Click `View Cart` and verify there are 2 items in the cart.
- Expected results:
  - Step 4: Results area contains product tiles.
  - Step 6: Add-to-cart action succeeds (mini-cart/toast visible or cart count updated).
  - Step 10: Results count equals 8 (if the live site has different counts, change to assert >= 1 or a known stable count).
  - Step 13: Cart shows 2 items (both items present).
- Success criteria: Items are added and verified in the cart.
- Failure conditions: Any step cannot locate or interact with required UI elements.

---

### Scenario 2 — Search returns zero results (negative)
- Purpose: Verify application behavior and error messaging when search returns no results.
- Steps:
  1. Open site.
  2. Search for a nonsense term (e.g., `no-such-product-xyz-123`).
  3. Submit search.
- Expected results:
  - A `no results` state is shown (message or empty results container).
  - No exceptions thrown by the UI; graceful message displayed.
- Edge checks:
  - Test that `getResultsCount()` returns 0.

---

### Scenario 3 — Search input blocked by modal/cookie banner (edge)
- Purpose: Verify test recovers if cookie consent or promo modal overlays the search input.
- Steps:
  1. Open site.
  2. If cookie banner/modal is visible, accept or dismiss it programmatically.
  3. Continue with the search (re-run steps from Scenario 1).
- Expected results: Test detects and dismisses overlays; search succeeds.
- Notes: Automation should proactively check and close common overlays before taking actions (e.g., `page.locator('button:has-text("Accept")')`).

---

### Scenario 4 — Product tile linking to multiple variants (edge)
- Purpose: Ensure `openProductByName` selects the intended product variant or size.
- Steps:
  1. From search results, find the tile for the primary product.
  2. If the product tile has a size-picker or variant selection, select 11kg before adding to cart.
- Expected results: Correct SKU/size added to cart; test verifies product title/size in cart summary.

---

### Scenario 5 — Add-to-cart failure & retry (resilience)
- Purpose: Verify automation retries add-to-cart if transient failures occur.
- Steps:
  1. On product page, click `Add to cart`.
  2. If add fails (no mini-cart indicator), retry up to 2 times with a short wait.
- Expected results: Either the operation succeeds or the test fails with a clear error message describing the retry attempts.

---

### Scenario 6 — Navigation structure changes (robustness)
- Purpose: Validate fallback strategies when nav selectors change (e.g., different class names or multiple links with same href).
- Approach:
  - Prefer role-based, text-based selectors (e.g., `getByRole('link', { name: /Dog treats/i })`).
  - If multiple matches exist, disambiguate by using `.first()` or by selecting containers (e.g., `nav >> text=Dog treats`).
- Expected result: Tests either succeed or provide a clear log to update selectors.

---

## Test design notes for automation
- Use page object pattern (already in repo). Place resilient selectors in `PetbarnHomePage`.
- Prefer `getByRole` and `getByText` with regex to tolerate minor text changes.
- Add short waits and `waitForSelector` calls for critical transitions (after navigation and after add-to-cart).
- Avoid `force: true` except as last resort. Use explicit waits for overlay dismissal.

## Test hooks and cleanup
- Before each test: clear cookies, localStorage and ensure cart is empty (if feasible via UI or API).
- After each test: empty cart if the site persisted, or close the browser context so the next test starts fresh.

## Observability and debugging
- Enable Playwright traces on first retry (`trace: 'on-first-retry'`) and run headed when debugging (`headless: false` in `playwright.config.ts`).
- Capture console logs and network failures when tests fail.

## Known risks / notes
- Live site content and product availability can change often; hard-coded expected counts (e.g., 8 results) may need to be relaxed (>= 1) or maintained via a dedicated test dataset or staging environment.
- Captchas and bot protections on the production site may block automation in some geographies or IP ranges.

## Recommended next steps
1. Run the happy path manually and/or in headed mode to capture accurate DOM selectors for the results grid and product tiles.
2. Update `PetbarnHomePage` selectors to use stable attributes (data-testid, heading roles or `article` + `h3` product title).
3. Add small helper methods to page objects to dismiss overlays and to select product sizes/variants.
4. Add automated retries with logging for flaky steps (add-to-cart, navigation) and raise issues for persistent failures.

---

## Appendix — Quick test checklist for manual testers
- [ ] Open site and dismiss cookie banner.
- [ ] Search `Royal Canine German Shepherd Adult food` and confirm results.
- [ ] Open `German Shepherd Adult Dog Food 11kg` and add to cart.
- [ ] Navigate Dog → Dog treats → Dog dental treats.
- [ ] Confirm 8 result tiles are visible.
- [ ] Add `Canine Dental Dog Treats Original Large` to cart.
- [ ] Open cart and confirm 2 items are present.


---

File saved: `tests/testplan/ui-test-plan-generated.md`
