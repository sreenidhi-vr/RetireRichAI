# RetireRich ChatGPT Actions API - Phase 1

## Overview

This document describes the new ChatGPT Actions API surface added to the RetireRich Backend API. These endpoints are specifically designed for integration with ChatGPT Actions, providing a clean, versioned API for retirement planning calculations.

## Base URL

```
/v1/rr
```

All endpoints under this path require API key authentication and follow a standard response envelope format.

## Security

### API Key Authentication

All `/v1/rr/*` endpoints require API key authentication via the `x-api-key` header.

**Environment Variable:**
```bash
RETIRERICH_API_KEY=your-secret-api-key-here
```

**Request Header:**
```
x-api-key: your-secret-api-key-here
```

### PII Protection

The API automatically detects and strips Personally Identifiable Information (PII) from requests:
- PAN (Permanent Account Number)
- Aadhaar number
- Email addresses
- Phone numbers
- Bank account numbers
- IFSC codes
- Addresses
- Date of birth

When PII is detected, it is stripped from the request and a warning is added to the response.

## Safety Gates

### Age Gate
- **Allowed:** Ages 18-60 (inclusive)
- **Response:** `status: DENIED` with appropriate message if outside range

### Currency Gate
- **Allowed:** INR (Indian Rupees) only
- **Response:** `status: DENIED` if currency is not INR

## Response Envelope

All endpoints return a standard response envelope:

```json
{
  "status": "OK | NEEDS_INPUT | DENIED | UPGRADE_REQUIRED | ERROR",
  "missingFields": [],
  "messages": [],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {}
}
```

### Status Values

- **OK**: Request processed successfully
- **NEEDS_INPUT**: Required fields are missing
- **DENIED**: Request denied (age/currency restrictions, business logic)
- **UPGRADE_REQUIRED**: Feature requires subscription upgrade (future use)
- **ERROR**: Server error occurred

## Endpoints

### 1. Health Check

Check service health and uptime.

**Endpoint:** `GET /v1/rr/health`

**curl Example:**
```bash
curl -X GET http://localhost:37836/v1/rr/health \
  -H "x-api-key: your-secret-api-key-here"
```

**Response:**
```json
{
  "status": "OK",
  "missingFields": [],
  "messages": [],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {
    "service": "RetireRich Actions API",
    "version": "1.0.0",
    "uptime": 3600,
    "timestamp": "2026-02-11T13:00:00.000Z"
  }
}
```

---

### 2. Eligibility Check

Validate user eligibility based on age and currency.

**Endpoint:** `POST /v1/rr/eligibility/check`

**Required Fields:**
- `age` (integer): User's current age
- `currency` (string): Currency code (must be "INR")

**curl Example - Eligible User:**
```bash
curl -X POST http://localhost:37836/v1/rr/eligibility/check \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 35,
    "currency": "INR"
  }'
```

**Response:**
```json
{
  "status": "OK",
  "missingFields": [],
  "messages": [],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {
    "eligible": true,
    "age": 35,
    "currency": "INR",
    "message": "You are eligible to use the RetireRich retirement planning service."
  }
}
```

**curl Example - Age Out of Range:**
```bash
curl -X POST http://localhost:37836/v1/rr/eligibility/check \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 65,
    "currency": "INR"
  }'
```

**Response:**
```json
{
  "status": "DENIED",
  "missingFields": [],
  "messages": [
    "Service is available for ages 18-60 only. Your age (65) is outside this range."
  ],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {}
}
```

**curl Example - Wrong Currency:**
```bash
curl -X POST http://localhost:37836/v1/rr/eligibility/check \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 35,
    "currency": "USD"
  }'
```

**Response:**
```json
{
  "status": "DENIED",
  "missingFields": [],
  "messages": [
    "Only INR currency is supported at this time. Please use INR for calculations."
  ],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {}
}
```

---

### 3. Retirement Projection

Calculate retirement corpus projections based on user inputs.

**Endpoint:** `POST /v1/rr/retirement/projection`

**Required Fields:**
- `age` (integer): Current age (18-60)
- `retirementAge` (integer): Planned retirement age
- `monthlyExpensesINR` (number): Current monthly expenses in INR
- `currency` (string): Must be "INR"

**Optional Fields:**
- `currentCorpusINR` (number): Current retirement savings (default: 0)
- `monthlyContributionINR` (number): Monthly contribution (default: 0)
- `inflationPct` (number): Expected inflation rate % (default: 6)
- `preRetReturnPct` (number): Pre-retirement return rate % (default: 10)
- `postRetReturnPct` (number): Post-retirement return rate % (default: 7)
- `lifeExpectancyAge` (integer): Expected life expectancy (default: 85)

**curl Example:**
```bash
curl -X POST http://localhost:37836/v1/rr/retirement/projection \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 35,
    "retirementAge": 60,
    "monthlyExpensesINR": 50000,
    "currency": "INR",
    "currentCorpusINR": 500000,
    "monthlyContributionINR": 15000,
    "inflationPct": 6,
    "preRetReturnPct": 10,
    "postRetReturnPct": 7,
    "lifeExpectancyAge": 85
  }'
```

**Response:**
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
      "monthlyContributionINR": 15000
    },
    "projection": {
      "yearsToRetirement": 25,
      "retirementYears": 25,
      "futureMonthlyExpenseINR": 214642,
      "annualExpenseAtRetirementINR": 2575704,
      "totalRetirementCorpusNeededINR": 35420189,
      "corpusFromCurrentInvestmentsINR": 5417331,
      "corpusFromMonthlyContributionsINR": 19858935,
      "totalCorpusAtRetirementINR": 25276266,
      "shortfallINR": 10143923,
      "surplusINR": 0,
      "readinessPercentage": 71.36
    },
    "assumptions": {
      "inflationPct": 6,
      "preRetReturnPct": 10,
      "postRetReturnPct": 7
    }
  }
}
```

**curl Example - Missing Fields:**
```bash
curl -X POST http://localhost:37836/v1/rr/retirement/projection \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 35,
    "currency": "INR"
  }'
```

**Response:**
```json
{
  "status": "NEEDS_INPUT",
  "missingFields": ["retirementAge", "monthlyExpensesINR"],
  "messages": [
    "Required fields are missing. Please provide the missing information."
  ],
  "warnings": [],
  "disclaimer": "Educational estimate (India/INR). Not investment advice. Consult a SEBI-registered adviser for personalized advice.",
  "data": {}
}
```

---

### 4. Retirement Optimization

Calculate the monthly investment needed to reach a target retirement corpus.

**Endpoint:** `POST /v1/rr/retirement/optimize`

**Required Fields:**
- `age` (integer): Current age (18-60)
- `retirementAge` (integer): Planned retirement age
- `monthlyExpensesINR` (number): Current monthly expenses in INR
- `targetCorpusINR` (number): Target retirement corpus in INR
- `currency` (string): Must be "INR"

**Optional Fields:**
- `currentCorpusINR` (number): Current retirement savings (default: 0)
- `inflationPct` (number): Expected inflation rate % (default: 6)
- `preRetReturnPct` (number): Pre-retirement return rate % (default: 10)

**curl Example:**
```bash
curl -X POST http://localhost:37836/v1/rr/retirement/optimize \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 35,
    "retirementAge": 60,
    "monthlyExpensesINR": 50000,
    "targetCorpusINR": 30000000,
    "currency": "INR",
    "currentCorpusINR": 500000,
    "inflationPct": 6,
    "preRetReturnPct": 10
  }'
```

**Response:**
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
      "targetCorpusINR": 30000000,
      "currentCorpusINR": 500000
    },
    "optimization": {
      "yearsToRetirement": 25,
      "futureValueOfCurrentCorpusINR": 5417331,
      "remainingCorpusNeededINR": 24582669,
      "monthlyInvestmentNeededINR": 18548,
      "investmentOptionsAtDifferentReturns": [
        {
          "returnRatePct": 8,
          "monthlyInvestmentNeededINR": 25836
        },
        {
          "returnRatePct": 10,
          "monthlyInvestmentNeededINR": 18548
        },
        {
          "returnRatePct": 12,
          "monthlyInvestmentNeededINR": 13261
        },
        {
          "returnRatePct": 14,
          "monthlyInvestmentNeededINR": 9360
        }
      ]
    },
    "assumptions": {
      "inflationPct": 6,
      "preRetReturnPct": 10
    }
  }
}
```

---

## Setup and Installation

### 1. Install Dependencies

```bash
cd microservices
npm install
```

This will install the new `zod` dependency for schema validation.

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and set the API key:

```bash
cp .env.example .env
```

Edit `.env` and set:
```
RETIRERICH_API_KEY=your-strong-secret-key-here
```

### 3. Run the Server

**Development Mode:**
```bash
npm run dev
```

**Production Build:**
```bash
npm run build
npm start
```

The server will start on port 37836 (or the PORT specified in .env).

---

## Running Tests

Run all tests:
```bash
npm test
```

Run only RR Actions tests:
```bash
npm test -- rrActions.test.js
```

### Test Coverage

The test suite includes:
- ✅ Authentication tests (401 for missing/invalid API key)
- ✅ Age gate tests (17 → DENIED, 61 → DENIED, 18-60 → OK)
- ✅ Currency gate tests (USD → DENIED, INR → OK)
- ✅ Missing field validation (NEEDS_INPUT status)
- ✅ PII sanitization tests (pan, aadhaar, email, phone)
- ✅ Projection calculations
- ✅ Optimization calculations
- ✅ Response envelope structure

---

## OpenAPI Specification

The OpenAPI specification for the ChatGPT Actions API is available at:

```
microservices/swagger/openapi-rr-actions.yaml
```

You can view this specification in:
- Swagger UI
- Postman
- Any OpenAPI-compatible tool

---

## Architecture

### Folder Structure

```
microservices/
├── node_microservice/
│   └── rr_actions/
│       ├── controllers/
│       │   └── rrController.js       # Business logic
│       ├── middleware/
│       │   ├── rrAuth.js             # API key authentication
│       │   └── rrSanitize.js         # PII sanitization
│       ├── routes/
│       │   └── rrRoutes.js           # Route definitions
│       ├── schemas/
│       │   └── rrSchemas.js          # Zod validation schemas
│       └── utils/
│           └── rrResponse.js         # Response envelope utilities
├── swagger/
│   └── openapi-rr-actions.yaml       # OpenAPI specification
└── test/
    └── rrActions.test.js             # Jest tests
```

### Design Principles

1. **Non-Breaking Changes**: All existing routes remain unchanged
2. **Versioned API**: `/v1/rr` prefix for future versioning
3. **Standard Response Format**: Consistent envelope across all endpoints
4. **Safety First**: Age/currency gates prevent invalid requests
5. **Privacy by Design**: Automatic PII detection and removal
6. **Deterministic**: All calculations done server-side, no client-side computation

---

## Example Workflow

### 1. Check Eligibility
```bash
curl -X POST http://localhost:37836/v1/rr/eligibility/check \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{"age": 35, "currency": "INR"}'
```

### 2. Get Retirement Projection
```bash
curl -X POST http://localhost:37836/v1/rr/retirement/projection \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 35,
    "retirementAge": 60,
    "monthlyExpensesINR": 50000,
    "currency": "INR",
    "currentCorpusINR": 500000,
    "monthlyContributionINR": 15000
  }'
```

### 3. Optimize Investment Strategy
```bash
curl -X POST http://localhost:37836/v1/rr/retirement/optimize \
  -H "x-api-key: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 35,
    "retirementAge": 60,
    "monthlyExpensesINR": 50000,
    "targetCorpusINR": 30000000,
    "currency": "INR",
    "currentCorpusINR": 500000
  }'
```

---

## Error Handling

### 401 Unauthorized
Missing or invalid API key:
```json
{
  "status": "DENIED",
  "messages": ["Unauthorized: API key is required. Please provide x-api-key header."]
}
```

### 400 Bad Request
Invalid JSON or schema validation failure:
```json
{
  "status": "ERROR",
  "messages": ["Invalid request format. Please check your input."]
}
```

### 500 Internal Server Error
Server error during processing:
```json
{
  "status": "ERROR",
  "messages": ["Retirement projection calculation failed."]
}
```

---

## Future Enhancements (Not in Phase 1)

- Database integration (Prisma) for storing calculations
- User authentication and session management
- Advanced goal-based planning
- Multiple currency support
- Tax optimization calculations
- Estate planning features

---

## Support

For API support or issues, please contact the development team or create an issue in the project repository.

---

## License

Copyright © 2026 RetireRich. All rights reserved.
