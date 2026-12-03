const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

module.exports = function initSockets(httpServer) {
  const io = new Server(httpServer, { cors: { origin: env.clientUrls } });

  // Only logged-in users can connect
  io.use((socket, next) => {
    try {
      const payload = jwt.verify(socket.handshake.auth.token, env.jwtSecret);
      socket.userId = payload.id;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`); // private room per user
    socket.emit('notification', { message: 'Live updates connected' });
  });

  return io;
};
