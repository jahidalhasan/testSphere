# Sample Bug Reports – TestSphere Store (Simulated Training Bugs)

All bug reports below are labeled as "Simulated Training Bug" to distinguish them from verified application defects. These controlled defects demonstrate bug reporting workflows.

---

## Bug Report 1: STB-001 – Coupon Discount Not Applied
- **Title**: Coupon discount not applied correctly on checkout
- **Description**: WELCOME10 (10% off) discount not subtracted from order total
- **Environment**: Chromium, Windows 11, TestSphere v1.0.0
- **Preconditions**: Cart total >= $100, coupon WELCOME10 entered at checkout
- **Steps to Reproduce**: 1. Add items totaling $120, 2. Checkout, 3. Enter WELCOME10, 4. Observe total
- **Expected**: Total = $108.00 (120 - 10%)
- **Actual**: Total = $120.00 (discount not applied)
- **Severity**: Medium | **Priority**: High | **Status**: Open (Training Bug)
- **Evidence**: Placeholder — checkout API returns discount=0 in JSON

## Bug Report 2: STB-002 – Cart Quantity Beyond Stock
- **Title**: Cart allows quantity exceeding available stock
- **Description**: "+" button enables increasing quantity beyond stock limit
- **Environment**: Chromium, Windows 11, TestSphere v1.0.0
- **Preconditions**: Product with stock=1 in cart
- **Steps to Reproduce**: 1. Add product (stock=1) to cart, 2. Click "+" repeatedly, 3. Observe quantity
- **Expected**: Quantity stays at 1, "+" disabled, stock message shown
- **Actual**: Quantity increments to 2+, "+" remains enabled
- **Severity**: Medium | **Priority**: Medium | **Status**: Open (Training Bug)
- **Evidence**: Placeholder — qty can be set to 2 when stock=1

## Bug Report 3: STB-003 – Admin URL Access Bypass
- **Title**: Customer can access admin dashboard via direct URL
- **Description**: Navigating to /admin/dashboard as customer loads admin page without 403
- **Environment**: Chromium, Windows 11, TestSphere v1.0.0
- **Preconditions**: Customer logged in
- **Steps to Reproduce**: 1. Login as customer, 2. Go to /admin/dashboard, 3. Observe page loads
- **Expected**: 403 Forbidden redirect
- **Actual**: Admin dashboard loads fully
- **Severity**: High | **Priority**: Critical | **Status**: Open (Training Bug)
- **Evidence**: Placeholder — 200 response on /admin/dashboard for customer session

## Bug Report 4: STB-004 – Search Case Sensitivity
- **Title**: Product search is case-sensitive
- **Description**: "headphones" returns no results; "Headphones" returns products
- **Environment**: Chromium, Windows 11, TestSphere v1.0.0
- **Preconditions**: Products exist with mixed-case names
- **Steps to Reproduce**: 1. Ensure product "Wireless Headphones" exists, 2. Search "headphones" (lowercase), 3. Observe no results, 4. Search "Headphones", 5. Observe results
- **Expected**: Both cases return products (case-insensitive)
- **Actual**: Only exact case match returns products
- **Severity**: Low | **Priority**: Low | **Status**: Open (Training Bug)
- **Evidence**: Placeholder — search results differ by case

---

**Defect Classification**: All above bugs are labeled "Simulated Training Bug" — intentionally documented for QA demonstration purposes. The identified code issues will be resolved in subsequent development iterations.
