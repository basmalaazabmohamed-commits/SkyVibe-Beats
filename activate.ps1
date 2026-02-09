# Activate Python venv from project root
# Run: .\activate.ps1
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$activatePath = Join-Path $scriptDir "venv\Scripts\Activate.ps1"
if (Test-Path $activatePath) {
    & $activatePath
    Write-Host "Virtual environment activated. Run: uvicorn app.main:app --reload" -ForegroundColor Green
} else {
    Write-Host "venv not found. Create it with: python -m venv venv" -ForegroundColor Yellow
}
