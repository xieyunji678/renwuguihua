# Life Planning Frontend Setup Script for Windows

Write-Host "🚀 Setting up Life Planning Frontend..." -ForegroundColor Green

# Install dependencies
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Create .env file if not exists
if (-not (Test-Path ".env")) {
    Write-Host "📝 Creating .env file..." -ForegroundColor Yellow
    Copy-Item .env.example .env
}

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To start the development server, run: npm run dev" -ForegroundColor Cyan
