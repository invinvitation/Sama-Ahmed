const opening = document.getElementById("opening");
const invitation = document.getElementById("invitation");
const ringWrap = document.getElementById("ringWrap");
const soundToggle = document.getElementById("soundToggle");

let audioContext = null;
let musicOn = false;
let musicTimer = null;
let noteIndex = 0;

// A soft, original ambient chime sequence made in-browser.
// Browsers require a tap before any sound can begin.
const notes = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];

function playNote() {
  if (!audioContext || !musicOn) return;
  const now = audioContext.currentTime;
  const frequency = notes[noteIndex % notes.length];
  noteIndex++;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const shimmer = audioContext.createOscillator();
  const shimmerGain = audioContext.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(now);
  osc.stop(now + 2.2);

  shimmer.type = "sine";
  shimmer.frequency.setValueAtTime(frequency * 2.01, now);
  shimmerGain.gain.setValueAtTime(0.0001, now);
  shimmerGain.gain.exponentialRampToValueAtTime(0.009, now + 0.1);
  shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
  shimmer.connect(shimmerGain).connect(audioContext.destination);
  shimmer.start(now);
  shimmer.stop(now + 1.6);
}

async function startMusic() {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") await audioContext.resume();
  musicOn = true;
  playNote();
  musicTimer = setInterval(playNote, 1500);
  soundToggle.innerHTML = "♫ <span>Music on</span>";
}

function stopMusic() {
  musicOn = false;
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  soundToggle.innerHTML = "♫ <span>Music off</span>";
}

async function openInvitation() {
  opening.classList.add("closing");
  opening.style.transition = "opacity .8s ease, transform .8s ease";
  opening.style.opacity = "0";
  opening.style.transform = "scale(1.04)";
  try { await startMusic(); } catch (e) { /* invitation still opens if audio is unavailable */ }
  setTimeout(() => {
    opening.style.display = "none";
    invitation.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, 650);
}

ringWrap.addEventListener("click", openInvitation);
ringWrap.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openInvitation();
  }
});

soundToggle.addEventListener("click", async () => {
  if (musicOn) stopMusic();
  else {
    try { await startMusic(); } catch (e) { soundToggle.innerHTML = "♫ <span>Sound unavailable</span>"; }
  }
});
