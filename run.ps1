# Music + Weather + AI - Unified Run Script
# Builds frontend (if Node.js available) and starts backend
# Open http://127.0.0.1:8000

$ErrorActionPreference = "Stop"
# Refresh PATH so Node.js (installed via winget) is found in new terminals
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")

$root = $PSScriptRoot
$frontendNext = Join-Path $root "frontend-next"
$backendFrontend = Join-Path (Join-Path $root "backend") "frontend"

# Step 1: Build Next.js frontend (required for integration)
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js/npm not found. Install Node.js to run the integrated frontend." -ForegroundColor Red
    exit 1
}
Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
Push-Location $frontendNext
try {
    if (-not (Test-Path "node_modules")) {
        npm install
        if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
    }
    Write-Host "Building Next.js frontend..." -ForegroundColor Cyan
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build failed" }
    if (-not (Test-Path "out")) {
        throw "Build did not produce 'out' folder. Check next.config.js has output: 'export'."
    }
    Write-Host "Copying frontend to backend..." -ForegroundColor Cyan
    if (Test-Path $backendFrontend) { Remove-Item $backendFrontend -Recurse -Force }
    New-Item -ItemType Directory -Path $backendFrontend -Force | Out-Null
    Copy-Item -Path "out\*" -Destination $backendFrontend -Recurse -Force
    Write-Host "Frontend ready." -ForegroundColor Green
} catch {
    Write-Host "Frontend build failed: $_" -ForegroundColor Red
    Pop-Location
    exit 1
}
Pop-Location

# Step 2: Start backend
Write-Host "Starting backend at http://127.0.0.1:8000 ..." -ForegroundColor Cyan
$venvActivate = Join-Path $root "venv\Scripts\Activate.ps1"
$backendDir = Join-Path $root "backend"
if (Test-Path $venvActivate) {
    Set-Location $backendDir
    & $venvActivate
    uvicorn app.main:app --reload --host 127.0.0.1
} else {
    Write-Host "Virtual environment not found. Run: python -m venv venv" -ForegroundColor Red
    exit 1
}
