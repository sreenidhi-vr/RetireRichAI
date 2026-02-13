# RetireRich AI

An intelligent retirement planning platform that helps users calculate retirement corpus, plan investments, and make informed financial decisions through AI-powered assistance.

## 🎯 Project Overview

RetireRich AI is a comprehensive retirement planning solution that combines advanced financial calculations with AI capabilities. The platform provides:

- **Retirement Calculations**: Advanced retirement corpus calculations with inflation-adjusted projections
- **AI Integration**: ChatGPT Actions API for conversational retirement planning assistance
- **Investment Optimization**: Calculate monthly investments needed to reach retirement goals
- **User Management**: Secure authentication and session management
- **Financial Planning**: Goals planning with entitlement-based access control

## 🏗️ Project Structure

```
RetireRichAI/
├── Readme.md                           # This file - Project overview
└── RetireRichApi/                      # Backend API services
    └── microservices/                  # Production-ready backend API
        ├── app.js                      # Main application entry
        ├── node_microservice/          # Business logic & controllers
        │   ├── controllers/            # API request handlers
        │   ├── services/               # Business logic services
        │   ├── routes/                 # Route definitions
        │   ├── helpers/                # Utilities and middleware
        │   └── rr_actions/             # ChatGPT Actions API (Phase 3)
        ├── mongodb_microservice/       # Database operations
        ├── prisma/                     # ORM schema (prepared)
        ├── swagger/                    # API documentation
        └── test/                       # Test suites
```

## 🚀 Quick Start

### Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **MongoDB**: Running instance (local or remote)

### Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd RetireRichAI
   ```

2. **Navigate to the backend**:
   ```bash
   cd RetireRichApi/microservices
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration (see [Backend Documentation](./RetireRichApi/microservices/README.md) for details)

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Access the API**:
   - Server: `http://localhost:37836`
   - API Documentation: `http://localhost:37836/api-docs`
   - Health Check: `http://localhost:37836/api/healthcheck`

## 📚 Documentation

Detailed documentation is available in the respective directories:

- **[Backend API Documentation](./RetireRichApi/microservices/README.md)**: Complete API reference, deployment guide, and configuration
- **[ChatGPT Actions API](./RetireRichApi/microservices/RR_ACTIONS_API.md)**: Integration guide for AI assistants
- **[Project Structure](./RetireRichApi/microservices/PROJECT_STRUCTURE.md)**: Detailed architecture documentation
- **[Quick Start Guide](./RetireRichApi/microservices/QUICK_START.md)**: Step-by-step setup instructions
- **[Phase 2 Summary](./RetireRichApi/microservices/PHASE2_SUMMARY.md)**: Security hardening and production features
- **[Phase 3 Summary](./RetireRichApi/microservices/PHASE3_SUMMARY.md)**: ChatGPT Actions production readiness

## 🔑 Key Features

### Backend API

- **RESTful API**: Full-featured retirement planning API
- **ChatGPT Actions Integration**: Production-ready `/v1/rr/*` endpoints for AI assistants
- **Security Hardened**: Helmet, rate limiting, CORS, input validation
- **Production Ready**: Correlation IDs, structured logging, error handling, graceful shutdown
- **Interactive Documentation**: Swagger UI for API exploration
- **Database Support**: MongoDB with native driver, Prisma ORM prepared

### API Endpoints

| Category | Endpoint | Description |
|----------|----------|-------------|
| **Core API** | `/api/retirement` | Retirement calculations |
| | `/api/user-session` | User session management |
| | `/api/assumptions` | Calculation assumptions |
| | `/api/charts` | Chart data generation |
| | `/api/statistics` | Usage statistics |
| | `/auth` | Authentication |
| **AI Integration** | `/v1/rr/health` | Health check with version info |
| | `/v1/rr/eligibility/check` | Validate user eligibility |
| | `/v1/rr/retirement/projection` | Calculate retirement corpus |
| | `/v1/rr/retirement/optimize` | Calculate monthly investment |
| | `/v1/rr/entitlements/status` | Get user trial/subscription status |
| | `/v1/rr/goals/plan` | Advanced goals planning |
| **Documentation** | `/api-docs` | Interactive Swagger UI |

## 🔒 Security Features

- **Authentication**: JWT-based authentication for core API, API Key for ChatGPT Actions
- **Rate Limiting**: 60 requests per minute per IP
- **CORS Protection**: Environment-based origin allowlist
- **Input Validation**: Protected against malicious inputs
- **Request Tracing**: Correlation IDs for all requests
- **Safe Failure**: Generic error messages with requestId for support

## 🧪 Testing

Run the test suite:

```bash
cd RetireRichApi/microservices
npm test

# With coverage
npm test -- --coverage
```

## 🚢 Deployment

### Production Requirements

**⚠️ HTTPS is REQUIRED** for ChatGPT Actions integration.

### Environment Variables

Key environment variables for production:

```bash
# Server
NODE_ENV=production
PORT=37836

# Database
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/retirerich

# Authentication
JWT_SECRET=your_strong_jwt_secret_minimum_32_characters
RETIRERICH_API_KEY=your_strong_random_api_key_64_characters

# ChatGPT Actions CORS
RR_ACTIONS_CORS_ORIGIN=https://chat.openai.com,https://chatgpt.com
```

For complete deployment instructions, see the [Backend README](./RetireRichApi/microservices/README.md#-deployment).

## 🛠️ Tech Stack

- **Runtime**: Node.js >= 18.0.0
- **Framework**: Express.js
- **Database**: MongoDB (native driver)
- **ORM**: Prisma (prepared, optional)
- **Authentication**: JWT (core API), API Key (ChatGPT Actions)
- **Testing**: Jest
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, express-rate-limit
- **Logging**: log4js with structured logging
- **Build**: Webpack

## 📊 API Flow

```
User/ChatGPT → HTTPS → API Gateway
                         ↓
              Authentication/CORS/Rate Limiting
                         ↓
              ┌─────────┴─────────┐
              ↓                   ↓
         Core API            ChatGPT Actions
      (/api/*)              (/v1/rr/*)
              ↓                   ↓
         Controllers         Controllers
              ↓                   ↓
         Services            Services
              ↓                   ↓
              └─────────┬─────────┘
                        ↓
                  MongoDB Database
```

## 🤝 Contributing

1. Follow the existing code structure
2. Write tests for new features
3. Update API documentation
4. Maintain backward compatibility
5. Follow security best practices

## 📝 Development Workflow

1. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and test**:
   ```bash
   npm test
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

5. **Commit and push changes**

## 📄 License

ISC

## 👥 Authors

- Ashwin (Original Author)

## 🆘 Support

For issues and questions:

- Review the [Backend API Documentation](./RetireRichApi/microservices/README.md)
- Check `/api-docs` for interactive API documentation
- Review logs in `RetireRichApi/microservices/logs/` directory
- Verify MongoDB connection
- Ensure environment variables are correctly set

## 🔗 Useful Links

- [OpenAPI Specification for ChatGPT Actions](./RetireRichApi/microservices/swagger/openapi-rr-actions.yaml)
- [Swagger API Documentation](./RetireRichApi/microservices/swagger/swagger.json)
- [Prisma Schema](./RetireRichApi/microservices/prisma/schema.prisma)

---

**Version**: 1.0.0  
**Node Version**: >= 18.0.0  
**Last Updated**: February 2026
