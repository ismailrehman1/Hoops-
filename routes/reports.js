/*
  PSEUDOCODE: what this file does, in plain words.

  This file holds the one report route. A route is just an address
  plus the worker (controller) that answers it.

  POST /api/report is protected by ensureAuth. ensureAuth is
  middleware: a guard that runs before the controller. If the player
  is not logged in, the guard answers 401 and the controller never
  runs. If the player is logged in, the guard steps aside.
*/

const express = require("express")
const router = express.Router()
const reportsController = require("../controllers/reports")
const { ensureAuth } = require("../middleware/auth")

router.post("/api/report", ensureAuth, reportsController.postReport)

module.exports = router
