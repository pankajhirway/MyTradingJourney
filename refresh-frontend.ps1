# =====================================================
# Refresh Frontend Container Script
# =====================================================
# This script rebuilds and restarts only the frontend container
# without affecting other services (postgres, redis, backend)
# =====================================================

Write-Host "====================================" -ForegroundColor Cyan
Write-Host "Refreshing Frontend Container..." -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan

# Stop the frontend container
Write-Host "`n[1/3] Stopping frontend container..." -ForegroundColor Yellow
docker stop trading_journal_frontend

# Remove the frontend container
Write-Host "[2/3] Removing frontend container..." -ForegroundColor Yellow
docker rm trading_journal_frontend

# Rebuild and start the frontend container
Write-Host "[3/3] Rebuilding and starting frontend container..." -ForegroundColor Yellow
docker-compose up -d --build frontend

# Check if frontend is running
Write-Host "`n====================================" -ForegroundColor Cyan
Write-Host "Checking frontend status..." -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan

Start-Sleep -Seconds 3

$frontendStatus = docker ps --filter "name=trading_journal_frontend" --format "{{.Status}}"
if ($frontendStatus) {
    Write-Host "`n✓ Frontend is running!" -ForegroundColor Green
    Write-Host "  Status: $frontendStatus" -ForegroundColor Gray
    Write-Host "  URL: http://localhost:3000" -ForegroundColor Gray
} else {
    Write-Host "`n✗ Frontend failed to start!" -ForegroundColor Red
    Write-Host "  Check logs with: docker logs trading_journal_frontend" -ForegroundColor Gray
}

Write-Host "`n====================================" -ForegroundColor Cyan
Write-Host "Done!" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
