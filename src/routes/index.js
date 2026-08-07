const { Router } = require('express');
const issuesRouter = require('./issues');
const commentsRouter = require('./comments');
const summaryRouter = require('./summary');
const { errorResponse } = require('../middleware/validation');

const router = Router();

router.use('/issues', issuesRouter);
router.use('/issues/:id/comments', commentsRouter);
router.use('/summary', summaryRouter);

router.all('/issues', (req, res) => {
  res.status(405).json(
    errorResponse('METHOD_NOT_ALLOWED', `Method ${req.method} not allowed on /api/v1/issues`)
  );
});

router.all('/issues/:id', (req, res) => {
  res.status(405).json(
    errorResponse('METHOD_NOT_ALLOWED', `Method ${req.method} not allowed on /api/v1/issues/:id`)
  );
});

router.all('/issues/:id/status', (req, res) => {
  res.status(405).json(
    errorResponse('METHOD_NOT_ALLOWED', `Method ${req.method} not allowed on /api/v1/issues/:id/status`)
  );
});

router.all('/issues/:id/comments', (req, res) => {
  res.status(405).json(
    errorResponse('METHOD_NOT_ALLOWED', `Method ${req.method} not allowed on /api/v1/issues/:id/comments`)
  );
});

router.all('/summary', (req, res) => {
  res.status(405).json(
    errorResponse('METHOD_NOT_ALLOWED', `Method ${req.method} not allowed on /api/v1/summary`)
  );
});

module.exports = router;
