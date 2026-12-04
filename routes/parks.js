// One route: GET /api/parks, every court as JSON with its current
// level and the players there now.

const express = require("express")
const router = express.Router()
const parksController = require("../controllers/parks")

router.get("/api/parks", parksController.getParks)

module.exports = router
