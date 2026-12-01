// Hoops frontend: load the courts, show the traffic, handle check-ins and auth.

let parks = []
let traffic = {}

const courtsEl = document.getElementById("courts")
const searchEl = document.getElementById("search")
const pingMessageEl = document.getElementById("ping-message")
const authMessageEl = document.getElementById("auth-message")
const statusMessageEl = document.getElementById("status-message")

// The level word uses a space ("warming up"), the CSS class does not.
function levelClass(level) {
  if (level === "warming up") {
    return "level-warming"
  }
  return "level-" + level
}

function render() {
  const term = searchEl.value.toLowerCase()
  courtsEl.innerHTML = ""

  for (const park of parks) {
    const text = (park.name + " " + park.neighborhood + " " + park.location).toLowerCase()
    if (term && !text.includes(term)) {
      continue
    }

    const info = traffic[park.courtId] || { count: 0, level: "quiet" }

    const card = document.createElement("div")
    card.className = "card"
    card.innerHTML =
      "<h3>" + park.name + "</h3>" +
      "<p>" + park.neighborhood + "</p>" +
      "<p>" + park.location + "</p>" +
      '<p>Traffic: <span class="' + levelClass(info.level) + '" data-level="' + park.courtId + '">' +
      info.level + " (" + info.count + ")</span></p>"

    const button = document.createElement("button")
    button.type = "button"
    button.textContent = "I am here"
    button.addEventListener("click", () => sendPing(park.courtId))
    card.appendChild(button)

    courtsEl.appendChild(card)
  }
}

async function loadParks() {
  const res = await fetch("/api/parks")
  const data = await res.json()
  parks = data.courts
  render()
}

async function loadTraffic() {
  const res = await fetch("/api/traffic")
  const data = await res.json()
  traffic = data.traffic
  render()
}

// A check-in: tell the server "I am at this court", then refresh the levels.
async function sendPing(courtId) {
  pingMessageEl.textContent = ""
  const res = await fetch("/api/ping", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ courtId: courtId }),
  })
  if (res.status === 401) {
    pingMessageEl.textContent = "Log in or sign up above to check in at a court."
    return
  }
  if (!res.ok) {
    pingMessageEl.textContent = "That check-in did not go through. Try again."
    return
  }
  loadTraffic()
}

// Ask the server who is logged in, and show the right auth box.
async function loadMe() {
  const res = await fetch("/api/auth/me")
  const formsBox = document.getElementById("auth-forms")
  const statusBox = document.getElementById("auth-status")
  if (res.ok) {
    const data = await res.json()
    document.getElementById("auth-username").textContent = data.user.userName
    formsBox.hidden = true
    statusBox.hidden = false
  } else {
    formsBox.hidden = false
    statusBox.hidden = true
  }
}

document.getElementById("login-form").addEventListener("submit", async (event) => {
  event.preventDefault()
  authMessageEl.textContent = ""
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: document.getElementById("login-email").value,
      password: document.getElementById("login-password").value,
    }),
  })
  const data = await res.json()
  if (!res.ok) {
    authMessageEl.textContent = data.error
    return
  }
  loadMe()
})

document.getElementById("signup-form").addEventListener("submit", async (event) => {
  event.preventDefault()
  authMessageEl.textContent = ""
  const res = await fetch("/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userName: document.getElementById("signup-username").value,
      email: document.getElementById("signup-email").value,
      password: document.getElementById("signup-password").value,
    }),
  })
  const data = await res.json()
  if (!res.ok) {
    authMessageEl.textContent = data.error
    return
  }
  loadMe()
})

document.getElementById("logout-button").addEventListener("click", async () => {
  await fetch("/api/auth/logout", { method: "POST" })
  statusMessageEl.textContent = ""
  loadMe()
})

searchEl.addEventListener("input", render)

loadParks()
loadTraffic()
loadMe()
