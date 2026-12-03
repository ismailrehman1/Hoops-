/*
  PSEUDOCODE: what this file does, in plain words.

  This controller handles ONE job: a logged-in player checks in at a
  court and reports how busy it is. (A controller is the worker a route
  points at. The route is the address, the controller does the work.)

  The request arrives as JSON and looks like this:
    POST /api/report   { "courtId": "x159", "level": "Packed" }

  Order of things:
  1. The route already ran ensureAuth, so by the time we get here the
     player is logged in. A logged-out request never reaches this file;
     it gets a 401 from the middleware. (401 means "not authorized,
     you have to log in first.")
  2. Check the courtId names a real court. If not, answer 400.
     (400 means "bad request, what you sent does not make sense.")
  3. Check the level is one of the three allowed answers. If not, 400.
  4. Save the report in the Report model, with the player's user id
     taken from the session (req.user), never from the request body.
     The player cannot report as somebody else.
  5. Answer { ok: true } so the browser knows it worked.
*/

const Park = require("../models/Park")
const Report = require("../models/Report")

exports.postReport = (req, res) => {
  const courtId = req.body.courtId
  const level = req.body.level

  // Step 2: the court has to exist in the courts file.
  const park = Park.findParkById(courtId)
  if (!park) {
    return res.status(400).json({ error: "Unknown court." })
  }

  // Step 3: the level has to be one of the three answers.
  if (!Report.isValidLevel(level)) {
    return res.status(400).json({ error: "Pick one of the three activity levels." })
  }

  // Step 4: save it. req.user is the logged-in player, put there by
  // passport when the session cookie checked out.
  Report.addReport(courtId, level, req.user.id)

  // Step 5: confirm. The new level is now what everyone sees.
  res.json({ ok: true, level: level })
}
