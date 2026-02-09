require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require("cors");
const { Server } = require("socket.io");

const apiRoutes = require('./routers/route.js');
const authRoutes = require('./routers/Auth.js');

const app = express();
const server = http.createServer(app);

// Socket
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});


app.set("io", io);

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (userId) => {
    socket.join(userId);
    console.log("User joined room:", userId);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});


app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);
app.use('/auth', authRoutes);

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
