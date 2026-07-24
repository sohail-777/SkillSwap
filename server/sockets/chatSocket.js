const Message = require("../models/Message");
const Notification = require("../models/Notification");

// Module 10 — Chat System: real-time text, typing indicator, read receipts
const onlineUsers = new Map(); // userId -> socketId

const initChatSocket = (io) => {
  io.on("connection", (socket) => {
    socket.on("user:online", (userId) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;
      io.emit("presence:update", Array.from(onlineUsers.keys()));
    });

    socket.on("chat:join", (roomId) => {
      socket.join(roomId);
    });

    socket.on("chat:message", async (data) => {
      const { senderId, receiverId, message, file } = data;
      try {
        const saved = await Message.create({ sender: senderId, receiver: receiverId, message, file });

        const receiverSocket = onlineUsers.get(receiverId);
        if (receiverSocket) {
          io.to(receiverSocket).emit("chat:message", saved);
        }
        const senderSocket = onlineUsers.get(senderId);
        if (senderSocket) {
          io.to(senderSocket).emit("chat:message", saved);
        }
      } catch (err) {
        socket.emit("chat:error", { message: "Failed to send message" });
      }
    });

    socket.on("chat:typing", ({ senderId, receiverId, isTyping }) => {
      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) {
        io.to(receiverSocket).emit("chat:typing", { senderId, isTyping });
      }
    });

    socket.on("chat:read", async ({ senderId, receiverId }) => {
      await Message.updateMany({ sender: senderId, receiver: receiverId, read: false }, { read: true });
      const senderSocket = onlineUsers.get(senderId);
      if (senderSocket) {
        io.to(senderSocket).emit("chat:read", { by: receiverId });
      }
    });

    socket.on("notify:send", ({ userId, notification }) => {
      const targetSocket = onlineUsers.get(userId);
      if (targetSocket) {
        io.to(targetSocket).emit("notify:new", notification);
      }
    });

    socket.on("disconnect", () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit("presence:update", Array.from(onlineUsers.keys()));
      }
    });
  });
};

module.exports = { initChatSocket };
