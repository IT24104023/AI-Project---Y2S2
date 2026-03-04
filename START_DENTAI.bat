@echo off
title DentAI - Local System
color 0A

echo.
echo  ==========================================
echo   DentAI ^| AI Dental Diagnostic System
echo   Database  : MySQL Workbench (dentai_db)
echo   Storage   : Local (backend/uploads/)
echo  ==========================================
echo.

:: ─── Ensure MySQL upload folders exist ───────────────────────────────────────
if not exist "backend\uploads\diagnostics"     mkdir "backend\uploads\diagnostics"
if not exist "backend\uploads\profiles"        mkdir "backend\uploads\profiles"
if not exist "backend\uploads\medical_records" mkdir "backend\uploads\medical_records"

:: ─── Start Flask Backend in a new window ─────────────────────────────────────
echo  [1/2] Starting Backend  ^(Flask + MySQL^) ...
start "DentAI Backend" cmd /k "cd /d %~dp0backend && venv\Scripts\python app.py"

:: ─── Wait 3 seconds for backend to initialise ────────────────────────────────
timeout /t 3 /nobreak >nul

:: ─── Start Vite Frontend in a new window ─────────────────────────────────────
echo  [2/2] Starting Frontend ^(React + Vite^) ...
start "DentAI Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

:: ─── Wait 4 seconds then open browser ────────────────────────────────────────
timeout /t 4 /nobreak >nul
echo.
echo  Opening browser at http://localhost:5173 ...
start http://localhost:5173

echo.
echo  ==========================================
echo   Both servers are running!
echo.
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:5000
echo.
echo   Login credentials:
echo   patient@demo.com  /  demo123
echo   doctor@demo.com   /  demo123
echo   admin@demo.com    /  demo123
echo  ==========================================
echo.
echo  Close the Backend and Frontend windows to stop the servers.
pause
