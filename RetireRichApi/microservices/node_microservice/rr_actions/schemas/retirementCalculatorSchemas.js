// retirementCalculatorSchemas.js - Zod schemas for both Simple and Advanced Retirement Calculators
const { z } = require('zod');

/**
 * Schema for Simple Retirement Calculator Request
 * This is a flat structure with basic inputs only
 */
const simpleRetirementSchema = z.object({
  age: z.number().int().min(18).max(80)
    .describe('Current age of the user'),
  retirementAge: z.number().int().min(40).max(90)
    .describe('Planned retirement age'),
  lifeExpectancy: z.number().int().min(60).max(120).optional().default(85)
    .describe('Expected life expectancy age'),
  monthlyExpenses: z.number().positive()
    .describe('Current monthly expenses'),
  currentCorpus: z.number().nonnegative().optional().default(0)
    .describe('Current retirement corpus/savings'),
  monthlyContribution: z.number().nonnegative().optional().default(0)
    .describe('Monthly contribution towards retirement (SIP)'),
  inflationRate: z.number().min(0).max(20).optional().default(6)
    .describe('Expected annual inflation rate in percentage'),
  preRetirementReturn: z.number().min(0).max(30).optional().default(10)
    .describe('Expected return on investments before retirement in percentage'),
  postRetirementReturn: z.number().min(0).max(20).optional().default(7)
    .describe('Expected return on investments after retirement in percentage'),
  currency: z.string().optional().default('INR')
    .describe('Currency code (INR, USD, etc.)')
}).refine(data => data.age < data.retirementAge, {
  message: 'Age must be less than retirement age'
}).refine(data => data.retirementAge < data.lifeExpectancy, {
  message: 'Retirement age must be less than life expectancy'
});

/**
 * Schema for Personal Details in Advanced Calculator (without PII)
 */
const personalDetailsSchema = z.object({
  age: z.number().int().min(18).max(80)
    .describe('Current age'),
  retirementAge: z.number().int().min(40).max(90)
    .describe('Planned retirement age'),
  gender: z.enum(['male', 'female', 'other', 'not_specified']).optional()
    .describe('Gender (optional, for insurance calculations)')
});

/**
 * Schema for Investment Object
 */
const investmentSchema = z.object({
  type: z.enum(['mutual_fund', 'fixed_deposit', 'gold', 'stocks', 'bonds', 'ppf', 'nps', 'epf', 'real_estate', 'other'])
    .describe('Type of investment'),
  name: z.string().min(1).max(200).optional()
    .describe('Name/description of the investment'),
  currentValue: z.number().nonnegative()
    .describe('Current value of the investment'),
  returnRate: z.number().min(-100).max(100).optional().default(10)
    .describe('Expected annual return rate in percentage'),
  isLiquid: z.boolean().optional().default(true)
    .describe('Whether the investment is liquid (can be easily converted to cash)')
});

/**
 * Schema for Dependent Object
 */
const dependentSchema = z.object({
  relationship: z.enum(['spouse', 'child', 'parent', 'in_law', 'sibling', 'other'])
    .describe('Relationship to the user'),
  age: z.number().int().min(0).max(120)
    .describe('Current age of the dependent'),
  gender: z.enum(['male', 'female', 'other']).optional()
    .describe('Gender of the dependent'),
  annualExpense: z.number().nonnegative().optional().default(0)
    .describe('Annual expense for this dependent')
});

/**
 * Schema for Goal Object
 */
const goalSchema = z.object({
  name: z.string().min(1).max(200)
    .describe('Name of the goal'),
  category: z.enum(['education', 'wedding', 'property', 'vehicle', 'travel', 'healthcare', 'business', 'other']).optional().default('other')
    .describe('Category of the goal'),
  targetYear: z.number().int().min(new Date().getFullYear())
    .describe('Year when this goal needs to be achieved'),
  currentAmount: z.number().positive()
    .describe('Estimated amount needed in today\'s terms')
});

/**
 * Schema for Advanced Retirement Calculator Request
 * This has complex inputs including investments, dependents, and goals
 */
const advancedRetirementSchema = z.object({
  personalDetails: personalDetailsSchema
    .describe('Personal details without PII'),
  investments: z.array(investmentSchema).optional().default([])
    .describe('Array of all current investments'),
  dependents: z.array(dependentSchema).optional().default([])
    .describe('Array of dependents with their details'),
  goals: z.array(goalSchema).optional().default([])
    .describe('Array of future financial goals'),
  monthlyExpenses: z.number().positive()
    .describe('Current monthly expenses'),
  inflationRate: z.number().min(0).max(20).optional()
    .describe('Expected annual inflation rate in percentage (optional, defaults from DB)'),
  lifeExpectancy: z.number().int().min(60).max(120).optional()
    .describe('Expected life expectancy age (optional, defaults from DB)'),
  currency: z.string().optional().default('INR')
    .describe('Currency code (INR, USD, etc.)')
}).refine(data => data.personalDetails.age < data.personalDetails.retirementAge, {
  message: 'Age must be less than retirement age'
});

/**
 * Validates simple retirement calculator request
 * @param {object} data - Request data
 * @returns {object} Validation result { success: boolean, data?: object, error?: object }
 */
function validateSimpleRetirement(data) {
  return simpleRetirementSchema.safeParse(data);
}

/**
 * Validates advanced retirement calculator request
 * @param {object} data - Request data
 * @returns {object} Validation result { success: boolean, data?: object, error?: object }
 */
function validateAdvancedRetirement(data) {
  return advancedRetirementSchema.safeParse(data);
}

/**
 * Validates investment object
 * @param {object} data - Investment data
 * @returns {object} Validation result
 */
function validateInvestment(data) {
  return investmentSchema.safeParse(data);
}

/**
 * Validates dependent object
 * @param {object} data - Dependent data
 * @returns {object} Validation result
 */
function validateDependent(data) {
  return dependentSchema.safeParse(data);
}

/**
 * Validates goal object
 * @param {object} data - Goal data
 * @returns {object} Validation result
 */
function validateGoal(data) {
  return goalSchema.safeParse(data);
}

module.exports = {
  simpleRetirementSchema,
  advancedRetirementSchema,
  personalDetailsSchema,
  investmentSchema,
  dependentSchema,
  goalSchema,
  validateSimpleRetirement,
  validateAdvancedRetirement,
  validateInvestment,
  validateDependent,
  validateGoal
};
