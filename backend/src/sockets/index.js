import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let io = null;

/**
 * Socket.IO serverini HTTP server ustiga o'rnatadi.
 * 6-bosqichda: JWT handshake autentifikatsiyasi, chat, online status, typing, notification.
 */
export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: env.clientOrigins, credentials: true },
  });

  io.on('connection', (socket) => {
    logger.info(`Socket ulandi: ${socket.id}`);
    socket.on('disconnect', () => logger.info(`Socket uzildi: ${socket.id}`));
  });

  return io;
}

export const getIO = () => {
  if (!io) throw new Error('Socket.IO hali ishga tushirilmagan');
  return io;
};
