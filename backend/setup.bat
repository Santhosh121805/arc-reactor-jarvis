@echo off
REM Arc Reactor Companion - Quick Setup Script for Windows

echo.
echo 🚀 Arc Reactor Companion - Backend Setup
echo =========================================
echo.

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18 or later.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✓ Node.js version: %NODE_VERSION%
echo.

REM Install dependencies
echo 📦 Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)
echo ✓ Dependencies installed
echo.

REM Set up environment file
if not exist .env (
    echo 📝 Creating .env file from template...
    copy .env.example .env
    echo ✓ .env file created (please fill in your credentials)
    echo.
    echo Required credentials:
    echo   1. Vapi API Key (get from https://go.vapi.ai/signin)
    echo      Use code: vapixhackblr for $30 credits
    echo.
    echo   2. Qdrant instance
    echo      a) Local Docker: docker run -p 6333:6333 qdrant/qdrant:latest
    echo      b) Cloud: https://cloud.qdrant.io
    echo.
    echo   3. LLM API Key (OpenAI or Anthropic)
    echo      - OpenAI: https://platform.openai.com/api-keys
    echo      - Anthropic: https://console.anthropic.com/account/keys
    echo.
    echo Edit .env file with your credentials, then run: npm run dev
) else (
    echo ✓ .env file already exists
)

echo.
echo ✅ Setup complete!
echo.
echo Next steps:
echo   1. Edit .env with your credentials
echo   2. Ensure Qdrant is running (use docker command above if needed)
echo   3. Run: npm run dev
echo.
echo For more information, see README.md
echo.
pause
