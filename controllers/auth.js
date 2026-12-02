/*
  PSEUDOCODE: what this file does, in plain words.

  This controller handles everything about accounts: the login and
  sign up PAGES, the form posts those pages send, and the older JSON
  API versions of the same jobs.

  Pages vs API, the difference:
  - A page request comes from a browser form. On success we REDIRECT
    (send the browser to a new address). On failure we redirect back
    to the form so the player can try again.
  - An API request comes from JavaScript. We answer with JSON and a
    status code instead: 200 for fine, 400 for a bad try, 401 for
    "not logged in".

  Nobody in this file checks a password by hand. Passport does it.
  Passport is the login library: given an email and password, it finds
  the user and compares the password against the scrambled (hashed)
  one in the database. See config/passport.js for those rules.

  A session is how the server remembers a logged-in browser between
  requests. After login, only the user's id goes into the session,
  and the browser holds a cookie with the session id. On every later
  request, passport turns that id back into the full user: req.user.
*/

const passport = require("passport")
const User = require("../models/User")

// ----- Pages -----

// GET /login: show the login page.
exports.getLogin = (req, res) => {
  res.render("login", { user: req.user || null })
}

// GET /signup: show the sign up page.
exports.getSignup = (req, res) => {
  res.render("signup", { user: req.user || null })
}

// POST /login (the form): hand the email and password to passport.
// Passport says yes: log the player in and send them to the courts.
// Passport says no: send them back to the login form to try again.
exports.postLoginForm = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err)
    }
    if (!user) {
      return res.redirect("/login")
    }
    req.logIn(user, (err) => {
      if (err) {
        return next(err)
      }
      res.redirect("/")
    })
  })(req, res, next)
}

// POST /signup (the form): check the account does not exist yet,
// create it, log the new player in, and send them to the courts.
// Any problem sends them back to the sign up form.
// The User model scrambles the password before it is saved.
exports.postSignupForm = async (req, res) => {
  const userName = req.body.userName
  const email = req.body.email
  const password = req.body.password

  if (!userName || !email || !password) {
    return res.redirect("/signup")
  }

  try {
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { userName: userName }],
    })
    if (existingUser) {
      return res.redirect("/signup")
    }

    const user = await User.create({
      userName: userName,
      email: email.toLowerCase(),
      password: password,
    })

    // Creating the account also logs the new player in.
    req.logIn(user, (err) => {
      if (err) {
        return res.redirect("/login")
      }
      res.redirect("/")
    })
  } catch (err) {
    res.redirect("/signup")
  }
}

// POST /logout (the header button): end this browser's session and
// go back to the courts page. The user account is not deleted.
exports.postLogoutForm = (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.redirect("/account")
    }
    res.redirect("/")
  })
}

// ----- JSON API (kept from the first version) -----

// Sign up: check the account does not exist yet, then create it.
// The User model scrambles the password before it is saved.
exports.postSignup = async (req, res) => {
  const userName = req.body.userName
  const email = req.body.email
  const password = req.body.password

  if (!userName || !email || !password) {
    return res.status(400).json({ error: "Please fill in every field." })
  }

  try {
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { userName: userName }],
    })
    if (existingUser) {
      return res.status(400).json({ error: "That email or user name is already taken." })
    }

    const user = await User.create({
      userName: userName,
      email: email.toLowerCase(),
      password: password,
    })

    // Creating the account also logs the new player in.
    req.logIn(user, (err) => {
      if (err) {
        return res.status(500).json({ error: "Account made, but login failed. Try logging in." })
      }
      res.json({ ok: true, user: { userName: user.userName, email: user.email } })
    })
  } catch (err) {
    res.status(500).json({ error: "Something went wrong. Try again." })
  }
}

// Log in: this controller does not check the password itself.
// It hands the request to passport, and passport answers yes or no.
exports.postLogin = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err)
    }
    if (!user) {
      return res.status(400).json({ error: info.msg })
    }
    req.logIn(user, (err) => {
      if (err) {
        return next(err)
      }
      res.json({ ok: true, user: { userName: user.userName, email: user.email } })
    })
  })(req, res, next)
}

// Log out: end this browser's session. The user account is not deleted.
exports.postLogout = (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: "Logout failed. Try again." })
    }
    res.json({ ok: true })
  })
}

// The frontend asks: am I logged in right now, and as who?
exports.getMe = (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Not logged in." })
  }
  res.json({ user: { userName: req.user.userName, email: req.user.email } })
}
