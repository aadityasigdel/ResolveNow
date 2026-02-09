require('dotenv').config();
const express = require('express');

const cors = require("cors");

const apiRoutes = require('./routers/route.js');
const authRoutes = require('./routers/Auth.js');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);
app.use('/auth', authRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
