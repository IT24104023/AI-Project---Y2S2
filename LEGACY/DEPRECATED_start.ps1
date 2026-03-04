# DentAI - Local Launch Script
# Starts: Flask Backend (port 5000) + Vite Frontend (port 5173)

$ROOT = Split-Path -Parent $MyInvocation.MyCommand.Path
$BACKEND = Join-Path $ROOT "backend"
$FRONTEND = Join-Path $ROOT "frontend"
$VENV = Join-Path $BACKEND "venv\Scripts\Activate.ps1"
$PIP = Join-Path $BACKEND "venv\Scripts\pip.exe"
$PYTHON = Join-Path $BACKEND "venv\Scripts\python.exe"

Write-Host ""
Write-Host "  DentAI - AI-Powered Dental Diagnostic System" -ForegroundColor Cyan
Write-Host "  =============================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check / create Python venv
if (-not (Test-Path $VENV)) {
  Write-Host "  [!] Virtual environment not found." -ForegroundColor Yellow
  Write-Host "  [*] Creating virtual environment..." -ForegroundColor Cyan
  python -m venv "$BACKEND\venv"
  Write-Host "  [+] Venv created" -ForegroundColor Green
}

# 2. Install Python dependencies
Write-Host "  [*] Installing/verifying Python dependencies..." -ForegroundColor Cyan
& $PIP install -r "$BACKEND\requirements.txt" --quiet
Write-Host "  [+] Python deps ready" -ForegroundColor Green

# 3. Install Node dependencies if missing
if (-not (Test-Path "$FRONTEND\node_modules")) {
  Write-Host "  [*] Installing Node dependencies..." -ForegroundColor Cyan
  Push-Location $FRONTEND
  npm install
  Pop-Location
  Write-Host "  [+] Node deps ready" -ForegroundColor Green
}
else {
  Write-Host "  [+] Node deps already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "  [*] Starting servers..." -ForegroundColor Cyan
Write-Host ""

# 4. Start Flask Backend in a new window
$backendCmd = "cd '$BACKEND'; Write-Host '[BACKEND] Starting Flask on http://localhost:5000' -ForegroundColor Cyan; & '$VENV'; & '$PYTHON' app.py"
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $backendCmd

# Wait for Flask to boot
Write-Host "  [*] Waiting for Flask to start (5s)..." -ForegroundColor DarkGray
Start-Sleep -Seconds 5

# 5. Start Vite Frontend in a new window
$frontendCmd = "cd '$FRONTEND'; Write-Host '[FRONTEND] Starting Vite on http://localhost:5173' -ForegroundColor Cyan; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $frontendCmd

Start-Sleep -Seconds 4

# 6. Open browser
Write-Host "  [+] Backend  ->  http://localhost:5000" -ForegroundColor Green
Write-Host "  [+] Frontend ->  http://localhost:5173" -ForegroundColor Green
Write-Host "  [+] Health   ->  http://localhost:5000/api/health" -ForegroundColor Green
Write-Host ""
Write-Host "  Opening browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "  [+] DentAI is running! Close the terminal windows to stop." -ForegroundColor Green
Write-Host ""
