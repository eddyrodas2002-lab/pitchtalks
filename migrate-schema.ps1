# PowerShell script to migrate Prisma schema changes
# This temporarily switches to direct connection for schema changes

Write-Host "=== Prisma Schema Migration ===" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "ERROR: .env file not found!" -ForegroundColor Red
    exit 1
}

# Backup current .env
Copy-Item .env .env.backup
Write-Host "✓ Backed up .env to .env.backup" -ForegroundColor Green

Write-Host ""
Write-Host "IMPORTANT: You need to temporarily use the DIRECT connection (port 5432)" -ForegroundColor Yellow
Write-Host "for schema changes. The Session Pooler doesn't support migrations." -ForegroundColor Yellow
Write-Host ""
Write-Host "Steps:"
Write-Host "1. Edit .env and change DATABASE_URL to direct connection (port 5432)"
Write-Host "2. Run: docker-compose run --rm web pnpm db:push"
Write-Host "3. Run: docker-compose run --rm web pnpm db:generate"
Write-Host "4. Change DATABASE_URL back to Session Pooler (port 6543)"
Write-Host "5. Restore backup: Copy-Item .env.backup .env"
Write-Host ""

$continue = Read-Host "Have you updated .env with direct connection? (y/n)"
if ($continue -ne "y") {
    Write-Host "Please update .env first, then run this script again." -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "Pushing schema to database..." -ForegroundColor Cyan
docker-compose run --rm web pnpm db:push

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Generating Prisma Client..." -ForegroundColor Cyan
    docker-compose run --rm web pnpm db:generate
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✓ Schema migration complete!" -ForegroundColor Green
        Write-Host ""
        Write-Host "DON'T FORGET: Switch DATABASE_URL back to Session Pooler (port 6543)" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "✗ Migration failed. Check the error above." -ForegroundColor Red
}

