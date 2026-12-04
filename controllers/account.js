// Builds the account page. The route runs the login guard first,
// so only the player themself ever sees this: their name, their
// email, and their own recent check-ins.

const Park = require("../models/Park")
const CheckIn = require("../models/CheckIn")

exports.getAccount = async (req, res) => {
  // req.user is the logged-in player, rebuilt by passport from the
  // session cookie at the start of the request.
  const myCheckIns = await CheckIn.getCheckInsForUser(req.user.id)

  // Turn each check-in into what the page prints: the court's name
  // (looked up in the Park model), the level, and a readable time.
  const checkIns = myCheckIns.map((checkIn) => {
    const park = Park.findParkById(checkIn.courtId)
    return {
      courtName: park ? park.name : checkIn.courtId,
      level: checkIn.level,
      timeText: new Date(checkIn.time).toLocaleString(),
    }
  })

  res.render("account", { user: req.user, checkIns: checkIns })
}
