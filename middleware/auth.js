// Two small guards that routes can reuse.

// ensureAuth: only a logged-in player gets through.
// Everyone else gets a 401 and the route behind it never runs.
exports.ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next()
  }
  return res.status(401).json({ error: "Please log in first." })
}

// ensureGuest: the reverse. A logged-in player does not need
// the signup or login routes again.
exports.ensureGuest = (req, res, next) => {
  if (req.isAuthenticated()) {
    return res.status(400).json({ error: "You are already logged in." })
  }
  return next()
}
