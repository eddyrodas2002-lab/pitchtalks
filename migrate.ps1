# PowerShell script to run Prisma migrations using direct connection
# Automatically switches to DIRECT_DATABASE_URL if available

param(
    [switch]$Push,
    [switch]$Migrate,
    [string]$Name = "migration"
)

Write-Host "=== Prisma Migration Tool ===" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "ERROR: .env file not found!" -ForegroundColor Red
    exit 1
}

# Check if DIRECT_DATABASE_URL exists in .env
$envContent = Get-Content .env -Raw
$hasDirect = $envContent -match "DIRECT_DATABASE_URL"

if (-not $hasDirect) {
    Write-Host "WARNING: DIRECT_DATABASE_URL not found in .env" -ForegroundColor Yellow
    Write-Host "You need to add it for migrations to work." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Add this to your .env file:"
    Write-Host 'DIRECT_DATABASE_URL="postgresql://postgres:[PASSWORD]@[PROJECT].supabase.co:5432/postgres"' -ForegroundColor Cyan
    Write-Host ""
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne "y") {
        exit 0
    }
}

# Backup .env
Copy-Item .env .env.backup -ErrorAction SilentlyContinue
Write-Host "✓ Backed up .env" -ForegroundColor Green

# Temporarily switch to direct connection
Write-Host ""
Write-Host "Switching to direct connection for migration..." -ForegroundColor Cyan

if ($hasDirect) {
    # Extract DIRECT_DATABASE_URL and temporarily set DATABASE_URL to it
    $directUrl = ($envContent | Select-String -Pattern 'DIRECT_DATABASE_URL="([^"]+)"').Matches.Groups[1].Value
    
    # Create temp .env with direct connection
    $tempEnv = $envContent -replace 'DATABASE_URL="[^"]+"', "DATABASE_URL=`"$directUrl`""
    $tempEnv | Set-Content .env.temp
    
    # Use temp .env for migration
    Copy-Item .env.temp .env
    Write-Host "✓ Using DIRECT_DATABASE_URL" -ForegroundColor Green
} else {
    Write-Host "⚠ Using current DATABASE_URL (make sure it's the direct connection!)" -ForegroundColor Yellow
}

Write-Host ""

# Run the migration command
if ($Push) {
    Write-Host "Running: prisma db push" -ForegroundColor Cyan
    docker-compose run --rm web pnpm db:push
    $success = $LASTEXITCODE -eq 0
    
    if ($success) {
        Write-Host ""
        Write-Host "Generating Prisma Client..." -ForegroundColor Cyan
        docker-compose run --rm web pnpm db:generate
        $success = $LASTEXITCODE -eq 0
    }
} elseif ($Migrate) {
    Write-Host "Running: prisma migrate dev --name $Name" -ForegroundColor Cyan
    docker-compose run --rm web pnpm db:migrate --name $Name
    $success = $LASTEXITCODE -eq 0
} else {
    Write-Host "ERROR: Specify -Push or -Migrate" -ForegroundColor Red
    Write-Host ""
    Write-Host "Usage:" -ForegroundColor Yellow
    Write-Host "  .\migrate.ps1 -Push              # Push schema changes"
    Write-Host "  .\migrate.ps1 -Migrate -Name init # Create migration"
    exit 1
}

# Restore original .env
if ($hasDirect) {
    Copy-Item .env.backup .env
    Remove-Item .env.temp -ErrorAction SilentlyContinue
    Write-Host ""
    Write-Host "✓ Restored Session Pooler connection" -ForegroundColor Green
}

if ($success) {
    Write-Host ""
    Write-Host "✓ Migration complete!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "✗ Migration failed. Check errors above." -ForegroundColor Red
    Write-Host "Your .env has been restored." -ForegroundColor Yellow
}

