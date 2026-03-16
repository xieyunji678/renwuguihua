#!/bin/bash

echo "🚀 Setting up Life Planning Frontend..."

# Install dependencies
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Create .env file if not exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
fi

echo "✅ Setup complete!"
echo ""
echo "To start the development server, run: npm run dev"
