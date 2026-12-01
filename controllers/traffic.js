const Park = require("../models/Park")

// Traffic is counted from pings in the last 30 minutes.
// A ping is only a courtId and a time. No user id, no GPS.
const WINDOW_MINUTES = 30

let pings = []

// Drop pings that are older than the window.
function prune() {
  const cutoff = Date.now() - WINDOW_MINUTES * 60 * 1000
  pings = pings.filter((ping) => ping.time > cutoff)
}

// Turn a ping count into a plain level word.
function levelFor(count) {
  if (count >= 10) {
    return "packed"
  }
  if (count >= 6) {
    return "busy"
  }
  if (count >= 3) {
    return "warming up"
  }
  return "quiet"
}

// A logged-in player says: I am at this court.
exports.postPing = (req, res) => {
  const courtId = req.body.courtId
  const park = Park.findParkById(courtId)
  if (!park) {
    return res.status(400).json({ error: "Unknown court." })
  }
  pings.push({ courtId: courtId, time: Date.now() })
  res.json({ ok: true })
}

// Send the traffic level for every court.
exports.getTraffic = (req, res) => {
  prune()

  const counts = {}
  for (const ping of pings) {
    counts[ping.courtId] = (counts[ping.courtId] || 0) + 1
  }

  const traffic = {}
  for (const park of Park.getAllParks()) {
    const count = counts[park.courtId] || 0
    traffic[park.courtId] = { count: count, level: levelFor(count) }
  }

  res.json({ windowMinutes: WINDOW_MINUTES, traffic: traffic })
}
