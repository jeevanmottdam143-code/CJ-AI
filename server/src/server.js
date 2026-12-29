
const http = require('http');
const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const initSockets = require('./sockets');

(async () => {
  try {
    await connectDB();

    const server = http.createServer(app);
    app.set('io', initSockets(server));

    server.listen(env.port, () => {
      console.log(`CJ AI server running on port ${env.port}`);
    });
  } catch (error) {
    console.error('CJ AI server startup failed:', error);
    process.exit(1);
  }
})();
