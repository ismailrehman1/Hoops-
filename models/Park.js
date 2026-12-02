/*
  PSEUDOCODE: what this file does, in plain words.

  This is the Park model: every basketball court in the app. The
  courts come from a file the city published (NYC Open Data), so they
  are read once from data/courts.json when the server starts and kept
  in memory. Court data never changes while the app runs, so it does
  not need the database.

  Two jobs only: hand back the whole list, and find one court by its
  courtId (the short code like "x159" that identifies a court).
*/

// The parks model reads the NYC Open Data courts file one time,
// when the server starts, and keeps the list in memory.
// Court data comes from the city, so it lives in a file, not the database.

const data = require("../data/courts.json")
const parks = data.courts

function getAllParks() {
  return parks
}

function findParkById(courtId) {
  return parks.find((park) => park.courtId === courtId)
}

module.exports = {
  getAllParks,
  findParkById,
}
