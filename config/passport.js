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
