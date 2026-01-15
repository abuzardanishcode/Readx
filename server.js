import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NODE_ENV === 'production' 
        ? process.env.NEXT_PUBLIC_APP_URL 
        : 'http://localhost:3000',
      methods: ['GET', 'POST']
    }
  });

  // Store user socket connections: userId -> socketId
  const userSockets = new Map();
  
  // Store active conversations: conversationId -> Set of socketIds
  const conversationRooms = new Map();

  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);

    // User joins with their ID
    socket.on('join', (userId) => {
      socket.userId = userId;
      socket.join(`user_${userId}`);
      userSockets.set(userId, socket.id);
      console.log(`👤 User ${userId} joined with socket ${socket.id}`);
      
      // Notify user they're connected
      socket.emit('connection_status', { connected: true, userId });
    });

    // Join conversation room
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conversation_${conversationId}`);
      
      // Track conversation rooms
      if (!conversationRooms.has(conversationId)) {
        conversationRooms.set(conversationId, new Set());
      }
      conversationRooms.get(conversationId).add(socket.id);
      
      console.log(`💬 Socket ${socket.id} joined conversation ${conversationId}`);
      console.log(`   Active users in conversation: ${conversationRooms.get(conversationId).size}`);
    });

    // Leave conversation room
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
      
      if (conversationRooms.has(conversationId)) {
        conversationRooms.get(conversationId).delete(socket.id);
        if (conversationRooms.get(conversationId).size === 0) {
          conversationRooms.delete(conversationId);
        }
      }
      
      console.log(`👋 Socket ${socket.id} left conversation ${conversationId}`);
    });

    // Handle new message
    socket.on('send_message', (data) => {
      const { conversationId, message } = data;
      console.log(`📨 New message in conversation ${conversationId}`);
      
      // Broadcast to all users in conversation except sender
      socket.to(`conversation_${conversationId}`).emit('new_message', message);
      
      // Notify other participants for unread count
      if (message.conversation?.participants) {
        message.conversation.participants.forEach(participant => {
          if (participant._id !== message.sender._id) {
            io.to(`user_${participant._id}`).emit('new_message_notification', {
              conversationId,
              message,
              sender: message.sender
            });
          }
        });
      }
    });

    // Handle message deletion - FIXED: Broadcast to ALL including sender
    socket.on('delete_message', (data) => {
      const { conversationId, messageId } = data;
      console.log(`🗑️ Broadcasting message deletion: ${messageId} in conversation ${conversationId}`);
      
      // KEY FIX: Use io.in() to send to ALL users in the room (including sender)
      io.in(`conversation_${conversationId}`).emit('message_deleted', {
        conversationId,
        messageId
      });
      
      console.log(`✅ Delete event broadcasted to ALL users in conversation_${conversationId}`);
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { conversationId } = data;
      socket.to(`conversation_${conversationId}`).emit('user_typing', {
        userId: socket.userId,
        conversationId
      });
    });

    socket.on('stop_typing', (data) => {
      const { conversationId } = data;
      socket.to(`conversation_${conversationId}`).emit('user_stop_typing', {
        userId: socket.userId,
        conversationId
      });
    });

    // Handle message read
    socket.on('mark_read', (data) => {
      const { conversationId } = data;
      console.log(`✓✓ Messages marked as read in conversation ${conversationId}`);
      
      socket.to(`conversation_${conversationId}`).emit('messages_read', {
        conversationId,
        userId: socket.userId,
        readAt: new Date()
      });
      
      // Notify sender to refresh unread count
      socket.emit('refresh_unread_count');
    });

    // Handle conversation list updates
    socket.on('conversation_updated', (data) => {
      const { conversationId, participants } = data;
      
      // Notify all participants about conversation update
      participants.forEach(participantId => {
        io.to(`user_${participantId}`).emit('refresh_conversations');
      });
    });

    // Handle online status
    socket.on('user_online', (userId) => {
      socket.broadcast.emit('user_status_change', {
        userId,
        online: true,
        lastSeen: new Date()
      });
    });

    socket.on('user_offline', (userId) => {
      socket.broadcast.emit('user_status_change', {
        userId,
        online: false,
        lastSeen: new Date()
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('❌ Client disconnected:', socket.id);
      
      if (socket.userId) {
        userSockets.delete(socket.userId);
        
        // Notify others that user went offline
        socket.broadcast.emit('user_status_change', {
          userId: socket.userId,
          online: false,
          lastSeen: new Date()
        });
        
        // Clean up conversation rooms
        conversationRooms.forEach((sockets, conversationId) => {
          if (sockets.has(socket.id)) {
            sockets.delete(socket.id);
            if (sockets.size === 0) {
              conversationRooms.delete(conversationId);
            }
          }
        });
      }
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`🚀 Server ready on http://${hostname}:${port}`);
      console.log(`📡 Socket.IO ready`);
      console.log(`🔧 Environment: ${dev ? 'development' : 'production'}`);
    });
});
