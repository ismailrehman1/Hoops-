# Hoops!

Hoops helps basketball players in New York City find a live court. Every court card shows how busy the court is right now, based on what players at the court checked in with over the last 30 minutes. When you check in, the app asks one question: what is the activity level currently? Quiet, a few people playing, or packed. Your pick is the level everyone else sees, and your user name joins the list of players at that court, so other players can see who is there and come play. Only user names are ever shown. Emails stay private, and nobody's location is tracked.

Each card also links out to Google Maps: one button for directions to the court, one that opens the street level photos near it so you can see what the park looks like before you go.

Check-ins add up on the leaderboard, which ranks who checked in the most this week and this month. One rule keeps the board honest: checking in again at the same court within 30 minutes still updates the level, but it does not raise your score.

The court data is real: 558 NYC basketball courts from NYC Open Data, with cross streets on every card.

## How to run it

1. Run `npm install`
2. Copy `config/.env.example` to `config/.env` and paste your MongoDB connection string in as DB_STRING
3. Run `npm start`
4. Open http://localhost:3000

## The pages

The server builds every page with EJS templates. There is no single-page app and no frontend framework.

- GET / - the courts page: all 558 courts with their current reported level, who is playing there, a search box, and a check-in button on every card
- GET /leaderboard - who checked in the most in the last 7 days and the last 30 days
- GET /login - the login page
- GET /signup - the sign up page
- GET /account - your user name, your email, and your recent check-ins. Login required

## What is inside

The app uses the MVC structure. Models hold the data, views are the pages, controllers hold the logic, and routes are just addresses that point at a controller.

- `server.js` - starts the app, connects the database, sets up EJS, sessions and passport, mounts the routes
- `config/database.js` - the one file that opens the MongoDB connection
- `config/passport.js` - the login rule: find the user by email, check the password
- `models/User.js` - a user has a user name, an email, and a password that is scrambled with bcrypt before it is saved
- `models/Park.js` - reads the city courts file and hands out the park list
- `models/CheckIn.js` - the check-ins, saved in MongoDB. A court's level is its most recent check-in, the players list comes from the fresh ones, and the leaderboard counts them
- `views/` - the EJS templates: courts, leaderboard, login, signup, account, plus a shared header and footer
- `controllers/` - one small worker per job: home, parks, reports, auth, account, leaderboard
- `routes/` - the page addresses in routes/main.js, the API addresses in their own files
- `middleware/auth.js` - the guards. Only a logged-in player can post a check-in or open the account page
- `public/` - the stylesheet and the browser JavaScript (search, the check-in modal)

## The API

- GET /api/health - proves the server is up
- GET /api/parks - all 558 courts, each with its current reported level and the players there now
- POST /api/report - check in at a court. Body is { courtId, level }. Login required
- POST /api/auth/signup - make an account
- POST /api/auth/login - log in
- POST /api/auth/logout - log out
- GET /api/auth/me - who is logged in right now

## Stack

Node.js, Express, EJS, MongoDB, Mongoose, Passport, bcryptjs, plain CSS and JavaScript.
