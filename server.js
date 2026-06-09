const express = require('express');
const { ExpressPeerServer } = require('peer');
const path = require('path');

const app = express();
const port = 8081;

// Serve static files from the current directory
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use(express.static(__dirname));

const server = app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

// Attach PeerServer on the path '/peerjs'
const peerServer = ExpressPeerServer(server, {
  debug: true,
  path: '/'
});

app.use('/peerjs', peerServer);
