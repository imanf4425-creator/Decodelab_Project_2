'use strict';

const ADMIN_TOKEN = 'admin-token-secret';
const BEARER_REGEX = /^Bearer\s+\S+$/i;

/**
 * authn — Authentication middleware (Requirements 8.1, 8.2)
 *
 * Checks that the Authorization header is present and matches
 * the pattern "Bearer <non-empty-token>". If valid, attaches
 * the raw token string to req.token and calls next(). Otherwise
 * responds 401 immediately.
 */
const authn = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !BEARER_REGEX.test(authHeader)) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Extract the token portion after "Bearer "
  req.token = authHeader.split(/\s+/)[1];
  return next();
};

/**
 * authz — Authorization middleware (Requirements 8.3, 8.4)
 *
 * Checks that req.token (set by authn) matches the hardcoded
 * admin token. If it does, calls next(). Otherwise responds 403.
 */
const authz = (req, res, next) => {
  if (req.token === ADMIN_TOKEN) {
    return next();
  }
  return res.status(403).json({ error: 'Insufficient permissions' });
};

module.exports = { authn, authz };
