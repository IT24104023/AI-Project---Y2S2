# ╔══════════════════════════════════════════════════════════╗
# ║   DentAI – Local Launch Script                          ║
# ║   Starts: Flask Backend (port 5000) + Vite Frontend     ║
# ╚══════════════════════════════════════════════════════════╝

$ROOT = Split-Path -Parent $MyInvocation.MyCommand.Path
$BACKEND = Join-Path $ROOT "backend"
$FRONTEND = Join-Path $ROOT "frontend"
$VENV = Join-Path $BACKEND "venv\Scripts\Activate.ps1"

Write-Host ""
Write-Host "  ██████╗ ███████╗███╗   ██╗████████╗ █████╗ ██╗" -ForegroundColor Cyan
Write-Host "  ██╔══██╗██╔════╝████╗  ██║╚══██╔══╝██╔══██╗██║" -ForegroundColor Cyan
Write-Host "  ██║  ██║█████╗  ██╔██╗ ██║   ██║   ███████║██║" -ForegroundColor Cyan
Write-Host "  ██║  ██║██╔══╝  ██║╚██╗██║   ██║   ██╔══██║██║" -ForegroundColor Cyan
Write-Host "  ██████╔╝███████╗██║ ╚████║   ██║   ██║  ██║██║" -ForegroundColor Cyan
Write-Host "  ╚═════╝ ╚══════╝╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝╚═╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "  AI-Powered Dental Diagnostic System" -ForegroundColor White
Write-Host "  ─────────────────────────────────────" -ForegroundColor DarkGray
Write-Host ""

# ── 1. Check Python venv ────────────────────────────────────────────────────
if (-not (Test-Path $VENV)) {
    Write-Host "  [!] Virtual environment not found at $VENV" -ForegroundColor Yellow
    Write-Host "  [*] Creating virtual environment..." -ForegroundColor Cyan
    python -m venv "$BACKEND\venv"
    Write-Host "  [✓] Venv created" -ForegroundColor Green
}

# ── 2. Install Python dependencies ──────────────────────────────────────────
Write-Host "  [*] Installing Python dependencies..." -ForegroundColor Cyan
& "$BACKEND\venv\Scripts\pip.exe" install -r "$BACKEND\requirements.txt" --quiet
Write-Host "  [✓] Python deps ready" -ForegroundColor Green

# ── 3. Install Node dependencies ────────────────────────────────────────────
if (-not (Test-Path "$FRONTEND\node_modules")) {
    Write-Host "  [*] Installing Node dependencies..." -ForegroundColor Cyan
    Push-Location $FRONTEND
    npm install
    Pop-Location
    Write-Host "  [✓] Node deps ready" -ForegroundColor Green
} else {
    Write-Host "  [✓] Node deps already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "  ─────────────────────────────────────" -ForegroundColor DarkGray
Write-Host "  [*] Starting servers..." -ForegroundColor Cyan
Write-Host ""

# ── 4. Start Flask Backend in a new PowerShell window ───────────────────────
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
  cd '$BACKEND'
  Write-Host '  [BACKEND] DentAI Flask API' -ForegroundColor Cyan
  Write-Host '  [BACKEND] http://localhost:5000' -ForegroundColor Green
  Write-Host ''
  & '$VENV'
  python app.py
"@

# Wait for Flask to boot
Write-Host "  [*] Waiting for Flask to start..." -ForegroundColor DarkGray
Start-Sleep -Seconds 3

# ── 5. Start Vite Frontend in a new PowerShell window ────────────────────────
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
  cd '$FRONTEND'
  Write-Host '  [FRONTEND] DentAI Vite Dev Server' -ForegroundColor Cyan
  Write-Host '  [FRONTEND] http://localhost:5173' -ForegroundColor Green
  Write-Host ''
  npm run dev
"@

Start-Sleep -Seconds 4

# ── 6. Open browser ──────────────────────────────────────────────────────────
Write-Host "  [✓] Backend  →  http://localhost:5000" -ForegroundColor Green
Write-Host "  [✓] Frontend →  http://localhost:5173" -ForegroundColor Green
Write-Host "  [✓] API Docs  →  http://localhost:5000/api/health" -ForegroundColor Green
Write-Host ""
Write-Host "  Opening browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "  [✓] DentAI is running! Close the terminal windows to stop." -ForegroundColor Cyan
Write-Host ""
