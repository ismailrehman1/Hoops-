// Builds the leaderboard page. Two lists, both counted by the
// CheckIn model: who checked in the most in the last 7 days, and
// who checked in the most in the last 30 days. Only a player's user
// name and their count ever reach the page.

const CheckIn = require("../models/CheckIn")

exports.getLeaderboard = async (req, res) => {
  const week = await CheckIn.getTopPlayers(7)
  const month = await CheckIn.getTopPlayers(30)

  res.render("leaderboard", {
    user: req.user || null,
    week: week,
    month: month,
  })
}
