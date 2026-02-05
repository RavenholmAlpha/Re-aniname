import http from 'http';
import { Server } from 'socket.io';
import winston from 'winston';
import Transport from 'winston-transport';
import app from './app';
import { config } from './config';
import { logger } from './utils/logger';
import { taskQueue } from './core/queue';

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  socket.on('disconnect', () => {
    logger.info(`Socket disconnected: ${socket.id}`);
  });
});

taskQueue.on('task_added', (task) => {
  io.emit('task_update', { type: 'added', task });
});

taskQueue.on('task_update', (task) => {
  io.emit('task_update', { type: 'update', task });
});

// Custom Transport
class SocketTransport extends Transport {
    constructor(opts?: any) {
        super(opts);
    }

    log(info: any, callback: () => void) {
        io.emit('log', info);
        callback();
    }
}

logger.add(new SocketTransport());

server.listen(config.PORT, () => {
  logger.info(`Server running on port ${config.PORT}`);
});
