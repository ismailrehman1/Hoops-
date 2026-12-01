const express = require("express")
const router = express.Router()
const authController = require("../controllers/auth")
const { ensureGuest } = require("../middleware/auth")

router.post("/api/auth/signup", ensureGuest, authController.postSignup)
router.post("/api/auth/login", ensureGuest, authController.postLogin)
router.post("/api/auth/logout", authController.postLogout)
router.get("/api/auth/me", authController.getMe)

module.exports = router
