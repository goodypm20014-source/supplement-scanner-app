#!/bin/bash

# Start Proxy Server for React Native Development
# This script starts a local proxy server that tunnels HTTP requests
# from React Native to the backend API server

echo ""
echo "╔═══════════════════════════════════════════════════╗"
echo "║   🚀 Starting Proxy Server...                     ║"
echo "╚═══════════════════════════════════════════════════╝"
echo ""

# Kill existing proxy servers
pkill -f "node.*proxy-server.js" 2>/dev/null

# Start proxy server
cd "$(dirname "$0")"
nohup node proxy-server.js > /tmp/proxy.log 2>&1 &

sleep 2

# Check if running
if ps aux | grep -v grep | grep "proxy-server.js" > /dev/null; then
    echo "✅ Proxy server started successfully!"
    echo ""
    echo "📡 Proxy: http://localhost:3001"
    echo "🎯 Backend: http://145.223.96.213"
    echo ""
    echo "💡 React Native app will now use localhost:3001"
    echo ""
    echo "📝 Logs: tail -f /tmp/proxy.log"
    echo ""
else
    echo "❌ Failed to start proxy server"
    echo "Check logs: cat /tmp/proxy.log"
    exit 1
fi
