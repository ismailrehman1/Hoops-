// The home page is the courts page, and this controller builds it.
// The server does the work here, not the browser: every court gets
// its current level and its list of players before the page is sent.

const Park = require("../models/Park")
const CheckIn = require("../models/CheckIn")

// Turn a level into the CSS class that colors it on the card.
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

// The courts page: all 558 courts, each with the level players last
// reported for it and the names of whoever is playing there now.
exports.getCourtsPage = async (req, res) => {
  // One trip to the database brings back every check-in from the
  // last 30 minutes. The list comes back newest first, and each
  // court's level and players get worked out from it below.
  const fresh = await CheckIn.getFreshCheckIns()

  const courts = Park.getAllParks().map((park) => {
    const here = fresh.filter((checkIn) => checkIn.courtId === park.courtId)

    // Newest first means the first check-in found for a court is
    // its current level. No check-ins at all means no reports yet.
    let level = "No reports yet"
    if (here.length > 0) {
      level = here[0].level
    }

    // One name per player, even if they checked in twice.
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
      level: level,
      levelClass: levelClass(level),
      players: players,
      // The two Google Maps pieces on the card, both built from the
      // latitude and longitude stored in the courts file. The Go now
      // link asks Maps for directions to the court. The street view
      // address is the embed version of the street level photos, the
      // one a page is allowed to show inside a frame, and the
      // browser only loads it when somebody clicks Look around.
      directionsUrl:
        "https://www.google.com/maps/dir/?api=1&destination=" + park.lat + "," + park.lng,
      streetViewEmbedUrl:
        "https://maps.google.com/maps?q=&layer=c&cbll=" + park.lat + "," + park.lng + "&output=svembed",
      // One lowercase string per card, so the search box in the
      // browser can match name, borough, or cross streets.
      searchText: (park.name + " " + park.neighborhood + " " + park.location).toLowerCase(),
    }
  })

  res.render("courts", { courts: courts, user: req.user || null })
}
