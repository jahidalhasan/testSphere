# Test Plan – TestSphere Store

## 1. Project Introduction
TestSphere Store is a demo e-commerce web application built with a modern full-stack TypeScript technology stack. It provides realistic features for quality testing including authentication, product browsing, search, filtering, cart management, checkout, and order history. This project serves as a complete QA portfolio demonstration covering manual testing, automation, API testing, database validation, accessibility, and CI/CD workflows.

## 2. Testing Objectives
- Validate all functional requirements of the e-commerce application
- Ensure UI consistency and responsiveness across device viewports
- Verify API correctness, authentication, and authorization
- Validate database integrity and data consistency
- Assess basic accessibility compliance
- Identify and document defects for continuous improvement
- Provide reproducible test results for portfolio demonstration

## 3. Scope of Testing
### In Scope:
- User registration and login (customer and admin roles)
- Product browsing, search, filtering, and sorting
- Shopping cart operations (add, remove, update quantity)
- Checkout process with shipping information and coupon validation
- Order creation and order history
- Admin panel operations (product management, order status updates)
- Authentication and authorization flows
- Responsive layout (mobile: 360px, tablet: 768px, desktop: 1440px)
- Basic accessibility checks (semantic HTML, labels, keyboard navigation)
- API endpoint functionality and response validation
- Database constraint validation (unique emails, foreign keys)

### Out of Scope:
- Real payment gateway integration (simulated payment only)
- Mobile application versions
- Performance/load testing
- Internationalization/l10n
- Browser compatibility beyond Chrome/Firefox/WebKit basics

## 4. Testing Approach
- **Manual Testing**: Comprehensive test case execution, bug reporting
- **Functional Testing**: API and UI functional validation
- **UI Testing**: Responsiveness, layout, element functionality
- **API Testing**: REST endpoint verification with Postman/automated assertions
- **E2E Testing**: Playwright automated browser tests
- **Integration Testing**: Database operations and backend logic
- **Regression Testing**: Critical workflow re-execution after changes

## 4. Testing Types
- Manual Functional Testing
- API Testing
- UI/UX Testing
- End-to-End Testing (Playwright)
- Regression Testing
- Negative Testing
- Database Validation
- Accessibility Testing
- Responsive Testing

## 5. Test Environment
- **Web Browser**: Chromium (default), Firefox, WebKit (where supported)
- **Operating System**: Windows 10/11 (primary), macOS, Linux
- **Backend**: Node.js v20+ with Express, TypeScript, SQL.js (in-memory SQLite)
- **Frontend**: React v18, TypeScript, Vite, Tailwind CSS, Radix UI components
- **API Testing**: Postman, Playwright fetch/API assertions
- **Database Validation**: SQL queries via sql.js, database reset scripts
- **Automation**: Playwright Test Framework with TypeScript, Page Object Model
- **CI/CD**: GitHub Actions (workflow under development)

## 6. Test Data
- **Seed Data**: 23 products across 5 categories, 3 users (2 customers, 1 admin), 3 coupons
- **Demo Accounts**:
  - Customer: customer@testSphere.local / CustomerPass123!
  - Admin: admin@testSphere.local / AdminPass123!
  - Additional: customer@testSphere.local / Jane Doe account
- **All passwords are development-only and must never be used in production**

## 7. Entry Criteria
- Backend server running on http://localhost:5000
- Frontend development server running on http://localhost:5173
- Database initialized and seeded
- All API endpoints operational
- Node.js environment validated
- Browser with modern JS support

## 7. Exit Criteria
- All critical test cases executed with documented results
- No blocking defects unresolved for release
- Manual test report generated with pass/fail percentages
- Playwright E2E test suite runs without uncaught failures
- Postman collection verified and importable
- Requirement Traceability Matrix completed
- Known limitations documented

## 8. Roles and Responsibilities
- **QA Engineer**: Execute manual test cases, write bug reports, maintain test documentation, create automation tests
- **Developer**: Fix defects, update test data, assist with reproduction steps
- **Project Lead**: prioritize testing efforts, review test coverage, approve release criteria

## 9. Risks and Mitigation
- **Risk**: Duplicate defects across test cases
  - **Mitigation**: Use Requirement Traceability Matrix (RTM) to ensure each requirement has unique test coverage
- **Risk**: Test data contamination
  - **Mitigation**: Use isolated test environment; reset database after each test session with `tsx src/database/reset.ts`
- **Risk**: Missing edge cases
  - **Mitigation**: Include boundary values, negative inputs, and empty states in test suites
- **Risk**: Frontend/backend version mismatch
  - **Mitigation**: Run `npm.cmd install` and typecheck before testing; use `.env.example` for config

## 10. Deliverables
- Test Plan (this document)
- Test Scenarios (covering all major features)
- 100+ Manual Test Cases (positive, negative, boundary, edge-case)
- Bug Report Samples (labeled verified/simulated)
- Requirement Traceability Matrix (CSV)
- Test Execution Report (with pass/fail percentages)
- Playwright Automation Reports (HTML/JSON/JUnit)
- Postman Collection with test scripts
- GitHub Actions CI/CD Workflow documentation
- Accessibility and Responsive Testing Checklists
- Known Limitations document
