# Hoops!

Hoops helps basketball players in New York City find a live court. Every court card shows how busy the court is right now, based on what players at the court reported in the last 30 minutes. When you check in, the app asks one question: what is the activity level currently? Quiet, a few people playing, or packed. Your pick is the level everyone else sees. Reports carry no name and no location, so nobody is ever tracked. Your own check-ins show up only on your own account page.

The court data is real: 558 NYC basketball courts from NYC Open Data, with cross streets on every card.

**Live demo:** https://hoops-ismail.onrender.com

## How to run it

1. Run `npm install`
2. Copy `config/.env.example` to `config/.env` and paste your MongoDB connection string in as DB_STRING
3. Run `npm start`
4. Open http://localhost:3000

## The pages

The server builds every page with EJS templates. There is no single-page app and no frontend framework.

- GET / - the courts page: all 558 courts with their current reported level, a search box, and a check-in button on every card
- GET /login - the login page
- GET /signup - the sign up page
- GET /account - your user name, your email, and your recent check-ins. Login required

## What is inside

The app uses the MVC structure. Models hold the data, views are the pages, controllers hold the logic, and routes are just addresses that point at a controller.

- `server.js` - starts the app, connects the database, sets up EJS, sessions and passport, mounts the routes
- `config/database.js` - the one file that talks to MongoDB
- `config/passport.js` - the login rule: find the user by email, check the password
- `models/User.js` - a user has a user name, an email, and a password that is scrambled with bcrypt before it is saved
- `models/Park.js` - reads the city courts file and hands out the park list
- `models/Report.js` - the check-in reports, kept in memory for 30 minutes. A court's level is its most recent report
- `views/` - the EJS templates: courts, login, signup, account, plus a shared header and footer
- `controllers/` - one small worker per job: home, parks, reports, auth, account
- `routes/` - the page addresses in routes/main.js, the API addresses in their own files
- `middleware/auth.js` - the guards. Only a logged-in player can post a report or open the account page
- `public/` - the stylesheet and the browser JavaScript (search, the check-in modal)

## The API

- GET /api/health - proves the server is up
- GET /api/parks - all 558 courts, each with its current reported level
- POST /api/report - report a court's activity level. Body is { courtId, level }. Login required
- POST /api/auth/signup - make an account
- POST /api/auth/login - log in
- POST /api/auth/logout - log out
- GET /api/auth/me - who is logged in right now

## Stack

Node.js, Express, EJS, MongoDB, Mongoose, Passport, bcryptjs, plain CSS and JavaScript.
