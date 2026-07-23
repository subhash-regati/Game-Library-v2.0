@echo off
title Backloggd Local - Diagnostics
echo.
echo ============================================
echo   Backloggd Local - Diagnostic Check
echo ============================================
echo.
echo This window will NOT close. Please share
echo a screenshot of everything below.
echo.
echo ============================================
echo.

echo --- 1. Current directory ---
cd
echo.

echo --- 2. PATH variable (searching for nodejs) ---
echo %PATH% | findstr /I "nodejs"
echo.

echo --- 3. Common Node.js install locations ---
if exist "C:\Program Files\nodejs\node.exe" (
  echo   [FOUND] C:\Program Files\nodejs\node.exe
) else (
  echo   [MISSING] C:\Program Files\nodejs\node.exe
)
if exist "C:\Program Files (x86)\nodejs\node.exe" (
  echo   [FOUND] C:\Program Files (x86)\nodejs\node.exe
) else (
  echo   [MISSING] C:\Program Files (x86)\nodejs\node.exe
)
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" (
  echo   [FOUND] %LOCALAPPDATA%\Programs\nodejs\node.exe
) else (
  echo   [MISSING] %LOCALAPPDATA%\Programs\nodejs\node.exe
)
echo.

echo --- 4. Trying to run 'node --version' ---
where node 2>nul
node --version
echo   (Exit code from above: %ERRORLEVEL%)
echo.

echo --- 5. Trying to run 'npm --version' ---
where npm 2>nul
npm --version
echo   (Exit code from above: %ERRORLEVEL%)
echo.

echo --- 6. Files in current folder ---
dir /b
echo.

echo ============================================
echo Diagnostics complete.
echo Please take a screenshot of this whole window
echo and share it. DO NOT close this window yet.
echo ============================================
echo.
pause
