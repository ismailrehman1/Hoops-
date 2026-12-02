/*
  PSEUDOCODE: what this file does, in plain words.

  One route: GET /api/parks answers with every court as JSON,
  each court carrying its current reported level.
*/

const express = require("express")
const router = express.Router()
const parksController = require("../controllers/parks")

router.get("/api/parks", parksController.getParks)

module.exports = router
