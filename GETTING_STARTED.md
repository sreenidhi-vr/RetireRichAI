# Getting Started Guide - RetireRich AI (Windows Edition)

Complete guide for setting up the RetireRich AI development environment on Windows, installing prerequisites, and debugging on your local system.

> **💻 Windows-Optimized:** This guide is specifically optimized for Windows 10/11 with detailed PowerShell and Command Prompt instructions.

---

## 📋 Table of Contents

1. [System Requirements](#-system-requirements)
2. [Prerequisites Installation](#-prerequisites-installation)
3. [Project Setup](#-project-setup)
4. [Running the Application](#-running-the-application)
5. [Debugging Guide](#-debugging-guide)
6. [Troubleshooting](#-troubleshooting)
7. [Useful Commands](#-useful-commands)

---

## 💻 System Requirements

### Minimum Requirements
- **OS:** Windows 10 (version 1903 or higher) or Windows 11
- **RAM:** 4 GB minimum, 8 GB recommended
- **Disk Space:** 2 GB free space
- **Internet:** Required for downloading dependencies

### Recommended Setup
- **RAM:** 8 GB or more
- **Processor:** Intel Core i5 or equivalent
- **Disk Space:** 5 GB for development environment
- **Antivirus:** Configure to exclude Node.js and MongoDB directories for better performance

---

## 🔧 Prerequisites Installation

### 1. Install Node.js and npm

**Required Versions:**
- Node.js: >= 18.0.0
- npm: >= 9.0.0

#### Method 1: Using Official Installer (⭐ Recommended)

1. **Download Node.js:**
   - Visit [https://nodejs.org/](https://nodejs.org/)
   - Click on "**LTS**" version (Long Term Support) - Version 18.x or higher
   - The `.msi` installer will download (approximately 30 MB)

2. **Run the Installer:**
   - Double-click the downloaded `.msi` file
   - If User Account Control (UAC) prompts, click "**Yes**"

3. **Installation Wizard:**
   - **Welcome Screen:** Click "Next"
   - **License Agreement:** Check "I accept..." and click "Next"
   - **Destination Folder:** Keep default `C:\Program Files\nodejs\` or change if needed, click "Next"
   - **Custom Setup:** Keep all default features selected, click "Next"
   - **Tools for Native Modules:** ✅ **IMPORTANT:** Check the box "Automatically install the necessary tools..."
     - This installs Python, Visual Studio Build Tools, and Chocolatey
     - Required for some npm packages that need compilation
   - Click "Next" then "Install"

4. **Post-Installation:**
   - A PowerShell window will open for additional tools installation
   - Press any key to continue
   - Wait for Python and Visual Studio Build Tools to install (5-10 minutes)
   - When complete, press Enter to close

5. **Verify Installation:**
   ```cmd
   # Open Command Prompt (Win + R, type 'cmd', press Enter)
   node --version
   # Expected output: v18.x.x or higher
   
   npm --version
   # Expected output: 9.x.x or higher
   ```

#### Method 2: Using Winget (Windows Package Manager)

Windows 11 and Windows 10 (version 1809+) come with Winget pre-installed.

```powershell
# Open PowerShell (Win + X, select "Windows PowerShell" or "Terminal")
winget install OpenJS.NodeJS.LTS

# Restart PowerShell, then verify
node --version
npm --version
```

#### Method 3: Using Chocolatey

First, install Chocolatey if not already installed:

1. **Open PowerShell as Administrator:**
   - Press `Win + X`
   - Select "Windows PowerShell (Admin)" or "Terminal (Admin)"

2. **Install Chocolatey:**
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

3. **Install Node.js:**
   ```powershell
   choco install nodejs-lts -y
   
   # Verify installation
   node --version
   npm --version
   ```

#### Troubleshooting Node.js Installation

**Issue: "node is not recognized as an internal or external command"**

Solution: Add Node.js to System PATH

1. Press `Win + R`, type `sysdm.cpl`, press Enter
2. Click "Advanced" tab → "Environment Variables"
3. Under "System variables", find "Path", click "Edit"
4. Click "New" and add: `C:\Program Files\nodejs\`
5. Click "OK" on all windows
6. Restart Command Prompt and test again

---

### 2. Install MongoDB

**Required Version:** MongoDB 4.4 or higher (Recommended: 7.0)

#### Method 1: Using MongoDB Installer (⭐ Recommended)

1. **Download MongoDB:**
   - Visit [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Select:
     - **Version:** 7.0.x (or latest stable)
     - **Platform:** Windows
     - **Package:** MSI
   - Click "Download" (approximately 300 MB)

2. **Run the Installer:**
   - Double-click the downloaded `.msi` file
   - If UAC prompts, click "**Yes**"

3. **Installation Wizard:**
   
   **Step 1 - Welcome:**
   - Click "Next"
   
   **Step 2 - License Agreement:**
   - Accept the terms and click "Next"
   
   **Step 3 - Choose Setup Type:**
   - Select "**Complete**" (Recommended for development)
   - Click "Next"
   
   **Step 4 - Service Configuration:** ⚠️ **IMPORTANT**
   - ✅ Check "**Install MongoD as a Service**"
   - **Service Name:** `MongoDB` (keep default)
   - **Data Directory:** `C:\Program Files\MongoDB\Server\7.0\data\` (keep default)
   - **Log Directory:** `C:\Program Files\MongoDB\Server\7.0\log\` (keep default)
   - **Service Account:** Select "Run service as Network Service user" (recommended)
   - Click "Next"
   
   **Step 5 - MongoDB Compass (Optional GUI Tool):**
   - ✅ Check "Install MongoDB Compass" (Recommended for beginners)
   - This installs a graphical interface for MongoDB
   - Click "Next"
   
   **Step 6 - Ready to Install:**
   - Click "Install"
   - Wait 5-10 minutes for installation to complete

4. **Verify Installation:**
   
   Open Command Prompt (Win + R, type `cmd`, press Enter):
   
   ```cmd
   REM Check if MongoDB service is running
   net start | findstr MongoDB
   
   REM Expected output: MongoDB
   
   REM Test MongoDB connection
   mongosh --eval "db.version()"
   
   REM Expected output: 7.0.x or your installed version
   ```

5. **Configure MongoDB Service:**
   
   ```cmd
   REM Start MongoDB service (if not already running)
   net start MongoDB
   
   REM Stop MongoDB service
   net stop MongoDB
   
   REM Set MongoDB to start automatically on boot
   sc config MongoDB start= auto
   ```

#### Method 2: Using Chocolatey

```powershell
# Open PowerShell as Administrator
choco install mongodb -y

# Start MongoDB service
net start MongoDB

# Verify installation
mongosh --eval "db.version()"
```

#### Method 3: Manual Installation (Advanced)

<details>
<summary>Click to expand manual installation steps</summary>

1. Download MongoDB ZIP from [MongoDB Downloads](https://www.mongodb.com/try/download/community)
2. Extract to `C:\mongodb`
3. Create data and log directories:
   ```cmd
   mkdir C:\mongodb\data
   mkdir C:\mongodb\log
   ```
4. Create config file `C:\mongodb\mongod.cfg`:
   ```yaml
   systemLog:
     destination: file
     path: C:\mongodb\log\mongod.log
   storage:
     dbPath: C:\mongodb\data
   net:
     bindIp: 127.0.0.1
     port: 27017
   ```
5. Install as Windows Service:
   ```cmd
   C:\mongodb\bin\mongod.exe --config C:\mongodb\mongod.cfg --install
   net start MongoDB
   ```
6. Add to PATH: Add `C:\mongodb\bin` to System Environment Variables

</details>

#### Install MongoDB Shell (mongosh)

If `mongosh` command is not available:

1. Download from [MongoDB Shell Downloads](https://www.mongodb.com/try/download/shell)
2. Extract and copy to MongoDB bin directory: `C:\Program Files\MongoDB\Server\7.0\bin\`
3. Or install via Chocolatey:
   ```powershell
   choco install mongosh -y
   ```

#### Install MongoDB Compass (GUI) - Optional

If not installed with MongoDB:

1. Visit [MongoDB Compass Downloads](https://www.mongodb.com/try/download/compass)
2. Download Windows installer
3. Run and follow installation wizard
4. Launch Compass and connect to: `mongodb://localhost:27017`

#### Troubleshooting MongoDB Installation

**Issue: MongoDB service won't start**

```cmd
REM Check service status
sc query MongoDB

REM Check logs for errors
type "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"

REM Try starting manually
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --config "C:\Program Files\MongoDB\Server\7.0\bin\mongod.cfg"
```

**Issue: "mongosh is not recognized"**

Solution 1: Add to PATH
1. Press `Win + R`, type `sysdm.cpl`, press Enter
2. Advanced → Environment Variables
3. System Variables → Path → Edit
4. Add: `C:\Program Files\MongoDB\Server\7.0\bin`
5. Restart Command Prompt

Solution 2: Install mongosh separately via Chocolatey:
```powershell
choco install mongosh -y
```

**Issue: Access Denied errors**

1. Run Command Prompt as Administrator
2. Or check folder permissions:
   ```cmd
   icacls "C:\Program Files\MongoDB\Server\7.0\data" /grant Users:F
   ```

---

### 3. Install Git (Optional but Recommended)

Git is essential for version control and collaborating with teams.

#### Method 1: Using Git for Windows Installer (⭐ Recommended)

1. **Download Git:**
   - Visit [https://git-scm.com/download/win](https://git-scm.com/download/win)
   - Download will start automatically (approximately 50 MB)

2. **Run the Installer:**
   - Double-click the downloaded `.exe` file
   - Click "Yes" if UAC prompts

3. **Installation Wizard:**
   - **License:** Click "Next"
   - **Destination:** Keep default or change, click "Next"
   - **Components:** Keep defaults checked, click "Next"
   - **Start Menu:** Keep default, click "Next"
   - **Default Editor:** Select "Use Visual Studio Code as Git's default editor" (if VS Code is installed), click "Next"
   - **Branch Name:** Select "Let Git decide", click "Next"
   - **PATH Environment:** Select "**Git from the command line and also from 3rd-party software**" ⭐, click "Next"
   - **SSH:** Keep "Use bundled OpenSSH", click "Next"
   - **HTTPS:** Keep "Use the OpenSSL library", click "Next"
   - **Line Endings:** Keep "Checkout Windows-style, commit Unix-style", click "Next"
   - **Terminal:** Select "Use Windows' default console window", click "Next"
   - **Pull Behavior:** Keep "Default (fast-forward or merge)", click "Next"
   - **Credential Helper:** Keep "Git Credential Manager", click "Next"
   - **Extra Options:** Keep defaults, click "Next"
   - **Experimental:** Leave unchecked, click "Install"

4. **Verify Installation:**
   ```cmd
   REM Open new Command Prompt
   git --version
   
   REM Expected output: git version 2.x.x
   
   REM Configure Git (replace with your details)
   git config --global user.name "Your Name"
   git config --global user.email "your.email@example.com"
   ```

#### Method 2: Using Package Managers

```powershell
# Using Winget
winget install Git.Git

# OR using Chocolatey
choco install git -y

# Verify installation (restart PowerShell first)
git --version
```

---

### 4. Install Visual Studio Code (⭐ Highly Recommended)

VS Code is the recommended editor for this project with excellent Node.js and debugging support.

#### Installation Steps

1. **Download VS Code:**
   - Visit [https://code.visualstudio.com/](https://code.visualstudio.com/)
   - Click "Download for Windows"
   - Select "User Installer" (recommended) or "System Installer"

2. **Run the Installer:**
   - Double-click the downloaded file
   - Accept the license agreement
   - **Important Options:** ✅ Check these boxes:
     - ✅ "Add 'Open with Code' action to Windows Explorer file context menu"
     - ✅ "Add 'Open with Code' action to Windows Explorer directory context menu"
     - ✅ "Register Code as an editor for supported file types"
     - ✅ "Add to PATH (requires shell restart)"
   - Click "Next" then "Install"

3. **Launch VS Code:**
   - After installation, launch VS Code
   - Or type `code` in Command Prompt

#### Install Essential Extensions

Open VS Code and install these extensions:

**Method 1: Using Extension Marketplace**

1. Click Extensions icon (Ctrl+Shift+X) or View → Extensions
2. Search and install:

**Essential Extensions:**
- **ESLint** (`dbaeumer.vscode-eslint`) - JavaScript linting
- **Prettier - Code formatter** (`esbenp.prettier-vscode`) - Code formatting
- **JavaScript (ES6) code snippets** (`xabikos.JavaScriptSnippets`) - Useful snippets

**API Development:**
- **Thunder Client** (`rangav.vscode-thunder-client`) - API testing (lighter alternative to Postman)
- **REST Client** (`humao.rest-client`) - Test APIs from `.http` files

**Database:**
- **MongoDB for VS Code** (`mongodb.mongodb-vscode`) - MongoDB integration

**Git:**
- **GitLens** (`eamodio.gitlens`) - Enhanced Git capabilities (optional)

**Debugging:**
- **JavaScript Debugger** (built-in, no installation needed)
- **Node.js Extension Pack** (`waderyan.nodejs-extension-pack`) - Comprehensive Node.js tools

**Method 2: Using Command Line**

```cmd
REM Open Command Prompt and run:
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension xabikos.JavaScriptSnippets
code --install-extension rangav.vscode-thunder-client
code --install-extension humao.rest-client
code --install-extension mongodb.mongodb-vscode
```

#### Configure VS Code for Node.js Development

Create/Update VS Code settings (`File → Preferences → Settings` or `Ctrl+,`):

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "javascript.updateImportsOnFileMove.enabled": "always",
  "files.autoSave": "afterDelay",
  "terminal.integrated.defaultProfile.windows": "Command Prompt"
}
```

#### Alternative Editors (If Preferred)

- **Sublime Text:** [sublimetext.com](https://www.sublimetext.com/)
- **Notepad++:** [notepad-plus-plus.org](https://notepad-plus-plus.org/)
- **WebStorm (JetBrains):** [jetbrains.com/webstorm](https://www.jetbrains.com/webstorm/) - Commercial IDE

---

## 🚀 Project Setup

### Step 1: Choose Your Working Directory

Pick a location for your project. Recommended locations:
- `C:\Projects\RetireRichAI`
- `C:\Users\YourUsername\Documents\Projects\RetireRichAI`
- `D:\Development\RetireRichAI`

⚠️ **Avoid:** Paths with spaces (e.g., "Program Files") or special characters

### Step 2: Clone or Download the Project

#### Option A: Using Git (Recommended)

1. **Open Command Prompt or PowerShell:**
   - Press `Win + R`
   - Type `cmd` and press Enter

2. **Navigate to your working directory:**
   ```cmd
   REM Create Projects directory if it doesn't exist
   mkdir C:\Projects
   cd C:\Projects
   ```

3. **Clone the repository:**
   ```cmd
   git clone <repository-url> RetireRichAI
   cd RetireRichAI
   ```

#### Option B: Download ZIP File

1. Download the project ZIP file from your repository
2. Right-click the ZIP file → "Extract All..."
3. Extract to `C:\Projects\RetireRichAI`
4. Open Command Prompt and navigate to the project:
   ```cmd
   cd C:\Projects\RetireRichAI
   ```

### Step 3: Navigate to the Backend Directory

```cmd
cd RetireRichApi\microservices
```

⚠️ **Note:** Use backslashes (`\`) on Windows, not forward slashes (`/`)

### Step 4: Install Project Dependencies

```cmd
npm install
```

**Expected Output:**
```
added 245 packages, and audited 246 packages in 45s

54 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

**Installation Time:** 2-5 minutes depending on your internet speed

#### Troubleshooting npm install

**Issue: "npm ERR! code ENOENT"**

```cmd
REM Ensure you're in the correct directory
cd C:\Projects\RetireRichAI\RetireRichApi\microservices

REM Verify package.json exists
dir package.json
```

**Issue: Permission errors or EPERM**

```cmd
REM Clear npm cache
npm cache clean --force

REM Run Command Prompt as Administrator (Win + X → "Command Prompt (Admin)")
npm install
```

**Issue: Network/proxy errors**

```cmd
REM Check npm registry
npm config get registry

REM If behind corporate proxy, configure:
npm config set proxy http://proxy-server:port
npm config set https-proxy http://proxy-server:port

REM Or use different registry
npm config set registry https://registry.npmjs.org/
```

**Issue: Installation hanging or slow**

```cmd
REM Cancel with Ctrl+C, then try:
npm install --verbose

REM Or delete and retry:
rmdir /s /q node_modules
del package-lock.json
npm install
```

**Complete Clean Install:**

```cmd
REM Clear everything and reinstall
rmdir /s /q node_modules
del package-lock.json
npm cache clean --force
npm install
```

### Step 5: Configure Environment Variables

Environment variables configure the application settings. We'll create a `.env` file from the template.

#### Create .env File

**Method 1: Using Command Prompt**

```cmd
REM Ensure you're in the microservices directory
cd C:\Projects\RetireRichAI\RetireRichApi\microservices

REM Copy .env.example to .env
copy .env.example .env

REM Verify file was created
dir .env
```

**Method 2: Using PowerShell**

```powershell
Copy-Item .env.example .env
```

**Method 3: Using Windows Explorer**

1. Navigate to `C:\Projects\RetireRichAI\RetireRichApi\microservices`
2. Right-click `.env.example` → Copy
3. Right-click in folder → Paste
4. Rename the copy to `.env` (remove the .example)

#### Edit .env Configuration

Open `.env` file in your text editor (Notepad, VS Code, etc.):

**Using VS Code:**
```cmd
code .env
```

**Using Notepad:**
```cmd
notepad .env
```

**Configure the following values:**

```env
# ==============================================================================
# RetireRich Backend API - Environment Configuration
# ==============================================================================

# ------------------------------------------------------------------------------
# Server Configuration
# ------------------------------------------------------------------------------
PORT=37836
NODE_ENV=development

# ------------------------------------------------------------------------------
# Database Configuration
# ------------------------------------------------------------------------------
# Windows local MongoDB connection
MONGO_URI=mongodb://localhost:27017/retirerich

# ------------------------------------------------------------------------------
# Authentication & Security
# ------------------------------------------------------------------------------
# JWT Secret for existing /api routes (MUST be 32+ characters)
# See below for how to generate
JWT_SECRET=your_secure_jwt_secret_minimum_32_characters_long_change_this

# API Key for ChatGPT Actions (/v1/rr/* endpoints)
# MUST be strong and random (64 characters recommended)
RETIRERICH_API_KEY=your_secure_api_key_64_characters_recommended_change_this

# Authentication Mode for RR Actions API
RR_AUTH_MODE=api-key

# ------------------------------------------------------------------------------
# CORS Configuration
# ------------------------------------------------------------------------------
# ChatGPT Actions CORS (leave empty for development)
RR_ACTIONS_CORS_ORIGIN=

# CORS for existing /api routes
CORS_ORIGIN=http://localhost:3000

# ------------------------------------------------------------------------------
# Logging
# ------------------------------------------------------------------------------
LOG_LEVEL=info

# ------------------------------------------------------------------------------
# Rate Limiting
# ------------------------------------------------------------------------------
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=60
```

#### Generate Secure Secrets

⚠️ **IMPORTANT:** Never use the default secrets in production!

**Generate JWT Secret (32+ characters):**

```cmd
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Example Output:**
```
8a7f5c9d2e1b4a6c3f8d7e2a1b9c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1
```

**Generate API Key (64 characters recommended):**

```cmd
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy these generated values and paste them into your `.env` file, replacing the placeholder values.

**Your final .env should look like:**

```env
JWT_SECRET=8a7f5c9d2e1b4a6c3f8d7e2a1b9c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1
RETIRERICH_API_KEY=1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2
```

### Step 6: Verify MongoDB Connection

Before starting the application, ensure MongoDB is running and accessible.

**Check MongoDB Service Status:**

```cmd
REM Check if MongoDB service is running
sc query MongoDB

REM Or use net command
net start | findstr MongoDB

REM Expected output:
REM MongoDB
```

**Start MongoDB if not running:**

```cmd
REM Start MongoDB service
net start MongoDB

REM Expected output:
REM The MongoDB service is starting.
REM The MongoDB service was started successfully.
```

**Test MongoDB Connection:**

```cmd
REM Connect to MongoDB shell
mongosh mongodb://localhost:27017

REM You should see:
REM Current Mongosh Log ID: 65d8f4a1b2c3d4e5f6a7b8c9
REM Connecting to:		mongodb://127.0.0.1:27017
REM Using MongoDB:		7.0.x
REM Using Mongosh:		2.x.x
```

**Inside mongosh, test basic operations:**

```javascript
// Switch to retirerich database
use retirerich

// Show current database
db

// List collections (should be empty initially)
show collections

// Exit mongosh
exit
```

**Troubleshooting MongoDB Connection:**

**Issue: "MongoServerError: connect ECONNREFUSED"**

```cmd
REM 1. Check if MongoDB service is running
sc query MongoDB

REM 2. If not running, start it
net start MongoDB

REM 3. Check Windows Firewall isn't blocking MongoDB
REM 4. Verify MongoDB is listening on correct port
netstat -an | findstr :27017
```

**Issue: "mongosh: command not found"**

```cmd
REM Add MongoDB to PATH or use full path
"C:\Program Files\MongoDB\Server\7.0\bin\mongosh.exe" mongodb://localhost:27017
```

---

## ▶️ Running the Application

### Pre-Flight Checklist

Before starting the server, verify:

```cmd
REM 1. You're in the correct directory
cd C:\Projects\RetireRichAI\RetireRichApi\microservices

REM 2. node_modules exists
dir node_modules

REM 3. .env file exists
dir .env

REM 4. MongoDB is running
net start | findstr MongoDB
```

### Start Development Server

```cmd
npm run dev
```

**Expected Output:**

```
> retire_rich_backend@1.0.0 dev
> node app.js

[INFO] app - RetireRich Backend API listening on port 37836
[INFO] app - Environment: development
[INFO] app - Security middleware enabled
[INFO] app - Rate limiting: 60 requests per 60000ms
[INFO] app - Swagger documentation available at http://localhost:37836/api-docs
[INFO] app - All routes mounted successfully
```

**What This Means:**
- ✅ Server started successfully on port 37836
- ✅ Environment is set to development
- ✅ Security features are active
- ✅ API documentation is available

**Keep this Command Prompt window open** - This is your development server running.

### Verify Server is Running

#### Method 1: Using Web Browser (Easiest)

1. Open your web browser (Chrome, Edge, Firefox)
2. Navigate to: `http://localhost:37836/api/healthcheck`
3. You should see JSON response:

```json
{
  "status": "OK",
  "message": "Service is healthy",
  "timestamp": "2026-02-11T16:00:00.000Z",
  "uptime": 5.234,
  "environment": "development"
}
```

#### Method 2: Using PowerShell

Open a **NEW PowerShell window** (keep the server running):

```powershell
# Test health endpoint
Invoke-WebRequest -Uri http://localhost:37836/api/healthcheck | Select-Object -Expand Content

# Or use curl (if available in PowerShell 7+)
curl http://localhost:37836/api/healthcheck
```

#### Method 3: Using Command Prompt with curl

If you have curl installed (Windows 10 1803+):

```cmd
curl http://localhost:37836/api/healthcheck
```

#### Method 4: Using VS Code REST Client

If you installed the REST Client extension:

1. Create a file: `test-api.http`
2. Add:
   ```http
   ### Health Check
   GET http://localhost:37836/api/healthcheck
   ```
3. Click "Send Request" above the line

### Access API Documentation

Open your web browser and navigate to:

#### Swagger UI (Interactive API Documentation)
```
http://localhost:37836/api-docs
```

**Features:**
- 📖 Browse all API endpoints
- 🧪 Test APIs directly from browser
- 📝 View request/response schemas
- 🔑 Add authentication tokens

#### Available API Endpoints

| Category | Endpoint | Description |
|----------|----------|-------------|
| **Health Check** | `GET /api/healthcheck` | Server health status |
| **Core API** | `http://localhost:37836/api/*` | Main application APIs |
| **ChatGPT Actions** | `http://localhost:37836/v1/rr/*` | AI integration endpoints |

### Stopping the Server

When you're done:

1. Go to the Command Prompt window running the server
2. Press `Ctrl + C`
3. You'll see:
   ```
   [INFO] app - SIGINT received: closing HTTP server
   [INFO] app - HTTP server closed
   [INFO] app - Graceful shutdown complete
   ```

### Auto-Restart on Changes (Optional)

For automatic server restart when you modify code:

**Install nodemon globally:**

```cmd
npm install -g nodemon
```

**Start with nodemon:**

```cmd
nodemon app.js
```

Now the server will automatically restart when you save file changes.

---

## 🐛 Debugging Guide (Windows Edition)

### 1. VS Code Debugging Setup (⭐ Recommended)

VS Code provides the best debugging experience for Node.js on Windows.

#### Step 1: Create Debug Configuration

1. **Open Your Project in VS Code:**
   ```cmd
   cd C:\Projects\RetireRichAI
   code .
   ```

2. **Create `.vscode` folder** (if it doesn't exist):
   - In VS Code, right-click in Explorer → New Folder → `.vscode`

3. **Create `launch.json` file:**
   - Press `Ctrl+Shift+D` to open Run and Debug panel
   - Click "create a launch.json file"
   - Select "Node.js"
   - Replace content with:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug RetireRich API",
      "skipFiles": ["<node_internals>/**"],
      "program": "${workspaceFolder}\\RetireRichApi\\microservices\\app.js",
      "cwd": "${workspaceFolder}\\RetireRichApi\\microservices",
      "envFile": "${workspaceFolder}\\RetireRichApi\\microservices\\.env",
      "console": "integratedTerminal",
      "restart": true,
      "runtimeArgs": ["--trace-warnings"],
      "outputCapture": "std"
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Jest Tests",
      "program": "${workspaceFolder}\\RetireRichApi\\microservices\\node_modules\\jest\\bin\\jest.js",
      "args": ["--runInBand", "--no-cache", "--verbose"],
      "cwd": "${workspaceFolder}\\RetireRichApi\\microservices",
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Current Test File",
      "program": "${workspaceFolder}\\RetireRichApi\\microservices\\node_modules\\jest\\bin\\jest.js",
      "args": ["${file}", "--runInBand", "--no-cache"],
      "cwd": "${workspaceFolder}\\RetireRichApi\\microservices",
      "console": "integratedTerminal"
    }
  ]
}
```

#### Step 2: Using the Debugger

1. **Set Breakpoints:**
   - Open a file (e.g., `app.js` or any controller)
   - Click in the left gutter next to line numbers
   - Red dots indicate breakpoints

2. **Start Debugging:**
   - Press `F5` or click green play button
   - Or: Press `Ctrl+Shift+D` → Select "Debug RetireRich API" → Press F5

3. **Debug Controls:**
   - **Continue (F5):** Resume execution
   - **Step Over (F10):** Execute current line, don't step into functions
   - **Step Into (F11):** Step into function calls
   - **Step Out (Shift+F11):** Step out of current function
   - **Restart (Ctrl+Shift+F5):** Restart debugging
   - **Stop (Shift+F5):** Stop debugging

4. **Inspect Variables:**
   - Hover over variables to see values
   - View "Variables" panel on the left
   - Add expressions to "Watch" panel
   - View call stack

#### Step 3: Debug Console

While debugging, use the Debug Console (Ctrl+Shift+Y):

```javascript
// Evaluate expressions
logger
process.env.PORT
// Call functions
logger.info('Debug message')
// Check variables
currentAge
```

### 2. Node.js Inspector Debugging with Chrome

Alternative method using Chrome DevTools.

**Start server with inspector:**

```cmd
REM Enable inspector on default port 9229
node --inspect app.js

REM Or specify custom port
node --inspect=9230 app.js

REM Enable inspector and break on first line (wait for debugger)
node --inspect-brk app.js
```

**Expected Output:**
```
Debugger listening on ws://127.0.0.1:9229/[uuid]
For help, see: https://nodejs.org/en/docs/inspector
```

**Connect Chrome DevTools:**

1. Start server with `--inspect` flag (see above)
2. Open **Google Chrome** or **Microsoft Edge**
3. Navigate to: `chrome://inspect` (Chrome) or `edge://inspect` (Edge)
4. Click "**Open dedicated DevTools for Node**"
5. Your app should appear under "Remote Target"
6. Click "**inspect**"
7. Use Chrome DevTools to debug (set breakpoints, inspect variables, etc.)

### 3. Application Logging

The application uses log4js for structured logging. Logs are stored in the `logs` directory.

#### View Logs in Real-Time

**Method 1: Using Command Prompt**

```cmd
REM View application logs
type logs\app.log

REM View only errors
type logs\error.log

REM Monitor logs continuously (updates every 2 seconds)
timeout /t 2 /nobreak >nul & type logs\app.log & goto :eof
```

**Method 2: Using PowerShell (Better for real-time monitoring)**

```powershell
# View logs with auto-refresh
Get-Content logs\app.log -Wait

# View errors only
Get-Content logs\error.log -Wait

# View last 50 lines
Get-Content logs\app.log -Tail 50
```

**Method 3: Using PowerShell to Search Logs**

```powershell
# Search for ERROR entries
Select-String -Path logs\app.log -Pattern "ERROR"

# Search for specific text
Select-String -Path logs\app.log -Pattern "MongoDB"

# Search with context (2 lines before and after)
Select-String -Path logs\app.log -Pattern "ERROR" -Context 2,2
```

**Method 4: Using Command Prompt findstr**

```cmd
REM Search for ERROR in logs
findstr "ERROR" logs\app.log

REM Search for multiple patterns
findstr /I "ERROR WARN" logs\app.log

REM Case-insensitive search
findstr /I "mongodb" logs\app.log
```

#### Log Levels

The application supports different log levels:

```javascript
// In your code
const logger = require('./node_microservice/helpers/logger');

logger.trace('Very detailed information - rarely used');
logger.debug('Debug information for development');
logger.info('General information - normal operation');
logger.warn('Warning - something might be wrong');
logger.error('Error - something went wrong', error);
```

**Change Log Level:**

Edit `.env` file:
```env
LOG_LEVEL=debug  # Options: trace, debug, info, warn, error
```

Restart server to apply changes.

**Log Level Guide:**
- `trace`: Most verbose, includes everything
- `debug`: Detailed development information
- `info`: General information (default, recommended for development)
- `warn`: Warnings only
- `error`: Errors only (recommended for production)

### 4. MongoDB Debugging

#### Connect to MongoDB Shell

```cmd
REM Connect to MongoDB
mongosh mongodb://localhost:27017/retirerich

REM Or connect to any database
mongosh mongodb://localhost:27017
```

#### Useful MongoDB Commands

Once connected to mongosh:

```javascript
// Show all databases
show dbs

// Switch to retirerich database
use retirerich

// Show all collections
show collections

// Count documents in a collection
db.users.countDocuments()

// Find all users (limit to 5)
db.users.find().limit(5)

// Find with pretty formatting
db.sessions.find().pretty()

// Find specific document
db.users.findOne({ email: "user@example.com" })

// Check database statistics
db.stats()

// Check connection status
db.runCommand({ connectionStatus: 1 })

// Show current operations
db.currentOp()

// Exit mongosh
exit
```

#### View MongoDB Logs

```cmd
REM View MongoDB logs (default installation)
type "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"

REM View last 100 lines using PowerShell
Get-Content "C:\Program Files\MongoDB\Server\7.0\log\mongod.log" -Tail 100

REM Search for errors in MongoDB logs
findstr "ERROR" "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"
```

#### MongoDB Compass (GUI)

If you installed MongoDB Compass:

1. Launch MongoDB Compass from Start Menu
2. Connect to: `mongodb://localhost:27017`
3. Browse databases and collections
4. Execute queries visually
5. View performance metrics

### 5. API Request Debugging

#### Using PowerShell (Built-in, No Install Needed)

```powershell
# Health check
Invoke-RestMethod -Uri http://localhost:37836/api/healthcheck

# With JSON body (POST request)
$body = @{
    currentAge = 30
    retirementAge = 60
    currentSavings = 100000
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:37836/api/retirement/calculate `
  -Method Post `
  -ContentType "application/json" `
  -Body $body

# With headers
$headers = @{
    "Authorization" = "Bearer YOUR_JWT_TOKEN"
    "Content-Type" = "application/json"
}

Invoke-RestMethod -Uri http://localhost:37836/api/retirement/calculate `
  -Method Post `
  -Headers $headers `
  -Body $body

# ChatGPT Actions API with API Key
$headers = @{
    "X-API-Key" = "YOUR_API_KEY"
    "Content-Type" = "application/json"
}

$body = @{
    currentAge = 30
    retirementAge = 60
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:37836/v1/rr/retirement/projection `
  -Method Post `
  -Headers $headers `
  -Body $body
```

#### Using curl (Windows 10 1803+)

Curl is built into modern Windows:

```cmd
REM Health check
curl http://localhost:37836/api/healthcheck

REM POST with JSON body (use double quotes on Windows)
curl -X POST http://localhost:37836/api/retirement/calculate ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer YOUR_JWT_TOKEN" ^
  -d "{\"currentAge\": 30, \"retirementAge\": 60, \"currentSavings\": 100000}"

REM ChatGPT Actions API
curl -X POST http://localhost:37836/v1/rr/retirement/projection ^
  -H "Content-Type: application/json" ^
  -H "X-API-Key: YOUR_API_KEY" ^
  -d "{\"currentAge\": 30, \"retirementAge\": 60}"
```

⚠️ **Windows curl Note:** Use `^` for line continuation and `\"` to escape quotes in JSON.

#### Using VS Code REST Client Extension

If you installed the REST Client extension:

1. **Create a test file** `test-api.http` in your project
2. **Add your API tests:**

```http
### Health Check
GET http://localhost:37836/api/healthcheck

### Retirement Calculation
POST http://localhost:37836/api/retirement/calculate
Content-Type: application/json

{
  "currentAge": 30,
  "retirementAge": 60,
  "currentSavings": 100000
}

### ChatGPT Actions - Health
GET http://localhost:37836/v1/rr/health
X-API-Key: YOUR_API_KEY

### ChatGPT Actions - Retirement Projection
POST http://localhost:37836/v1/rr/retirement/projection
Content-Type: application/json
X-API-Key: YOUR_API_KEY

{
  "currentAge": 30,
  "retirementAge": 60,
  "monthlyExpenses": 50000
}
```

3. **Click "Send Request"** above any `###` line to execute that API call
4. View response in the right panel

#### Using Thunder Client Extension (Alternative)

1. Click Thunder Client icon in VS Code sidebar
2. Click "New Request"
3. Enter URL: `http://localhost:37836/api/healthcheck`
4. Click "Send"
5. View response

### 6. Debug Environment Variables

#### Verify .env File is Loaded

Add this temporarily to `app.js` after the `require('dotenv').config()` line:

```javascript
console.log('Environment Check:', {
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  MONGO_URI: process.env.MONGO_URI ? 'Set ✓' : 'Not Set ✗',
  JWT_SECRET: process.env.JWT_SECRET ? 'Set ✓' : 'Not Set ✗',
  RETIRERICH_API_KEY: process.env.RETIRERICH_API_KEY ? 'Set ✓' : 'Not Set ✗'
});
```

Run `npm run dev` and check console output.

#### View All Environment Variables

**In Command Prompt:**

```cmd
REM View all environment variables
set

REM View Node.js related variables
set | findstr NODE

REM View specific variable
echo %PORT%
```

**In PowerShell:**

```powershell
# View all environment variables
Get-ChildItem Env:

# View specific variable
$env:PORT

# Set environment variable temporarily (current session only)
$env:PORT = "37837"
```

### 7. Network Debugging

#### Check if Port is Already in Use

**Using netstat (Command Prompt or PowerShell):**

```cmd
REM Find process using port 37836
netstat -ano | findstr :37836

REM Output format:
REM Proto  Local Address    Foreign Address    State         PID
REM TCP    0.0.0.0:37836    0.0.0.0:0          LISTENING     12345
REM The last number (12345) is the Process ID (PID)
```

**Find Process Name from PID:**

```cmd
REM Replace 12345 with the PID from netstat output
tasklist | findstr 12345

REM Or use PowerShell for more details
powershell "Get-Process -Id 12345"
```

#### Kill Process Using Port

**Method 1: Using taskkill (Recommended)**

```cmd
REM Replace 12345 with actual PID from netstat
taskkill /PID 12345 /F

REM /F = Force kill
```

**Method 2: Using PowerShell**

```powershell
# Find and kill process on port 37836
$port = 37836
$process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($process) {
    Stop-Process -Id $process.OwningProcess -Force
    Write-Host "Process on port $port killed"
} else {
    Write-Host "No process found on port $port"
}
```

**Method 3: Using Resource Monitor**

1. Press `Win + R`, type `resmon`, press Enter
2. Go to "Network" tab
3. Expand "Listening Ports"
4. Find port 37836
5. Right-click process → End Process

#### Test Network Connectivity

```cmd
REM Test if port is accessible
powershell "Test-NetConnection -ComputerName localhost -Port 37836"

REM Ping localhost
ping localhost

REM Check Windows Firewall status
netsh advfirewall show allprofiles state
```

---

## ❗ Troubleshooting (Windows-Specific Solutions)

### Issue 1: "Cannot find module" Error

**Error Message:**
```
Error: Cannot find module 'express'
Error: Cannot find module 'mongodb'
```

**Causes:**
- Dependencies not installed
- Corrupted node_modules
- Package-lock.json conflicts

**Solutions:**

**Step 1: Clean Install**

```cmd
REM Navigate to project directory
cd C:\Projects\RetireRichAI\RetireRichApi\microservices

REM Remove node_modules directory
rmdir /s /q node_modules

REM Delete package-lock.json
del package-lock.json

REM Clear npm cache
npm cache clean --force

REM Reinstall dependencies
npm install
```

**Step 2: Check npm and Node versions**

```cmd
node --version
npm --version

REM Should be Node >= 18.0.0 and npm >= 9.0.0
```

**Step 3: Run as Administrator (if permission issues)**

- Right-click Command Prompt → Run as Administrator
- Navigate to project and run `npm install`

### Issue 2: MongoDB Connection Error

**Error Messages:**
```
MongoServerError: connect ECONNREFUSED 127.0.0.1:27017
MongooseServerSelectionError: connect ECONNREFUSED
Error: querySrv ENOTFOUND _mongodb._tcp.localhost
```

**Solutions:**

**Step 1: Check if MongoDB Service is Running**

```cmd
REM Check MongoDB service status
sc query MongoDB

REM Expected output if running:
REM STATE: 4  RUNNING

REM If not running, start it:
net start MongoDB
```

**Step 2: Verify MongoDB Installation**

```cmd
REM Test MongoDB connection
mongosh mongodb://localhost:27017

REM If command not found, add to PATH or use full path:
"C:\Program Files\MongoDB\Server\7.0\bin\mongosh.exe" mongodb://localhost:27017
```

**Step 3: Check .env Configuration**

Open `.env` file and verify:

```env
MONGO_URI=mongodb://localhost:27017/retirerich
```

⚠️ **Common Mistakes:**
- Using `mongodb://127.0.0.1:27017` instead of `localhost` (or vice versa)
- Missing database name in URI
- Extra spaces in the URI

**Step 4: Check Windows Firewall**

```cmd
REM Check if MongoDB port is blocked
netstat -an | findstr :27017

REM If no output, MongoDB might not be listening
```

**Step 5: Restart MongoDB Service**

```cmd
REM Stop MongoDB
net stop MongoDB

REM Start MongoDB
net start MongoDB

REM Or restart from Services app (Win + R → services.msc)
```

**Step 6: Check MongoDB Logs**

```cmd
REM View MongoDB logs
type "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"

REM Look for errors like:
REM - "Address already in use"
REM - "Permission denied"
REM - "Failed to start listener"
```

### Issue 3: Port Already in Use

**Error Message:**
```
Error: listen EADDRINUSE: address already in use :::37836
Error: listen EADDRINUSE: address already in use 0.0.0.0:37836
```

**Cause:** Another application or previous instance is using port 37836

**Solutions:**

**Option 1: Kill the Process Using the Port**

```cmd
REM Step 1: Find process using port 37836
netstat -ano | findstr :37836

REM Example output:
REM TCP    0.0.0.0:37836    0.0.0.0:0    LISTENING    12345
REM                                                    ^^^^^ This is the PID

REM Step 2: Kill the process (replace 12345 with actual PID)
taskkill /PID 12345 /F

REM /F = Force termination
```

**Option 2: Change the Port**

Edit `.env` file:

```env
PORT=37837
```

Restart the server.

**Option 3: Using PowerShell Script**

```powershell
# Automated solution
$port = 37836
$process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($process) {
    $pid = $process.OwningProcess
    Write-Host "Killing process $pid using port $port"
    Stop-Process -Id $pid -Force
} else {
    Write-Host "No process found on port $port"
}
```

### Issue 4: CORS Errors in Browser

**Error Message:**
```
Access to fetch at 'http://localhost:37836/api/...' from origin 'http://localhost:3000'
has been blocked by CORS policy
```

**Cause:** Frontend origin not allowed in CORS configuration

**Solution:**

Edit `.env` file:

```env
# Allow multiple origins (comma-separated)
CORS_ORIGIN=http://localhost:3000,http://localhost:3001,http://localhost:8080

# For ChatGPT Actions
RR_ACTIONS_CORS_ORIGIN=https://chat.openai.com,https://chatgpt.com
```

⚠️ **Important:** No spaces after commas!

Restart the server after changes.

### Issue 5: JWT/API Key Authentication Errors

**Error Messages:**
```
Unauthorized
Invalid token
JsonWebTokenError: jwt malformed
JsonWebTokenError: invalid signature
```

**Solutions:**

**Step 1: Verify .env File Has Secrets**

```cmd
REM Check if .env exists
dir .env

REM View .env content (ensure secrets are set)
type .env
```

**Step 2: Generate New Secrets**

```cmd
REM Generate JWT Secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

REM Generate API Key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Step 3: Update .env**

```env
JWT_SECRET=8a7f5c9d2e1b4a6c3f8d7e2a1b9c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1
RETIRERICH_API_KEY=1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2
```

**Step 4: Restart Server**

```cmd
REM Stop server (Ctrl+C in server window)
REM Then start again:
npm run dev
```

### Issue 6: Tests Failing

**Error Messages:**
```
FAIL test/healthcheck.test.js
Test suite failed to run
Cannot find module...
```

**Solutions:**

**Step 1: Clear Jest Cache**

```cmd
npm test -- --clearCache
```

**Step 2: Run Tests in Verbose Mode**

```cmd
npm test -- --verbose
```

**Step 3: Run Specific Test File**

```cmd
npm test -- healthcheck.test.js
```

**Step 4: Check MongoDB Connection for Tests**

Ensure MongoDB is running before running tests:

```cmd
net start MongoDB
npm test
```

**Step 5: Delete node_modules and Reinstall (if persistent)**

```cmd
rmdir /s /q node_modules
del package-lock.json
npm install
npm test
```

### Issue 7: Node.js High Memory Usage

**Symptoms:**
- System becomes slow
- "JavaScript heap out of memory" error
- Application crashes

**Solutions:**

**Option 1: Increase Memory Limit**

```cmd
REM Start with increased memory (4GB)
node --max-old-space-size=4096 app.js

REM Or update package.json script:
```

Edit `package.json`:
```json
{
  "scripts": {
    "dev": "node --max-old-space-size=4096 app.js"
  }
}
```

**Option 2: Check for Memory Leaks**

```cmd
REM Start with memory profiling
node --inspect --max-old-space-size=4096 app.js

REM Open chrome://inspect to analyze memory usage
```

**Option 3: Monitor Memory**

```cmd
REM Check Node.js process memory
tasklist /FI "IMAGENAME eq node.exe" /FO TABLE

REM Or use PowerShell
powershell "Get-Process node | Select Name, CPU, PM"
```

### Issue 8: npm install Hanging or Very Slow

**Solutions:**

**Step 1: Change npm Registry**

```cmd
REM Check current registry
npm config get registry

REM Use official registry
npm config set registry https://registry.npmjs.org/

REM Clear cache
npm cache clean --force

REM Try install again
npm install
```

**Step 2: Disable Antivirus Temporarily**

Windows Defender or antivirus might scan each file:

1. Temporarily disable real-time protection
2. Run `npm install`
3. Re-enable protection

**Step 3: Use --verbose Flag**

```cmd
npm install --verbose
```

This shows what npm is doing and where it might be stuck.

### Issue 9: Windows Defender Blocking Node.js

**Error:** Node.js or npm commands randomly fail

**Solution:**

Add exclusions to Windows Defender:

1. Open Windows Security (Win + I → Update & Security → Windows Security)
2. Go to "Virus & threat protection"
3. Click "Manage settings" under "Virus & threat protection settings"
4. Scroll to "Exclusions" → "Add or remove exclusions"
5. Add these folders:
   - `C:\Program Files\nodejs`
   - `C:\Projects\RetireRichAI`
   - `%APPDATA%\npm`
   - `%APPDATA%\npm-cache`

### Issue 10: Line Ending Issues (CRLF vs LF)

**Error:** Git showing all files as changed

**Solution:**

```cmd
REM Configure Git to handle line endings properly
git config --global core.autocrlf true

REM For this project only
cd C:\Projects\RetireRichAI
git config core.autocrlf true
```

---

## 📝 Useful Commands Reference (Windows)

### Development Commands

```cmd
REM Start development server
npm run dev

REM Run all tests
npm test

REM Run tests with coverage report
npm test -- --coverage

REM Run specific test file
npm test -- healthcheck.test.js

REM Run tests in watch mode (auto-rerun on file changes)
npm test -- --watch

REM Run tests in verbose mode
npm test -- --verbose

REM Clear Jest cache
npm test -- --clearCache

REM Build for production
npm run build

REM Start production server (after build)
npm start

REM Install new package
npm install package-name

REM Install as dev dependency
npm install --save-dev package-name

REM Update all dependencies
npm update

REM Check for outdated packages
npm outdated

REM View dependency tree
npm list

REM Generate Prisma client (optional)
npm run prisma:generate

REM Open Prisma Studio database GUI (optional)
npm run prisma:studio
```

### MongoDB Commands

**Service Management:**

```cmd
REM Start MongoDB service
net start MongoDB

REM Stop MongoDB service
net stop MongoDB

REM Restart MongoDB service
net stop MongoDB && net start MongoDB

REM Check MongoDB service status
sc query MongoDB

REM Set MongoDB to start automatically on boot
sc config MongoDB start= auto
```

**Database Operations:**

```cmd
REM Connect to MongoDB shell
mongosh mongodb://localhost:27017/retirerich

REM Connect and execute command
mongosh mongodb://localhost:27017/retirerich --eval "db.stats()"

REM Backup database
mongodump --db retirerich --out C:\Backup\RetireRich

REM Backup with timestamp
mongodump --db retirerich --out C:\Backup\RetireRich_%date:~-4,4%%date:~-10,2%%date:~-7,2%

REM Restore database
mongorestore --db retirerich C:\Backup\RetireRich\retirerich

REM Export collection to JSON
mongoexport --db retirerich --collection users --out users.json

REM Import collection from JSON
mongoimport --db retirerich --collection users --file users.json

REM Drop database (⚠️ Caution - deletes all data!)
mongosh --eval "use retirerich; db.dropDatabase()"
```

**MongoDB Shell Commands (inside mongosh):**

```javascript
// Show all databases
show dbs

// Switch to database
use retirerich

// Show collections
show collections

// Count documents
db.users.countDocuments()

// Find all documents (limit 10)
db.users.find().limit(10)

// Drop collection
db.collectionName.drop()

// Create index
db.users.createIndex({ email: 1 })

// Show indexes
db.users.getIndexes()

// Database statistics
db.stats()

// Exit mongosh
exit
```

### Log Management

**View Logs:**

```cmd
REM View application logs
type logs\app.log

REM View error logs only
type logs\error.log

REM View last 50 lines (PowerShell)
powershell "Get-Content logs\app.log -Tail 50"

REM Monitor logs in real-time (PowerShell)
powershell "Get-Content logs\app.log -Wait"

REM Search logs for errors
findstr "ERROR" logs\app.log

REM Search logs with case-insensitive
findstr /I "error" logs\app.log

REM Search for multiple patterns
findstr /I "ERROR WARN FATAL" logs\app.log

REM View MongoDB logs
type "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"
```

**Clear Logs:**

```cmd
REM Delete all log files
del /q logs\*.log

REM Or clear content without deleting files
type nul > logs\app.log
type nul > logs\error.log

REM Create logs directory if it doesn't exist
if not exist logs mkdir logs
```

### Git Commands (Version Control)

```cmd
REM Check current status
git status

REM View commit history
git log --oneline

REM Create and switch to new branch
git checkout -b feature/your-feature-name

REM Switch to existing branch
git checkout main

REM Stage all changes
git add .

REM Stage specific file
git add path\to\file.js

REM Commit changes
git commit -m "Your commit message"

REM Push to remote repository
git push origin feature/your-feature-name

REM Pull latest changes
git pull origin main

REM View remote repositories
git remote -v

REM Discard changes in working directory
git checkout -- filename

REM Undo last commit (keep changes)
git reset --soft HEAD~1

REM View differences
git diff

REM Clone repository
git clone <repository-url>
```

### System Utilities

**Process Management:**

```cmd
REM Find Node.js processes
tasklist | findstr node.exe

REM Kill Node.js process by PID
taskkill /PID 12345 /F

REM Kill all Node.js processes (⚠️ Use with caution)
taskkill /IM node.exe /F

REM Check which process is using a port
netstat -ano | findstr :37836
```

**Directory Navigation:**

```cmd
REM Navigate to project directory
cd C:\Projects\RetireRichAI\RetireRichApi\microservices

REM Go up one directory
cd ..

REM Go to drive root
cd \

REM List files in current directory
dir

REM List files with details
dir /a

REM Create directory
mkdir new-folder

REM Remove directory (empty)
rmdir folder-name

REM Remove directory with contents
rmdir /s /q folder-name

REM Copy file
copy source.txt destination.txt

REM Move file
move source.txt destination.txt

REM Delete file
del filename.txt
```

**Environment Variables:**

```cmd
REM View all environment variables
set

REM View specific variable
echo %PORT%
echo %NODE_ENV%

REM Set environment variable (current session only)
set PORT=37837
set NODE_ENV=production

REM Permanently set user environment variable
setx PORT 37837

REM Permanently set system environment variable (requires admin)
setx PORT 37837 /M
```

**PowerShell Equivalents:**

```powershell
# View all environment variables
Get-ChildItem Env:

# View specific variable
$env:PORT
$env:NODE_ENV

# Set environment variable (current session)
$env:PORT = "37837"
$env:NODE_ENV = "production"

# View process memory usage
Get-Process node | Select Name, CPU, PM

# Monitor port usage
Get-NetTCPConnection -LocalPort 37836
```

---

## 🎯 Next Steps

Congratulations! 🎉 Your development environment is now set up. Here's what to do next:

### 1. Explore the API Documentation

Open your browser and visit:
```
http://localhost:37836/api-docs
```

This interactive Swagger UI lets you:
- Browse all available endpoints
- Test API calls directly from the browser
- View request/response schemas
- Understand authentication requirements

### 2. Run the Test Suite

```cmd
REM Navigate to project directory
cd C:\Projects\RetireRichAI\RetireRichApi\microservices

REM Run all tests
npm test

REM Expected: All tests should pass ✓
```

### 3. Test API Endpoints

**Using Web Browser:**
- Health Check: `http://localhost:37836/api/healthcheck`
- Swagger UI: `http://localhost:37836/api-docs`

**Using PowerShell:**
```powershell
Invoke-RestMethod -Uri http://localhost:37836/api/healthcheck
```

**Using VS Code REST Client:**
Create `test-api.http` file and use the REST Client extension

### 4. Set Up Debugging in VS Code

1. Open project in VS Code: `code C:\Projects\RetireRichAI`
2. Create `.vscode\launch.json` (see [Debugging Guide](#1-vs-code-debugging-setup-recommended))
3. Set breakpoints in code
4. Press `F5` to start debugging

### 5. Review Project Documentation

Open and read these important files:
- `RetireRichApi\microservices\README.md` - Full project documentation
- `RetireRichApi\microservices\RR_ACTIONS_API.md` - ChatGPT Actions integration
- `RetireRichApi\microservices\PROJECT_STRUCTURE.md` - Architecture details
- `RetireRichApi\microservices\QUICK_START.md` - Quick reference

### 6. Start Building Features!

You're now ready to:
- Modify existing code
- Add new features
- Test your changes
- Debug issues
- Deploy to production

---

## 📚 Additional Resources

### Official Documentation

**Node.js & JavaScript:**
- [Node.js Documentation](https://nodejs.org/docs/) - Official Node.js API reference
- [Express.js Guide](https://expressjs.com/en/guide/routing.html) - Web framework documentation
- [JavaScript Reference (MDN)](https://developer.mozilla.org/en-US/docs/Web/JavaScript) - Comprehensive JS guide

**Database:**
- [MongoDB Manual](https://docs.mongodb.com/manual/) - Official MongoDB documentation
- [MongoDB Windows Installation](https://docs.mongodb.com/manual/tutorial/install-mongodb-on-windows/)
- [MongoDB Shell (mongosh)](https://docs.mongodb.com/mongodb-shell/)

**Testing:**
- [Jest Documentation](https://jestjs.io/docs/getting-started) - Testing framework
- [Supertest](https://github.com/ladjs/supertest) - HTTP testing library

**Windows-Specific:**
- [PowerShell Documentation](https://docs.microsoft.com/en-us/powershell/)
- [Windows Command Line Reference](https://docs.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands)
- [Windows Terminal](https://docs.microsoft.com/en-us/windows/terminal/) - Modern terminal for Windows

### Project Documentation

**In This Repository:**
- [`Readme.md`](./Readme.md) - Project overview and quick start
- [`RetireRichApi/microservices/README.md`](./RetireRichApi/microservices/README.md) - Complete backend API documentation
- [`RetireRichApi/microservices/QUICK_START.md`](./RetireRichApi/microservices/QUICK_START.md) - Quick setup reference
- [`RetireRichApi/microservices/RR_ACTIONS_API.md`](./RetireRichApi/microservices/RR_ACTIONS_API.md) - ChatGPT Actions integration guide
- [`RetireRichApi/microservices/PROJECT_STRUCTURE.md`](./RetireRichApi/microservices/PROJECT_STRUCTURE.md) - Project architecture

### Debugging & Development Tools

**IDEs & Editors:**
- [Visual Studio Code](https://code.visualstudio.com/) - Recommended editor
- [VS Code Node.js Debugging Guide](https://code.visualstudio.com/docs/nodejs/nodejs-debugging)
- [WebStorm](https://www.jetbrains.com/webstorm/) - Professional IDE (paid)

**Database Tools:**
- [MongoDB Compass](https://www.mongodb.com/products/compass) - Official MongoDB GUI
- [Studio 3T](https://studio3t.com/) - Advanced MongoDB client (free/paid)

**API Testing Tools:**
- [Postman](https://www.postman.com/) - Popular API testing tool
- [Insomnia](https://insomnia.rest/) - Alternative API client
- Thunder Client (VS Code extension) - Lightweight API client

**Debugging:**
- [Chrome DevTools for Node.js](https://nodejs.org/en/docs/guides/debugging-getting-started/)
- [Node.js Debugging Guide](https://nodejs.org/en/docs/guides/debugging-getting-started/)

### Learning Resources

**Node.js & Backend Development:**
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [Express.js Tutorial](https://expressjs.com/en/starter/installing.html)
- [RESTful API Design](https://restfulapi.net/)

**MongoDB:**
- [MongoDB University](https://university.mongodb.com/) - Free courses
- [MongoDB Node.js Driver Documentation](https://www.mongodb.com/docs/drivers/node/current/)

---

## 🆘 Getting Help

If you encounter issues not covered in this guide:

### 1. Check Application Logs

```cmd
REM View application logs
type logs\app.log

REM View error logs
type logs\error.log

REM Search for errors
findstr "ERROR" logs\app.log
```

### 2. Check MongoDB Logs

```cmd
REM View MongoDB logs
type "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"

REM Search for errors in MongoDB logs
findstr "ERROR" "C:\Program Files\MongoDB\Server\7.0\log\mongod.log"
```

### 3. Verify Your Setup

Run these verification commands:

```cmd
REM Check Node.js version (should be >= 18.0.0)
node --version

REM Check npm version (should be >= 9.0.0)
npm --version

REM Check MongoDB service status
sc query MongoDB

REM Test MongoDB connection
mongosh mongodb://localhost:27017 --eval "db.version()"

REM Check if port is available
netstat -ano | findstr :37836

REM Check if .env file exists
dir .env

REM Verify node_modules installed
dir node_modules
```

### 4. Common Quick Fixes

```cmd
REM Restart MongoDB service
net stop MongoDB && net start MongoDB

REM Restart development server
REM Press Ctrl+C in server window, then:
npm run dev

REM Clear npm cache and reinstall
npm cache clean --force
rmdir /s /q node_modules
del package-lock.json
npm install

REM Clear Jest test cache
npm test -- --clearCache

REM Kill process on port 37836
netstat -ano | findstr :37836
REM Note the PID, then:
taskkill /PID <PID> /F
```

### 5. Review Troubleshooting Section

Refer to the comprehensive [Troubleshooting](#-troubleshooting-windows-specific-solutions) section above for:
- Module not found errors
- MongoDB connection issues
- Port conflicts
- CORS errors
- Authentication problems
- Test failures
- Memory issues
- Windows-specific problems

### 6. Check Documentation

- Browse `/api-docs` at `http://localhost:37836/api-docs`
- Review `README.md` files in the project
- Check MongoDB documentation
- Review Node.js documentation

### 7. Development Community

- Node.js Community: [https://nodejs.org/en/community/](https://nodejs.org/en/community/)
- MongoDB Community: [https://www.mongodb.com/community/forums/](https://www.mongodb.com/community/forums/)
- Stack Overflow: Tag your questions with `node.js`, `express`, `mongodb`

---

## 💡 Tips for Windows Developers

### Best Practices

1. **Use PowerShell or Windows Terminal** for better command-line experience
2. **Add Node.js and MongoDB to Windows Defender exclusions** for better performance
3. **Keep Windows and development tools updated**
4. **Use WSL2** for Linux compatibility (optional but recommended)
5. **Back up your database regularly** using `mongodump`
6. **Use Git for version control** even in local development

### Recommended Windows Terminal Setup

1. Install [Windows Terminal](https://www.microsoft.com/store/productId/9N0DX20HK701) from Microsoft Store
2. Set default profile to PowerShell or Command Prompt
3. Install Oh My Posh for better terminal prompts (optional)

### VS Code Extensions for Windows

Install these extensions for better development experience:
- **ESLint** - JavaScript linting
- **Prettier** - Code formatter
- **Thunder Client** - API testing
- **MongoDB for VS Code** - Database management
- **GitLens** - Enhanced Git integration
- **Error Lens** - Inline error display
- **Path Intellisense** - Auto-complete paths
- **TODO Highlight** - Highlight TODO comments

---

## ✅ Success Checklist

Mark these off as you complete them:

- [ ] Node.js 18+ installed and verified (`node --version`)
- [ ] npm 9+ installed and verified (`npm --version`)
- [ ] MongoDB 7.0+ installed and service running
- [ ] Git installed (optional but recommended)
- [ ] VS Code installed with recommended extensions
- [ ] Project cloned/downloaded to appropriate directory
- [ ] Dependencies installed (`npm install` completed)
- [ ] `.env` file created and configured
- [ ] JWT secrets generated and added to `.env`
- [ ] MongoDB connection verified (`mongosh` works)
- [ ] Server starts successfully (`npm run dev`)
- [ ] Health check endpoint returns success
- [ ] Swagger UI accessible at `/api-docs`
- [ ] Tests pass (`npm test`)
- [ ] VS Code debugging configured (optional)
- [ ] Project documentation reviewed

---

**Version:** 1.0.0 (Windows Edition)
**Platform:** Windows 10/11
**Last Updated:** February 2026
**Status:** ✅ Production-Ready

---

**🎉 Congratulations!** You're all set up and ready to develop with RetireRich AI on Windows!

Happy Coding! 🚀💻
