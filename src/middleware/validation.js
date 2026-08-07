const VALID_STATUSES = ['open', 'in_progress', 'done'];

const ALLOWED_TRANSITIONS = {
  open: 'in_progress',
  in_progress: 'done',
};

function errorResponse(code, message) {
  return { error: { code, message } };
}

function validateCreateIssue(req, res, next) {
  const { title } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(422).json(
      errorResponse('VALIDATION_ERROR', 'Title is required and must be a non-empty string')
    );
  }

  req.body.title = title.trim();
  req.body.description = req.body.description != null ? String(req.body.description) : '';
  next();
}

function validateStatusUpdate(req, res, next) {
  const { status } = req.body;

  if (!status || typeof status !== 'string') {
    return res.status(422).json(
      errorResponse('VALIDATION_ERROR', 'Status is required')
    );
  }

  if (!VALID_STATUSES.includes(status)) {
    return res.status(422).json(
      errorResponse('VALIDATION_ERROR', `Invalid status '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}`)
    );
  }

  req.validatedStatus = status;
  next();
}

function validateStatusFilter(req, res, next) {
  const { status } = req.query;

  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(422).json(
      errorResponse('VALIDATION_ERROR', `Invalid status filter '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}`)
    );
  }

  next();
}

function validateCreateComment(req, res, next) {
  const { body } = req.body;

  if (!body || typeof body !== 'string' || body.trim().length === 0) {
    return res.status(422).json(
      errorResponse('VALIDATION_ERROR', 'Comment body is required and must be a non-empty string')
    );
  }

  req.body.body = body.trim();
  next();
}

module.exports = {
  VALID_STATUSES,
  ALLOWED_TRANSITIONS,
  errorResponse,
  validateCreateIssue,
  validateStatusUpdate,
  validateStatusFilter,
  validateCreateComment,
};
