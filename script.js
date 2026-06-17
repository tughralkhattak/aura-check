/* ===== aura check — pure vibes, no backend ===== */

// the six auras you can land on
const AURAS = {
  lavender: {
    name: "Lavender Dreamer",
    emoji: "🌷",
    color: "#c08bff",
    color2: "#8f6bff",
    blurb: "soft launch energy. you romanticize bus rides and overthink in pastel. quietly the most creative person in the room.",
    stats: { rizz: 62, chaos: 40, chill: 88, mc: 55 },
  },
  golden: {
    name: "Golden Hour",
    emoji: "🌞",
    color: "#ffc24b",
    color2: "#ff8f5e",
    blurb: "you walk in and the playlist gets better. warm, magnetic, slightly chaotic in the group chat. people screenshot your texts.",
    stats: { rizz: 90, chaos: 60, chill: 58, mc: 84 },
  },
  midnight: {
    name: "Midnight Mystic",
    emoji: "🌙",
    color: "#7b8cff",
    color2: "#5e44b5",
    blurb: "3am thoughts have a home in you. mysterious, deep, replies in paragraphs at unhinged hours. lowkey a genius.",
    stats: { rizz: 58, chaos: 52, chill: 70, mc: 66 },
  },
  cyber: {
    name: "Cyber Pink",
    emoji: "👾",
    color: "#ff5ec9",
    color2: "#7c5cff",
    blurb: "terminally online in the best way. fast, funny, 40 tabs open in your brain. your aura has a notification sound.",
    stats: { rizz: 75, chaos: 95, chill: 30, mc: 72 },
  },
  ocean: {
    name: "Ocean Calm",
    emoji: "🌊",
    color: "#4bd6ff",
    color2: "#4b8fff",
    blurb: "the friend everyone vents to. grounded, unbothered, emotionally that girl. you make chaos feel survivable.",
    stats: { rizz: 60, chaos: 25, chill: 96, mc: 50 },
  },
  crimson: {
    name: "Crimson Main Character",
    emoji: "🔥",
    color: "#ff5e6c",
    color2: "#ff2e88",
    blurb: "main character, no notes. ambitious, bold, the plot bends around you. you don't chase — you attract.",
    stats: { rizz: 88, chaos: 70, chill: 42, mc: 99 },
  },
};

// how many questions each playthrough shows (picked at random from the bank)
const PICK = 10;

// expand a compact bank entry  ["text", ["opt|codes", ...]]  into the runtime shape.
// code letters: l=lavender g=golden m=midnight c=cyber o=ocean r=crimson
const CODE = { l: "lavender", g: "golden", m: "midnight", c: "cyber", o: "ocean", r: "crimson" };
function expand(entry) {
  const [q, opts] = entry;
  return {
    q,
    options: opts.map((o) => {
      const [t, codes] = o.split("|");
      return { t, a: codes.split("").map((c) => CODE[c]) };
    }),
  };
}

// Fisher-Yates shuffle (returns a new array)
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// build a fresh randomized quiz: random questions, each with shuffled options
function buildQuiz() {
  const bank = typeof QUESTION_BANK !== "undefined" ? QUESTION_BANK : [];
  const n = Math.min(PICK, bank.length);
  return shuffle(bank)
    .slice(0, n)
    .map(expand)
    .map((Q) => ({ q: Q.q, options: shuffle(Q.options) }));
}

// ---- state ----
let QUESTIONS = buildQuiz();
let current = 0;
const scores = {};
Object.keys(AURAS).forEach((k) => (scores[k] = 0));
let pickSeed = 0; // varies aura points per run

// ---- elements ----
const $ = (id) => document.getElementById(id);
const screens = {
  start: $("screen-start"),
  quiz: $("screen-quiz"),
  result: $("screen-result"),
};

function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---- quiz flow ----
function renderQuestion() {
  const Q = QUESTIONS[current];
  $("question-text").textContent = Q.q;
  $("progress-text").textContent = `${current + 1} / ${QUESTIONS.length}`;
  $("progress-fill").style.width = `${((current + 1) / QUESTIONS.length) * 100}%`;

  const box = $("options");
  box.innerHTML = "";
  Q.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "option";
    b.textContent = opt.t;
    b.addEventListener("click", () => choose(opt, i));
    box.appendChild(b);
  });
}

function choose(opt, idx) {
  opt.a.forEach((k) => (scores[k] += 1));
  pickSeed += (idx + 1) * (current + 1);
  current++;
  if (current < QUESTIONS.length) {
    renderQuestion();
  } else {
    showResult();
  }
}

// ---- result ----
function winningAura() {
  // find the top score, then pick fairly at random among any ties
  // (avoids always favoring whichever aura is first in the list)
  const max = Math.max(...Object.values(scores));
  const leaders = Object.keys(scores).filter((k) => scores[k] === max);
  return leaders[Math.floor(Math.random() * leaders.length)];
}

function computePoints(key) {
  // big shareable number, varies by answers but stays in a hype range
  const base = 3000 + scores[key] * 600;
  const jitter = (pickSeed * 137) % 3500;
  return Math.min(9999, base + jitter);
}

function statWithJitter(val) {
  const j = (pickSeed % 9) - 4; // -4..+4
  return Math.max(8, Math.min(99, val + j));
}

function showResult() {
  const key = winningAura();
  const A = AURAS[key];
  const points = computePoints(key);

  $("result-emoji").textContent = A.emoji;
  $("result-name").textContent = A.name;
  $("result-blurb").textContent = A.blurb;

  // animated point count-up
  animateCount($("result-points"), points);

  // theme the card to the aura color
  $("card-glow").style.background = A.color;
  document.documentElement.style.setProperty("--accent", A.color);
  document.documentElement.style.setProperty("--accent2", A.color2);

  // stats
  const labels = { rizz: "rizz", chaos: "chaos", chill: "chill", mc: "main character" };
  const box = $("result-stats");
  box.innerHTML = "";
  Object.keys(labels).forEach((s) => {
    const v = statWithJitter(A.stats[s]);
    const row = document.createElement("div");
    row.className = "stat";
    row.innerHTML = `
      <div class="stat-top"><span>${labels[s]}</span><span>${v}%</span></div>
      <div class="stat-bar"><div class="stat-fill" style="width:${v}%"></div></div>`;
    box.appendChild(row);
  });

  show("result");
}

function animateCount(el, target) {
  let n = 0;
  const step = Math.max(1, Math.round(target / 40));
  const tick = () => {
    n += step;
    if (n >= target) {
      el.textContent = target.toLocaleString();
    } else {
      el.textContent = n.toLocaleString();
      requestAnimationFrame(tick);
    }
  };
  tick();
}

// ---- reset ----
function reset() {
  QUESTIONS = buildQuiz(); // fresh random set of questions every play
  current = 0;
  pickSeed = 0;
  Object.keys(scores).forEach((k) => (scores[k] = 0));
  renderQuestion();
  show("quiz");
}

// ---- save card as image ----
async function saveCard() {
  const card = $("aura-card");
  const btn = $("btn-save");
  const old = btn.textContent;
  btn.textContent = "rendering...";
  try {
    const canvas = await html2canvas(card, {
      backgroundColor: "#0c0a1a",
      scale: 2,
      useCORS: true,
    });
    const link = document.createElement("a");
    link.download = "my-aura-card.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    btn.textContent = "saved! ✓";
  } catch (e) {
    console.error(e);
    btn.textContent = "screenshot it instead 📸";
  }
  setTimeout(() => (btn.textContent = old), 2200);
}

// ---- share ----
async function shareResult() {
  const name = $("result-name").textContent;
  const pts = $("result-points").textContent;
  const text = `my aura is ${name} with ${pts} aura points ✦ what's yours?`;
  const url = window.location.href;
  if (navigator.share) {
    try {
      await navigator.share({ title: "aura check", text, url });
      return;
    } catch (_) { /* user cancelled */ }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    const btn = $("btn-share");
    const old = btn.textContent;
    btn.textContent = "copied! ✓";
    setTimeout(() => (btn.textContent = old), 2000);
  } catch (_) {
    alert(text);
  }
}

// ---- wire up ----
$("btn-start").addEventListener("click", () => {
  QUESTIONS = buildQuiz(); // fresh random set
  current = 0;
  renderQuestion();
  show("quiz");
});
$("btn-retry").addEventListener("click", reset);
$("btn-save").addEventListener("click", saveCard);
$("btn-share").addEventListener("click", shareResult);
