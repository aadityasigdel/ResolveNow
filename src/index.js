const express = require("express");
const {createServer} = require("http");
const app = express();

const server = createServer(app);

server.listen(3000,()=>{
    console.log("Connected to port 3000")

});

app.use('/',(req , res) =>{
    res.send('Connected');
})