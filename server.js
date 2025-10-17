const http = require('http');
const { Server } = require('socket.io');
const { app, sessionMiddleware } = require('./app'); 
const notifier = require('./utils/notifier');
require('./utils/scheduler'); // This line starts the scheduler

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', methods: ['GET', 'POST'] } });

notifier.init(io);
io.use((socket, next) => sessionMiddleware(socket.request, {}, next));
io.on('connection', socket => {
  if (socket.request.user) { socket.join(socket.request.user._id.toString()); }
  socket.on('joinRoom', roomId => socket.join(roomId));
  socket.on('ambulanceLocation', data => io.to(data.roomId).emit('locationUpdate', data));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚑 ResQNet server running at http://localhost:${PORT}`));