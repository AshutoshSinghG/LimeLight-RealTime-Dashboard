// Enhanced SSE Server for Limelight Dashboard
// Supports both live streaming and replay mode with speed controls
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const DATA_PATH = path.join(__dirname, 'data', 'device_stream_20min.jsonl');
const PORT = process.env.PORT || 8080;

// Load JSONL data
let dataLines = [];
try {
  dataLines = fs.readFileSync(DATA_PATH, 'utf-8').trim().split('\n');
  console.log(`✓ Loaded ${dataLines.length} records from ${DATA_PATH}`);
} catch (error) {
  console.error('✗ Error loading data file:', error.message);
  process.exit(1);
}

// CORS headers for production
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// SSE headers
const sseHeaders = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache',
  'Connection': 'keep-alive',
  ...corsHeaders
};

// Server instance
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200, corsHeaders);
    res.end();
    return;
  }

  // Route: Root endpoint with API documentation
  if (pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json', ...corsHeaders });
    res.end(JSON.stringify({
      name: 'Limelight Dashboard API',
      version: '1.0.0',
      endpoints: {
        '/stream': {
          method: 'GET',
          description: 'Live SSE stream (1 Hz, loops continuously)',
          example: 'http://localhost:8080/stream'
        },
        '/replay': {
          method: 'GET',
          description: 'Replay mode with speed control',
          params: {
            speed: 'number (1, 2, or 5) - default: 1'
          },
          example: 'http://localhost:8080/replay?speed=2'
        },
        '/health': {
          method: 'GET',
          description: 'Health check endpoint',
          example: 'http://localhost:8080/health'
        }
      },
      totalRecords: dataLines.length
    }, null, 2));
    return;
  }

  // Route: Health check
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json', ...corsHeaders });
    res.end(JSON.stringify({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      records: dataLines.length
    }));
    return;
  }

  // Route: Live stream (loops continuously at 1 Hz)
  if (pathname === '/stream') {
    console.log('[LIVE] Client connected');
    res.writeHead(200, sseHeaders);

    let index = 0;
    const sendEvent = () => {
      if (res.destroyed) return;

      try {
        res.write(`data: ${dataLines[index]}\n\n`);
        index = (index + 1) % dataLines.length;
      } catch (error) {
        console.error('[LIVE] Error sending data:', error.message);
        clearInterval(interval);
      }
    };

    // Send first event immediately
    sendEvent();

    // Continue sending at 1 Hz (1000ms)
    const interval = setInterval(sendEvent, 1000);

    // Cleanup on disconnect
    req.on('close', () => {
      clearInterval(interval);
      console.log('[LIVE] Client disconnected');
    });

    return;
  }

  // Route: Replay mode with speed control
  if (pathname === '/replay') {
    const speed = parseInt(query.speed) || 1;

    // Validate speed parameter
    if (![1, 2, 5].includes(speed)) {
      res.writeHead(400, { 'Content-Type': 'application/json', ...corsHeaders });
      res.end(JSON.stringify({
        error: 'Invalid speed parameter',
        message: 'Speed must be 1, 2, or 5',
        received: speed
      }));
      return;
    }

    console.log(`[REPLAY] Client connected (speed: ${speed}x)`);
    res.writeHead(200, sseHeaders);

    let index = 0;
    const interval = 1000 / speed; // Calculate interval based on speed

    const sendEvent = () => {
      if (res.destroyed) return;

      try {
        res.write(`data: ${dataLines[index]}\n\n`);
        index++;

        // Stop after all records sent (one-time playback)
        if (index >= dataLines.length) {
          clearInterval(timer);
          // Send completion event
          res.write('event: complete\ndata: {"message":"Replay complete"}\n\n');
          console.log(`[REPLAY] Playback complete (${dataLines.length} records, ${speed}x speed)`);
          // Keep connection open for a moment then close gracefully
          setTimeout(() => {
            res.end();
          }, 100);
        }
      } catch (error) {
        console.error('[REPLAY] Error sending data:', error.message);
        clearInterval(timer);
      }
    };

    // Send first event immediately
    sendEvent();

    // Continue at calculated interval
    const timer = setInterval(sendEvent, interval);

    // Cleanup on disconnect
    req.on('close', () => {
      clearInterval(timer);
      console.log(`[REPLAY] Client disconnected (sent ${index}/${dataLines.length} records)`);
    });

    return;
  }

  // Route: 404 for unknown endpoints
  res.writeHead(404, { 'Content-Type': 'application/json', ...corsHeaders });
  res.end(JSON.stringify({
    error: 'Not Found',
    message: `Endpoint ${pathname} not found`,
    availableEndpoints: ['/', '/stream', '/replay', '/health']
  }));
});

// Error handling
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`✗ Port ${PORT} is already in use`);
  } else {
    console.error('✗ Server error:', error);
  }
  process.exit(1);
});

// Start server
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Loaded ${dataLines.length} records (20-minute dataset)`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  • http://localhost:${PORT}/          - API documentation`);
  console.log(`  • http://localhost:${PORT}/stream    - Live mode (1 Hz loop)`);
  console.log(`  • http://localhost:${PORT}/replay    - Replay mode (default 1x)`);
  console.log(`  • http://localhost:${PORT}/replay?speed=2  - 2x speed`);
  console.log(`  • http://localhost:${PORT}/replay?speed=5  - 5x speed`);
  console.log(`  • http://localhost:${PORT}/health    - Health check`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n Shutting down gracefully...');
  server.close(() => {
    console.log('✓ Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n\n Received SIGTERM, shutting down...');
  server.close(() => {
    console.log('✓ Server closed');
    process.exit(0);
  });
});
