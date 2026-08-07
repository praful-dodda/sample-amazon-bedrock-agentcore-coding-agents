const { Router } = require('express');
const { getIssueRepository, getCommentRepository } = require('../db');
const { errorResponse, validateCreateComment } = require('../middleware/validation');

const router = Router({ mergeParams: true });

router.post('/', validateCreateComment, (req, res) => {
  const issue = getIssueRepository().getById(req.params.id);
  if (!issue) {
    return res.status(404).json(
      errorResponse('NOT_FOUND', `Issue '${req.params.id}' not found`)
    );
  }

  const comment = getCommentRepository().create(req.params.id, req.body.body);
  res.status(201).json(comment);
});

router.get('/', (req, res) => {
  const issue = getIssueRepository().getById(req.params.id);
  if (!issue) {
    return res.status(404).json(
      errorResponse('NOT_FOUND', `Issue '${req.params.id}' not found`)
    );
  }

  const items = getCommentRepository().listByIssue(req.params.id);
  res.json({ items });
});

module.exports = router;
