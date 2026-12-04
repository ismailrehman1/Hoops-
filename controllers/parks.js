// Answers GET /api/parks with JSON: every court, the level players
// currently report for it, and who is playing there now.
//
// The courts page does not need this route (the server builds the
// levels into the page itself), but the API stays public so the data
// is there for any future frontend. What shows here about a player
// is their user name only, the same names the court cards show.
// Emails never appear in this answer.

const Park = require("../models/Park")
const CheckIn = require("../models/CheckIn")

exports.getParks = async (req, res) => {
  const fresh = await CheckIn.getFreshCheckIns()

  const courts = Park.getAllParks().map((park) => {
    const here = fresh.filter((checkIn) => checkIn.courtId === park.courtId)

    let level = "No reports yet"
    if (here.length > 0) {
      level = here[0].level
    }

    const players = []
    for (const checkIn of here) {
      if (!players.includes(checkIn.userName)) {
        players.push(checkIn.userName)
      }
    }

    return {
      courtId: park.courtId,
      name: park.name,
      neighborhood: park.neighborhood,
      location: park.location,
      lat: park.lat,
      lng: park.lng,
      level: level,
      players: players,
    }
  })

  res.json({ courts: courts })
}
