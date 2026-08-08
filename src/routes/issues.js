const { Router } = require('express');
const { getIssueRepository } = require('../db');
const {
  ALLOWED_TRANSITIONS,
  validateCreateIssue,
  validateStatusTransition,
  validateStatusFilter,
} = require('../middleware/validation');

const router = Router();

router.post('/', validateCreateIssue, (req, res) => {
  const { title, description } = req.body;
  const issue = getIssueRepository().create(title, description);
  res.status(201).json(issue);
});

router.get('/', validateStatusFilter, (req, res) => {
  const { status } = req.query;
  const items = getIssueRepository().list(status || null);
  const summary = getIssueRepository().getSummary();
  res.json({ items, summary });
});

router.get('/:id', (req, res) => {
  const issue = getIssueRepository().getById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: `Issue '${req.params.id}' not found` });
  }
  res.json(issue);
});

router.patch('/:id/status', validateStatusTransition, (req, res) => {
  const issue = getIssueRepository().getById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: `Issue '${req.params.id}' not found` });
  }

  const newStatus = req.validatedStatus;
  const allowedNext = ALLOWED_TRANSITIONS[issue.status];

  if (newStatus === issue.status) {
    return res.json(issue);
  }

  if (allowedNext !== newStatus) {
    return res.status(422).json({
      error: `Cannot transition from '${issue.status}' to '${newStatus}'. Allowed: ${issue.status} -> ${allowedNext || '(terminal state)'}`,
    });
  }

  const updated = getIssueRepository().updateStatus(req.params.id, newStatus);
  res.json(updated);
});

module.exports = router;
