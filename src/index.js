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
