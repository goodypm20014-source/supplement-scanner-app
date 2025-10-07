const http = require('http');
const https = require('https');

const PORT = 3001;
const BACKEND_HOST = '145.223.96.213';
const BACKEND_PORT = 80;

const server = http.createServer((req, res) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);

  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Proxy the request
  const options = {
    hostname: BACKEND_HOST,
    port: BACKEND_PORT,
    path: req.url,
    method: req.method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': req.headers.authorization || '',
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    console.log(`  → Backend responded: ${proxyRes.statusCode}`);
    
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (error) => {
    console.error('  ✗ Proxy error:', error.message);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      error: 'Proxy error', 
      message: error.message 
    }));
  });

  // Forward request body
  req.pipe(proxyReq);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════╗');
  console.log('║   🚀 Proxy Server Running                         ║');
  console.log('╠═══════════════════════════════════════════════════╣');
  console.log(`║   Local:    http://localhost:${PORT}                 ║`);
  console.log(`║   Network:  http://0.0.0.0:${PORT}                   ║`);
  console.log(`║   Backend:  http://${BACKEND_HOST}       ║`);
  console.log('╠═══════════════════════════════════════════════════╣');
  console.log('║   Ready to proxy requests to backend!            ║');
  console.log('╚═══════════════════════════════════════════════════╝');
  console.log('');
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use`);
  } else {
    console.error('Server error:', error);
  }
  process.exit(1);
});
