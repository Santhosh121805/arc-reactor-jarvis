@echo off
REM Arc Reactor Companion - API Test Suite for Windows

setlocal enabledelayedexpansion

set BASE_URL=http://localhost:3001
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c%%a%%b)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (set mytime=%%a%%b)
set USER_ID=demo-user-!mydate!-!mytime!

echo.
echo Test Suite: Arc Reactor Companion
echo Base URL: %BASE_URL%
echo User ID: %USER_ID%
echo.

REM Test 1: Health Check
echo Testing: Health Check
curl -X GET -H "Content-Type: application/json" "%BASE_URL%/health"
echo.
echo.

REM Test 2: API Info
echo Testing: API Info
curl -X GET "%BASE_URL%/"
echo.
echo.

REM Test 3: Start Conversation
echo Testing: Start Conversation
for /f %%i in ('curl -s -X POST -H "Content-Type: application/json" -H "X-User-ID: %USER_ID%" -d "{}" "%BASE_URL%/api/chat/start" ^| find /v ""') do set CONV_ID=%%i

echo Conversation started. Response above.
echo.

REM Test 4: Developer Context
echo Testing: Developer Context Update
curl -X POST -H "Content-Type: application/json" -H "X-User-ID: %USER_ID%" ^
  -d "{\"projectType\":\"web\",\"language\":\"typescript\",\"frameworks\":[\"react\"]}" ^
  "%BASE_URL%/api/developer/context"
echo.
echo.

REM Test 5: Get Statistics
echo Testing: Get Statistics
curl -X GET -H "X-User-ID: %USER_ID%" "%BASE_URL%/api/stats"
echo.
echo.

echo Test suite completed!
pause
