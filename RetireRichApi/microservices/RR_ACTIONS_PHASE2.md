# RetireRich Actions API - Phase 2 Implementation Guide

## Overview

Phase 2 adds **entitlements** and **advanced goals planning** to the RetireRich Actions API. This includes:

1. **Entitlement System**: Trial and subscription management for advanced features
2. **Goals Planning Endpoint**: Advanced retirement planning with user-defined financial goals
3. **30-Day Trial**: Automatic trial activation for new users accessing advanced features
4. **MongoDB Integration**: Persistent storage for entitlements

## What's New in Phase 2

### 1. Entitlement Management
- **Trial System**: 30-day trial for advanced features, automatically activated on first use
- **Subscription Support**: Infrastructure for subscription management
- **MongoDB Storage**: User entitlements stored in `rr_entitlements` collection

### 2. Goals Planning (Advanced Feature)
- Calculate retirement needs with user-defined financial goals
- Each goal is inflated at **10% annually** to its target year
- Goals are added to retirement corpus requirement
- Requires active trial or subscription

## MongoDB Data Model

### Collection: `rr_entitlements`

```json
{
  "userId": "usr_abc123xyz",
  "tier": "ADVANCED",
  "trialStartedAt": "2026-02-11T13:00:00.000Z",
  "trialEndsAt": "2026-03-13T13:00:00.000Z",
  "subscriptionStatus": "NONE",
  "createdAt": "2026-02-11T13:00:00.000Z",
  "updatedAt": "2026-02-11T13:00:00.000Z"
}
```

**Fields:**
- `userId` (string): Unique user identifier (opaque ID, not email/phone)
- `tier` (string): User tier - "BASIC" | "ADVANCED"
- `trialStartedAt` (date): When trial was activated
- `trialEndsAt` (date): When trial expires (30 days from start)
- `subscriptionStatus` (string): "NONE" | "ACTIVE" | "EXPIRED"
- `createdAt` (date): Document creation timestamp
- `updatedAt` (date): Last update timestamp

## New Endpoints

### 1. GET /v1/rr/entitlements/status

**Description:** Get user entitlement status (trial, subscription)

**Query Parameters:**
- `userId` (required): Unique user identifier

**Response Statuses:**
- `OK`: Entitlement status retrieved successfully
- `NEEDS_INPUT`: userId is missing
- `ERROR`: Server error

**curl Example:**

```bash
curl -X GET "http://localhost:37836/v1/rr/entitlements/status?userId=usr_abc123xyz" \
  -H "x-api-key: your-api-key-here"
```

**Response Example (New Trial):**

```json
{
  "status": "OK",
  "missingFields": [],
  "messages": [],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {
    "userId": "usr_abc123xyz",
    "tier": "ADVANCED",
    "hasAdvancedAccess": true,
    "subscriptionStatus": "NONE",
    "trialStartedAt": "2026-02-11T13:00:00.000Z",
    "trialEndsAt": "2026-03-13T13:00:00.000Z",
    "trialDaysRemaining": 30,
    "isNewTrial": true
  }
}
```

**Response Example (Existing Trial):**

```json
{
  "status": "OK",
  "missingFields": [],
  "messages": [],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {
    "userId": "usr_abc123xyz",
    "tier": "ADVANCED",
    "hasAdvancedAccess": true,
    "subscriptionStatus": "NONE",
    "trialStartedAt": "2026-02-01T13:00:00.000Z",
    "trialEndsAt": "2026-03-03T13:00:00.000Z",
    "trialDaysRemaining": 10
  }
}
```

---

### 2. POST /v1/rr/goals/plan

**Description:** Advanced goals planning with retirement projection (requires trial or subscription)

**⚠️ ADVANCED FEATURE**: Requires active trial or subscription. First-time users automatically get a 30-day trial.

**Request Body:**

```json
{
  "userId": "usr_abc123xyz",
  "age": 35,
  "retirementAge": 60,
  "monthlyExpensesINR": 50000,
  "currency": "INR",
  "currentCorpusINR": 500000,
  "monthlyContributionINR": 15000,
  "inflationPct": 6,
  "preRetReturnPct": 10,
  "postRetReturnPct": 7,
  "lifeExpectancyAge": 85,
  "goals": [
    {
      "name": "Child's education",
      "amountTodayINR": 2000000,
      "targetYear": 2035
    },
    {
      "name": "House down payment",
      "amountTodayINR": 3000000,
      "targetYear": 2030
    }
  ]
}
```

**Required Fields:**
- `userId` (string): Unique user identifier
- `age` (integer, 18-60): Current age
- `retirementAge` (integer): Planned retirement age
- `monthlyExpensesINR` (number > 0): Current monthly expenses
- `currency` (string): Must be "INR"
- `goals` (array, min 1): List of financial goals

**Optional Fields:**
- `currentCorpusINR` (number >= 0, default: 0): Current savings
- `monthlyContributionINR` (number >= 0, default: 0): Monthly investment
- `inflationPct` (number 0-100, default: 6): Inflation rate
- `preRetReturnPct` (number 0-100, default: 10): Pre-retirement return rate
- `postRetReturnPct` (number 0-100, default: 7): Post-retirement return rate
- `lifeExpectancyAge` (integer, default: 85): Life expectancy

**Goal Object:**
- `name` (string, 1-200 chars): Goal description
- `amountTodayINR` (number > 0): Goal amount in today's value
- `targetYear` (integer >= current year): Target year for the goal

**Response Statuses:**
- `OK`: Calculation successful
- `NEEDS_INPUT`: Required fields missing
- `DENIED`: Validation failed (age/currency/business rules)
- `UPGRADE_REQUIRED`: Trial expired, subscription required
- `ERROR`: Server error

**curl Example:**

```bash
curl -X POST "http://localhost:37836/v1/rr/goals/plan" \
  -H "x-api-key: your-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "usr_abc123xyz",
    "age": 35,
    "retirementAge": 60,
    "monthlyExpensesINR": 50000,
    "currency": "INR",
    "currentCorpusINR": 500000,
    "monthlyContributionINR": 15000,
    "goals": [
      {
        "name": "Child education",
        "amountTodayINR": 2000000,
        "targetYear": 2035
      },
      {
        "name": "House purchase",
        "amountTodayINR": 3000000,
        "targetYear": 2030
      }
    ]
  }'
```

**Response Example (Success - New Trial):**

```json
{
  "status": "OK",
  "missingFields": [],
  "messages": [],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {
    "inputs": {
      "currentAge": 35,
      "retirementAge": 60,
      "lifeExpectancyAge": 85,
      "monthlyExpensesINR": 50000,
      "currentCorpusINR": 500000,
      "monthlyContributionINR": 15000,
      "numberOfGoals": 2
    },
    "goals": {
      "inflatedGoals": [
        {
          "name": "Child education",
          "amountTodayINR": 2000000,
          "targetYear": 2035,
          "futureValueINR": 5187485,
          "yearsToGoal": 10
        },
        {
          "name": "House purchase",
          "amountTodayINR": 3000000,
          "targetYear": 2030,
          "futureValueINR": 4831530,
          "yearsToGoal": 5
        }
      ],
      "totalGoalsFutureValueINR": 10019015,
      "goalInflationRate": "10%"
    },
    "projection": {
      "yearsToRetirement": 25,
      "retirementYears": 25,
      "futureMonthlyExpenseINR": 214642,
      "annualExpenseAtRetirementINR": 2575704,
      "baseRetirementCorpusINR": 35420189,
      "totalGoalsAmountINR": 10019015,
      "totalRetirementCorpusNeededINR": 45439204,
      "corpusFromCurrentInvestmentsINR": 5417331,
      "corpusFromMonthlyContributionsINR": 19858935,
      "totalCorpusAtRetirementINR": 25276266,
      "shortfallINR": 20162938,
      "surplusINR": 0,
      "readinessPercentage": 55.63
    },
    "assumptions": {
      "inflationPct": 6,
      "preRetReturnPct": 10,
      "postRetReturnPct": 7,
      "goalInflationPct": 10
    },
    "simplificationNote": "Goal costs are added to required retirement corpus. Each goal is inflated at 10% annually.",
    "trialInfo": {
      "isNewTrial": true,
      "trialEndsAt": "2026-03-13T13:00:00.000Z",
      "message": "Trial activated for Goals Planning feature (30 days)."
    }
  }
}
```

**Response Example (Trial Expired):**

```json
{
  "status": "UPGRADE_REQUIRED",
  "missingFields": [],
  "messages": [
    "Trial expired. Please subscribe to continue using Goals Planning."
  ],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {
    "userId": "usr_abc123xyz",
    "trialEnded": true,
    "subscriptionRequired": true
  }
}
```

## Goals Calculation Logic

### Goal Inflation Formula

Each goal is inflated at **10% per year** to calculate its future value:

```
Future Value = Amount Today × (1.10)^(Target Year - Current Year)
```

**Example:**
- Amount Today: ₹2,000,000
- Target Year: 2035
- Current Year: 2026
- Years to Goal: 9

```
Future Value = 2,000,000 × (1.10)^9
Future Value = 2,000,000 × 2.3579
Future Value = ₹4,715,892
```

### Integration with Retirement Planning

Goals are added to the retirement corpus requirement:

```
Total Corpus Needed = Base Retirement Corpus + Sum of All Goal Future Values
```

## Safety Gates (Preserved from Phase 1)

All Phase 1 safety gates remain intact:

1. **Age Gate**: 18-60 years only
2. **Currency Gate**: INR only
3. **PII Sanitization**: Automatic removal of sensitive fields (pan, aadhaar, email, phone)
4. **Business Logic Validation**:
   - Retirement age > current age
   - Life expectancy > retirement age
   - Goal target year >= current year

## Testing

Run the test suite:

```bash
cd microservices
npm test
```

**Phase 2 Test Coverage:**
- Entitlement status endpoint (missing userId, new trial, existing trial)
- Goals planning endpoint (all validations)
- Trial creation and enforcement
- Goal inflation accuracy (10% YoY)
- Goal-corpus integration
- PII sanitization
- Age and currency gates
- UPGRADE_REQUIRED status

## Environment Variables

No new environment variables required. Uses existing MongoDB connection:

```env
DATABASE_URL=mongodb://rrDbAdmin:password@host:port/Retirerich
RETIRERICH_API_KEY=your-secret-api-key
```

## Files Added/Modified

### New Files:
1. `node_microservice/rr_actions/services/entitlementService.js` - Entitlement management
2. `node_microservice/rr_actions/services/goalsService.js` - Goals calculation logic
3. `RR_ACTIONS_PHASE2.md` - This documentation

### Modified Files:
1. `node_microservice/rr_actions/controllers/rrController.js` - Added goalsPlan and getEntitlementStatus
2. `node_microservice/rr_actions/routes/rrRoutes.js` - Added new routes
3. `node_microservice/rr_actions/schemas/rrSchemas.js` - Added goalsPlanSchema and entitlementStatusSchema
4. `node_microservice/rr_actions/utils/rrResponse.js` - Added createUpgradeRequiredResponse
5. `mongodb_microservice/config.js` - Added rrEntitlements collection
6. `swagger/openapi-rr-actions.yaml` - Added Phase 2 endpoints documentation
7. `test/rrActions.test.js` - Added comprehensive Phase 2 tests

## Sample Workflow

### 1. Check Entitlement Status

```bash
curl -X GET "http://localhost:37836/v1/rr/entitlements/status?userId=user123" \
  -H "x-api-key: your-api-key"
```

### 2. First-Time Goals Planning (Creates Trial)

```bash
curl -X POST "http://localhost:37836/v1/rr/goals/plan" \
  -H "x-api-key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "age": 30,
    "retirementAge": 60,
    "monthlyExpensesINR": 40000,
    "currency": "INR",
    "goals": [
      {
        "name": "Child education",
        "amountTodayINR": 1500000,
        "targetYear": 2035
      }
    ]
  }'
```

Response includes `trialInfo.isNewTrial: true`

### 3. Subsequent Calls (Uses Existing Trial)

Same request returns trial days remaining in response.

### 4. After Trial Expires

Returns `UPGRADE_REQUIRED` status with subscription prompt.

## MongoDB Index Recommendations

For optimal performance, create an index on userId:

```javascript
db.rr_entitlements.createIndex({ "userId": 1 }, { unique: true })
```

## API Design Principles

1. **Backward Compatibility**: Phase 1 endpoints unchanged
2. **Progressive Disclosure**: Trial automatically created on first use
3. **Clear Messaging**: Trial status and expiry clearly communicated
4. **Deterministic**: Same inputs = same outputs (10% fixed inflation)
5. **Privacy First**: PII sanitization applied to all endpoints

## Support

For issues or questions:
- Check logs: `microservices/logs/`
- Review tests: `microservices/test/rrActions.test.js`
- OpenAPI spec: `microservices/swagger/openapi-rr-actions.yaml`
