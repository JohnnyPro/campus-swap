#!/bin/bash

echo "🚀 Setting up CampusSwap..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Start PostgreSQL
echo "📦 Starting PostgreSQL database..."
docker-compose up -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Install dependencies
echo "📥 Installing dependencies..."
npm install

# Setup backend
echo "🔧 Setting up backend..."
cd backend
npm install
npm run db:push
npm run db:generate
cd ..

# Setup frontend
echo "🎨 Setting up frontend..."
cd frontend
npm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo "  npm run dev"
echo ""
echo "Or start them separately:"
echo "  Backend:  npm run dev:backend"
echo "  Frontend: npm run dev:frontend"
echo ""
echo "Access the application at: http://localhost:3000"
echo "Backend API at: http://localhost:3001"
