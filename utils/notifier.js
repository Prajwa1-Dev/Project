// Filename: utils/notifier.js

let io;

module.exports = {
  /**
   * Initializes the notifier with the main Socket.IO instance.
   * This must be called once in server.js.
   * @param {object} socketIoInstance - The main Socket.IO server instance.
   */
  init: (socketIoInstance) => {
    io = socketIoInstance;
    return io;
  },

  /**
   * Sends a status update to a specific logged-in user's private room.
   * @param {string} userId - The ID of the user to notify.
   * @param {object} emergencyData - The data payload for the update.
   */
  sendStatusUpdate: (userId, emergencyData) => {
    if (io) {
      console.log(`Emitting 'emergency:status:update' to user room: ${userId}`);
      io.to(userId).emit('emergency:status:update', emergencyData);
    } else {
      console.error("Notifier not initialized. Cannot send status update.");
    }
  },

  /**
   * Broadcasts a message to all clients in a specific room.
   * This is used for guest tracking pages, where the room name is the trackingToken.
   * @param {string} room - The name of the room to broadcast to.
   * @param {string} event - The name of the event to emit.
   * @param {object} data - The data payload to send.
   */
  broadcastToRoom: (room, event, data) => {
    if (io) {
      console.log(`Broadcasting event '${event}' to room: ${room}`);
      io.to(room).emit(event, data);
    } else {
      console.error("Notifier not initialized. Cannot broadcast to room.");
    }
  }
};