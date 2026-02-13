# RetireRich Backend API

Production-ready backend API server for retirement planning and financial calculations with ChatGPT Actions integration.

## 🚀 Features

- **Retirement Calculator**: Advanced retirement corpus calculations
- **ChatGPT Actions API**: Production-ready `/v1/rr/*` endpoints for GPT integration (Phase 3)
- **User Management**: Authentication, sessions, and profiles
- **MongoDB Integration**: Robust database with microservice architecture
- **API Documentation**: Interactive Swagger UI
- **Security Hardened**: Helmet, rate limiting, CORS, and input validation
- **Production Ready**: Correlation IDs, structured logging, error handling, and graceful shutdown

## 📋 Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **MongoDB**: Running instance (local or remote)

## 🛠️ Installation

1. **Clone and navigate to backend directory**:
   ```bash
   cd backend/microservices
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   - `PORT`: Server port (default: 37836)
   - `MONGO_URI`: MongoDB connection string
   - `JWT_SECRET`: Secret key for JWT tokens
   - `CORS_ORIGIN`: Allowed CORS origin
   - `LOG_LEVEL`: Logging level (info, debug, error)

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Run Tests
```bash
npm test
```

### Prisma ORM (Optional)
```bash
# Generate Prisma client
npm run prisma:generate

# Open Prisma Studio
npm run prisma:studio
```

## 📚 API Documentation

Once the server is running, access the interactive Swagger documentation:

**URL**: `http://localhost:37836/api-docs`

## 🏥 Health Check

Verify the service is running:

**Endpoint**: `GET /api/healthcheck`

**Response**:
```json
{
  "status": "OK",
  "message": "Service is healthy",
  "timestamp": "2026-02-11T10:00:00.000Z",
  "uptime": 1234.56,
  "environment": "development"
}
```

## 📡 API Endpoints

### Core Routes

| Route | Description |
|-------|-------------|
| `/api/retirement` | Retirement calculations |
| `/api/user-session` | User session management |
| `/api/assumptions` | Calculation assumptions |
| `/api/charts` | Chart data generation |
| `/api/statistics` | Usage statistics |
| `/auth` | Authentication |
| `/api-docs` | Swagger documentation |
| `/api/healthcheck` | Health status |

### ChatGPT Actions API (Phase 3 - Production Ready)

**Base Path**: `/v1/rr`

**OpenAPI Spec**: [`swagger/openapi-rr-actions.yaml`](./swagger/openapi-rr-actions.yaml)

**Interactive Docs**: Available at `/api-docs` when server is running

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/v1/rr/health` | GET | Health check with version, uptime, environment | API Key |
| `/v1/rr/eligibility/check` | POST | Validate user eligibility (age 18-60, INR only) | API Key |
| `/v1/rr/retirement/projection` | POST | Calculate retirement corpus and projections | API Key |
| `/v1/rr/retirement/optimize` | POST | Calculate monthly investment needed | API Key |
| `/v1/rr/entitlements/status` | GET | Get user trial/subscription status | API Key |
| `/v1/rr/goals/plan` | POST | Advanced goals planning (requires trial/subscription) | API Key |

#### Phase 3 Production Hardening

The ChatGPT Actions API includes production-ready features:

- **✅ Correlation IDs**: All requests include `x-request-id` header for tracing
- **✅ Structured Logging**: Method, path, status, latency (no request bodies logged)
- **✅ Strict CORS**: Environment-based allowlist for `/v1/rr/*` endpoints
- **✅ Safe Failure**: Generic error messages with requestId for support
- **✅ Health Endpoint**: Extended with version, uptime, environment
- **✅ OAuth Ready**: Stub middleware for future Bearer token support

## 🗄️ Database

### MongoDB Driver
The application uses the native MongoDB driver for all database operations.

### Prisma ORM (Prepared)
Prisma schema is configured for future ORM usage without replacing the existing MongoDB driver:
- Schema location: `prisma/schema.prisma`
- Models mirror existing collections
- Optional layer for enhanced type safety

## 🔒 Security Features

- **Helmet**: Security headers
- **Rate Limiting**: 60 requests per minute per IP
- **Body Size Limit**: 200KB max request size
- **CORS**: Configurable origin restrictions
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Protected against malicious inputs

## 📝 Logging

Logs are written to:
- **Console**: Formatted output with timestamps
- **File**: `logs/app.log` (max 10MB, rotated)
- **Error Log**: `logs/error.log` (errors only)

Log levels: `trace`, `debug`, `info`, `warn`, `error`

## 🧪 Testing

The project uses Jest for testing:

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage
```

Test files are located in the `test/` directory.

## 📦 Project Structure

```
backend/microservices/
├── app.js                      # Main application entry
├── package.json                # Dependencies and scripts
├── webpack.config.js           # Webpack build configuration
├── jest.config.js              # Jest test configuration
├── .env.example                # Environment template
├── logs/                       # Application logs
├── prisma/                     # Prisma ORM schema
│   └── schema.prisma
├── swagger/                    # API documentation
│   └── swagger.json
├── node_microservice/          # Business logic microservice
│   ├── controllers/            # Request handlers
│   ├── services/               # Business logic
│   ├── routes/                 # Route definitions
│   ├── helpers/                # Utilities and middleware
│   │   └── logger.js           # Centralized logger
│   └── utils/                  # Helper functions
├── mongodb_microservice/       # MongoDB operations
│   ├── config.js
│   └── routes/
└── test/                       # Test files
    ├── setup.js
    └── *.test.js
```

## 🔄 Deployment

### Production Requirements for ChatGPT Actions

**⚠️ HTTPS is REQUIRED** for ChatGPT Actions integration. The `/v1/rr/*` endpoints must be served over HTTPS in production.

### Environment Variables (Production)

**Required for ChatGPT Actions:**

```bash
# Server
NODE_ENV=production
PORT=37836

# Database
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/retirerich?retryWrites=true&w=majority

# Authentication - Existing /api routes
JWT_SECRET=your_strong_jwt_secret_minimum_32_characters_random

# ChatGPT Actions API Key (Phase 3)
# Generate with: openssl rand -hex 32
RETIRERICH_API_KEY=your_strong_random_api_key_64_characters

# ChatGPT Actions CORS Allowlist
# Set to ChatGPT's origin or leave empty to deny all in production
RR_ACTIONS_CORS_ORIGIN=https://chat.openai.com,https://chatgpt.com

# Optional: Auth mode (default: api-key)
RR_AUTH_MODE=api-key
```

**Recommended:**

```bash
# Logging
LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=60
```

### Build and Deploy

```bash
# 1. Build for production
npm run build

# 2. This creates dist/bundle.js

# 3. Start production server
npm start

# OR use PM2 for process management
pm2 start dist/bundle.js --name retirerich-api

# OR use systemd, Docker, or your preferred method
```

### Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure strong `RETIRERICH_API_KEY` (use `openssl rand -hex 32`)
- [ ] Set `RR_ACTIONS_CORS_ORIGIN` to allowed origins (or empty for deny-all)
- [ ] Configure production `MONGO_URI`
- [ ] Ensure HTTPS is configured (required for ChatGPT Actions)
- [ ] Set up monitoring for `/v1/rr/health` endpoint
- [ ] Configure log aggregation (logs include `requestId` for tracing)
- [ ] Test all `/v1/rr/*` endpoints over HTTPS
- [ ] Verify CORS policy allows ChatGPT Actions callbacks

### ChatGPT Actions Configuration

When configuring the GPT Action in ChatGPT:

1. **Authentication**:
   - Type: `API Key`
   - Header Name: `x-api-key`
   - API Key: `<your RETIRERICH_API_KEY value>`

2. **Schema URL**:
   - Import from: `https://your-domain.com/v1/rr/openapi.yaml`
   - Or upload [`swagger/openapi-rr-actions.yaml`](./swagger/openapi-rr-actions.yaml)

3. **Base URL**:
   - `https://your-domain.com/v1/rr` (must be HTTPS)

4. **Privacy Policy**:
   - Ensure your privacy policy covers API usage
   - PII fields are automatically sanitized (see Phase 2 documentation)

### Health Check for Load Balancers

**Endpoint**: `GET /v1/rr/health`

**Headers**: `x-api-key: <your key>`

**Success Response** (200 OK):
```json
{
  "status": "OK",
  "data": {
    "service": "RetireRich Actions API",
    "version": "1.0.0",
    "uptime": 86400,
    "environment": "production",
    "timestamp": "2026-02-11T13:00:00.000Z"
  },
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Monitoring & Tracing

All `/v1/rr/*` responses include:
- `x-request-id` header for correlation
- `requestId` field in response body (included in errors)

Use these for:
- Request tracing across logs
- User support tickets
- Debugging production issues

**Structured log format:**
```json
{
  "level": "info",
  "message": "RR Actions request completed",
  "method": "POST",
  "path": "/v1/rr/retirement/projection",
  "status": 200,
  "latencyMs": 45,
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Note**: Request/response bodies are NEVER logged (privacy protection).

### OAuth Future Readiness

The API includes stub middleware for future OAuth support:

1. Set `RR_AUTH_MODE=oauth` to enable (not yet implemented)
2. Implement JWT validation in [`middleware/rrAuth.js`](./node_microservice/rr_actions/middleware/rrAuth.js)
3. Bearer tokens via `Authorization: Bearer <token>` header

Current default: `RR_AUTH_MODE=api-key`

## 🤝 Contributing

1. Follow the existing code structure
2. Write tests for new features
3. Update API documentation
4. Maintain backward compatibility with existing routes

## 📄 License

ISC

## 👥 Authors

- Ashwin (Original Author)

## 🆘 Support

For issues and questions:
- Check `/api-docs` for API documentation
- Review logs in `logs/` directory
- Verify MongoDB connection
- Ensure environment variables are correctly set

---

**Version**: 1.0.0  
**Node Version**: >= 18.0.0  
**Last Updated**: February 2026
