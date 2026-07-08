let isFocused = true;
let startTime = 0;
let totalFocusTime = 0;
let totalDistractionTime = 0;
let timerInterval = null;
let running = false;

// Format time (hh:mm:ss)
function formatTime(ms) {
  let totalSeconds = Math.floor(ms / 1000);
  let h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  let m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  let s = String(totalSeconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

// Update UI
function updateUI() {
  let now = Date.now();

  let focus = totalFocusTime;
  let distraction = totalDistractionTime;

  if (isFocused) {
    focus += now - startTime;
  } else {
    distraction += now - startTime;
  }

  // Main timer
  document.getElementById("timer").innerText = formatTime(focus);

  // Seconds
  let focusSec = Math.floor(focus / 1000);
  let distractionSec = Math.floor(distraction / 1000);

  document.getElementById("focus").innerText = focusSec;
  document.getElementById("distraction").innerText = distractionSec;

  // Score %
  let total = focus + distraction;
  let score = total === 0 ? 0 : Math.round((focus / total) * 100);

  document.getElementById("score").innerText = score;
}

// Start
function startSession() {
  if (running) return;

  totalFocusTime = 0;
  totalDistractionTime = 0;

  running = true;
  isFocused = true;
  startTime = Date.now();

  timerInterval = setInterval(updateUI, 1000);
}

// Pause
function pauseSession() {
  if (!running) return;

  clearInterval(timerInterval);
  running = false;

  let now = Date.now();

  if (isFocused) {
    totalFocusTime += now - startTime;
  } else {
    totalDistractionTime += now - startTime;
  }
}

// Reset
function resetSession() {
  clearInterval(timerInterval);
  running = false;

  totalFocusTime = 0;
  totalDistractionTime = 0;
  startTime = 0;

  document.getElementById("timer").innerText = "00:00:00";
  document.getElementById("focus").innerText = "0";
  document.getElementById("distraction").innerText = "0";
  document.getElementById("score").innerText = "0";
}

// Tab switch detection
document.addEventListener("visibilitychange", () => {
  if (!running) return;

  let now = Date.now();

  if (document.hidden) {
    if (isFocused) {
      totalFocusTime += now - startTime;
      startTime = now;
      isFocused = false;
    }
  } else {
    if (!isFocused) {
      totalDistractionTime += now - startTime;
      startTime = now;
      isFocused = true;
    }
  }
});

// Save session
function saveSession() {
  let now = Date.now();

  let focus = totalFocusTime;
  let distraction = totalDistractionTime;

  if (isFocused) {
    focus += now - startTime;
  } else {
    distraction += now - startTime;
  }

  let session = {
    date: new Date().toLocaleString(),
    focus: Math.floor(focus / 1000),
    distraction: Math.floor(distraction / 1000)
  };

  let sessions = JSON.parse(localStorage.getItem("sessions")) || [];
  sessions.push(session);

  localStorage.setItem("sessions", JSON.stringify(sessions));
}

// Load history
function loadHistory() {
  let sessions = JSON.parse(localStorage.getItem("sessions")) || [];
  let historyList = document.getElementById("history");

  historyList.innerHTML = "";

  sessions.forEach((s, index) => {
    let li = document.createElement("li");

    li.innerHTML = `
      ${index + 1}. ${s.date} | Focus: ${s.focus}s | Distraction: ${s.distraction}s
      <button onclick="deleteSession(${index})">❌</button>
    `;

    historyList.appendChild(li);
  });
}
function deleteSession(index) {
  let sessions = JSON.parse(localStorage.getItem("sessions")) || [];

  sessions.splice(index, 1); // remove that session

  localStorage.setItem("sessions", JSON.stringify(sessions));

  loadHistory(); // refresh UI
}
function clearHistory() {
  localStorage.removeItem("sessions"); // delete all saved sessions

  document.getElementById("history").innerHTML = ""; // clear UI

  alert("History cleared!");
}
// Button connections
document.getElementById("start").onclick = startSession;
document.getElementById("pause").onclick = pauseSession;
document.getElementById("reset").onclick = resetSession;

let saveBtn = document.getElementById("save");
if (saveBtn) {
  saveBtn.onclick = () => {
    saveSession();
    loadHistory();
  };
}

// Load history on page load
window.onload = loadHistory;