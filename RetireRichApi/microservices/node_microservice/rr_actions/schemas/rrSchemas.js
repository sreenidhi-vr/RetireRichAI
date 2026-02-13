// rrSchemas.js - Zod schemas for ChatGPT Actions API validation
const { z } = require('zod');

/**
 * Schema for eligibility check request
 */
const eligibilityCheckSchema = z.object({
  age: z.number().int().min(1).max(120).optional(),
  currency: z.string().optional()
});

/**
 * Schema for retirement projection request
 */
const retirementProjectionSchema = z.object({
  age: z.number().int().min(1).max(120).optional(),
  retirementAge: z.number().int().min(1).max(120).optional(),
  monthlyExpensesINR: z.number().positive().optional(),
  currency: z.string().optional(),
  currentCorpusINR: z.number().nonnegative().optional().default(0),
  monthlyContributionINR: z.number().nonnegative().optional().default(0),
  inflationPct: z.number().min(0).max(100).optional().default(6),
  preRetReturnPct: z.number().min(0).max(100).optional().default(10),
  postRetReturnPct: z.number().min(0).max(100).optional().default(7),
  lifeExpectancyAge: z.number().int().min(1).max(150).optional().default(85),
  // Monte Carlo options (optional, non-breaking)
  monteCarloEnabled: z.boolean().optional().default(false),
  simulations: z.number().int().optional().default(2000), // Clamped to 200-5000 in service
  returnModel: z.enum(['normal', 'lognormal']).optional().default('normal'),
  expectedReturn: z.number().min(0).max(100).optional(), // If not provided, uses preRetReturnPct
  volatility: z.number().optional(), // Required only if monteCarloEnabled=true (validated in controller for 0-1 range)
  seed: z.number().int().optional() // Optional seed for deterministic results
});

/**
 * Schema for retirement optimization request
 */
const retirementOptimizeSchema = z.object({
  age: z.number().int().min(1).max(120).optional(),
  retirementAge: z.number().int().min(1).max(120).optional(),
  monthlyExpensesINR: z.number().positive().optional(),
  targetCorpusINR: z.number().positive().optional(),
  currency: z.string().optional(),
  currentCorpusINR: z.number().nonnegative().optional().default(0),
  inflationPct: z.number().min(0).max(100).optional().default(6),
  preRetReturnPct: z.number().min(0).max(100).optional().default(10)
});

/**
 * Schema for individual goal
 */
const goalSchema = z.object({
  name: z.string().min(1).max(200),
  amountTodayINR: z.number().positive(),
  targetYear: z.number().int().min(new Date().getFullYear())
});

/**
 * Schema for goals planning request
 */
const goalsPlanSchema = z.object({
  userId: z.string().min(1).optional(),
  age: z.number().int().min(1).max(120).optional(),
  retirementAge: z.number().int().min(1).max(120).optional(),
  monthlyExpensesINR: z.number().positive().optional(),
  currency: z.string().optional(),
  currentCorpusINR: z.number().nonnegative().optional().default(0),
  monthlyContributionINR: z.number().nonnegative().optional().default(0),
  inflationPct: z.number().min(0).max(100).optional().default(6),
  preRetReturnPct: z.number().min(0).max(100).optional().default(10),
  postRetReturnPct: z.number().min(0).max(100).optional().default(7),
  lifeExpectancyAge: z.number().int().min(1).max(150).optional().default(85),
  goals: z.array(goalSchema).min(1).optional()
});

/**
 * Schema for entitlement status query
 */
const entitlementStatusSchema = z.object({
  userId: z.string().min(1).optional()
});

/**
 * Validates eligibility check request
 * @param {object} data - Request data
 * @returns {object} Validation result { success: boolean, data?: object, error?: object }
 */
function validateEligibilityCheck(data) {
  return eligibilityCheckSchema.safeParse(data);
}

/**
 * Validates retirement projection request
 * @param {object} data - Request data
 * @returns {object} Validation result { success: boolean, data?: object, error?: object }
 */
function validateRetirementProjection(data) {
  return retirementProjectionSchema.safeParse(data);
}

/**
 * Validates retirement optimization request
 * @param {object} data - Request data
 * @returns {object} Validation result { success: boolean, data?: object, error?: object }
 */
function validateRetirementOptimize(data) {
  return retirementOptimizeSchema.safeParse(data);
}

/**
 * Validates goals planning request
 * @param {object} data - Request data
 * @returns {object} Validation result { success: boolean, data?: object, error?: object }
 */
function validateGoalsPlan(data) {
  return goalsPlanSchema.safeParse(data);
}

/**
 * Validates entitlement status query
 * @param {object} data - Request data
 * @returns {object} Validation result { success: boolean, data?: object, error?: object }
 */
function validateEntitlementStatus(data) {
  return entitlementStatusSchema.safeParse(data);
}

module.exports = {
  eligibilityCheckSchema,
  retirementProjectionSchema,
  retirementOptimizeSchema,
  goalSchema,
  goalsPlanSchema,
  entitlementStatusSchema,
  validateEligibilityCheck,
  validateRetirementProjection,
  validateRetirementOptimize,
  validateGoalsPlan,
  validateEntitlementStatus
};
