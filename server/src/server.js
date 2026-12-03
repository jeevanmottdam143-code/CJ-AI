const http = require('http');
const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const initSockets = require('./sockets');

(async () => {
  await connectDB();
  const server = http.createServer(app);
  app.set('io', initSockets(server));
  server.listen(env.port, () => console.log(`CJ AI server running on port ${env.port}`));
})();
