# Calculator Integration into ChatGPT Actions API

**Date:** 2026-02-12  
**Purpose:** Integrate Simple and Advanced Retirement Calculators into ChatGPT Actions API

## Summary

Successfully integrated the existing simple and advanced retirement calculators into the ChatGPT Actions API (`/v1/rr/*`). These calculators now benefit from the Actions API's robust middleware stack including API key authentication, PII sanitization, structured logging, and CORS handling.

## Changes Made

### 1. Updated Routes (`rrRoutes.js`)
**File:** `node_microservice/rr_actions/routes/rrRoutes.js`

**Changes:**
- Added import for `retirementCalculatorController`
- Added three new routes under `/v1/rr/calculators`:
  - `POST /v1/rr/calculators/simple` - Simple retirement calculator
  - `POST /v1/rr/calculators/advanced` - Advanced retirement calculator  
  - `GET /v1/rr/calculators/info` - Calculator information and features

**Middleware Applied:**
All calculator endpoints inherit the full RR Actions middleware stack:
1. ✅ `addCorrelationId` - Request tracing with correlation IDs
2. ✅ `strictRRCors` - Strict CORS policy for Actions API
3. ✅ `structuredLogging` - Structured request/response logging
4. ✅ `verifyRRApiKey` - API key authentication (`x-api-key` header)
5. ✅ `sanitizePII` - Automatic PII data stripping

### 2. Updated OpenAPI Specification (`openapi-rr-actions.yaml`)
**File:** `swagger/openapi-rr-actions.yaml`

**Added Endpoints:**

#### `/calculators/simple`
- **Method:** POST
- **Description:** Basic retirement calculator with flat input structure
- **Required Fields:** `age`, `retirementAge`, `monthlyExpenses`
- **Optional Fields:** `lifeExpectancy`, `currentCorpus`, `monthlyContribution`, `inflationRate`, `preRetirementReturn`, `postRetirementReturn`, `currency`
- **Features:**
  - Basic retirement corpus calculation
  - Inflation-adjusted expenses
  - SIP contribution projection
  - Shortfall/surplus analysis
  - Investment recommendations

#### `/calculators/advanced`
- **Method:** POST
- **Description:** Comprehensive calculator with complex data inputs
- **Required Fields:** `personalDetails`, `monthlyExpenses`
- **Optional Fields:** `investments[]`, `dependents[]`, `goals[]`, `inflationRate`, `lifeExpectancy`, `currency`
- **Features:**
  - Multiple investment types (Mutual Funds, FD, Gold, Stocks, Bonds, PPF, NPS, EPF, Real Estate)
  - Dependent management with expense tracking
  - Future goals with inflation compounding (10% annual)
  - Investment diversification analysis
  - Risk factor assessment
  - Detailed category-based recommendations
  - Year-on-year expense breakdown

**Supported Investment Types:**
- `mutual_fund`, `fixed_deposit`, `gold`, `stocks`, `bonds`, `ppf`, `nps`, `epf`, `real_estate`, `other`

**Supported Goal Categories:**
- `education`, `wedding`, `property`, `vehicle`, `travel`, `healthcare`, `business`, `other`

**Supported Dependent Relationships:**
- `spouse`, `child`, `parent`, `in_law`, `sibling`, `other`

#### `/calculators/info`
- **Method:** GET
- **Description:** Returns calculator information, features, and supported parameters
- **Use Case:** Understanding which calculator to use and what data is required

**Added Tag:**
- `Calculators` - Simple and advanced retirement calculators with comprehensive features

### 3. Route Mounting Verification (`app.js`)
**File:** `app.js`

**Current Mounting:**
```javascript
// Mount ChatGPT Actions API routes (includes new calculator endpoints)
app.use('/v1/rr', rrRoutes);

// Mount Retirement Calculator routes (backward compatibility)
app.use('/api/v1/rr/retirement', retirementCalculatorRoutes);
```

**Status:** ✅ No changes needed - proper mounting already in place

## API Endpoint Comparison

### ChatGPT Actions API (NEW Integration)
| Endpoint | Path | Auth |
|----------|------|------|
| Simple Calculator | `/v1/rr/calculators/simple` | API Key |
| Advanced Calculator | `/v1/rr/calculators/advanced` | API Key |
| Calculator Info | `/v1/rr/calculators/info` | API Key |

### Backward Compatible Routes (Existing)
| Endpoint | Path | Auth |
|----------|------|------|
| Simple Calculator | `/api/v1/rr/retirement/simple` | TBD |
| Advanced Calculator | `/api/v1/rr/retirement/advanced` | TBD |
| Calculator Info | `/api/v1/rr/retirement/info` | TBD |
| Health Check | `/api/v1/rr/retirement/health` | TBD |

## Key Differences

### ChatGPT Actions API vs Legacy Routes

| Feature | ChatGPT Actions (`/v1/rr/*`) | Legacy (`/api/retirement/*`) |
|---------|------------------------------|------------------------------|
| **Authentication** | API Key (`x-api-key` header) | Session-based (authMiddleware) |
| **Response Format** | Structured envelope with status codes | Standard JSON |
| **PII Handling** | Automatic sanitization | No sanitization |
| **Request Tracing** | Correlation IDs | None |
| **CORS Policy** | Strict Actions API CORS | Generic CORS |
| **Logging** | Structured logging | Standard logging |
| **OpenAPI Spec** | `openapi-rr-actions.yaml` | `swagger.json` |

## Benefits

1. **Unified API Surface**: All ChatGPT-related endpoints now under `/v1/rr/*`
2. **Enhanced Security**: API key authentication + PII sanitization
3. **Better Observability**: Correlation IDs and structured logging
4. **Consistent Experience**: Same middleware stack as other Actions endpoints
5. **Backward Compatibility**: Existing routes remain unchanged
6. **Complete Documentation**: OpenAPI spec with detailed examples

## Usage Example

### Simple Calculator
```bash
curl -X POST https://api.retirerich.com/v1/rr/calculators/simple \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 35,
    "retirementAge": 60,
    "monthlyExpenses": 50000,
    "currentCorpus": 500000,
    "monthlyContribution": 15000,
    "inflationRate": 6,
    "preRetirementReturn": 10,
    "postRetirementReturn": 7
  }'
```

### Advanced Calculator
```bash
curl -X POST https://api.retirerich.com/v1/rr/calculators/advanced \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "personalDetails": {
      "age": 35,
      "retirementAge": 60,
      "gender": "male"
    },
    "investments": [
      {
        "type": "mutual_fund",
        "name": "HDFC Balanced Advantage",
        "currentValue": 500000,
        "returnRate": 12,
        "isLiquid": true
      }
    ],
    "dependents": [
      {
        "relationship": "spouse",
        "age": 33,
        "gender": "female",
        "annualExpense": 100000
      }
    ],
    "goals": [
      {
        "name": "Child education",
        "category": "education",
        "targetYear": 2035,
        "currentAmount": 2000000
      }
    ],
    "monthlyExpenses": 50000,
    "inflationRate": 6
  }'
```

## Testing

### Test Files
- ✅ `test/retirementCalculators.test.js` - Existing calculator tests
- ✅ `test/rrActions.test.js` - RR Actions API tests

### Test Coverage
The calculators maintain their existing test coverage:
- Simple calculator validation tests
- Advanced calculator with investments/dependents/goals
- PII warning detection
- Edge cases and error handling

## Next Steps

### For ChatGPT Integration:
1. Configure ChatGPT Actions with the `openapi-rr-actions.yaml` specification
2. Set authentication type to "API Key" with header name `x-api-key`
3. Obtain API key from administrator
4. Test endpoints using ChatGPT Actions interface

### For Developers:
1. Use `/v1/rr/calculators/info` to understand calculator capabilities
2. Implement frontend to use new ChatGPT Actions endpoints
3. Monitor structured logs with correlation IDs for debugging
4. Review PII warnings in responses

## Conclusion

✅ **Successfully integrated simple and advanced retirement calculators into ChatGPT Actions API**

The calculators are now fully integrated with:
- API key authentication for security
- Automatic PII sanitization for privacy
- Correlation IDs for request tracing
- Structured logging for observability
- Comprehensive OpenAPI documentation for ChatGPT Actions

All existing functionality remains intact, and backward-compatible routes continue to work as before.
