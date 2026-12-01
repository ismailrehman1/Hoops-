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
