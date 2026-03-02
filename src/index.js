require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require("cors");
const { Server } = require("socket.io");

const apiRoutes = require('./routers/RoutePath.js');
const authRoutes = require('./routers/Authentication/Auth.js');
const adminRoutes = require('./routers/Admin/AdminManagement.js')
const orgRoutes = require("./routers/Organization/OrgManagement.js")

const app = express();
const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"]
  }
});


app.set("io", io);

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join user room (for private messaging)
  socket.on("join", (userId) => {
    socket.join(userId);
    console.log("User joined room:", userId);
  });

  // Join conversation room
  socket.on("join-conversation", (conversationId) => {
    socket.join(`conversation_${conversationId}`);
  });

  // Send message
  socket.on("send-message", (message) => {
    const room = `conversation_${message.conversationId}`;

    // Broadcast to room
    io.to(room).emit("new-message", message);

    // Also notify receiver (optional)
    if (message.receiverId) {
      io.to(message.receiverId).emit("new-message", message);
    }
  });

  // Typing indicator
  socket.on("typing", ({ conversationId, isTyping }) => {
    socket.to(`conversation_${conversationId}`).emit("typing", {
      conversationId,
      userId: socket.id,
      isTyping,
    });
  });

  // Mark message read
  socket.on("mark-read", ({ conversationId }) => {
    socket.to(`conversation_${conversationId}`).emit("message-read", {
      conversationId,
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

app.use(cors());
app.use(express.json());
console.log(__dirname);


// Routes
app.use('/api', apiRoutes);
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/org', orgRoutes)

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
