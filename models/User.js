/*
  PSEUDOCODE: what this file does, in plain words.

  This is the User model: the shape of one account, and the rules
  that protect its password. A model is the part of the app that owns
  one kind of data. Users live in MongoDB (unlike reports, which live
  in memory, because accounts have to survive a restart).

  The shape: userName, email, password. userName and email are
  unique, so the database itself refuses a second account with the
  same one.

  The password rule: before a user is saved, the plain password is
  scrambled with bcrypt. Scrambling (hashing) is one-way: the app can
  check a typed password against the scrambled one, but nobody can
  turn the scrambled one back into the real password. The plain
  password is never stored anywhere.
*/

const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

// The shape of one user: a user name, an email, and a password.
// The user name and email are unique, so the database refuses duplicates.
const UserSchema = new mongoose.Schema({
  userName: {
    type: String,
    unique: true,
    required: true,
  },
  email: {
    type: String,
    unique: true,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
})

// Before a user is saved, scramble the password with bcrypt.
// The plain password is never stored.
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return
  }
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

// Check a typed password against the scrambled one in the database.
UserSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

module.exports = mongoose.model("User", UserSchema)
