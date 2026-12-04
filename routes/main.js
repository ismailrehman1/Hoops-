// The map for the pages of the app. A route is just an address and
// the controller it points at. The API routes live in their own
// files (routes/parks.js, routes/reports.js, routes/auth.js).
//
// Most pages are public. The account page is the exception: the
// login guard stands in front of it, and a logged-out visitor gets
// sent to the login page instead.

const express = require("express")
const router = express.Router()
const homeController = require("../controllers/home")
const authController = require("../controllers/auth")
const accountController = require("../controllers/account")
const leaderboardController = require("../controllers/leaderboard")
const { ensureAuth } = require("../middleware/auth")

router.get("/api/health", homeController.getHealth)

router.get("/", homeController.getCourtsPage)
router.get("/leaderboard", leaderboardController.getLeaderboard)

router.get("/login", authController.getLogin)
router.get("/signup", authController.getSignup)
router.post("/login", authController.postLoginForm)
router.post("/signup", authController.postSignupForm)
router.post("/logout", authController.postLogoutForm)

router.get("/account", ensureAuth, accountController.getAccount)

module.exports = router
