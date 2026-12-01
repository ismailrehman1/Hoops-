const express = require("express")
const router = express.Router()
const homeController = require("../controllers/home")

// A route is just an address and the worker it points at.
router.get("/api/health", homeController.getHealth)

module.exports = router
