/*
  PSEUDOCODE: what this file does, in plain words.

  This controller handles the home page and the health check.

  getHealth: a tiny JSON answer that proves the server is up.
  Render and other tools ping it; players never see it.

  getCourtsPage: builds the courts page (GET /). This is the biggest
  change from the old version. The old app sent one blank HTML file
  and let the browser fetch the courts as JSON and build the cards.
  Now the SERVER builds the page. That is server-side rendering:
  1. Take all 558 courts from the Park model.
  2. For each court, ask the Report model for its current level and
     pick a CSS class (a color) for that level.
  3. Hand the finished list to the courts.ejs template. EJS is the
     template language: it takes the data and stamps out real HTML.
  4. The browser receives a complete page, cards and all.

  The logged-in player (req.user) also goes to the template, so the
  header can show "My account" instead of "Log in" when signed in.
*/

const Park = require("../models/Park")
const Report = require("../models/Report")

// levelClass: turn a level into the CSS class that colors it.
// The words live here and in the stylesheet, nowhere else.
function levelClass(level) {
  if (level === "Packed") {
    return "level-packed"
  }
  if (level === "A few people playing") {
    return "level-few"
  }
  if (level === "Quiet") {
    return "level-quiet"
  }
  return "level-none"
}

// The health check: a tiny answer that proves the server is up.
exports.getHealth = (req, res) => {
  res.json({ ok: true })
}

// The courts page: every court, with its current reported level.
exports.getCourtsPage = (req, res) => {
  const courts = Park.getAllParks().map((park) => {
    const level = Report.getCurrentLevel(park.courtId)
    return {
      courtId: park.courtId,
      name: park.name,
      neighborhood: park.neighborhood,
      location: park.location,
      level: level,
      levelClass: levelClass(level),
      // The two Google Maps pieces on the card, both built from the
      // court's latitude and longitude in the courts file. Go now is
      // a directions link: clicking it hands the player to Google
      // Maps, and Maps does the routing. The street view address is
      // the embed version of the street level photos, the one a page
      // is allowed to show inside a frame, and the browser only
      // loads it when somebody clicks Look around.
      directionsUrl:
        "https://www.google.com/maps/dir/?api=1&destination=" + park.lat + "," + park.lng,
      streetViewEmbedUrl:
        "https://maps.google.com/maps?q=&layer=c&cbll=" + park.lat + "," + park.lng + "&cbp=11,0,0,0,0&output=svembed",
      // One lowercase string per card, so the browser search box can
      // match name, borough, or cross streets and hide the rest.
      searchText: (park.name + " " + park.neighborhood + " " + park.location).toLowerCase(),
    }
  })

  res.render("courts", { courts: courts, user: req.user || null })
}
