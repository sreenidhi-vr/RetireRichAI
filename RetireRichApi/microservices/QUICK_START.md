# RetireRich Backend - Quick Start Guide

## ✅ Verification Status

The backend has been successfully converted and verified:
- ✅ All dependencies installed
- ✅ App.js syntax valid
- ✅ Server starts successfully on port 37836
- ✅ All routes mount correctly
- ✅ Logger functional
- ✅ Security middleware active
- ✅ Graceful shutdown working

## 🚀 Quick Start Commands

### 1. Navigate to Backend
```bash
cd backend/microservices
```

### 2. Install Dependencies (if not already done)
```bash
npm install
```

### 3. Configure Environment
```bash
cp .env.example .env
```

**Edit `.env` file with your actual values:**
```env
PORT=37836
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/retirerich
JWT_SECRET=your_secure_jwt_secret_here
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=info
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=60
```

### 4. Start Development Server
```bash
npm run dev
```

**Expected Output:**
```
[INFO] app - RetireRich Backend API listening on port 37836
[INFO] app - Environment: development
[INFO] app - Swagger documentation available at http://localhost:37836/api-docs
```

### 5. Verify Server is Running

**Health Check:**
```bash
curl http://localhost:37836/api/healthcheck
```

**Expected Response:**
```json
{
  "status": "OK",
  "message": "Service is healthy",
  "timestamp": "2026-02-11T10:44:00.000Z",
  "uptime": 123.45,
  "environment": "development"
}
```

**Swagger Documentation:**
Open browser: `http://localhost:37836/api-docs`

## 📡 All Available Endpoints

| Endpoint | Description | Status |
|----------|-------------|--------|
| `GET /api/healthcheck` | Health check | ✅ Working |
| `POST /api/retirement/calculate` | Calculate retirement | ✅ Preserved |
| `POST /auth/register` | User registration | ✅ Preserved |
| `POST /auth/login` | User login | ✅ Preserved |
| `GET /api/user-session` | Get user session | ✅ Preserved |
| `POST /api/user-session` | Create session | ✅ Preserved |
| `GET /api/referrals` | Get referrals | ✅ Preserved |
| `POST /api/referrals` | Create referral | ✅ Preserved |
| `GET /api/assumptions` | Get assumptions | ✅ Preserved |
| `GET /api/charts` | Get chart data | ✅ Preserved |
| `GET /admin/api/users` | Admin - Get users | ✅ Preserved |
| `GET /mongo/*` | MongoDB operations | ✅ Preserved |
| `GET /api/statistics` | Get statistics | ✅ Preserved |
| `GET /api/advisor` | Get advisors | ✅ Preserved |
| `GET /api/couponcodes` | Get coupons | ✅ Preserved |
| `POST /api/payments` | Process payment | ✅ Preserved |
| `GET /api-docs` | Swagger UI | ✅ Enhanced |

## 🧪 Running Tests

```bash
npm test
```

**Test Coverage:**
- Health check endpoint
- Route mounting
- Error handling
- Existing business logic tests

## 🏗️ Production Build

```bash
# Build production bundle
npm run build

# Start production server
npm start
```

## 📝 Logging

**Log Files Location:**
- `logs/app.log` - General application logs
- `logs/error.log` - Error logs only

**Log Levels:**
- `trace` - Most verbose
- `debug` - Debug information
- `info` - General information (default)
- `warn` - Warnings
- `error` - Errors only

**Change Log Level:**
Edit `.env` file: `LOG_LEVEL=debug`

## 🔒 Security Features Active

1. **Helmet** - Security headers enabled
2. **Rate Limiting** - 60 requests/minute per IP
3. **Body Size Limit** - 200KB maximum
4. **CORS** - Configured via environment
5. **Error Handling** - Centralized with no data leaks
6. **Graceful Shutdown** - Clean process termination

## 🗄️ Database Setup

**Ensure MongoDB is Running:**
```bash
# Check MongoDB status
mongosh mongodb://localhost:27017

# Or start MongoDB service
# Windows:
net start MongoDB

# Linux/Mac:
sudo systemctl start mongod
```

**Connection String:**
Update in `.env`: `MONGO_URI=mongodb://localhost:27017/retirerich`

## 🔧 Optional: Prisma Setup

**Generate Prisma Client:**
```bash
npm run prisma:generate
```

**Open Prisma Studio:**
```bash
npm run prisma:studio
```

**Note:** Prisma is optional. The app uses MongoDB driver by default.

## ⚠️ Troubleshooting

### Server won't start
1. Check if port 37836 is available
2. Verify MongoDB is running
3. Check `.env` file exists and is configured
4. Run `npm install` again

### Route not found (404)
1. Verify route in Swagger docs
2. Check if MongoDB microservice is responding
3. Review logs in `logs/app.log`

### MongoDB connection error
1. Verify MongoDB is running: `mongosh`
2. Check `MONGO_URI` in `.env`
3. Ensure database exists or MongoDB has write permissions

### Rate limit errors
1. Adjust in `.env`: `RATE_LIMIT_MAX_REQUESTS=120`
2. Or restart server to reset counters

## 📚 Additional Documentation

- **README.md** - Full project documentation
- **PROJECT_STRUCTURE.md** - File organization details
- **CONVERSION_SUMMARY.md** - Detailed conversion report
- **swagger/swagger.json** - API specification
- **prisma/schema.prisma** - Database models

## 🎯 Next Steps

1. **Update `.env`** with production values
2. **Test all endpoints** using Swagger UI
3. **Run test suite** with `npm test`
4. **Review logs** for any warnings
5. **Configure MongoDB** indexes if needed
6. **Set up monitoring** for production
7. **Configure CI/CD** pipelines

## 💡 Development Tips

**Hot Reload (Manual):**
```bash
# Stop server: Ctrl+C
# Start again: npm run dev
```

**View Logs in Real-time:**
```bash
# Windows
type logs\app.log

# Or install nodemon for auto-restart
npm install -g nodemon
nodemon app.js
```

**Test Single Endpoint:**
```bash
# Using curl
curl -X POST http://localhost:37836/api/retirement/calculate \
  -H "Content-Type: application/json" \
  -d '{"age": 30, "retirementAge": 60}'

# Using Postman or Thunder Client in VSCode
```

## 🆘 Support

If you encounter issues:
1. Check `logs/error.log` for error details
2. Review `logs/app.log` for application flow
3. Verify all environment variables in `.env`
4. Ensure MongoDB is accessible
5. Check Swagger docs for correct endpoint usage

---

**Status:** ✅ Production-Ready  
**Version:** 1.0.0  
**Last Updated:** February 11, 2026
