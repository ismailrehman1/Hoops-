# Hoops!

Hoops helps basketball players in New York City find a live court. Every court card shows the park traffic right now, based on anonymous check-ins from players in the last 30 minutes. Quiet, warming up, busy, or packed. A check-in is only a court and a time. No player is ever tracked, and no location is stored.

The court data is real: 558 NYC basketball courts from NYC Open Data, with cross streets on every card.

## How to run it

1. Run `npm install`
2. Copy `config/.env.example` to `config/.env` and paste your MongoDB connection string in as DB_STRING
3. Run `npm start`
4. Open http://localhost:3000

## What is inside

The app uses the MVC structure. Models hold the data, controllers hold the logic, routes are just addresses that point at a controller, and the frontend lives in public.

- `server.js` - starts the app, connects the database, sets up sessions and passport, mounts the routes
- `config/database.js` - the one file that talks to MongoDB
- `config/passport.js` - the login rule: find the user by email, check the password
- `models/User.js` - a user has a user name, an email, and a password that is scrambled with bcrypt before it is saved
- `models/Park.js` - reads the city courts file and hands out the park list
- `controllers/` - one small worker per job: health, parks, traffic, auth
- `routes/` - the addresses: /api/parks, /api/traffic, /api/ping, /api/auth
- `middleware/auth.js` - two guards. Only a logged-in player can post a ping
- `public/` - the page, the stylesheet, and the browser JavaScript

## The API

- GET /api/health - proves the server is up
- GET /api/parks - all 558 courts
- GET /api/traffic - the traffic level for every court, from pings in the last 30 minutes
- POST /api/ping - check in at a court. Body is just { courtId }. Login required
- POST /api/auth/signup - make an account
- POST /api/auth/login - log in
- POST /api/auth/logout - log out
- GET /api/auth/me - who is logged in right now

## Stack

Node.js, Express, MongoDB, Mongoose, Passport, bcryptjs, plain HTML, CSS, and JavaScript.
