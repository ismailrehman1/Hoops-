/*
  PSEUDOCODE: what this file does, in plain words.

  This file is the map for the PAGES of the app plus the health
  check. A route is just an address and the worker (controller) it
  points at. The API routes live in their own files (routes/parks.js,
  routes/reports.js, routes/auth.js).

  The pages:
  - GET  /         the courts page. Public, anyone can look.
  - GET  /login    the login page.
  - GET  /signup   the sign up page.
  - POST /login    the login form sends here.
  - POST /signup   the sign up form sends here.
  - POST /logout   the header log out button sends here.
  - GET  /account  the account page. ensureAuth stands in front of
                   it: logged out, you never reach the page. The
                   middleware sends browsers to /login instead.
*/

const express = require("express")
const router = express.Router()
const homeController = require("../controllers/home")
const authController = require("../controllers/auth")
const accountController = require("../controllers/account")
const { ensureAuth } = require("../middleware/auth")

router.get("/api/health", homeController.getHealth)

router.get("/", homeController.getCourtsPage)

router.get("/login", authController.getLogin)
router.get("/signup", authController.getSignup)
router.post("/login", authController.postLoginForm)
router.post("/signup", authController.postSignupForm)
router.post("/logout", authController.postLogoutForm)

router.get("/account", ensureAuth, accountController.getAccount)

module.exports = router
