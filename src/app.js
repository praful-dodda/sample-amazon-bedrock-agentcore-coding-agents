const express = require('express');
const path = require('path');
const apiRouter = require('./routes');

function createApp() {
  const app = express();

  app.use(express.json());

  app.use('/api/v1', apiRouter);

  // FRONTEND_DIST takes precedence (shared contract), STATIC_DIR is legacy fallback
  const staticDir = process.env.FRONTEND_DIST
    || process.env.STATIC_DIR
    || path.join(__dirname, '..', 'dist');
  app.use(express.static(staticDir));

  app.get('*', (req, res) => {
    const indexPath = path.join(staticDir, 'index.html');
    const fs = require('fs');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(200).send('Frontend not built yet. Run: cd frontend && npm install && npm run build');
    }
  });

  return app;
}

module.exports = { createApp };
