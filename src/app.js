const path = require('path');
const express = require('express');
const cors = require('cors');
const apiRouter = require('./routes');

const STATIC_DIR = process.env.STATIC_DIR || path.join(__dirname, '..', 'public');

function createApp() {
  const app = express();

  app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  }));

  app.use(express.json());

  app.use('/api', apiRouter);

  app.use(express.static(STATIC_DIR));

  app.get('*', (req, res) => {
    const indexPath = path.join(STATIC_DIR, 'index.html');
    const fs = require('fs');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  });

  return app;
}

module.exports = { createApp };
