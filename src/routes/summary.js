const { Router } = require('express');
const { getIssueRepository } = require('../db');

const router = Router();

router.get('/', (req, res) => {
  const summary = getIssueRepository().getSummary();
  res.json(summary);
});

module.exports = router;
