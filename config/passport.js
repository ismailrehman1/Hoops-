/*
  PSEUDOCODE: what this file does, in plain words.

  This file teaches passport how login works in this app. Passport is
  the login library; a "strategy" is one way of logging in. Ours is
  the local strategy: an email and a password typed into our own form
  (not Google, not Facebook).

  The rules, in order:
  1. Find the user by the email they typed.
  2. No such user: login fails with "Invalid email or password."
  3. Compare the typed password with the scrambled one on file.
     Wrong: login fails with the same message. (Same message on
     purpose, so nobody can probe which emails have accounts.)
  4. Right: login succeeds and the user is handed back.

  After login, serializeUser puts ONLY the user id into the session.
  On every later request, deserializeUser turns that id back into the
  full user, which is why controllers can read req.user.
*/

const LocalStrategy = require("passport-local").Strategy
const User = require("../models/User")

module.exports = function (passport) {
  // The login rule: take an email and a password,
  // find the user by email, then check the password.
  passport.use(
    new LocalStrategy({ usernameField: "email" }, async (email, password, done) => {
      try {
        const user = await User.findOne({ email: email.toLowerCase() })
        if (!user) {
          return done(null, false, { msg: "Invalid email or password." })
        }
        const isMatch = await user.comparePassword(password)
        if (!isMatch) {
          return done(null, false, { msg: "Invalid email or password." })
        }
        return done(null, user)
      } catch (err) {
        return done(err)
      }
    })
  )

  // After login, only the user id goes into the session cookie.
  passport.serializeUser((user, done) => {
    done(null, user.id)
  })

  // On each new request, turn that id back into the full user.
  // This is why req.user exists after login.
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id)
      done(null, user)
    } catch (err) {
      done(err)
    }
  })
}
