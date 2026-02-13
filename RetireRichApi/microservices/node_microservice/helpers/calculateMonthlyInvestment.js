const math = require('mathjs');
const log4js = require('log4js');
const log4jsConfig = require('../../log4js.config.json');
log4js.configure(log4jsConfig);
const logger = log4js.getLogger('calculateMonthlyInvestmentHelper');

/**
 * Calculates the monthly investment required to reach a target corpus based on current corpus, annual interest rate, and months to retirement.
 *
 * @param {number} targetCorpus - The target corpus to be reached.
 * @param {number} currentCorpus - The current corpus available.
 * @param {number} annualInterestRate - The annual interest rate.
 * @param {number} monthsToRetirement - The number of months until retirement.
 * @return {number} The monthly investment required.
 */
function calculateMonthlyInvestment(dobYear, targetCorpus, currentCorpus, annualInterestRate, monthsToRetirement) {
    try {
      // Input validation
      if (typeof dobYear !== 'number' || typeof targetCorpus !== 'number' ||
          typeof currentCorpus !== 'number' || typeof annualInterestRate !== 'number' ||
          typeof monthsToRetirement !== 'number') {
        throw new Error('Failed to calculate monthly investment.');
      }
      
      if (monthsToRetirement <= 0) {
        throw new Error('Failed to calculate monthly investment.');
      }
      
      if (targetCorpus < currentCorpus) {
        throw new Error('Failed to calculate monthly investment.');
      }
      
      const monthlyInterestRate = annualInterestRate / 12;
  
      // Calculate the future value factor - the gap we need to fill
      const futureValue = targetCorpus - currentCorpus;

      const presentYear = new Date().getFullYear();
      let age = presentYear - dobYear;
      logger.info("Age: ", age);
      logger.info("Future Value : ", futureValue);
      logger.info("monthsToRetirement", monthsToRetirement);
  
      // If targetCorpus equals currentCorpus, no monthly investment needed
      if (futureValue === 0) {
        const annualInvestmentAccumulatedList = [];
        for (let i = 0; i <= monthsToRetirement + 1; i++) {
          if (i % 12 === 0) {
            annualInvestmentAccumulatedList.push({ "age": age++, "corpus": currentCorpus });
          }
        }
        return { monthlyInvestment: 0, "interestRate": math.round(annualInterestRate * 100), annualInvestmentAccumulatedList };
      }
      
      // Calculate the monthly investment required
      const monthlyInvestment =
        math.round(futureValue * (monthlyInterestRate / (Math.pow(1 + monthlyInterestRate, monthsToRetirement) - 1)));
      logger.info("Current Corpus : ", math.round(currentCorpus), "Monthly investment @", annualInterestRate * 100, " : ", math.round(monthlyInvestment));
  
      const annualInvestmentAccumulatedList = [];
      let currentAmount = 0;
      for (let i = 0; i <= monthsToRetirement + 1; i++) {
        //This is to calculate the compound interest for as per Gemini
        currentAmount = currentAmount * (1 + monthlyInterestRate) + monthlyInvestment;
        //currentAmount += monthlyInvestment;
        if (i % 12 === 0) { // Check if it's the end of a year
          annualInvestmentAccumulatedList.push({ "age": age++, "corpus": math.round(currentAmount) });
        }
      }
  
      logger.info("Monthly Investment Breakup: ", annualInvestmentAccumulatedList);
      return { monthlyInvestment,"interestRate":math.round(annualInterestRate * 100 ),  annualInvestmentAccumulatedList };
    } catch (error) {
      logger.error(error);
      throw new Error('Failed to calculate monthly investment.');
    }
  }

  exports.calculateMonthlyInvestment = calculateMonthlyInvestment