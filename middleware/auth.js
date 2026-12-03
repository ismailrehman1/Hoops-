/*
  PSEUDOCODE: what this file does, in plain words.

  Middleware is code that runs in the middle, between the request
  arriving and the controller doing its work. These two are guards
  that routes can reuse: the route names the guard, the guard runs
  first, and only if the guard calls next() does the controller run.

  ensureAuth: only a logged-in player gets through.
  - An API request (the address starts with /api) gets a 401 JSON
    error. 401 means "not authorized, log in first."
  - A page request gets redirected to the login page, because a
    person in a browser needs somewhere to go, not an error code.

  ensureGuest: the reverse. A logged-in player does not need the
  sign up or login API again, so they get a 400.
*/

exports.ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next()
  }
  if (req.path.startsWith("/api")) {
    return res.status(401).json({ error: "Please log in first." })
  }
  return res.redirect("/login")
}

exports.ensureGuest = (req, res, next) => {
  if (req.isAuthenticated()) {
    return res.status(400).json({ error: "You are already logged in." })
  }
  return next()
}
