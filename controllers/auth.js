const passport = require("passport")
const User = require("../models/User")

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
