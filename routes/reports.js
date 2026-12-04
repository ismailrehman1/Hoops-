// The one check-in route. POST /api/report sits behind the login
// guard: logged out, the guard answers 401 and the controller
// never runs.

const express = require("express")
const router = express.Router()
const reportsController = require("../controllers/reports")
const { ensureAuth } = require("../middleware/auth")

router.post("/api/report", ensureAuth, reportsController.postReport)

module.exports = router
