/*
  PSEUDOCODE: what this file does, in plain words.

  A "report" is one player at one court saying how busy that court is
  right now. This file is the model for reports. (A model is the part
  of the app that owns one kind of data and the rules for it.)

  Reports are NOT saved in MongoDB. They live in a plain array in the
  server's memory, because a report is only useful for 30 minutes.
  When the server restarts, the reports are gone, and that is fine.

  One report looks like this:
    { courtId: "x159", level: "Packed", time: 1764700000000, userId: "abc123" }

  - courtId: which court the report is about.
  - level:   one of the three levels in LEVELS below. Nothing else counts.
  - time:    when the report was made, as a number (milliseconds).
  - userId:  who made the report. This exists ONLY so the account page
             can list a player's own check-ins back to them. It is never
             sent to the public. Nobody else can see who reported what.

  Who talks to this file:
  - controllers/reports.js saves a new report here.
  - controllers/home.js and controllers/parks.js ask here for each
    court's current level.
  - controllers/account.js asks here for one player's own reports.

  Order of things: a report is added, then every read prunes (deletes)
  reports older than 30 minutes first, so old news never shows.
*/

// The only three answers the check-in question allows.
const LEVELS = ["Quiet", "A few people playing", "Packed"]

// How long a report stays fresh, in minutes.
const WINDOW_MINUTES = 30

// The reports themselves. This array is the whole "database" for reports.
let reports = []

// prune: throw away every report older than the window.
// Runs before every read, so a stale level can never be shown.
function prune() {
  const cutoff = Date.now() - WINDOW_MINUTES * 60 * 1000
  reports = reports.filter((report) => report.time > cutoff)
}

// isValidLevel: true only if the level is one of the three allowed answers.
// The controller uses this to reject made-up levels with a 400.
function isValidLevel(level) {
  return LEVELS.includes(level)
}

// addReport: save one new report. Called after the controller has
// already checked the court exists and the level is valid.
function addReport(courtId, level, userId) {
  reports.push({
    courtId: courtId,
    level: level,
    time: Date.now(),
    userId: userId,
  })
}

// getCurrentLevel: a court's level is the level of its MOST RECENT
// fresh report. If nobody reported in the last 30 minutes, the court
// has no level and the app shows "No reports yet".
function getCurrentLevel(courtId) {
  prune()
  let latest = null
  for (const report of reports) {
    if (report.courtId !== courtId) {
      continue
    }
    if (latest === null || report.time > latest.time) {
      latest = report
    }
  }
  if (latest === null) {
    return "No reports yet"
  }
  return latest.level
}

// getReportsForUser: one player's own fresh reports, newest first.
// Only the account page uses this, and only for the logged-in player.
function getReportsForUser(userId) {
  prune()
  return reports
    .filter((report) => report.userId === userId)
    .sort((a, b) => b.time - a.time)
}

module.exports = {
  LEVELS,
  WINDOW_MINUTES,
  isValidLevel,
  addReport,
  getCurrentLevel,
  getReportsForUser,
}
