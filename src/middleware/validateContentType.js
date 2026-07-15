/**
 * Middleware: validateContentType
 *
 * Enforces that any request with a body uses Content-Type: application/json.
 * Requests without a body (GET, HEAD, OPTIONS) are passed through unchanged.
 *
 * Satisfies: Requirements 2.1, 2.3
 */

/**
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const validateContentType = (req, res, next) => {
  const BODY_FREE_METHODS = ['GET', 'HEAD', 'OPTIONS']

  if (BODY_FREE_METHODS.includes(req.method)) {
    return next()
  }

  const contentType = req.headers['content-type'] || ''

  if (!contentType.startsWith('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json' })
  }

  return next()
}

module.exports = validateContentType
