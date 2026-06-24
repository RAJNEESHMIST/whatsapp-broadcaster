import { Server } from 'socket.io';

let io = null;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Allow all origins for MVP dev
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    // Authenticate/identify user by userId passed in handshake
    const userId = socket.handshake.auth?.userId || socket.handshake.query?.userId;

    if (userId) {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} socket connected: ${socket.id}`);
    } else {
      console.log(`Anonymous socket connected: ${socket.id}`);
    }

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO is not initialized!');
  }
  return io;
};

export const emitToUser = (userId, event, data) => {
  if (io && userId) {
    io.to(`user_${userId.toString()}`).emit(event, data);
  }
};

export const emitToAll = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};
