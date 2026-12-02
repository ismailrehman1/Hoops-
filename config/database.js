/*
  PSEUDOCODE: what this file does, in plain words.

  This file opens the connection to MongoDB, the database where the
  user accounts live. server.js calls connectDB() once at startup.
  If the connection fails, the error is printed and the server keeps
  running: courts and levels still work, login does not, until the
  database is back. The address of the database comes from DB_STRING
  in config/.env, never from code, because it holds a password.
*/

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
