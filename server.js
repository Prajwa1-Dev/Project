const http = require('http');
const { Server } = require('socket.io');
// --- THIS IS THE FIX ---
// Import and destructure both app and sessionMiddleware in one line
const { app, sessionMiddleware } = require('./app'); 
const notifier = require('./utils/notifier');

// Create the HTTP server (this will now receive the correct Express app)
const server = http.createServer(app);

// Create the Socket.io instance
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// Initialize our Notifier
notifier.init(io);

// Share Express session with Socket.IO
io.use((socket, next) => {
  sessionMiddleware(socket.request, {}, next);
});

// Handle all incoming socket connections
io.on('connection', socket => {
  console.log('🚑 Client connected:', socket.id);

  if (socket.request.user) {
    const userId = socket.request.user._id.toString();
    socket.join(userId);
    console.log(`Authenticated user ${userId} joined their private room.`);
  }

  socket.on('joinRoom', roomId => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room: ${roomId}`);
  });

  socket.on('ambulanceLocation', data => {
    io.to(data.roomId).emit('locationUpdate', data);
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚑 ResQNet server running at http://localhost:${PORT}`));