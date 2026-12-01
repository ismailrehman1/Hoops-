const Park = require("../models/Park")

// Send every court to the frontend.
exports.getParks = (req, res) => {
  res.json({ courts: Park.getAllParks() })
}
