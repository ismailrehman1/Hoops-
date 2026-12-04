// The guards. Middleware runs between the request arriving and
// the controller doing its work: the route names a guard, the
// guard runs first, and the controller only runs if the guard
// calls next().
//
// ensureAuth lets only a logged-in player through. An API request
// gets a 401, a page request gets sent to the login page instead,
// because a person in a browser needs somewhere to go.
// ensureGuest is the reverse, for the sign up and login API.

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
