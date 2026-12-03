/*
  PSEUDOCODE: what this file does, in plain words.

  server.js is the front door of the whole app. It does no real work
  itself. It sets everything up, in this order:

  1. Read the .env file in the config folder (PORT, DB_STRING).
     The .env file holds secrets and settings, so it is never pushed
     to GitHub. config/.env.example shows the shape without secrets.
  2. Connect to MongoDB, where the user accounts live.
  3. Load the passport login rules (config/passport.js).
  4. Build the Express app. Express is the library that listens for
     web requests and hands each one to the right route.
  5. Teach the app to read form posts and JSON posts.
  6. Teach the app EJS, the template language, so controllers can
     render pages from the views folder instead of only sending JSON.
  7. Serve the plain files in public (the stylesheet and the page
     JavaScript) as they are.
  8. Set up sessions: how the server remembers a logged-in browser.
     Sessions live in MongoDB when DB_STRING exists, and fall back
     to memory when it does not, so the app still runs.
  9. Turn on passport, so every request gets checked for a login.
  10. Plug in the route files. Each route file is a small map from
      addresses to controllers.
  11. Start listening on the port.
*/

const express = require("express")
const session = require("express-session")
const MongoStore = require("connect-mongo")
const passport = require("passport")

// Read the .env file that lives in the config folder (PORT, DB_STRING)
require("dotenv").config({ path: "./config/.env" })

// Connect to MongoDB
const connectDB = require("./config/database")
connectDB()

// Load the passport login rules
require("./config/passport")(passport)

const mainRoutes = require("./routes/main")
const parkRoutes = require("./routes/parks")
const reportRoutes = require("./routes/reports")
const authRoutes = require("./routes/auth")

const app = express()

// EJS: controllers render pages from templates in the views folder.
app.set("view engine", "ejs")

// Read form posts and JSON posts
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

// Serve the plain files (CSS, browser JS) from the public folder
app.use(express.static("public"))

// Sessions: how the server remembers a logged-in browser.
// If a DB_STRING exists, sessions are stored in MongoDB.
// If not, they fall back to memory so the app still runs.
let sessionStore
if (process.env.DB_STRING) {
  try {
    sessionStore = MongoStore.create({ mongoUrl: process.env.DB_STRING })
  } catch (err) {
    // A bad connection string should not kill the whole server.
    // Sessions fall back to memory, and login will not work until it is fixed.
    console.log("Session store did not start. Check the DB_STRING in config/.env")
  }
}
app.use(
  session({
    secret: "keyboard cat",
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
  })
)

// Passport: check the login on every request
app.use(passport.initialize())
app.use(passport.session())

// Routes
app.use("/", mainRoutes)
app.use("/", parkRoutes)
app.use("/", reportRoutes)
app.use("/", authRoutes)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Hoops is running on port ${PORT}`)
})
