const express = require("express")
const router = express.Router()
const trafficController = require("../controllers/traffic")
const { ensureAuth } = require("../middleware/auth")

// Anyone can look at the traffic levels.
// Only a logged-in player can post a ping, so ensureAuth stands in front of it.
router.get("/api/traffic", trafficController.getTraffic)
router.post("/api/ping", ensureAuth, trafficController.postPing)

module.exports = router
