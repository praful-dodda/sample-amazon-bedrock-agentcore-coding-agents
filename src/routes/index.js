const { Router } = require('express');
const { getIssueRepository } = require('../db');
const issuesRouter = require('./issues');
const commentsRouter = require('./comments');

const router = Router();

router.get('/summary', (req, res) => {
  const summary = getIssueRepository().getSummary();
  res.json(summary);
});

router.use('/issues', issuesRouter);
router.use('/issues/:id/comments', commentsRouter);

module.exports = router;
