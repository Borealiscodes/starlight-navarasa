const SHIFT = 16;
const ONE = 1 << SHIFT;
const toQ16 = (v) => Math.round(v * ONE);
const fromQ16 = (q) => q / ONE;

const RASAS = new Array(
  {
    num: 1, clock: "12:00", sanskrit: "शृङ्गार", iast: "Śṛṅgāra",
    essence: "Love, Beauty & Magnetic Attraction",
    color: "#FF85B3", stripe: false,
    wav: "./audio/rasa_01.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> The primordial creative impulse toward union, harmony, and aesthetic devotion. Śṛṅgāra transforms raw sensation into refined relational grace.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> The exact ghost-ball alignment where the cue ball kisses the object ball along the true tangent line without deflection."
  },
  {
    num: 2, clock: "01:30", sanskrit: "वीर", iast: "Vīra",
    essence: "Heroism, Courage & Unwavering Resolve",
    color: "#FFB703", stripe: false,
    wav: "./audio/rasa_02.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> Calm, disciplined courage rooted in clarity rather than aggression. Vīra acts decisively when the path is seen clearly.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> A level, committed follow-through down the shot line—trusting the calculated angle without flinching."
  },
  {
    num: 3, clock: "03:00", sanskrit: "रौद्र", iast: "Raudra",
    essence: "Fury, Heat & Kinetic Transformation",
    color: "#FF758F", stripe: false,
    wav: "./audio/rasa_03.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> Fierce, catalytic energy that shatters stagnation and breaks rigid structures open so new configurations can emerge.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> Maximum-power break impulse—transferring concentrated momentum into a tightly racked triangle."
  },
  {
    num: 4, clock: "04:30", sanskrit: "अद्भुत", iast: "Adbhuta",
    essence: "Wonder, Awe & Mathematical Discovery",
    color: "#9D9FFF", stripe: false,
    wav: "./audio/rasa_04.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> The sudden widening of perception when hidden symmetry reveals itself in the ordinary world.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> Unfolding a 3×3 mirror lattice across the 18 Diamond sights to watch a multi-rail bank shot find its pocket."
  },
  {
    num: 5, clock: "06:00", sanskrit: "बीभत्स", iast: "Bībhatsa",
    essence: "Aversion, Recoil & Boundary Clarity",
    color: "#2EC4B6", stripe: false,
    wav: "./audio/rasa_05.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> Visceral recoil from dissonance—the protective instinct that pulls away from entanglement and clears the field.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> Low-tip draw spin biting into the cloth, reversing forward inertia immediately upon impact."
  },
  {
    num: 6, clock: "07:30", sanskrit: "भय", iast: "Bhaya",
    essence: "Fear, Vigilance & Knife-Edge Precision",
    color: "#C77DFF", stripe: false,
    wav: "./audio/rasa_06.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> Heightened awareness in the presence of uncertainty; when refined, Bhaya becomes pure observational stillness.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> A razor-thin cut shot skirting the corner pocket jaw where a millimeter of squirt decides everything."
  },
  {
    num: 7, clock: "09:00", sanskrit: "करुण", iast: "Karuṇa",
    essence: "Compassion, Grief & Gentle Yielding",
    color: "#66A3FF", stripe: false,
    wav: "./audio/rasa_07.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> Tender empathy born from impermanence—softening resistance and honoring the quiet weight of every contact.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> Feather-light touch that absorbs excess kinetic energy, letting the cue ball settle softly behind cover."
  },
  {
    num: 8, clock: "10:30", sanskrit: "हास्य", iast: "Hāsya",
    essence: "Joy, Playfulness & Effortless Levity",
    color: "#FFD166", stripe: false,
    wav: "./audio/rasa_08.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> Spontaneous delight and creative humor that turns strict rules into a dance.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> A natural carom or wired combination shot that drops effortlessly with minimal force."
  },
  {
    num: 9, clock: "CENTER", sanskrit: "शान्त", iast: "Śānta",
    essence: "Peace, Stillness & Invariant Equilibrium",
    color: "#FFB703", stripe: true,
    wav: "./audio/rasa_09.wav",
    philosophy: "<strong>Nāṭyaśāstra Root:</strong> Added by Abhinavagupta as the ninth and supreme Rasa—the ocean from which all eight emotional waves rise and into which they subside.",
    geometry: "<strong>Cue &amp; Geometry Resonance:</strong> The invariant 9-ball center of the mandala—zero net angular velocity, complete rest after all collisions resolve."
  }
);

function getItem(arr, idx) {
  return arr.slice(idx, idx + 1).pop();
}

let audioEnabled = true;
let currentAudio = null;

function fallbackSpeech(text) {
  if ("speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.92;
    utter.pitch = 0.95;
    window.speechSynthesis.speak(utter);
  }
}

function narrateRasa(rasa) {
  const plainPhil = rasa.philosophy.replace(/<[^>]+>/g, "");
  const plainGeom = rasa.geometry.replace(/<[^>]+>/g, "");
  const fullText = "Ball " + rasa.num + ": " + rasa.iast + " (" + rasa.sanskrit + "). " + rasa.essence + ". " + plainPhil + " " + plainGeom;
  const announcer = document.getElementById("aria-announcer");
  if (announcer) announcer.textContent = fullText;

  if (!audioEnabled) return;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  // Direct playback of CI <=850Hz filtered WAV (mobile-safe without AudioContext CORS blocks)
  const audio = new Audio(rasa.wav);
  audio.addEventListener("error", () => fallbackSpeech(fullText));
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => fallbackSpeech(fullText));
  }
  currentAudio = audio;
}

const canvas = document.getElementById("mandala");
const ctx = canvas ? canvas.getContext("2d") : null;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let breathingActive = !prefersReducedMotion;
let activeRasaNum = 9;
let ballHitboxes = new Array();

function drawRoundedBox(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function selectRasa(num, speak) {
  activeRasaNum = num;
  const r = RASAS.find((item) => item.num === num) || getItem(RASAS, 8);
  document.getElementById("rasa-meta").textContent = "BALL #" + r.num + " • " + r.clock;
  document.getElementById("rasa-heading").textContent = r.sanskrit + " (" + r.iast + ")";
  document.getElementById("rasa-essence").textContent = r.essence;
  document.getElementById("rasa-philosophy").innerHTML = r.philosophy;
  document.getElementById("rasa-geometry").innerHTML = r.geometry;

  document.querySelectorAll("#ball-nav button").forEach((btn) => {
    btn.setAttribute("aria-pressed", Number(btn.dataset.num) === num ? "true" : "false");
  });

  if (speak) narrateRasa(r);
}

function drawPoolBall(x, y, radius, rasa, isSelected) {
  ctx.save();

  if (isSelected) {
    ctx.beginPath();
    ctx.arc(x, y, radius + 7, 0, Math.PI * 2);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = rasa.stripe ? "#FFFFFF" : rasa.color;
  ctx.fill();

  if (rasa.stripe) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = rasa.color;
    ctx.fillRect(x - radius, y - radius * 0.56, radius * 2, radius * 1.12);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const badgeR = radius * 0.44;
  ctx.beginPath();
  ctx.arc(x, y, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  ctx.fillStyle = "#000000";
  ctx.font = "bold " + Math.round(badgeR * 1.25) + "px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(rasa.num), x, y + 1);

  const labelY = y + radius + 16;
  ctx.font = "bold " + (rasa.stripe ? 15 : 13) + "px system-ui, sans-serif";
  const labelText = rasa.sanskrit + " • " + rasa.iast;
  const textW = ctx.measureText(labelText).width;
  const pillW = textW + 16;
  const pillH = 22;

  ctx.fillStyle = "#0A0E17";
  ctx.strokeStyle = isSelected ? "#FFFFFF" : rasa.color;
  ctx.lineWidth = isSelected ? 2 : 1.5;
  drawRoundedBox(x - pillW / 2, labelY - pillH / 2, pillW, pillH, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(labelText, x, labelY + 1);
  ctx.restore();

  ballHitboxes.push({ num: rasa.num, x, y, r: radius + 16 });
}

function renderFrame(timestamp) {
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  ballHitboxes = new Array();

  const phase = breathingActive ? (timestamp * 0.001 * Math.PI * 0.25) : 0;
  const breathQ16 = toQ16(1.0 + 0.032 * Math.sin(phase));
  const breathScale = fromQ16(breathQ16);

  ctx.fillStyle = "#0A0E17";
  ctx.fillRect(0, 0, w, h);

  // 1. 8D Lotus Petals
  for (let layer = 3; layer >= 1; layer--) {
    const petals = layer === 3 ? 16 : 8;
    const baseR = (115 + layer * 54) * breathScale;
    ctx.strokeStyle = layer % 2 === 0 ? "#48CAE4" : "#FFD166";
    ctx.lineWidth = layer === 1 ? 2.2 : 1.6;

    for (let i = 0; i < petals; i++) {
      const step = (Math.PI * 2) / petals;
      const theta = i * step + (layer * Math.PI / 8);

const innerR = baseR * 0.52;
const outerR = baseR * 1.15;
const spread = step * 0.44;
ctx.beginPath();
ctx.moveTo(cx + innerR * Math.cos(theta), cy + innerR * Math.sin(theta));
ctx.lineTo(cx + baseR * Math.cos(theta - spread), cy + baseR * Math.sin(theta - spread));
ctx.lineTo(cx + outerR * Math.cos(theta), cy + outerR * Math.sin(theta));
ctx.lineTo(cx + baseR * Math.cos(theta + spread), cy + baseR * Math.sin(theta + spread));
ctx.closePath();
ctx.stroke();
}
}
// 2. Octagrammic {8/3} Perimeter Ring
const ringR = 258 * (1.0 + (breathScale - 1.0) * 0.5);
ctx.beginPath();
ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
ctx.strokeStyle = "#E2E8F0";
ctx.lineWidth = 2;
ctx.stroke();
const octPts = new Array();
for (let k = 0; k < 8; k++) {
const a = k * (Math.PI / 4) - Math.PI / 2;
octPts.push({ x: cx + ringR * Math.cos(a), y: cy + ringR * Math.sin(a) });
}
ctx.strokeStyle = "rgba(255, 209, 102, 0.55)";
ctx.lineWidth = 1.5;
for (let k = 0; k < 8; k++) {
const p1 = getItem(octPts, k);
const p2 = getItem(octPts, (k + 3) % 8);
ctx.beginPath();
ctx.moveTo(p1.x, p1.y);
ctx.lineTo(p2.x, p2.y);
ctx.stroke();
}
// 3. Outer 8 Rasa Balls
for (let k = 0; k < 8; k++) {
const pt = getItem(octPts, k);
const rasaItem = getItem(RASAS, k);
drawPoolBall(pt.x, pt.y, 32, rasaItem, activeRasaNum === rasaItem.num);
}
// 4. Center #9 Śānta Core
drawPoolBall(cx, cy, 68 * (1.0 + (breathScale - 1.0) * 0.35), getItem(RASAS, 8), activeRasaNum === 9);
if (breathingActive) {
requestAnimationFrame(renderFrame);
}
}
const nav = document.getElementById("ball-nav");
if (nav) {
RASAS.forEach((r) => {
const btn = document.createElement("button");
btn.textContent = "#" + r.num + " " + r.iast;
btn.dataset.num = r.num;
btn.addEventListener("click", () => {
selectRasa(r.num, true);
if (!breathingActive) renderFrame(0);
});
nav.appendChild(btn);
});
}
if (canvas) {
canvas.addEventListener("click", (e) => {
const rect = canvas.getBoundingClientRect();
const scaleX = canvas.width / rect.width;
const scaleY = canvas.height / rect.height;
const mx = (e.clientX - rect.left) * scaleX;
const my = (e.clientY - rect.top) * scaleY;
for (const hb of ballHitboxes) {
if (Math.hypot(mx - hb.x, my - hb.y) <= hb.r) {
selectRasa(hb.num, true);
if (!breathingActive) renderFrame(0);
break;
}
}
});
}
window.addEventListener("keydown", (e) => {
if (e.key >= "1" && e.key <= "9") {
selectRasa(Number(e.key), true);
if (!breathingActive) renderFrame(0);
} else if (e.code === "Space" && document.activeElement === canvas) {
e.preventDefault();
document.getElementById("btn-breath").click();
}
});
document.getElementById("btn-breath").addEventListener("click", (e) => {
breathingActive = !breathingActive;
e.target.setAttribute("aria-pressed", String(breathingActive));
e.target.textContent = breathingActive ? "Breath: Active (0.125 Hz)" : "Breath: Paused (Static)";
if (breathingActive) {
requestAnimationFrame(renderFrame);
} else {
renderFrame(0);
}
});
document.getElementById("btn-audio").addEventListener("click", (e) => {
audioEnabled = !audioEnabled;
e.target.setAttribute("aria-pressed", String(audioEnabled));
e.target.textContent = audioEnabled ? "Piper TTS (≤850 Hz): ON" : "Piper TTS (≤850 Hz): Muted";
if (!audioEnabled && currentAudio) currentAudio.pause();
});
document.getElementById("btn-replay").addEventListener("click", () => {
const r = RASAS.find((item) => item.num === activeRasaNum) || getItem(RASAS, 8);
narrateRasa(r);
});
selectRasa(9, false);
renderFrame(0);
if (breathingActive) {
requestAnimationFrame(renderFrame);
}

