// This controller has one job: a logged-in player checks in at a
// court and says how busy it is. The request arrives as JSON and
// looks like this:
//
//   POST /api/report   { "courtId": "x159", "level": "Packed" }
//
// The route runs the login guard first, so a logged-out request gets
// a 401 and never reaches this file.

const Park = require("../models/Park")
const CheckIn = require("../models/CheckIn")

exports.postReport = async (req, res) => {
  const courtId = req.body.courtId
  const level = req.body.level

  // The court has to be a real one from the courts file.
  const park = Park.findParkById(courtId)
  if (!park) {
    return res.status(400).json({ error: "Unknown court." })
  }

  // The level has to be one of the three allowed answers.
  if (!CheckIn.isValidLevel(level)) {
    return res.status(400).json({ error: "Pick one of the three activity levels." })
  }

  // Save it. req.user is the logged-in player, rebuilt by passport
  // from the session, so the id and name on the check-in come from
  // there and never from the request body. Nobody can check in as
  // somebody else. The CheckIn model decides whether this one counts
  // toward the leaderboard.
  await CheckIn.saveCheckIn(courtId, level, req.user)

  // Answer with the level and the court's player list as it stands
  // now, so the browser can update the card without a reload.
  const players = await CheckIn.getPlayersAtCourt(courtId)
  res.json({ ok: true, level: level, players: players })
}
