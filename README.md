// === 🕒 FOCUSFLOW STREAK SYSTEM ===

// Load data from localStorage
let streak = parseInt(localStorage.getItem("streak") || "0");
let lastFocusTime = parseInt(localStorage.getItem("lastFocusTime") || "0");

// Helper function to reset streak if inactive > 24 hours
function checkStreakReset() {
  const now = Date.now();
  const diffHours = (now - lastFocusTime) / (1000 * 60 * 60);

  // Reset streak if more than 24 hours since last focus
  if (diffHours >= 24 && streak > 0) {
    streak = 0;
    localStorage.setItem("streak", "0");
    localStorage.setItem("lastFocusTime", now.toString());

    // Optional: Notify user about streak reset
    alert("⏰ You missed a day! Your focus streak has been reset.");
  }
}

// Run this once when page loads
checkStreakReset();

// === When a focus session successfully completes ===
// Call this inside your focus timer "session end" function:
function completeFocusSession() {
  // Increase streak
  streak += 1;

  // Update local storage
  localStorage.setItem("streak", streak.toString());
  localStorage.setItem("lastFocusTime", Date.now().toString());

  // Award points — scale with duration (example)
  const minutesFocused = focusMinutes + focusHours * 60 + focusSeconds / 60;
  const pointsEarned = Math.round(minutesFocused * 2); // example formula
  let points = parseInt(localStorage.getItem("points") || "0") + pointsEarned;
  localStorage.setItem("points", points.toString());

  // Motivational popup
  alert(
    `🎉 Great job! You focused for ${minutesFocused.toFixed(
      1
    )} minutes.\n+${pointsEarned} points earned!\n🔥 Streak: ${streak} days`
  );

  // Optional: update UI immediately
  updateStatsDisplay();
}

// === Example update UI function ===
function updateStatsDisplay() {
  const streakDisplay = document.getElementById("streakDisplay");
  const pointsDisplay = document.getElementById("pointsDisplay");

  if (streakDisplay) streakDisplay.textContent = `🔥 Streak: ${streak} days`;
  if (pointsDisplay)
    pointsDisplay.textContent = `⭐ Points: ${localStorage.getItem("points")}`;
}

// Initialize display on load
updateStatsDisplay();

Add this in js
