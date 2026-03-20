require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const { Server } = require("socket.io");

const apiRoutes = require('./routers/RoutePath.js');
const authRoutes = require('./routers/Authentication/Auth.js');
const adminRoutes = require('./routers/Admin/AdminManagement.js')
const orgRoutes = require("./routers/Organization/OrgManagement.js")



const app = express();
const server = http.createServer(app);





const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"]
  }
});


app.set("io", io);

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join user room 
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

    // Also notify receiver 
    if (message.receiverId) {
      io.to(message.receiverId).emit("new-message", message);
    }
  });



  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

const { ApiError } = require("./utils/ApiError");

// Routes
app.use('/api', apiRoutes);
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/org', orgRoutes)


/**
 *  Error Handler Middleware
 */
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  // Check  ApiError
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
      statusCode: err.statusCode
    });
  }

  // Fallback internal errors
  console.error("Internal Server Error:", err);
  return res.status(500).json({
    success: false,
    message: "An internal server error occurred",
    statusCode: 500
  });
});


// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
