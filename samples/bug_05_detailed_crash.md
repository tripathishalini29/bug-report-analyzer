# Functional - App crashes with NullPointerException when adding a promo code on Checkout page

**Severity:** High
**Priority:** High

**Environment:**
- Browser: Chrome 124.0
- OS: macOS Sonoma 14.4
- Environment: Staging v2.4.1-rc3
- Device: Macbook Pro 14"

**Steps to Reproduce:**
1. Navigate to the shopping site and add any item to the cart.
2. Click the cart icon to open the Checkout drawer.
3. In the "Promo Code" input field, enter the code `WINTER20`.
4. Click the "Apply" button.

**Expected Result:**
The promo code should be validated, a 20% discount should be calculated and displayed, and the cart total should update.

**Actual Result:**
The page turns white. The console shows an error:
`Uncaught TypeError: Cannot read properties of null (reading 'discountPercent') at CheckoutDrawer.tsx:124`

**Logs/Attachments:**
See attached console screenshot and server trace logs.
`2026-06-01 14:10:05.123 ERROR [CheckoutService] Failed to validate promo code WINTER20: NullPointerException at com.shop.promo.PromoValidator.getDiscount(PromoValidator.java:45)`
