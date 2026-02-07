let startTime, interval, timerDuration = 0;
let running = false;
let isStopwatch = true; // true for stopwatch, false for timer
let splitMode = false;
let autoLap = false;
let lapCounter = 1;
let lastSplit = 0;

const digital = document.getElementById("display");
const hourHand = document.getElementById("hour-hand");
const minuteHand = document.getElementById("minute-hand");
const secondHand = document.getElementById("second-hand");
const laps = document.getElementById("laps");
const timerInput = document.getElementById("timerInput");
const stopwatchModeBtn = document.getElementById("stopwatchMode");
const timerModeBtn = document.getElementById("timerMode");
const themeSwitch = document.getElementById("themeSwitch");
const autoLapCheck = document.getElementById("autoLapCheck");
const splitModeCheck = document.getElementById("splitModeCheck");
const exportCSV = document.getElementById("exportCSV");
const tickSound = document.getElementById("tickSound");

// Theme toggle
themeSwitch.addEventListener("change", () => {
  document.body.classList.toggle("light");
});

// Mode switch
stopwatchModeBtn.addEventListener("click", () => {
  isStopwatch = true;
  stopwatchModeBtn.classList.add("active");
  timerModeBtn.classList.remove("active");
  timerInput.style.display = "none";
  resetStop();
});

timerModeBtn.addEventListener("click", () => {
  isStopwatch = false;
  timerModeBtn.classList.add("active");
  stopwatchModeBtn.classList.remove("active");
  timerInput.style.display = "flex";
  resetStop();
});

// Checkboxes
autoLapCheck.addEventListener("change", () => {
  autoLap = autoLapCheck.checked;
});

splitModeCheck.addEventListener("change", () => {
  splitMode = splitModeCheck.checked;
});

// Export CSV
exportCSV.addEventListener("click", () => {
  const items = [...document.querySelectorAll("#laps li")].map(li => li.textContent);
  if (!items.length) return;
  const csv = "Lap Times\n" + items.join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "laps.csv";
  a.click();
});

function startStop() {
  if (!running) {
    if (isStopwatch) {
      startTime = Date.now() - (lastSplit || 0);
    } else {
      // Timer mode
      const h = parseInt(document.getElementById("hourInput").value) || 0;
      const m = parseInt(document.getElementById("minuteInput").value) || 0;
      const s = parseInt(document.getElementById("secondInput").value) || 0;
      timerDuration = (h * 3600000) + (m * 60000) + (s * 1000);
      if (timerDuration <= 0) {
        alert("Please set a valid timer duration.");
        return;
      }
      startTime = Date.now();
      lastSplit = timerDuration;
    }
    interval = setInterval(update, 10);
    running = true;
    document.querySelector('.runner').style.opacity = '1';
    document.querySelector('.speed-lines').style.opacity = '1';

    // Play tick sound when starting
    tickSound.play();

    // Sparks on start
    const sparks = document.querySelector(".sparks");
    sparks.style.animation = "none";
    void sparks.offsetWidth;
    sparks.style.animation = "sparkFlash .4s ease-out forwards";

    // Warp on start
    const warp = document.querySelector(".warp");
    warp.classList.remove("active");
    void warp.offsetWidth;
    warp.classList.add("active");
    playSound("ss");
  } else {
    clearInterval(interval);
    running = false;
    document.querySelector('.runner').style.opacity = '0';
    document.querySelector('.speed-lines').style.opacity = '0';

    // Pause tick sound when stopping
    tickSound.pause();
    tickSound.currentTime = 0;
  }
}

function pauseStop() {
  clearInterval(interval);
  running = false;
  document.querySelector('.runner').style.opacity = '0';
  document.querySelector('.speed-lines').style.opacity = '0';

  // Pause tick sound when pausing
  tickSound.pause();
}

function resetStop() {
  clearInterval(interval);
  running = false;
  lastSplit = 0;
  lapCounter = 1;
  digital.textContent = isStopwatch ? "00:00:00.00" : "00:00:00";
  laps.innerHTML = "";
  rotateHands(0);
  document.querySelector('.runner').style.opacity = '0';
  document.querySelector('.speed-lines').style.opacity = '0';
  if (!isStopwatch) {
    document.getElementById("hourInput").value = "";
    document.getElementById("minuteInput").value = "";
    document.getElementById("secondInput").value = "";
  }
}

function lapTime() {
  if (!running) return;
  recordLap();

  // Lap explosion
  const boom = document.querySelector(".lap-explosion");
  boom.classList.remove("active");
  void boom.offsetWidth;
  boom.classList.add("active");
  playSound("impact");
}

function update() {
  let now;
  if (isStopwatch) {
    now = Date.now() - startTime;
    lastSplit = now;
  } else {
    now = timerDuration - (Date.now() - startTime);
    if (now <= 0) {
      now = 0;
      clearInterval(interval);
      running = false;
      alert("Timer finished!");
    }
    lastSplit = now;
  }

  const ms = Math.floor((now % 1000) / 10);
  const s = Math.floor((now / 1000) % 60);
  const m = Math.floor((now / 60000) % 60);
  const h = Math.floor(now / 3600000);

  digital.textContent = isStopwatch ? `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;

  rotateHands(now);

  // Rotate runner with the hand
  const angle = (now * 0.006);
  document.getElementById("runner").style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;

  // Super Saiyan at 1 minute
  if (m === 1 && !document.querySelector(".clock").classList.contains("super-saiyan")) {
    document.querySelector(".clock").classList.add("super-saiyan");
    playSound("ss");
  }

  if (autoLap && isStopwatch && ms === 0 && s % 10 === 0 && s > 0) recordLap();
}

function rotateHands(t) {
  const seconds = (t / 1000) % 60;
  const minutes = (t / 60000) % 60;
  const hours = (t / 3600000) % 12;

  secondHand.style.transform = `rotate(${seconds * 6}deg)`;
  minuteHand.style.transform = `rotate(${minutes * 6}deg)`;
  hourHand.style.transform = `rotate(${hours * 30}deg)`;
}

function recordLap() {
  const now = isStopwatch ? lastSplit : timerDuration - lastSplit;
  const lapTime = splitMode ? now - getLastLapTime() : now;

  const li = document.createElement("li");
  li.textContent = `Lap ${lapCounter++}: ${format(lapTime)}`;
  laps.appendChild(li);
}

function getLastLapTime() {
  const last = laps.lastChild;
  if (!last) return 0;
  return parseTime(last.textContent.split(": ").pop());
}

function parseTime(t) {
  const parts = t.split(":");
  if (parts.length === 3) {
    const [h, m, s] = parts;
    return (+h * 3600000) + (+m * 60000) + (+s * 1000);
  }
  return 0;
}

function pad(n) {
  return n.toString().padStart(2, "0");
}

function format(t) {
  const ms = Math.floor((t % 1000) / 10);
  const s = Math.floor((t / 1000) % 60);
  const m = Math.floor((t / 60000) % 60);
  const h = Math.floor(t / 3600000);
  return isStopwatch ? `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
}
