const { createApp } = require('./app');
const { initialize, close } = require('./db');

const PORT = parseInt(process.env.PORT, 10) || 3000;

initialize();

const app = createApp();

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Issue tracker backend listening on port ${PORT}`);
});

function shutdown() {
  console.log('Shutting down...');
  server.close(() => {
    close();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
