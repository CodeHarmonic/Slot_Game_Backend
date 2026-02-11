import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { handleConnection } from './socket/gameHandlers';

// Server configuration
const PORT = 3001;
const FRONTEND_URL = 'http://localhost:8080';

// Create Express app
const app = express();

// Enable CORS for the frontend
app.use(cors({
  origin: FRONTEND_URL,
  methods: ['GET', 'POST'],
  credentials: true,
}));

// Parse JSON bodies
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Create HTTP server
const httpServer = createServer(app);

// Create Socket.IO server with CORS configuration
const io = new Server(httpServer, {
  cors: {
    origin: FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  // Connection settings
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Handle socket connections
io.on('connection', (socket) => {
  handleConnection(io, socket);
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`[SERVER] ========================================`);
  console.log(`[SERVER] Slot Game Backend Server`);
  console.log(`[SERVER] ========================================`);
  console.log(`[SERVER] HTTP Server running on http://localhost:${PORT}`);
  console.log(`[SERVER] WebSocket Server running on ws://localhost:${PORT}`);
  console.log(`[SERVER] Health check: http://localhost:${PORT}/health`);
  console.log(`[SERVER] CORS enabled for: ${FRONTEND_URL}`);
  console.log(`[SERVER] ========================================`);
  console.log(`[SERVER] Waiting for connections...`);
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('[SERVER] SIGTERM received. Shutting down gracefully...');
  httpServer.close(() => {
    console.log('[SERVER] HTTP server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('[SERVER] SIGINT received. Shutting down gracefully...');
  httpServer.close(() => {
    console.log('[SERVER] HTTP server closed.');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('[SERVER] Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[SERVER] Unhandled Rejection at:', promise, 'reason:', reason);
});

export { app, httpServer, io };
