const { Server } = require('socket.io');

let io = null;

function initSocket(server) {
  io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' },
  });

  io.on('connection', (socket) => {
    // Clients viewing a space join its room to receive live seat updates.
    socket.on('space:join', (spaceId) => socket.join(`space:${spaceId}`));
    socket.on('space:leave', (spaceId) => socket.leave(`space:${spaceId}`));
  });
  return io;
}

/** Push a seat change to everyone viewing that space (FR-RT-02). */
function emitSeatUpdate(spaceId, payload) {
  if (!io) return;
  io.to(`space:${spaceId}`).emit('seat:updated', { space_id: Number(spaceId), ...payload });
}

module.exports = { initSocket, emitSeatUpdate };
