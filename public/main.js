/*
  PSEUDOCODE: what this file does, in plain words.

  This is the only JavaScript that runs in the browser, and it only
  runs on the courts page. The server already built the cards, so
  this file has just three jobs:

  1. SEARCH: when the player types in the search box, hide every card
     whose data-search text does not contain what they typed, and
     show the ones that do. No server call: the data is already here.

  2. OPEN THE MODAL: clicking a card's Check in button remembers
     which court it was (its data-court-id), writes the court's name
     into the modal, and unhides the modal. Cancel hides it again.

  3. SEND THE REPORT: clicking one of the three level buttons sends
     { courtId, level } as JSON to POST /api/report.
     - 401 back: the player is logged out. Show the message in the
       modal instead of closing it. (Checking in needs an account,
       so anonymous reports cannot be told apart or trusted.)
     - Any other failure: show a try-again message.
     - Success: write the new level onto that court's card right
       away, close the modal, and thank the player on the page.
       Everyone else sees the new level on their next page load,
       because the server reads the same report store.

  4. STREET VIEW WINDOW: the frame starts with no address at all,
     so nothing loads until a Look around button is clicked. The
     click copies that court's embed address into the frame and
     unhides the window. Close hides it and empties the frame again,
     so the street view stops running in the background.
*/

// Grab the pieces of the page this file talks to.
const searchEl = document.getElementById("search")
const pageMessageEl = document.getElementById("page-message")
const modal = document.getElementById("report-modal")
const modalCourtNameEl = document.getElementById("modal-court-name")
const modalMessageEl = document.getElementById("modal-message")
const streetViewModal = document.getElementById("streetview-modal")
const streetViewFrame = document.getElementById("streetview-frame")
const streetViewNameEl = document.getElementById("streetview-court-name")

// Which court the open modal is about. Set by the Check in buttons.
let selectedCourtId = null

// levelClass: the same words-to-color rule the server uses, so a
// level updated in place gets the same color as a fresh page load.
function levelClass(level) {
  if (level === "Packed") {
    return "level-packed"
  }
  if (level === "A few people playing") {
    return "level-few"
  }
  return "level-quiet"
}

// Job 1: search. Runs on every keystroke in the search box.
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

// Job 2: open the modal when any Check in button is clicked.
document.querySelectorAll(".checkin-button").forEach((button) => {
  button.addEventListener("click", () => {
    selectedCourtId = button.dataset.courtId
    modalCourtNameEl.textContent = button.dataset.courtName
    modalMessageEl.textContent = ""
    modal.hidden = false
  })
})

// Cancel just closes the modal. Nothing is sent.
document.getElementById("modal-cancel").addEventListener("click", () => {
  modal.hidden = true
})

// Job 4: open the street view window when a Look around button is
// clicked, and close it again with its Close button.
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

// Job 3: a level button sends the report, then updates the card.
document.querySelectorAll(".level-option").forEach((button) => {
  button.addEventListener("click", async () => {
    const level = button.dataset.level

    const res = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courtId: selectedCourtId, level: level }),
    })

    if (res.status === 401) {
      modalMessageEl.textContent = "Log in or sign up first to check in at a court."
      return
    }
    if (!res.ok) {
      modalMessageEl.textContent = "That report did not go through. Try again."
      return
    }

    // Find this court's level span on its card and rewrite it.
    const levelEl = document.querySelector('[data-level-for="' + selectedCourtId + '"]')
    if (levelEl) {
      levelEl.textContent = level
      levelEl.className = levelClass(level)
    }

    modal.hidden = true
    pageMessageEl.textContent = "Thanks. Your report is live for the next 30 minutes."
  })
})
