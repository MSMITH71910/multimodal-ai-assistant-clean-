#!/bin/bash

echo "🚀 Starting Multimodal AI Assistant"
echo "=================================="
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  No .env file found. Please create one with your API keys."
    echo "   Copy .env.example to .env and add your keys."
    exit 1
fi

# Check if node_modules exist
if [ ! -d "node_modules" ] || [ ! -d "server/node_modules" ] || [ ! -d "client/node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm run install-all
fi

echo "🔧 Checking server health..."
cd server
npm run dev &
SERVER_PID=$!
cd ..

# Wait a moment for server to start
sleep 3

# Check if server is running
if curl -s http://localhost:5000/api/health > /dev/null; then
    echo "✅ Server is running on port 5000"
else
    echo "❌ Server failed to start"
    kill $SERVER_PID 2>/dev/null
    exit 1
fi

echo "🌐 Starting client..."
cd client
npm start &
CLIENT_PID=$!
cd ..

echo ""
echo "🎉 Application started successfully!"
echo ""
echo "📍 URLs:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo "   Health:   http://localhost:5000/api/health"
echo ""
echo "🛑 To stop the application, press Ctrl+C"
echo ""

# Wait for user to stop
trap "echo ''; echo '🛑 Stopping application...'; kill $SERVER_PID $CLIENT_PID 2>/dev/null; exit 0" INT

wait