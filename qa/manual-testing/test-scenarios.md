# Test Scenarios – TestSphere Store

## Authentication Scenarios
- Successful registration with valid name, email, password
- Duplicate email returns error
- Missing required fields (name, email, password)
- Invalid email format
- Password too short (< 8 chars)
- Successful login with correct credentials
- Invalid login with wrong password
- Empty field handling
- Logout functionality
- Protected route access without token (unauthorized)
- Protected route access with valid token (succeeds)

## Product Management Scenarios
- Product grid loads on homepage
- Product search returns relevant results
- Search with no results shows empty state
- Category filter (Electronics, Fashion, Home & Living, Sports & Outdoors, Books & Media)
- Sort by price (low-to-high, high-to-low)
- Sort by rating (high-to-low)
- Sort by name (A-to-Z, Z-to-A)
- Product detail page loads for valid ID
- Product detail page returns 404 for invalid ID
- Add to cart from product detail page

## Shopping Cart Scenarios
- Add product to cart
- Remove product from cart
- Increase cart quantity
- Decrease cart quantity
- Prevent quantity below 1 or above stock
- Cart totals recalculate correctly
- Empty cart state displays message
- Cart persists across page reloads
- Cannot add out-of-stock product

## Checkout Scenarios
- Successful checkout with all fields
- Coupon validation (WELCOME10, SAVE20, FIVEOFF)
- Invalid coupon error message
- Minimum purchase requirement not met
- Missing required field errors (name, email, phone, address, city, postal code)
- Invalid postal code error
- Empty cart checkout redirect
- Simulated payment confirmation

## Order Management Scenarios
- Order created successfully after checkout
- Order number generated and displayed
- Order status initially "pending"
- View order history
- View order details (items, prices, status)
- Admin can update order status
- Admin dashboard overview metrics

## Admin Panel Scenarios
- Admin login with correct credentials
- Admin login rejected with wrong credentials
- Admin cannot access customer routes (403)
- Admin product list loads
- Admin can add new product
- Admin can edit product
- Admin can delete product
- Admin dashboard shows metrics (total products, users, orders, revenue)
- Low stock products displayed on dashboard

## Responsive Layout Scenarios
- Mobile (360px): navbar transforms, product cards stack, no horizontal scroll
- Tablet (768px): 2-column product grid, appropriate navigation
- Desktop (1440px): full navigation, 4-column product grid, dashboard cards

## Error Handling Scenarios
- 404 page not found
- Form validation error messages
- Invalid input prevention
- Proper HTTP status codes

## Edge Case Scenarios
- Empty cart message and CTAs
- Out-of-stock product indicators
- Boundary quantity values
- Price and rating limits
- Special characters in product names