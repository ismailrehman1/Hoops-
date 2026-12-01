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
const trafficRoutes = require("./routes/traffic")
const authRoutes = require("./routes/auth")

const app = express()

// Read form posts and JSON posts
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

// Serve the frontend files (HTML, CSS, JS) from the public folder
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
app.use("/", trafficRoutes)
app.use("/", authRoutes)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Hoops is running on port ${PORT}`)
})
