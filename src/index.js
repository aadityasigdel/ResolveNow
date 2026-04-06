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
app.set('trust proxy', 1); // Trust first proxy (Render, etc.) for express-rate-limit
const server = http.createServer(app);

//Socket.IO connecion 
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"]
  }
});


app.set("io", io);

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);


  socket.on("join", (userId) => {
    socket.join(userId);
    console.log("User joined room:", userId);
  });

  socket.on("join-conversation", (conversationId) => {
    socket.join(`conversation_${conversationId}`);
  });

 
  socket.on("send-message", (message) => {
    const room = `conversation_${message.conversationId}`;

    
    io.to(room).emit("new-message", message);

    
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

const { startHighUrgencyReminders } = require('./utils/cronJobs.js');

// Routes
app.use('/api', apiRoutes);
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/org', orgRoutes)

// Initializing cron jobs
startHighUrgencyReminders();



app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
      statusCode: err.statusCode
    });
  }

 
  console.error("Internal Server Error:", err);
  return res.status(500).json({
    success: false,
    message: "An internal server error occurred",
    statusCode: 500
  });
});


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  // Test SendGrid API configuration
  if (process.env.SENDGRID_API_KEY) {
    console.log("SendGrid API Key is configured");
  } else {
    console.error("WARNING: SENDGRID_API_KEY is missing!");
  }
});
