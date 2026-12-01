const mongoose = require("mongoose")

// This is the only file that talks to MongoDB.
// Everything else asks this connection to do the work.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.DB_STRING)
    console.log(`MongoDB connected: ${conn.connection.host}`)
  } catch (err) {
    // If the database is down, the server still runs.
    // Parks and traffic will work, login will not, until the database is back.
    console.error(`MongoDB did not connect: ${err.message}`)
  }
}

module.exports = connectDB
