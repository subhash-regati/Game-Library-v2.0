@echo off
title Backloggd Local
cd /d "%~dp0"

echo.
echo ============================================
echo   Backloggd Local - Starting up...
echo ============================================
echo.

REM Find Node.js
node --version >nul 2>nul
if not errorlevel 1 goto :node_ok

if exist "C:\Program Files\nodejs\node.exe" (
  set "PATH=C:\Program Files\nodejs;%PATH%"
  goto :node_ok
)
if exist "C:\Program Files (x86)\nodejs\node.exe" (
  set "PATH=C:\Program Files (x86)\nodejs;%PATH%"
  goto :node_ok
)
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" (
  set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
  goto :node_ok
)

echo.
echo [ERROR] Node.js not found. Install from https://nodejs.org (LTS)
echo.
echo Press any key to close...
pause >nul
exit /b 1

:node_ok
echo [OK] Node.js found:
node --version
echo.

set "DATABASE_URL=file:%~dp0db\custom.db"
if not exist "db" mkdir db

if exist "node_modules" goto :start_server

echo [First run] Installing dependencies... 2-5 minutes.
echo.
call npm install
if errorlevel 1 (
  echo [ERROR] npm install failed.
  pause >nul
  exit /b 1
)
echo.
echo [First run] Generating Prisma client...
call npx prisma generate
if errorlevel 1 (
  echo [ERROR] prisma generate failed.
  pause >nul
  exit /b 1
)
if not exist "db\custom.db" (
  echo [First run] Creating database...
  call npx prisma db push
)

:start_server
echo.
echo [DB] Syncing database schema (adds missing columns safely)...
call npx prisma db push 2>nul
echo [OK] Database ready.
echo.
echo ============================================
echo   Server starting on http://localhost:3000
echo   (Also accessible from mobile on same WiFi!)
echo   Keep this window open while you use the app.
echo ============================================
echo.

REM Detect local IP address for mobile access
set LOCAL_IP=
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
  if not defined LOCAL_IP set LOCAL_IP=%%a
)
set LOCAL_IP=%LOCAL_IP: =%

REM Allow Next.js dev server to be accessed via the LAN IP without
REM "Blocked cross-origin request to Next.js dev resource" errors.
REM (Next.js blocks /_next/webpack-hmr and /_next/font/* when the origin
REM host is not "localhost" unless it is listed in allowedDevOrigins.)
if defined LOCAL_IP set ALLOWED_DEV_ORIGINS=%LOCAL_IP%

if defined LOCAL_IP (
  echo.
  echo ============================================
  echo   MOBILE ACCESS on same WiFi:
  echo   http://%LOCAL_IP%:3000
  echo ============================================
  echo.
  start "" http://%LOCAL_IP%:3000
) else (
  echo   Could not auto-detect WiFi IP. Run 'ipconfig' to find it.
  echo   Then open http://YOUR-IP:3000 on your phone.
  echo.
  start "" http://localhost:3000
)

REM Bind to 0.0.0.0 so the server accepts connections from other devices on the LAN
call npx next dev -p 3000 -H 0.0.0.0

echo.
echo Server stopped. Press any key to close.
pause >nul
