/**
 * Middleware that ensures a valid authenticated user session exists.
 */
function requireAuth(request, response, next) {
  if (!request.session || !request.session.user) {
    return response.status(401).json({ message: "Unauthorized" });
  }
  return next();
}

module.exports = requireAuth;
