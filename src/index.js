require('dotenv').config();
const express = require('express');
const route = require('./routers/route.js');

const app = express();

app.use(express.json());

app.use('/', route);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
