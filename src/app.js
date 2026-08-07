const express = require('express');
const path = require('path');
const apiRouter = require('./routes');

function createApp() {
  const app = express();

  app.use(express.json());

  app.use('/api/v1', apiRouter);

  const staticDir = process.env.STATIC_DIR || path.join(__dirname, '..', 'public');
  app.use(express.static(staticDir));

  app.get('*', (req, res) => {
    const indexPath = path.join(staticDir, 'index.html');
    const fs = require('fs');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(200).send('Frontend not built yet. Place build output in the public/ directory.');
    }
  });

  return app;
}

module.exports = { createApp };
