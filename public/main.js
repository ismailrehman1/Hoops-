// This is the only JavaScript that runs in the browser, and it only
// runs on the courts page. The server already built the cards, so
// this file has four small jobs: the search box, the check-in
// window, sending the check-in when a level gets picked, and the
// street view window.

// Grab the pieces of the page this file talks to.
const searchEl = document.getElementById("search")
const pageMessageEl = document.getElementById("page-message")
const modal = document.getElementById("report-modal")
const modalCourtNameEl = document.getElementById("modal-court-name")
const modalMessageEl = document.getElementById("modal-message")
const streetViewModal = document.getElementById("streetview-modal")
const streetViewFrame = document.getElementById("streetview-frame")
const streetViewNameEl = document.getElementById("streetview-court-name")

// Which court the open window is about. Set by the Check in buttons.
let selectedCourtId = null

// The same words-to-color rule the server uses, so a level updated
// in place gets the same color as a fresh page load.
function levelClass(level) {
  if (level === "Packed") {
    return "level-packed"
  }
  if (level === "A few people playing") {
    return "level-few"
  }
  return "level-quiet"
}

// Job one, search. Runs on every keystroke: hide the cards whose
// search text does not contain what was typed, show the rest.
// No server call, the text is already on the cards.
searchEl.addEventListener("input", () => {
  const term = searchEl.value.toLowerCase()
  document.querySelectorAll(".card").forEach((card) => {
    if (card.dataset.search.includes(term)) {
      card.style.display = ""
    } else {
      card.style.display = "none"
    }
  })
})

// Job two, open the window when a Check in button is clicked.
document.querySelectorAll(".checkin-button").forEach((button) => {
  button.addEventListener("click", () => {
    selectedCourtId = button.dataset.courtId
    modalCourtNameEl.textContent = button.dataset.courtName
    modalMessageEl.textContent = ""
    modal.hidden = false
  })
})

// Cancel just closes the window. Nothing is sent.
document.getElementById("modal-cancel").addEventListener("click", () => {
  modal.hidden = true
})

// Job four, the street view window. The frame starts with no
// address at all, so nothing loads until a Look around button is
// clicked. The click copies that court's embed address into the
// frame and opens the window. Closing empties the frame again,
// so the street view stops running in the background.
document.querySelectorAll(".streetview-button").forEach((button) => {
  button.addEventListener("click", () => {
    streetViewNameEl.textContent = button.dataset.courtName
    streetViewFrame.src = button.dataset.streetView
    streetViewModal.hidden = false
  })
})

document.getElementById("streetview-close").addEventListener("click", () => {
  streetViewModal.hidden = true
  streetViewFrame.src = ""
})

// Job three, send the check-in. Clicking a level button posts the
// court id and the level to the server as JSON, then updates the
// card in place: the new level, its color, and the list of players
// at the court, which the server sends back in its answer.
document.querySelectorAll(".level-option").forEach((button) => {
  button.addEventListener("click", async () => {
    const level = button.dataset.level

    const res = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courtId: selectedCourtId, level: level }),
    })

    // A 401 means the player is logged out. Say so in the window
    // instead of closing it: checking in needs an account.
    if (res.status === 401) {
      modalMessageEl.textContent = "Log in or sign up first to check in at a court."
      return
    }
    if (!res.ok) {
      modalMessageEl.textContent = "That check-in did not go through. Try again."
      return
    }

    const data = await res.json()

    // Rewrite this court's level on its card.
    const levelEl = document.querySelector('[data-level-for="' + selectedCourtId + '"]')
    if (levelEl) {
      levelEl.textContent = level
      levelEl.className = levelClass(level)
    }

    // Rewrite the players line on the same card with the names the
    // server sent back.
    const playersEl = document.querySelector('[data-players-for="' + selectedCourtId + '"]')
    if (playersEl && data.players) {
      if (data.players.length > 0) {
        playersEl.textContent = "Playing now: " + data.players.join(", ")
      } else {
        playersEl.textContent = "Nobody here right now"
      }
    }

    modal.hidden = true
    pageMessageEl.textContent = "Thanks. Your check-in is live for the next 30 minutes."
  })
})
