const { Router } = require('express');
const issuesRouter = require('./issues');
const commentsRouter = require('./comments');

const router = Router();

router.use('/issues', issuesRouter);
router.use('/issues/:id/comments', commentsRouter);

module.exports = router;
