const terminalLines = [
  "Initializing...",
  "Searching...",
  "Looking for",
  "the most beautiful theorem...",
  "",
  "Theorem Found."
];

const notebookLines = [
  "a+b²",
  "",
  "Remember this?",
  "I laughed.",
  "Maybe...",
  "a little too much.",
  "",
  "At that moment I only noticed",
  "a tiny mistake inside an equation.",
  "",
  "But today...",
  "I realized something.",
  "",
  "The only mistake would have been",
  "if I had never met you.",
  "",
  "Some equations are corrected using mathematics.",
  "This one was corrected with a smile.",
  "",
  "I'm sorry for teasing you.",
  "Thank you for smiling anyway."
];

const canvas = document.querySelector("#starfield");
const ctx = canvas.getContext("2d");
const terminal = document.querySelector("#terminal");
const heroTitle = document.querySelector("#heroTitle");
const handwriting = document.querySelector("#handwriting");
const paper = document.querySelector(".paper");
const successDialog = document.querySelector("#successDialog");

let width = 0;
let height = 0;
let stars = [];
let symbols = [];
let hearts = [];
let rafId = 0;
let audioContext;
let audioTimer;
let musicOn = false;
let notebookStarted = false;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  stars = Array.from({ length: Math.min(1400, Math.floor((width * height) / 650)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.25 + 0.15,
    a: Math.random() * Math.PI * 2,
    s: Math.random() * 0.18 + 0.03
  }));

  symbols = Array.from({ length: Math.min(60, Math.floor(width / 7)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    t: ["Σ", "μ", "σ", "∞", "P", "∫", "β", "Q.E.D."][Math.floor(Math.random() * 8)],
    s: Math.random() * 0.35 + 0.08,
    a: Math.random() * Math.PI * 2
  }));

  hearts = Array.from({ length: Math.min(46, Math.floor(width / 11)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    s: Math.random() * 0.28 + 0.08,
    size: Math.random() * 6 + 4
  }));
}

function drawStars(time) {
  ctx.clearRect(0, 0, width, height);
  for (const star of stars) {
    const twinkle = 0.28 + Math.sin(time * star.s * 0.004 + star.a) * 0.26;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 246, 251, ${twinkle})`;
    ctx.fill();
    star.x += star.s * 0.08;
    if (star.x > width + 2) star.x = -2;
  }

  ctx.font = "600 15px Inter, sans-serif";
  for (const symbol of symbols) {
    symbol.y += symbol.s;
    symbol.x += Math.sin(time * 0.001 + symbol.a) * 0.12;
    if (symbol.y > height + 30) symbol.y = -30;
    ctx.fillStyle = "rgba(255, 194, 216, 0.14)";
    ctx.fillText(symbol.t, symbol.x, symbol.y);
  }

  for (const heart of hearts) {
    heart.y -= heart.s;
    if (heart.y < -20) heart.y = height + 20;
    drawTinyHeart(heart.x, heart.y, heart.size, "rgba(255, 118, 173, 0.22)");
  }

  rafId = requestAnimationFrame(drawStars);
}

function drawTinyHeart(x, y, size, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = fill;
  ctx.fillRect(-size / 2, -size / 2, size, size);
  ctx.beginPath();
  ctx.arc(-size / 2, 0, size / 2, 0, Math.PI * 2);
  ctx.arc(0, -size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

async function typeLines(target, lines, speed = 36, linePause = 380) {
  target.textContent = "";
  for (const line of lines) {
    for (const char of line) {
      target.textContent += char;
      await wait(speed + Math.random() * 18);
    }
    target.textContent += "\n";
    await wait(linePause);
  }
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function runHero() {
  await typeLines(terminal, terminalLines, 34, 520);
  await wait(900);
  terminal.style.transition = "opacity 900ms ease, transform 900ms ease, filter 900ms ease";
  terminal.style.opacity = "0";
  terminal.style.transform = "translateY(-22px) scale(0.98)";
  terminal.style.filter = "blur(14px)";
  await wait(720);
  heroTitle.classList.remove("hidden");
}

async function runNotebook() {
  if (notebookStarted) return;
  notebookStarted = true;
  await typeLines(handwriting, notebookLines, 24, 330);
  paper.classList.add("play");
}

function setupReveal() {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("visible");
      if (entry.target.classList.contains("paper")) runNotebook();
      if (entry.target.classList.contains("research-paper")) animateConfidence();
    }
  }, { threshold: 0.28 });

  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

function animateConfidence() {
  const target = document.querySelector("[data-count-to]");
  if (target.dataset.done) return;
  target.dataset.done = "true";
  const end = Number(target.dataset.countTo);
  let value = 0;
  const tick = () => {
    value += 1.11;
    target.textContent = Math.min(end, value).toFixed(2);
    if (value < end) requestAnimationFrame(tick);
  };
  tick();
}

function setupQuiz() {
  const cards = Array.from(document.querySelectorAll(".quiz-card"));
  const flowerField = document.querySelector("#flowerField");
  let index = 0;

  cards.forEach((card) => {
    card.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        button.classList.add("correct");
        addFlower(flowerField, index);
        window.setTimeout(() => {
          card.classList.remove("active");
          index += 1;
          if (cards[index]) {
            cards[index].classList.add("active");
          } else {
            document.querySelector("#conclusion").scrollIntoView({ behavior: "smooth" });
          }
        }, 650);
      });
    });
  });
}

function addFlower(container, index) {
  const flower = document.createElement("span");
  flower.className = "flower";
  flower.style.left = `${18 + index * 27}%`;
  flower.style.top = `${70 - index * 18}%`;
  flower.style.transform = `scale(${0.8 + index * 0.18})`;
  container.appendChild(flower);
}

function setupButtons() {
  document.querySelectorAll("[data-scroll-to]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector(button.dataset.scrollTo).scrollIntoView({ behavior: "smooth" });
      ensureMusic();
    });
  });

  document.querySelector("#notYetBtn").addEventListener("mouseenter", moveNotYet);
  document.querySelector("#notYetBtn").addEventListener("click", moveNotYet);
  document.querySelector("#yesBtn").addEventListener("click", celebrate);
  document.querySelector("#againBtn").addEventListener("click", () => {
    successDialog.close();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.querySelector("#soundToggle").addEventListener("click", toggleMusic);

  window.addEventListener("pointerdown", ensureMusic, { once: true });
}

function moveNotYet() {
  const button = document.querySelector("#notYetBtn");
  const maxX = Math.max(0, window.innerWidth - button.offsetWidth - 24);
  const maxY = Math.max(0, window.innerHeight - button.offsetHeight - 24);
  button.style.position = "fixed";
  button.style.left = `${Math.random() * maxX + 12}px`;
  button.style.top = `${Math.random() * maxY + 12}px`;
  button.style.zIndex = "10";
  button.textContent = ["Try YES", "Undefined", "P(No)=0", "Again?"][Math.floor(Math.random() * 4)];
}

function celebrate() {
  ensureMusic(true);
  for (let i = 0; i < 120; i += 1) {
    const heart = document.createElement("span");
    heart.className = "heart-rain";
    heart.style.left = `${Math.random() * 100}vw`;
    heart.style.top = `${-20 - Math.random() * 80}px`;
    heart.style.background = ["#ff76ad", "#ffc2d8", "#ffd38a", "#a78bfa"][i % 4];
    heart.style.animationDelay = `${Math.random() * 1.2}s`;
    document.body.appendChild(heart);
    window.setTimeout(() => heart.remove(), 4200);
  }

  if (typeof successDialog.showModal === "function") {
    successDialog.showModal();
  } else {
    alert("The Sona Theorem: Successfully Proven.");
  }
}

function ensureMusic(brighter = false) {
  if (musicOn) {
    if (brighter) schedulePiano(true);
    return;
  }
  startMusic(brighter);
}

function toggleMusic() {
  if (musicOn) {
    stopMusic();
  } else {
    startMusic(false);
  }
}

function startMusic(brighter) {
  audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
  musicOn = true;
  schedulePiano(brighter);
}

function stopMusic() {
  musicOn = false;
  window.clearTimeout(audioTimer);
}

function schedulePiano(brighter = false) {
  if (!musicOn || !audioContext) return;
  window.clearTimeout(audioTimer);
  const notes = brighter ? [523.25, 659.25, 783.99, 1046.5] : [261.63, 329.63, 392, 523.25];
  let step = 0;

  const playStep = () => {
    if (!musicOn) return;
    playNote(notes[step % notes.length], brighter ? 0.075 : 0.045);
    step += 1;
    audioTimer = window.setTimeout(playStep, brighter ? 420 : 760);
  };

  playStep();
}

function playNote(freq, gainValue) {
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1600, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  osc.start(now);
  osc.stop(now + 1.2);
}

function start() {
  resizeCanvas();
  drawStars(0);
  setupReveal();
  setupQuiz();
  setupButtons();
  runHero();
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("beforeunload", () => {
  cancelAnimationFrame(rafId);
  stopMusic();
});

start();
