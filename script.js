const typingText = document.querySelector("#typingText");
const typingInput = document.querySelector("#typingInput");
const typingWrap = document.querySelector("#typingWrap");
const focusOverlay = document.querySelector("#focusOverlay");
const timerElement = document.querySelector("#timer");
const timerLabel = document.querySelector(".timer-label");
const liveWpm = document.querySelector("#liveWpm");
const liveAccuracy = document.querySelector("#liveAccuracy");
const statusText = document.querySelector("#statusText");
const liveIndicator = document.querySelector(".live-indicator");
const testArea = document.querySelector("#testArea");
const resultPanel = document.querySelector("#resultPanel");
const timeOptions = document.querySelector("#timeOptions");
const wordOptions = document.querySelector("#wordOptions");
const fontSelect = document.querySelector("#fontSelect");
const fontSize = document.querySelector("#fontSize");
const fontSizeValue = document.querySelector("#fontSizeValue");
const themeToggle = document.querySelector("#themeToggle");
const bestWpm = document.querySelector("#bestWpm");

const words = [
  "bugun", "yaxshi", "fikr", "kitob", "mehnat", "orzular", "osmon", "kelajak", "mehr", "quvonch",
  "dunyo", "yulduz", "bahor", "tabiat", "do‘stlik", "ilm", "sabr", "go‘zal", "hayot", "oila",
  "yurak", "umid", "shahar", "daryo", "daraxt", "quyosh", "oqshom", "ertalab", "sayohat", "maktab",
  "qalam", "musiqa", "ranglar", "xotira", "tabassum", "maqsad", "harakat", "ishonch", "hikoya", "sokin",
  "tong", "yo‘l", "ravon", "aniq", "tezlik", "diqqat", "mashq", "natija", "yutuq", "imkon",
  "ijod", "fikrlash", "tajriba", "bilim", "oddiy", "samimiy", "yangi", "mustahkam", "yorug‘", "go‘yo",
  "shabada", "yomg‘ir", "yaproq", "dengiz", "sohil", "tog‘lar", "bog‘", "gul", "meva", "bahoriy",
  "o‘qish", "yozish", "tinglash", "o‘rganish", "izlanish", "yaratish", "kashf", "qadam", "birga", "doimo",
  "sekin", "ravshan", "muloyim", "chuqur", "barqaror", "mazmun", "ma’no", "so‘z", "jumla", "harf",
  "toza", "sog‘lom", "shirin", "sovg‘a", "muhim", "samarali", "erkin", "mustaqil", "qiziqarli", "hayrat"
];

const settings = {
  mode: "time",
  duration: 30,
  wordCount: 10,
  text: "",
  startedAt: null,
  interval: null,
  finished: false
};

function randomWord() {
  return words[Math.floor(Math.random() * words.length)];
}

function makeText(count) {
  const selected = Array.from({ length: count }, randomWord);
  selected[0] = selected[0][0].toLocaleUpperCase("uz") + selected[0].slice(1);
  selected[selected.length - 1] += ".";
  return selected.join(" ");
}

function getMetrics(value) {
  let correct = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === settings.text[index]) correct += 1;
  }
  const elapsedSeconds = settings.startedAt
    ? Math.max((Date.now() - settings.startedAt) / 1000, 1)
    : 0;
  const wpm = elapsedSeconds ? Math.round((correct / 5) / (elapsedSeconds / 60)) : 0;
  const accuracy = value.length ? Math.round((correct / value.length) * 100) : 100;
  return { correct, errors: value.length - correct, wpm, accuracy, elapsedSeconds };
}

function updateTypingDisplay() {
  const value = typingInput.value;
  const characters = document.createDocumentFragment();

  for (let index = 0; index < settings.text.length; index += 1) {
    const character = document.createElement("span");
    character.className = "char";
    character.textContent = settings.text[index];
    if (index < value.length) {
      character.classList.add(value[index] === settings.text[index] ? "correct" : "incorrect");
    } else if (index === value.length && !settings.finished) {
      character.classList.add("current");
    }
    characters.append(character);
  }
  typingText.replaceChildren(characters);
  const currentCharacter = typingText.querySelector(".current");
  if (currentCharacter) {
    const textBounds = typingText.getBoundingClientRect();
    const characterBounds = currentCharacter.getBoundingClientRect();
    if (characterBounds.bottom > textBounds.bottom) {
      typingText.scrollTop += characterBounds.bottom - textBounds.bottom;
    } else if (characterBounds.top < textBounds.top) {
      typingText.scrollTop -= textBounds.top - characterBounds.top;
    }
  }

  const metrics = getMetrics(value);
  liveWpm.innerHTML = `${metrics.wpm} <small>WPM</small>`;
  liveAccuracy.innerHTML = `${metrics.accuracy}<small>%</small>`;
  if (settings.mode === "words") {
    const completedWords = value.trim().split(/\s+/).filter(Boolean).length;
    timerElement.textContent = Math.max(settings.wordCount - completedWords, 0);
  }

  if (settings.mode === "words" && value.length >= settings.text.length) {
    finishTest();
  }
}

function resetTest() {
  window.clearInterval(settings.interval);
  settings.interval = null;
  settings.startedAt = null;
  settings.finished = false;
  settings.text = makeText(settings.mode === "words" ? settings.wordCount : 500);
  typingInput.value = "";
  typingInput.maxLength = settings.text.length;
  timerLabel.textContent = settings.mode === "time" ? "QOLGAN VAQT" : "SO‘ZLAR QOLDI";
  timerElement.textContent = settings.mode === "time" ? settings.duration : settings.wordCount;
  liveWpm.innerHTML = '0 <small>WPM</small>';
  liveAccuracy.innerHTML = '100<small>%</small>';
  statusText.textContent = "TAYYOR";
  liveIndicator.classList.remove("running");
  typingWrap.classList.remove("is-focused");
  testArea.classList.remove("hidden");
  resultPanel.classList.add("hidden");
  updateTypingDisplay();
}

function startTest() {
  if (settings.startedAt || settings.finished) return;
  settings.startedAt = Date.now();
  statusText.textContent = "MASHQDA";
  liveIndicator.classList.add("running");
  settings.interval = window.setInterval(() => {
    const remaining = Math.max(settings.duration - Math.floor((Date.now() - settings.startedAt) / 1000), 0);
    timerElement.textContent = remaining;
    if (remaining === 0) finishTest();
  }, 100);
}

function saveBest(score) {
  const previous = Number(window.localStorage.getItem("keyzen-best-wpm") || 0);
  const record = Math.max(previous, score);
  window.localStorage.setItem("keyzen-best-wpm", String(record));
  bestWpm.textContent = record ? String(record) : "—";
}

function finishTest() {
  if (settings.finished) return;
  settings.finished = true;
  window.clearInterval(settings.interval);
  settings.interval = null;
  typingWrap.classList.remove("is-focused");
  statusText.textContent = "YAKUNLANDI";
  liveIndicator.classList.remove("running");

  const metrics = getMetrics(typingInput.value);
  document.querySelector("#resultWpm").textContent = metrics.wpm;
  document.querySelector("#resultAccuracy").textContent = metrics.accuracy;
  document.querySelector("#resultCorrect").textContent = metrics.correct;
  document.querySelector("#resultErrors").textContent = metrics.errors;
  saveBest(metrics.wpm);
  testArea.classList.add("hidden");
  resultPanel.classList.remove("hidden");
}

function setMode(mode) {
  settings.mode = mode;
  document.querySelectorAll(".mode-button").forEach(button => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  timeOptions.classList.toggle("hidden", mode !== "time");
  wordOptions.classList.toggle("hidden", mode !== "words");
  resetTest();
}

document.querySelectorAll(".mode-button").forEach(button => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

timeOptions.querySelectorAll(".option-button").forEach(button => {
  button.addEventListener("click", () => {
    settings.duration = Number(button.dataset.value);
    timeOptions.querySelectorAll(".option-button").forEach(option => {
      option.classList.toggle("active", option === button);
    });
    resetTest();
  });
});

wordOptions.querySelectorAll(".option-button").forEach(button => {
  button.addEventListener("click", () => {
    settings.wordCount = Number(button.dataset.value);
    wordOptions.querySelectorAll(".option-button").forEach(option => {
      option.classList.toggle("active", option === button);
    });
    resetTest();
  });
});

typingWrap.addEventListener("click", () => {
  if (!settings.finished) typingInput.focus();
});
typingInput.addEventListener("focus", () => typingWrap.classList.add("is-focused"));
typingInput.addEventListener("blur", () => typingWrap.classList.remove("is-focused"));
typingInput.addEventListener("input", () => {
  if (settings.finished) return;
  if (typingInput.value.length && !settings.startedAt) startTest();
  updateTypingDisplay();
});
typingInput.addEventListener("keydown", event => {
  if (event.key === "Enter") event.preventDefault();
});

function restartAndFocus() {
  resetTest();
  typingInput.focus();
}

document.querySelector("#restartButton").addEventListener("click", restartAndFocus);
document.querySelector("#resultRestart").addEventListener("click", restartAndFocus);

let tabPressedAt = 0;
window.addEventListener("keydown", event => {
  if (event.key === "Tab") {
    tabPressedAt = Date.now();
    if (document.activeElement === typingInput) event.preventDefault();
    return;
  }
  if (event.key === "Enter" && Date.now() - tabPressedAt < 1200) {
    event.preventDefault();
    restartAndFocus();
    tabPressedAt = 0;
    return;
  }
  const isTypingKey = event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
  const activeElement = document.activeElement;
  if (isTypingKey && activeElement !== typingInput && activeElement?.tagName !== "INPUT" &&
      activeElement?.tagName !== "SELECT" && activeElement?.tagName !== "BUTTON") {
    typingInput.focus();
    typingInput.value += event.key;
    typingInput.dispatchEvent(new Event("input", { bubbles: true }));
    event.preventDefault();
  }
});

const savedFont = window.localStorage.getItem("keyzen-font") || "mono";
const savedFontSize = Number(window.localStorage.getItem("keyzen-font-size") || 25);
const savedTheme = window.localStorage.getItem("keyzen-theme") || "dark";
const validFonts = ["mono", "sans", "serif", "rounded"];
fontSelect.value = validFonts.includes(savedFont) ? savedFont : "mono";
fontSize.value = String(Math.min(Math.max(savedFontSize, 18), 36));

function applyFont() {
  typingText.classList.remove("font-sans", "font-serif", "font-rounded");
  if (fontSelect.value !== "mono") typingText.classList.add(`font-${fontSelect.value}`);
  document.documentElement.style.setProperty("--typing-size", `${fontSize.value}px`);
  fontSizeValue.value = `${fontSize.value} px`;
  fontSizeValue.textContent = `${fontSize.value} px`;
}

fontSelect.addEventListener("change", () => {
  window.localStorage.setItem("keyzen-font", fontSelect.value);
  applyFont();
});
fontSize.addEventListener("input", () => {
  window.localStorage.setItem("keyzen-font-size", fontSize.value);
  applyFont();
});
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  const theme = document.body.classList.contains("light-theme") ? "light" : "dark";
  window.localStorage.setItem("keyzen-theme", theme);
  themeToggle.textContent = theme === "light" ? "☾" : "☼";
});
if (savedTheme === "light") {
  document.body.classList.add("light-theme");
  themeToggle.textContent = "☾";
}

bestWpm.textContent = window.localStorage.getItem("keyzen-best-wpm") || "—";
applyFont();
resetTest();
