/**
 * Global error handler middleware for Express.
 *
 * Handles two cases:
 * 1. SyntaxError thrown by express.json() when the request body is malformed JSON → 400
 * 2. All other unhandled errors → 500
 *
 * Never exposes err.stack, err.message, file paths, or dependency names.
 *
 * Requirements: 2.4, 3.2, 4.4
 */
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  return res.status(500).json({ error: 'Internal server error' });
};

module.exports = errorHandler;
