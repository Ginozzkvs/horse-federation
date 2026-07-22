# Testing Strategy

## Overview

This document outlines the testing approach for the Horse Federation Management System. Testing is implemented in three layers:

1. **Unit Tests** - Test individual services and business logic
2. **Integration Tests** - Test API endpoints and workflows
3. **End-to-End Tests** - Test complete user flows (frontend + backend)

---

## Backend Testing (Jest + TypeScript)

### Unit Tests

**Location:** `backend/__tests__/services/`

#### Horse Service Tests (`horseService.test.ts`)

Tests for core horse management business logic:

- **fetchStats()**: Verify statistics calculation for different user roles
  - ✅ Stats for FEDERATION_ADMIN include all horses
  - ✅ Stats for CLUB_USER filtered by club membership
  - ✅ All status counts (draft, submitted, under_review, approved, rejected)

- **fetchHorses()**: Verify pagination and search functionality
  - ✅ Returns paginated results (20 per page default)
  - ✅ Search by horse name
  - ✅ Search by microchip ID
  - ✅ Search by registration number
  - ✅ Respects pagination limits (limit, offset)
  - ✅ Respects role-based filtering

- **createHorseRecord()**: Verify horse creation workflow
  - ✅ Creates horse with DRAFT status
  - ✅ Sets correct initial values
  - ✅ Prevents duplicate microchip IDs
  - ✅ Generates unique IDs

- **updateHorseRecord()**: Verify horse editing constraints
  - ✅ Allows updating DRAFT horses
  - ✅ Allows updating REJECTED horses
  - ✅ Rejects updating APPROVED horses
  - ✅ Resets status to DRAFT on edit
  - ✅ Validates user ownership/permissions

- **fetchHorseById()**: Verify horse retrieval
  - ✅ Returns complete horse with relations
  - ✅ Includes club, health records, documents
  - ✅ Includes submission history

#### Auth Service Tests (`authService.test.ts`)

Tests for authentication and authorization:

- **registerUser()**: Verify user registration
  - ✅ Creates new user with hashed password
  - ✅ Prevents duplicate emails
  - ✅ Validates password strength
  - ✅ Assigns correct role based on club

- **loginUser()**: Verify user authentication
  - ✅ Accepts valid credentials
  - ✅ Rejects invalid passwords
  - ✅ Rejects non-existent users
  - ✅ Returns JWT token with user data

- **JWT Token Generation**: Verify token creation
  - ✅ Token includes user ID
  - ✅ Token includes user role
  - ✅ Token is properly signed
  - ✅ Token has correct expiration

### Integration Tests

**Location:** `backend/__tests__/integration/`

#### Horse Routes Tests (`horseRoutes.test.ts`)

Tests for complete API workflows:

**GET /api/v1/horses**
- ✅ Returns paginated list of horses
- ✅ Supports search by name/microchip/registration
- ✅ Respects pagination parameters (limit, offset)
- ✅ Returns pagination metadata
- ✅ Requires authentication (401 without token)
- ✅ Filters by club for non-admin users

**POST /api/v1/horses**
- ✅ Creates new horse in DRAFT status
- ✅ Returns created horse with ID
- ✅ Prevents duplicate microchip IDs (400)
- ✅ Validates required fields
- ✅ Requires authentication
- ✅ Restricts to club members only

**PATCH /api/v1/horses/:id**
- ✅ Updates DRAFT horses only
- ✅ Resets status to DRAFT on edit
- ✅ Validates field values
- ✅ Checks user ownership
- ✅ Returns 404 for non-existent horses

**PATCH /api/v1/horses/:id/submit**
- ✅ Submits DRAFT horses for review
- ✅ Submits REJECTED horses for resubmission
- ✅ Rejects submission of already-approved horses
- ✅ Changes status to SUBMITTED
- ✅ Creates submission record with submitter info

**PATCH /api/v1/horses/:id/review** (Admin only)
- ✅ Approves horses and generates registration number
- ✅ Rejects horses with optional notes
- ✅ Marks horses as UNDER_REVIEW
- ✅ Denies access to non-admin users (403)
- ✅ Creates submission record with reviewer info
- ✅ Prevents reviewing non-submitted horses

**GET /api/v1/horses/stats**
- ✅ Returns stats object with all status counts
- ✅ Filters stats by club for non-admin users
- ✅ Returns accurate counts
- ✅ Requires authentication

**Health Records Endpoints**
- ✅ GET /api/v1/horses/:id/health-records - List records
- ✅ POST /api/v1/horses/:id/health-records - Create record with attachment
- ✅ Validates attachment file size and type

**Document Endpoints**
- ✅ GET /api/v1/horses/:id/documents - List documents
- ✅ POST /api/v1/horses/:id/documents - Upload document with type
- ✅ Validates file type (image, PDF only)

---

## Running Tests

### Install Dependencies

```bash
cd backend
npm install
```

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Generate Coverage Report

```bash
npm run test:coverage
```

This generates a coverage report showing:
- Line coverage
- Branch coverage
- Function coverage
- Statement coverage

**Coverage targets:**
- Minimum 50% coverage for all metrics
- Focus on critical paths: authentication, horse workflow, file uploads

---

## Test Database Setup (For Integration Tests)

For full integration testing, you need a separate test database:

### 1. Create Test Database

```bash
mysql -u root -p
CREATE DATABASE horse_federation_test;
```

### 2. Set Test Environment

```bash
# Create .env.test file
DATABASE_URL="mysql://root:@localhost:3306/horse_federation_test"
JWT_SECRET="test-secret-key"
NODE_ENV="test"
```

### 3. Run Migrations

```bash
npm run prisma migrate deploy -- --skip-generate
```

### 4. Run Integration Tests

```bash
NODE_ENV=test npm run test:integration
```

---

## Test Coverage by Feature

| Feature | Unit Tests | Integration Tests | E2E Tests | Status |
|---------|-----------|-------------------|-----------|--------|
| Authentication | ✅ Complete | ✅ Planned | ⏳ Planned | Ready |
| Horse Registration | ✅ Complete | ✅ Planned | ⏳ Planned | Ready |
| Horse Submission | ✅ Complete | ✅ Planned | ⏳ Planned | Ready |
| Horse Approval | ✅ Complete | ✅ Planned | ⏳ Planned | Ready |
| Search & Pagination | ✅ Complete | ✅ Planned | ⏳ Planned | Ready |
| File Uploads | ✅ Basic | ⏳ Planned | ⏳ Planned | Ready |
| Health Records | ✅ Basic | ⏳ Planned | ⏳ Planned | Ready |
| Role Authorization | ✅ Complete | ✅ Planned | ⏳ Planned | Ready |

---

## Mock Data for Testing

### Test User Accounts

**Admin**
- Email: `admin@federation.local`
- Password: `AdminPass123!`
- Role: `FEDERATION_ADMIN`

**Club User 1**
- Email: `ali@riyadhec.sa`
- Password: `ClubPass123!`
- Role: `CLUB_USER`
- Club: Riyadh Equestrian Club

**Club User 2**
- Email: `sara@jeddahrc.sa`
- Password: `ClubPass123!`
- Role: `CLUB_USER`
- Club: Jeddah Racing Club

### Test Horses

| Name | Microchip | Status | Club |
|------|-----------|--------|------|
| Desert Storm | CHIP-001 | APPROVED | Riyadh EC |
| Golden Wind | CHIP-002 | UNDER_REVIEW | Riyadh EC |
| Black Pearl | CHIP-003 | SUBMITTED | Riyadh EC |
| Silver Moon | CHIP-004 | REJECTED | Jeddah RC |
| Thunder Strike | CHIP-005 | DRAFT | Jeddah RC |

---

## Continuous Integration (CI)

Recommended CI setup for GitHub Actions:

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: horse_federation_test
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3

    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: cd backend && npm install

      - name: Build TypeScript
        run: cd backend && npm run build

      - name: Run tests
        run: cd backend && npm test
        env:
          DATABASE_URL: mysql://root:root@localhost:3306/horse_federation_test

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          directory: ./backend/coverage
```

---

## Best Practices

### Writing Tests

1. **Use descriptive test names**: `it('should prevent duplicate microchip IDs')`
2. **Test behavior, not implementation**: Focus on what the function does, not how
3. **Mock external dependencies**: Database calls, API calls, file system
4. **Test happy path and error cases**: Valid input + edge cases + error conditions
5. **Keep tests isolated**: Each test should be independent
6. **Use beforeEach/afterEach**: Clean up state between tests

### Test Structure (AAA Pattern)

```typescript
it('should create a horse record', async () => {
  // ARRANGE: Set up test data
  const payload = { ... };
  
  // ACT: Execute the function
  const result = await createHorseRecord(payload);
  
  // ASSERT: Verify results
  expect(result.status).toBe('DRAFT');
});
```

### Mocking Best Practices

```typescript
// Mock Prisma calls
jest.mock('../../prisma/client');

// Reset mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
});

// Set specific return values
(prisma.horse.findMany as jest.Mock).mockResolvedValue([...]);
```

---

## Next Steps: E2E Testing

End-to-end tests (Cypress or Playwright) should test complete user flows:

1. **Registration Flow**: Sign up → Verify email → Create account
2. **Horse Registration**: Fill form → Save draft → Submit → Receive confirmation
3. **Admin Approval**: Review queue → Approve/reject → Notification
4. **Search Workflow**: Search horses → Filter by status → View details
5. **File Upload**: Upload documents → Verify storage → Download

E2E tests will run against a staging environment with real database and file storage.

---

## Debugging Tests

### Run single test file

```bash
npx jest horseService.test.ts
```

### Run tests matching pattern

```bash
npx jest --testNamePattern="should create a horse"
```

### Enable verbose output

```bash
npm test -- --verbose
```

### Debug in VS Code

Add to `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/backend/node_modules/.bin/jest",
  "args": ["--runInBand"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

Then press F5 to debug.

---

## Test Maintenance

- Review tests when features change
- Update mock data when schema changes
- Keep coverage above 50% (target: 70%+)
- Run tests before committing code
- Update CI/CD pipeline as needed

