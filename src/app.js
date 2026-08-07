const express = require('express');
const path = require('path');
const apiRouter = require('./routes');

function createApp() {
  const app = express();

  app.use(express.json());

  app.use('/api/v1', apiRouter);

  const distDir = process.env.FRONTEND_DIST || path.join(__dirname, '..', 'dist');
  app.use(express.static(distDir));

  const fs = require('fs');
  app.get('*', (req, res) => {
    const indexPath = path.join(distDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(200).send('Issue Tracker — frontend not built yet.');
    }
  });

  return app;
}

module.exports = { createApp };
