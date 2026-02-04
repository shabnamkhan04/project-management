const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: '*',
    },
  });

  // 🔐 Authenticate each socket connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        console.log('❌ No token provided');
        return next(new Error('No token'));
      }

      // ✅ Use the same secret as in auth.js and .env
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'myverystrongsecret');

      const user = await User.findById(decoded.id);
      if (!user) {
        console.log('❌ User not found for socket');
        return next(new Error('User not found'));
      }

      socket.user = { id: user._id.toString(), role: user.role };
      console.log(`✅ Socket authenticated: ${user.email} (${user.role})`);
      next();
    } catch (e) {
      console.error('💥 Socket auth failed:', e.message);
      next(new Error('Authentication failed'));
    }
  });

  // 🎧 Handle new connections
  io.on('connection', (socket) => {
    const { id, role } = socket.user;
    console.log(`🔗 Socket connected: ${socket.id}, user: ${id}, role: ${role}`);

    socket.join(id);   // Private room for user
    socket.join(role); // Role-based room

    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
}

// 🎯 Utility functions to emit events
function sendToUser(userId, event, payload) {
  if (!io) return;
  io.to(userId.toString()).emit(event, payload);
}

function sendToRole(role, event, payload) {
  if (!io) return;
  io.to(role).emit(event, payload);
}

module.exports = { initSocket, sendToUser, sendToRole };
