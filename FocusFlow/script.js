// ---------------- VARIABLES ----------------
let timer, isRunning = false, timeLeft = 0, onBreak = false;
const timerDisplay = document.getElementById("timer");
const startBtn = document.getElementById("startBtn");
const streakDisplay = document.getElementById("streak");
const pointsDisplay = document.getElementById("points");
let streak = parseInt(localStorage.getItem("streak")) || 0;
let points = parseInt(localStorage.getItem("points")) || 0;
let lastFocusTime = parseInt(localStorage.getItem("lastFocusTime")) || 0;
let currentFocusDuration = 0; // store for dynamic points

// Reset streak if no focus in 24 hours
const now = Date.now();
if (lastFocusTime && now - lastFocusTime > 24 * 60 * 60 * 1000) {
    streak = 0;
    localStorage.setItem("streak", streak);
}

const bell = new Audio("sounds/bell.mp3");

const themes = [
    { name: "Dark Blue", color: "#1a1a2e" }, { name: "Deep Purple", color: "#162447" }, { name: "Ocean Blue", color: "#1f4068" },
    { name: "Sunset Orange", color: "#ff6b6b" }, { name: "Mint Green", color: "#4ecdc4" }, { name: "Soft Pink", color: "#f7d794" },
    { name: "Lavender", color: "#9b59b6" }, { name: "Golden Yellow", color: "#f1c40f" }, { name: "Sky Blue", color: "#3498db" },
    { name: "Forest Green", color: "#2ecc71" }
];

let unlockedThemes = JSON.parse(localStorage.getItem("unlockedThemes")) || [themes[0].color];
let currentTheme = localStorage.getItem("currentTheme") || unlockedThemes[0];
document.body.style.background = currentTheme;

const ambientTracks = [
    { name: "Rainy Forest", file: "sounds/ambient1.mp3" }, { name: "Ocean Waves", file: "sounds/ambient2.mp3" },
    { name: "Calm Piano", file: "sounds/ambient3.mp3" }, { name: "Night Wind", file: "sounds/ambient4.mp3" }
];

let unlockedMusic = JSON.parse(localStorage.getItem("unlockedMusic")) || [];
let currentMusic = localStorage.getItem("currentMusic") || null;
let ambientAudio = null, tempPreviewMusic = null, tempPreviewTheme = null;

const modal = document.getElementById("previewModal");
const closeModal = document.querySelector(".close");
const previewTitle = document.getElementById("previewTitle");
const previewBody = document.getElementById("previewBody");
const confirmBtn = document.getElementById("confirmPurchase");
const shopItems = document.querySelectorAll(".shop-item");
let selectedItem = null;

const themeSelectionDiv = document.getElementById("themeSelection");
const musicSelect = document.getElementById("musicSelect");
const musicVolume = document.getElementById("musicVolume");
const toggleDayNight = document.getElementById("toggleDayNight");

// ---------------- INIT ----------------
updateStats(); updateTimerDisplay(); renderSelections(); renderMusicSelection(); playRandomMusicOnLoad();

// ---------------- FUNCTIONS ----------------
function updateStats() { streakDisplay.textContent = streak; pointsDisplay.textContent = points; }

function showPointsAnimation(text) {
    const anim = document.createElement("div");
    anim.textContent = text;
    anim.className = "points-float";
    document.body.appendChild(anim);

    // Randomize position slightly so it feels organic
    anim.style.left = `calc(50% + ${(Math.random() - 0.5) * 100}px)`;
    anim.style.top = `50%`;

    setTimeout(() => {
        anim.remove();
    }, 2000);
}


function updateTimerDisplay() {
    let display = "";
    if (!onBreak) {
        const hrs = Math.floor(timeLeft / 3600);
        const mins = Math.floor((timeLeft % 3600) / 60);
        const secs = timeLeft % 60;
        display = `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    } else {
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        display = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    timerDisplay.textContent = display;
    if (isRunning) timerDisplay.classList.toggle("timer-pulse");
}

function startTimer(duration, isBreak) {
    clearInterval(timer); timeLeft = duration; isRunning = true; updateTimerDisplay();
    timer = setInterval(() => {
        timeLeft--; updateTimerDisplay();
        if (timeLeft <= 0) {
            clearInterval(timer); isRunning = false; bell.play();
            if (!isBreak) {
                streak++;

                // 💎 Dynamic points
                const minutes = Math.floor(currentFocusDuration / 60);
                const earnedPoints = Math.max(10, Math.floor(minutes * 1.5));
                points += earnedPoints;

                // 💾 Save streak and last focus time
                localStorage.setItem("streak", streak);
                localStorage.setItem("points", points);
                localStorage.setItem("lastFocusTime", Date.now());
                updateStats();

                // ✨ Show floating points animation
                showPointsAnimation(`+${earnedPoints} pts`);

                alert("🎉 Focus complete! Take a break!");
                startBreak();
            

            

            } else { alert("🌿 Break over! Time to focus again!"); }
        }
    }, 1000);
}

function startBreak() {
    const mins = parseInt(document.getElementById("breakMinutes").value) || 0;
    const secs = parseInt(document.getElementById("breakSeconds").value) || 0;
    let totalBreak = Math.min(mins * 60 + secs, 600);
    onBreak = true; startTimer(totalBreak, true);
}

startBtn.addEventListener("click", () => {
    if (isRunning) return;
    const h = parseInt(document.getElementById("focusHours").value) || 0;
    const m = parseInt(document.getElementById("focusMinutes").value) || 0;
    const s = parseInt(document.getElementById("focusSeconds").value) || 0;
    const total = h * 3600 + m * 60 + s;
    // Clamp to minimum 10 minutes (600 seconds)
    if (total < 600) {
        alert("⚠️ Minimum focus time is 10 minutes!");
        return;
    }

    // Store duration for points reward later
    currentFocusDuration = total;

    onBreak = false;
    startTimer(total, false);

});

// ---------------- SHOP MODAL ----------------
shopItems.forEach(btn => {
    btn.addEventListener("click", () => {
        selectedItem = btn.dataset.reward; previewTitle.textContent = btn.textContent; previewBody.innerHTML = "";
        if (selectedItem === "theme") {
            previewBody.innerHTML = `<p>Click a circle to preview:</p><div id="themeContainer" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;"></div>`;
            const container = document.getElementById("themeContainer");
            themes.forEach(theme => {
                const circle = document.createElement("div"); circle.classList.add("theme-preview"); circle.style.background = theme.color; circle.title = theme.name;
                circle.addEventListener("click", () => { tempPreviewTheme = theme.color; document.body.style.background = tempPreviewTheme; container.querySelectorAll(".theme-preview").forEach(c => c.style.transform = "scale(1)"); circle.style.transform = "scale(1.2)"; });
                container.appendChild(circle);
            });
        } else if (selectedItem === "music") {
            previewBody.innerHTML = `<p>Click a track to preview:</p><div id="musicContainer" style="display:flex;flex-direction:column;gap:10px;"></div>`;
            const container = document.getElementById("musicContainer");
            ambientTracks.forEach(track => {
                const trackBtn = document.createElement("button"); trackBtn.textContent = track.name; trackBtn.style.width = "100%";
                trackBtn.addEventListener("click", () => {
                    if (ambientAudio) ambientAudio.pause();
                    ambientAudio = new Audio(track.file); ambientAudio.loop = true; ambientAudio.play();
                    tempPreviewMusic = track.file;
                });
                container.appendChild(trackBtn);
            });
        }
        modal.style.display = "block";
    });
});

closeModal.onclick = window.onclick = function (e) {
    if (e.target === modal || e.target === closeModal) {
        modal.style.display = "none"; tempPreviewTheme = null;
        if (tempPreviewMusic && ambientAudio) { ambientAudio.pause(); ambientAudio.currentTime = 0; }
        tempPreviewMusic = null; document.body.style.background = currentTheme;
        if (currentMusic) playAmbientTrack(currentMusic);
    }
};

// ---------------- PURCHASE ----------------
confirmBtn.addEventListener("click", () => {
    if (!selectedItem) return;
    const cost = parseInt(document.querySelector(`.shop-item[data-reward="${selectedItem}"]`).dataset.cost);
    if (points < cost) return alert("Not enough points!"); points -= cost; localStorage.setItem("points", points); updateStats();
    if (selectedItem === "theme" && tempPreviewTheme) {
        currentTheme = tempPreviewTheme; document.body.style.background = currentTheme;
        if (!unlockedThemes.includes(currentTheme)) unlockedThemes.push(currentTheme);
        localStorage.setItem("unlockedThemes", JSON.stringify(unlockedThemes)); localStorage.setItem("currentTheme", currentTheme);
        tempPreviewTheme = null; renderSelections(); alert("🎨 Theme unlocked!");
    } else if (selectedItem === "music" && tempPreviewMusic) {
        if (!unlockedMusic.includes(tempPreviewMusic)) unlockedMusic.push(tempPreviewMusic);
        currentMusic = tempPreviewMusic; playAmbientTrack(currentMusic);
        localStorage.setItem("unlockedMusic", JSON.stringify(unlockedMusic)); localStorage.setItem("currentMusic", currentMusic);
        tempPreviewMusic = null; renderMusicSelection(); alert("🎵 Music unlocked!");
    }
    modal.style.display = "none";
});

// ---------------- SELECTION ----------------
function renderSelections() {
    themeSelectionDiv.innerHTML = "";
    unlockedThemes.forEach(color => {
        const btn = document.createElement("button"); btn.textContent = "🎨"; btn.style.background = color;
        btn.style.border = color === currentTheme ? "3px solid #ffcc00" : "2px solid #fff";
        btn.addEventListener("click", () => { currentTheme = color; document.body.style.background = currentTheme; localStorage.setItem("currentTheme", currentTheme); renderSelections(); });
        themeSelectionDiv.appendChild(btn);
    });
}

// ---------------- MUSIC SELECTION ----------------
function renderMusicSelection() {
    musicSelect.innerHTML = "";
    const noMusic = document.createElement("option"); noMusic.value = "none"; noMusic.textContent = "🔇 No Music"; musicSelect.appendChild(noMusic);
    const randomTrack = document.createElement("option"); randomTrack.value = "random"; randomTrack.textContent = "🎲 Random Track"; musicSelect.appendChild(randomTrack);
    unlockedMusic.forEach(m => {
        const trackObj = ambientTracks.find(t => t.file === m);
        const option = document.createElement("option"); option.value = m; option.textContent = trackObj ? trackObj.name : "Unknown"; musicSelect.appendChild(option);
    });
    musicSelect.value = currentMusic || "none";
    musicSelect.addEventListener("change", () => {
        const choice = musicSelect.value; if (ambientAudio) ambientAudio.pause();
        if (choice === "none") currentMusic = null;
        else if (choice === "random") playRandomMusicOnLoad();
        else { currentMusic = choice; playAmbientTrack(currentMusic); }
        localStorage.setItem("currentMusic", currentMusic);
    });
}

// ---------------- PLAY AMBIENT ----------------
function playAmbientTrack(file) { if (ambientAudio) ambientAudio.pause(); ambientAudio = new Audio(file); ambientAudio.loop = true; ambientAudio.volume = musicVolume.value / 100; ambientAudio.play(); }
musicVolume.addEventListener("input", () => { if (ambientAudio) ambientAudio.volume = musicVolume.value / 100; });

// ---------------- RANDOM ON LOAD ----------------
function playRandomMusicOnLoad() {
    if (unlockedMusic.length === 0) return; const randomIndex = Math.floor(Math.random() * unlockedMusic.length);
    currentMusic = unlockedMusic[randomIndex]; playAmbientTrack(currentMusic);
}

// ---------------- DAY/NIGHT TOGGLE ----------------
let dayMode = true;
toggleDayNight.addEventListener("click", () => {
    if (dayMode) { document.body.style.filter = "brightness(0.7)"; dayMode = false; }
    else { document.body.style.filter = "brightness(1)"; dayMode = true; }
});
