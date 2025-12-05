# Simple migration script - uses DIRECT_DATABASE_URL for migrations, restores Session Pooler after

Write-Host "=== Running Prisma Migration ===" -ForegroundColor Cyan
Write-Host ""

# Read .env
$envContent = Get-Content .env -Raw
Copy-Item .env .env.backup

# Extract DIRECT_DATABASE_URL (handles spaces around =)
$directMatch = [regex]::Match($envContent, 'DIRECT_DATABASE_URL\s*=\s*"([^"]+)"')

if (-not $directMatch.Success) {
    Write-Host "ERROR: DIRECT_DATABASE_URL not found in .env" -ForegroundColor Red
    Write-Host "Add it like: DIRECT_DATABASE_URL=`"your-direct-connection-string`"" -ForegroundColor Yellow
    Copy-Item .env.backup .env -Force
    Remove-Item .env.backup
    exit 1
}

$directUrl = $directMatch.Groups[1].Value
Write-Host "✓ Found DIRECT_DATABASE_URL" -ForegroundColor Green

# Switch to direct connection
$newEnv = $envContent -replace 'DATABASE_URL="[^"]+"', "DATABASE_URL=`"$directUrl`""
$newEnv | Set-Content .env
Write-Host "✓ Switched to DIRECT_DATABASE_URL for migration" -ForegroundColor Green
Write-Host ""

# Run migration
Write-Host "Running: prisma db push..." -ForegroundColor Cyan
docker-compose run --rm web pnpm db:push

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Running: prisma generate..." -ForegroundColor Cyan
    docker-compose run --rm web pnpm db:generate
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✓ Migration complete!" -ForegroundColor Green
    }
} else {
    Write-Host ""
    Write-Host "✗ Migration failed" -ForegroundColor Red
}

# Restore Session Pooler
Write-Host ""
Write-Host "Restoring Session Pooler connection..." -ForegroundColor Yellow
Copy-Item .env.backup .env -Force
Remove-Item .env.backup
Write-Host "✓ Restored DATABASE_URL to Session Pooler" -ForegroundColor Green

