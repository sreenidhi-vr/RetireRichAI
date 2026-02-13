# RetireRich Backend - Project Structure

```
backend/microservices/
│
├── app.js                              # Main Express application (HARDENED)
├── package.json                        # Dependencies and scripts (UPDATED)
├── package-lock.json                   # Locked dependencies
├── webpack.config.js                   # Webpack build configuration
├── jest.config.js                      # Jest test configuration (NEW)
│
├── .env                                # Environment variables (gitignored)
├── .env.example                        # Environment template (NEW)
├── .gitignore                          # Git ignore rules (NEW)
├── .npmignore                          # NPM ignore rules (NEW)
├── README.md                           # Project documentation (REWRITTEN)
│
├── logs/                               # Application logs directory (NEW)
│   ├── .gitkeep                        # Ensures directory in git
│   ├── app.log                         # General application logs
│   └── error.log                       # Error logs
│
├── prisma/                             # Prisma ORM schema (NEW)
│   └── schema.prisma                   # Database models definition
│
├── swagger/                            # API Documentation
│   └── swagger.json                    # Swagger specification (UPDATED)
│
├── mongodb_microservice/               # MongoDB operations (PRESERVED)
│   ├── config.js                       # MongoDB configuration
│   └── routes/
│       └── mongo.js                    # MongoDB routes
│
├── node_microservice/                  # Business logic microservice (PRESERVED)
│   ├── controllers/                    # Request handlers
│   │   ├── adminAPIController.js
│   │   ├── advisorController.js
│   │   ├── assumptionController.js
│   │   ├── authController.js
│   │   ├── chartController.js
│   │   ├── couponCodeController.js
│   │   ├── paymentController.js
│   │   ├── referralController.js
│   │   ├── retirementController.js
│   │   ├── statisticsController.js
│   │   └── userSessionController.js
│   │
│   ├── services/                       # Business logic
│   │   ├── adminAPIService.js
│   │   ├── advisorService.js
│   │   ├── assumptionService.js
│   │   ├── authService.js
│   │   ├── chartService.js
│   │   ├── couponCodeService.js
│   │   ├── paymentService.js
│   │   ├── referralService.js
│   │   ├── retirementCalculatorService.js  # Core calculation logic
│   │   ├── statisticsService.js
│   │   └── userSessionService.js
│   │
│   ├── routes/                         # Route definitions
│   │   ├── adminAPIRoute.js
│   │   ├── advisorRouter.js
│   │   ├── assumptionRoute.js
│   │   ├── authRoute.js
│   │   ├── chartRouter.js
│   │   ├── couponCodeRouter.js
│   │   ├── paymentRoute.js
│   │   ├── referralRoutes.js
│   │   ├── retirementRoutes.js
│   │   ├── statisticsRouter.js
│   │   └── userSessionRoutes.js
│   │
│   ├── helpers/                        # Utilities and middleware
│   │   ├── authMiddleware.js           # JWT authentication
│   │   ├── calculateMonthlyInvestment.js
│   │   ├── commonIncludes.js
│   │   ├── constants.js
│   │   ├── corsMiddleware.js           # CORS configuration
│   │   ├── dataEncryption.js
│   │   ├── logger.js                   # Centralized logger (NEW)
│   │   └── removeCommasFromJSONValues.js
│   │
│   └── utils/                          # Helper functions
│       └── dataEncryption.js
│
└── test/                               # Test files
    ├── setup.js                        # Jest setup (NEW)
    ├── healthcheck.test.js             # Health check tests (NEW)
    ├── calculateMonthlyInvestment.test.js
    ├── mongo.test.js
    ├── mongo1.test.js
    ├── retirementCalculatorService.test.js
    ├── questionnaire.json              # Test fixtures
    ├── templateData.json               # Test fixtures
    └── testConfig.json                 # Test configuration
```

## Archive Directory

```
archive/
└── frontend_backup/                    # Archived frontend (MOVED)
    └── retire-rich-web-app-ts/
```

## Key Changes Made

### NEW Files
- `.env.example` - Environment variable template
- `.gitignore` - Git ignore patterns
- `.npmignore` - NPM ignore patterns
- `jest.config.js` - Jest test configuration
- `logs/.gitkeep` - Logs directory placeholder
- `prisma/schema.prisma` - Prisma ORM schema
- `node_microservice/helpers/logger.js` - Centralized logging
- `test/setup.js` - Jest test setup
- `test/healthcheck.test.js` - Health check tests

### MODIFIED Files
- `app.js` - Added security middleware, error handling, graceful shutdown
- `package.json` - Updated scripts, added new dependencies
- `swagger/swagger.json` - Enhanced API documentation
- `README.md` - Comprehensive backend documentation

### PRESERVED
- All existing routes and business logic
- MongoDB microservice
- All controllers and services
- Existing test files
- Webpack configuration

## All API Routes (Preserved)

✓ `/api/retirement` - Retirement calculations
✓ `/api/user-session` - User session management
✓ `/api/referrals` - Referral program
✓ `/api/assumptions` - Calculation assumptions
✓ `/api/charts` - Chart data
✓ `/admin/api` - Admin operations
✓ `/mongo` - MongoDB microservice
✓ `/api/statistics` - Statistics
✓ `/api/advisor` - Financial advisors
✓ `/api/couponcodes` - Coupon codes
✓ `/api/payments` - Payment processing
✓ `/auth` - Authentication
✓ `/api-docs` - Swagger documentation
✓ `/api/healthcheck` - Health check
