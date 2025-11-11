

const dotenv = require('dotenv').config();
const PORT = process.env.PORT_NUMBER;

const http = require('http');
const express = require('express');
const {Server} = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {cors: {origin: "*"}});

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    socket.on('ice-candidate', (data) => {
        socket.broadcast.emit('ice-candidate', {from: socket.id, candidate: data.candidate});
    })

    socket.on('offer', (data) => {
        socket.broadcast.emit('offer', {from: socket.id, sdp: data.sdp});
    })

    socket.on('answer', (data) => {
        socket.broadcast.emit('answer', {from: socket.id, sdp: data.sdp});
    })
})

server.listen(PORT, () => {
    console.log(`Server is listening on the port ${PORT}`);
})