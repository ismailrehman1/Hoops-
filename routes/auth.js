/*
  PSEUDOCODE: what this file does, in plain words.

  These are the JSON API versions of the account routes, kept from
  the first version of the app. The pages have their own routes in
  routes/main.js; these answer JavaScript callers with JSON instead
  of sending the browser to a new page.

  ensureGuest stands in front of sign up and login: a player who is
  already logged in does not need them again.
*/

const express = require("express")
const router = express.Router()
const authController = require("../controllers/auth")
const { ensureGuest } = require("../middleware/auth")

router.post("/api/auth/signup", ensureGuest, authController.postSignup)
router.post("/api/auth/login", ensureGuest, authController.postLogin)
router.post("/api/auth/logout", authController.postLogout)
router.get("/api/auth/me", authController.getMe)

module.exports = router
