// Check-ins live here. A check-in is one player at one court saying
// how busy the court is right now, and this model stores them.
//
// They used to sit in a plain array in memory and vanish after
// 30 minutes. That was fine when all they did was set a court's
// level, but the leaderboard needs to look back a whole month, so
// check-ins moved into MongoDB, same as the user accounts. Now
// everything reads from this one file: the level on a court card,
// who is playing at a court, the account page, and the boards.

const mongoose = require("mongoose")

// What one check-in holds. The userName is saved along with the id
// so pages can show who is playing without another lookup. Only the
// name is ever shown in public, never the email.
const CheckInSchema = new mongoose.Schema({
  courtId: {
    type: String,
    required: true,
  },
  level: {
    type: String,
    required: true,
  },
  userId: {
    type: String,
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  time: {
    type: Date,
    default: Date.now,
  },
  counted: {
    type: Boolean,
    default: true,
  },
})

const CheckIn = mongoose.model("CheckIn", CheckInSchema)

// The three answers the check-in question allows. Nothing else counts.
const LEVELS = ["Quiet", "A few people playing", "Packed"]

// True only if the level is one of the three answers. The reports
// controller uses this to turn away made-up levels with a 400.
function isValidLevel(level) {
  return LEVELS.includes(level)
}

// A small helper so the time math below reads plainly:
// the moment this many minutes before right now.
function minutesAgo(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000)
}

// Save one check-in for a logged-in player.
//
// The counted flag is the anti-farming rule, and it matters. If this
// player already has a counted check-in at this same court in the
// last 30 minutes, the new one is saved with counted set to false.
// It still updates the court's level like any other check-in, it
// just does not raise their leaderboard score. Without this, anyone
// could tap check in fifty times and sit on top of the board.
async function saveCheckIn(courtId, level, user) {
  const recentCounted = await CheckIn.findOne({
    courtId: courtId,
    userId: user.id,
    counted: true,
    time: { $gte: minutesAgo(30) },
  })

  const checkIn = await CheckIn.create({
    courtId: courtId,
    level: level,
    userId: user.id,
    userName: user.userName,
    time: new Date(),
    counted: recentCounted === null,
  })

  return checkIn
}

// Every check-in from the last 30 minutes, newest first. The courts
// page and the parks API both start from this one list and work out
// each court's level and players from it.
async function getFreshCheckIns() {
  return CheckIn.find({ time: { $gte: minutesAgo(30) } }).sort({ time: -1 })
}

// The names of the players at one court right now. One name per
// player, even if they checked in more than once.
async function getPlayersAtCourt(courtId) {
  const fresh = await CheckIn.find({
    courtId: courtId,
    time: { $gte: minutesAgo(30) },
  }).sort({ time: -1 })

  const names = []
  for (const checkIn of fresh) {
    if (!names.includes(checkIn.userName)) {
      names.push(checkIn.userName)
    }
  }
  return names
}

// One player's own check-ins, newest first, for their account page.
async function getCheckInsForUser(userId) {
  return CheckIn.find({ userId: userId }).sort({ time: -1 }).limit(20)
}

// The leaderboard math. Count each player's counted check-ins since
// a number of days ago, biggest count first, keep the top 10.
// Check-ins saved with counted set to false are skipped, which is
// the anti-farming rule above doing its job.
async function getTopPlayers(days) {
  const checkIns = await CheckIn.find({
    counted: true,
    time: { $gte: minutesAgo(days * 24 * 60) },
  })

  const counts = {}
  for (const checkIn of checkIns) {
    if (counts[checkIn.userName]) {
      counts[checkIn.userName] = counts[checkIn.userName] + 1
    } else {
      counts[checkIn.userName] = 1
    }
  }

  const players = []
  for (const userName in counts) {
    players.push({ userName: userName, count: counts[userName] })
  }

  players.sort((a, b) => b.count - a.count)
  return players.slice(0, 10)
}

module.exports = {
  CheckIn,
  LEVELS,
  isValidLevel,
  saveCheckIn,
  getFreshCheckIns,
  getPlayersAtCourt,
  getCheckInsForUser,
  getTopPlayers,
}
