/*
  PSEUDOCODE: what this file does, in plain words.

  This controller answers GET /api/parks with JSON: every court, plus
  the level players currently report for it.

  The courts page does not need this route anymore (the server builds
  the levels into the page), but the API stays public so the data is
  there for any future frontend, and so the levels can be checked
  without a browser.

  Privacy rule: a report's userId is never put in this answer. The
  public sees courts and levels only, never who reported what.
*/

const Park = require("../models/Park")
const Report = require("../models/Report")

// Send every court to whoever asks, each with its current level.
exports.getParks = (req, res) => {
  const courts = Park.getAllParks().map((park) => {
    return {
      courtId: park.courtId,
      name: park.name,
      neighborhood: park.neighborhood,
      location: park.location,
      lat: park.lat,
      lng: park.lng,
      level: Report.getCurrentLevel(park.courtId),
    }
  })

  res.json({ courts: courts })
}
