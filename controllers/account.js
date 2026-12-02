/*
  PSEUDOCODE: what this file does, in plain words.

  This controller builds the account page (GET /account). The route
  runs ensureAuth first, so only a logged-in player ever reaches here.

  Order of things:
  1. req.user is the logged-in player. Passport rebuilt it from the
     session cookie at the start of the request.
  2. Ask the Report model for THIS player's own reports.
  3. Turn each report into something the page can print: the court's
     name (looked up in the Park model), the level reported, and the
     time as readable text.
  4. Hand the player and the list to the account.ejs view, which is
     the template that turns the data into HTML.
*/

const Park = require("../models/Park")
const Report = require("../models/Report")

exports.getAccount = (req, res) => {
  const myReports = Report.getReportsForUser(req.user.id).map((report) => {
    const park = Park.findParkById(report.courtId)
    return {
      courtName: park ? park.name : report.courtId,
      level: report.level,
      timeText: new Date(report.time).toLocaleString(),
    }
  })

  res.render("account", { user: req.user, reports: myReports })
}
