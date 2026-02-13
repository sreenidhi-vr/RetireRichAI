# Retirement Calculators API Documentation

## Overview

RetireRich provides two retirement calculators to help users plan their retirement:

1. **Simple Retirement Calculator** - Basic calculator with flat input structure
2. **Advanced Retirement Calculator** - Comprehensive calculator with complex data inputs including investments, dependents, and goals

Both calculators are available via REST API endpoints and provide detailed retirement projections with inflation adjustments.

---

## Table of Contents

- [API Endpoints](#api-endpoints)
- [Simple Retirement Calculator](#simple-retirement-calculator)
- [Advanced Retirement Calculator](#advanced-retirement-calculator)
- [Examples](#examples)
- [Error Handling](#error-handling)
- [Best Practices](#best-practices)

---

## API Endpoints

### Health Check
```
GET /api/v1/rr/retirement/health
```
Returns the health status of retirement calculators.

### Calculator Info
```
GET /api/v1/rr/retirement/info
```
Returns detailed information about available calculators, supported features, and data formats.

### Simple Calculator
```
POST /api/v1/rr/retirement/simple
```
Calculate retirement plan using basic inputs.

### Advanced Calculator
```
POST /api/v1/rr/retirement/advanced
```
Calculate retirement plan using comprehensive inputs with investments, dependents, and goals.

---

## Simple Retirement Calculator

### Description
The Simple Retirement Calculator provides a straightforward way to estimate retirement corpus requirements using basic financial information. It uses a flat input structure with minimal required fields.

### Endpoint
```
POST /api/v1/rr/retirement/simple
```

### Request Body

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `age` | number | Yes | - | Current age (18-80) |
| `retirementAge` | number | Yes | - | Planned retirement age (40-90) |
| `monthlyExpenses` | number | Yes | - | Current monthly expenses |
| `lifeExpectancy` | number | No | 85 | Expected life expectancy age |
| `currentCorpus` | number | No | 0 | Current retirement savings/corpus |
| `monthlyContribution` | number | No | 0 | Monthly SIP contribution towards retirement |
| `inflationRate` | number | No | 6 | Annual inflation rate (%) |
| `preRetirementReturn` | number | No | 10 | Expected investment returns before retirement (%) |
| `postRetirementReturn` | number | No | 7 | Expected investment returns after retirement (%) |
| `currency` | string | No | "INR" | Currency code |

### Response Structure

```json
{
  "status": "success",
  "message": "Simple retirement calculation completed successfully",
  "data": {
    "success": true,
    "currency": "INR",
    "inputs": {
      "age": 30,
      "retirementAge": 60,
      "monthlyExpenses": 50000,
      "currentCorpus": 500000,
      "monthlyContribution": 10000
    },
    "calculations": {
      "yearsToRetirement": 30,
      "retirementYears": 25,
      "monthlyExpensesAtRetirement": 287174,
      "annualExpensesAtRetirement": 3446088,
      "futureValueOfCurrentCorpus": 2867744,
      "futureValueOfContributions": 22698631,
      "totalCorpusAtRetirement": 25566375,
      "requiredRetirementCorpus": 62453821,
      "shortfall": 36887446,
      "surplus": 0,
      "readinessPercentage": 40.94,
      "readinessMessage": "You're making progress! RetireRich can help fine-tune your plan...",
      "additionalMonthlyInvestmentRequired": 15234
    },
    "yearlyBreakdown": [
      {
        "year": 1,
        "age": 60,
        "annualExpense": 3446088,
        "monthlyExpense": 287174
      }
      // ... more years
    ],
    "recommendations": [
      "Increase your monthly SIP by ₹15,234 to meet your retirement goal.",
      "Consider starting investments early to leverage the power of compounding."
    ]
  }
}
```

### Example Request

```bash
curl -X POST https://api.retirerich.com/api/v1/rr/retirement/simple \
  -H "Content-Type: application/json" \
  -d '{
    "age": 30,
    "retirementAge": 60,
    "monthlyExpenses": 50000,
    "currentCorpus": 500000,
    "monthlyContribution": 10000,
    "inflationRate": 6,
    "preRetirementReturn": 12,
    "postRetirementReturn": 7
  }'
```

---

## Advanced Retirement Calculator

### Description
The Advanced Retirement Calculator provides comprehensive retirement planning with support for:
- Multiple investment types (Mutual Funds, Fixed Deposits, Gold, Stocks, PPF, NPS, EPF, Real Estate, etc.)
- Dependent management (spouse, children, parents, in-laws)
- Future financial goals with year-on-year inflation compounding
- Risk assessment and categorized recommendations

### Endpoint
```
POST /api/v1/rr/retirement/advanced
```

### Request Body

#### Main Fields

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `personalDetails` | object | Yes | - | Personal details without PII |
| `investments` | array | No | [] | Array of investment objects |
| `dependents` | array | No | [] | Array of dependent objects |
| `goals` | array | No | [] | Array of future goal objects |
| `monthlyExpenses` | number | Yes | - | Current monthly expenses |
| `inflationRate` | number | No | DB value | Annual inflation rate (%) |
| `lifeExpectancy` | number | No | DB value | Expected life expectancy age |
| `currency` | string | No | "INR" | Currency code |

#### personalDetails Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `age` | number | Yes | Current age (18-80) |
| `retirementAge` | number | Yes | Planned retirement age (40-90) |
| `gender` | string | No | Gender: male, female, other, not_specified |

#### investments Array Objects

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `type` | string | Yes | - | Investment type (see supported types below) |
| `name` | string | No | - | Name/description of investment |
| `currentValue` | number | Yes | - | Current value of investment |
| `returnRate` | number | No | 10 | Expected annual return rate (%) |
| `isLiquid` | boolean | No | true | Whether investment is liquid |

**Supported Investment Types:**
- `mutual_fund` - Mutual Funds
- `fixed_deposit` - Fixed Deposits
- `gold` - Gold investments
- `stocks` - Stock market investments
- `bonds` - Bonds
- `ppf` - Public Provident Fund
- `nps` - National Pension Scheme
- `epf` - Employee Provident Fund
- `real_estate` - Real Estate
- `other` - Other investments

#### dependents Array Objects

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `relationship` | string | Yes | - | Relationship type (see supported types below) |
| `age` | number | Yes | - | Current age of dependent |
| `gender` | string | No | - | Gender: male, female, other |
| `annualExpense` | number | No | 0 | Annual expense for this dependent |

**Supported Relationship Types:**
- `spouse` - Spouse/Partner
- `child` - Child
- `parent` - Parent
- `in_law` - In-laws
- `sibling` - Sibling
- `other` - Other dependents

#### goals Array Objects

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | string | Yes | - | Name of the goal |
| `category` | string | No | "other" | Goal category (see supported categories below) |
| `targetYear` | number | Yes | - | Year when goal needs to be achieved |
| `currentAmount` | number | Yes | - | Estimated amount needed in today's terms |

**Supported Goal Categories:**
- `education` - Child's education
- `wedding` - Wedding expenses
- `property` - Property purchase
- `vehicle` - Vehicle purchase
- `travel` - Travel/vacation
- `healthcare` - Healthcare expenses
- `business` - Business investment
- `other` - Other goals

### Response Structure

```json
{
  "status": "success",
  "message": "Advanced retirement calculation completed successfully",
  "data": {
    "success": true,
    "currency": "INR",
    "inputs": {
      "age": 35,
      "retirementAge": 60,
      "monthlyExpenses": 60000,
      "totalInvestments": 3,
      "totalDependents": 2,
      "totalGoals": 2
    },
    "calculations": {
      "yearsToRetirement": 25,
      "retirementYears": 25,
      "monthlyExpensesAtRetirement": 257710,
      "totalCorpusAtRetirement": 15234567,
      "requiredRetirementCorpus": 45678901,
      "totalRequiredCorpusWithGoals": 55678901,
      "shortfall": 40444334,
      "surplus": 0,
      "readinessPercentage": 27.37,
      "readinessMessage": "You're making progress!...",
      "additionalMonthlyInvestmentRequired": 25000
    },
    "investmentSummary": {
      "investments": [
        {
          "name": "Equity MF",
          "type": "mutual_fund",
          "currentValue": 1000000,
          "futureValue": 13267654,
          "returnRate": 12,
          "growth": 12267654,
          "isLiquid": true
        }
      ],
      "totalCurrentValue": 2300000,
      "totalFutureValue": 15234567,
      "avgReturnRate": 0.1087,
      "diversification": {
        "mutual_fund": {
          "count": 1,
          "currentValue": 1000000,
          "futureValue": 13267654
        }
      }
    },
    "dependentsSummary": {
      "dependents": [
        {
          "relationship": "spouse",
          "age": 33,
          "gender": "female",
          "annualExpense": 100000,
          "estimatedTotalExpenseTillRetirement": 3456789
        }
      ],
      "totalCount": 2,
      "estimatedExpenses": 6789012,
      "byRelationship": {
        "spouse": {
          "count": 1,
          "totalExpense": 3456789
        }
      }
    },
    "goalsSummary": {
      "goals": [
        {
          "name": "Child's Education",
          "category": "education",
          "targetYear": 2036,
          "yearsToGoal": 10,
          "currentAmount": 2500000,
          "inflatedAmount": 4477120,
          "inflationImpact": 1977120
        }
      ],
      "totalCount": 2,
      "totalCurrentAmount": 4500000,
      "totalInflatedAmount": 10000000,
      "byCategory": {
        "education": {
          "count": 1,
          "totalCurrentAmount": 2500000,
          "totalInflatedAmount": 4477120
        }
      }
    },
    "riskFactors": {
      "overallRiskLevel": "MEDIUM",
      "risks": [
        {
          "type": "MODERATE_SHORTFALL",
          "severity": "MEDIUM",
          "message": "Moderate corpus shortfall of 72%. Consider increasing investments."
        },
        {
          "type": "LOW_DIVERSIFICATION",
          "severity": "MEDIUM",
          "message": "Low investment diversification. Consider spreading investments..."
        }
      ],
      "totalRisks": 2
    },
    "yearlyBreakdown": [
      {
        "year": 1,
        "age": 60,
        "annualExpense": 3092520,
        "monthlyExpense": 257710
      }
    ],
    "recommendations": [
      {
        "category": "INVESTMENT",
        "priority": "HIGH",
        "message": "Increase monthly SIP by ₹25,000 to meet your retirement goal."
      },
      {
        "category": "DIVERSIFICATION",
        "priority": "MEDIUM",
        "message": "Diversify your portfolio across equity, debt, gold..."
      }
    ]
  }
}
```

### Example Request

```bash
curl -X POST https://api.retirerich.com/api/v1/rr/retirement/advanced \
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
        "name": "Equity MF Portfolio",
        "currentValue": 1000000,
        "returnRate": 12,
        "isLiquid": true
      },
      {
        "type": "ppf",
        "name": "Public Provident Fund",
        "currentValue": 500000,
        "returnRate": 7.1,
        "isLiquid": false
      },
      {
        "type": "nps",
        "name": "National Pension Scheme",
        "currentValue": 800000,
        "returnRate": 10,
        "isLiquid": false
      }
    ],
    "dependents": [
      {
        "relationship": "spouse",
        "age": 33,
        "gender": "female",
        "annualExpense": 100000
      },
      {
        "relationship": "child",
        "age": 8,
        "gender": "male",
        "annualExpense": 200000
      }
    ],
    "goals": [
      {
        "name": "Child Higher Education",
        "category": "education",
        "targetYear": 2036,
        "currentAmount": 2500000
      },
      {
        "name": "Daughter Wedding",
        "category": "wedding",
        "targetYear": 2041,
        "currentAmount": 2000000
      }
    ],
    "monthlyExpenses": 60000,
    "inflationRate": 6,
    "lifeExpectancy": 85,
    "currency": "INR"
  }'
```

---

## Error Handling

### Validation Errors (400)

```json
{
  "status": "error",
  "message": "Validation failed",
  "errors": [
    {
      "field": "age",
      "message": "Age must be less than retirement age"
    }
  ]
}
```

### Server Errors (500)

```json
{
  "status": "error",
  "message": "Failed to calculate retirement plan"
}
```

---

## Best Practices

### 1. Data Privacy
- **Never send PII (Personally Identifiable Information)** such as name, email, phone, address, PAN, Aadhar
- If PII is detected, the API will return warnings but will still process the request
- Use anonymized identifiers if needed for tracking

### 2. Input Validation
- Ensure `age < retirementAge < lifeExpectancy`
- Use realistic return rates (typically 7-15% for equity, 5-8% for debt)
- Inflation rate typically ranges from 4-8% in India

### 3. Goal Planning
- Always specify goals in today's terms (current amount)
- The calculator will automatically inflate goals based on target year
- Ensure target year is >= current year

### 4. Investment Diversification
- Include multiple investment types for better risk assessment
- Specify accurate return rates based on asset class
- Mark illiquid investments (like PPF, NPS) correctly

### 5. Dependent Management
- Include all dependents who rely on your income
- Provide realistic annual expenses for each dependent
- Consider healthcare costs for elderly dependents

### 6. Periodic Review
- Recalculate retirement plan annually
- Update after major life events (marriage, childbirth, job change)
- Adjust goals and investments as circumstances change

---

## Feature Comparison

| Feature | Simple Calculator | Advanced Calculator |
|---------|------------------|---------------------|
| Basic retirement corpus | ✅ | ✅ |
| Inflation adjustment | ✅ | ✅ |
| SIP contributions | ✅ | Via investments |
| Multiple investment types | ❌ | ✅ |
| Dependent management | ❌ | ✅ |
| Future goals with inflation | ❌ | ✅ |
| Investment diversification analysis | ❌ | ✅ |
| Risk assessment | ❌ | ✅ |
| Categorized recommendations | Limited | ✅ |
| Year-by-year breakdown | ✅ | ✅ |

---

## API Rate Limits

- **Rate Limit:** 60 requests per minute per IP
- **Payload Size:** Maximum 200KB per request

---

## Support

For API support or questions, please contact:
- Email: api-support@retirerich.com
- Documentation: https://docs.retirerich.com
- Status Page: https://status.retirerich.com

---

## Version History

### v1.0.0 (Current)
- Initial release with Simple and Advanced retirement calculators
- Support for multiple investment types
- Goal planning with inflation compounding
- Risk assessment and recommendations
- Comprehensive test coverage

---

## License

© 2026 RetireRich. All rights reserved.
