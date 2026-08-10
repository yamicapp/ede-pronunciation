(() => {
  "use strict";

  const DEFAULT_LANG = "en-US";
  const DEFAULT_RATE = 1.0;
  const ALLOWED_RATES = new Set([1, 0.75, 0.5]);
  const synth = window.speechSynthesis;

  const sentenceEl = document.getElementById("sentence");
  const playButton = document.getElementById("playButton");
  const stopButton = document.getElementById("stopButton");
  const statusEl = document.getElementById("status");
  const helpCard = document.getElementById("helpCard");
  const rateButtons = Array.from(document.querySelectorAll(".rate-button"));

  let currentRate = DEFAULT_RATE;
  let sentenceText = "";
  let preferredVoice = null;

  function getSentenceFromHash() {
    const raw = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;

    if (!raw) return "";

    const params = new URLSearchParams(raw);
    if (params.has("text")) {
      return (params.get("text") || "").trim();
    }

    // Backward-compatible fallback:
    // https://.../#I%20like%20dogs.
    try {
      return decodeURIComponent(raw).trim();
    } catch {
      return raw.trim();
    }
  }

  function chooseEnglishVoice() {
    if (!synth) return null;

    const voices = synth.getVoices();
    if (!voices.length) return null;

    const normalized = (voice) => (voice.lang || "").toLowerCase();

    return (
      voices.find((v) => normalized(v) === "en-us" && v.localService) ||
      voices.find((v) => normalized(v) === "en-us") ||
      voices.find((v) => normalized(v).startsWith("en-") && v.localService) ||
      voices.find((v) => normalized(v).startsWith("en-")) ||
      voices.find((v) => normalized(v) === "en") ||
      null
    );
  }

  function refreshVoice() {
    preferredVoice = chooseEnglishVoice();
  }

  function canSpeak() {
    return (
      "speechSynthesis" in window &&
      "SpeechSynthesisUtterance" in window &&
      synth
    );
  }

  function stopSpeech() {
    if (synth) {
      synth.cancel();
    }
    statusEl.textContent = "";
  }

  function speak(text) {
    const cleanText = String(text || "").trim();
    if (!cleanText) return;

    if (!canSpeak()) {
      statusEl.textContent =
        "このブラウザでは音声読み上げ機能を利用できません。別の標準ブラウザでお試しください。";
      return;
    }

    stopSpeech();
    refreshVoice();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = preferredVoice?.lang || DEFAULT_LANG;
    utterance.rate = currentRate;
    utterance.pitch = 1;
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      statusEl.textContent = `再生中：${currentRate}×`;
    };

    utterance.onend = () => {
      statusEl.textContent = "";
    };

    utterance.onerror = (event) => {
      if (event.error === "canceled" || event.error === "interrupted") {
        return;
      }
      statusEl.textContent =
        "音声を再生できませんでした。端末の英語音声設定をご確認ください。";
    };

    synth.speak(utterance);
  }

  function isSpeakableWord(token) {
    // Letters/numbers, including contractions such as don't / I'm.
    return /^[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*$/u.test(token);
  }

  function tokenize(text) {
    // Keep whitespace and punctuation so the displayed sentence remains exact.
    return text.match(
      /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*|\s+|[^\s]/gu
    ) || [];
  }

  function renderSentence(text) {
    sentenceEl.replaceChildren();

    for (const token of tokenize(text)) {
      if (isSpeakableWord(token)) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "word-button";
        button.textContent = token;
        button.lang = DEFAULT_LANG;
        button.setAttribute("aria-label", `${token} を発音`);
        button.addEventListener("click", () => speak(token));
        sentenceEl.appendChild(button);
      } else {
        const span = document.createElement("span");
        span.className = "punctuation";
        span.textContent = token;
        sentenceEl.appendChild(span);
      }
    }
  }

  function setRate(rate) {
    const parsed = Number(rate);
    if (!ALLOWED_RATES.has(parsed)) return;

    currentRate = parsed;
    stopSpeech();

    for (const button of rateButtons) {
      const selected = Number(button.dataset.rate) === currentRate;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    }

    statusEl.textContent = `再生速度：${currentRate}×`;
    window.setTimeout(() => {
      if (statusEl.textContent === `再生速度：${currentRate}×`) {
        statusEl.textContent = "";
      }
    }, 1200);
  }

  function initialize() {
    sentenceText = getSentenceFromHash();

    if (!sentenceText) {
      sentenceEl.textContent = "英文が指定されていません。";
      helpCard.hidden = false;
      playButton.disabled = true;
      stopButton.disabled = true;
      for (const button of rateButtons) button.disabled = true;
      return;
    }

    document.documentElement.lang = "ja";
    document.title = `${sentenceText} | EDE Pronunciation`;
    renderSentence(sentenceText);

    if (!canSpeak()) {
      statusEl.textContent =
        "このブラウザでは音声読み上げ機能を利用できません。";
    }

    refreshVoice();

    if (synth && "onvoiceschanged" in synth) {
      synth.addEventListener("voiceschanged", refreshVoice);
    }
  }

  playButton.addEventListener("click", () => speak(sentenceText));
  stopButton.addEventListener("click", stopSpeech);

  for (const button of rateButtons) {
    button.addEventListener("click", () => setRate(button.dataset.rate));
  }

  window.addEventListener("hashchange", () => {
    stopSpeech();
    sentenceText = getSentenceFromHash();
    helpCard.hidden = Boolean(sentenceText);
    if (sentenceText) {
      playButton.disabled = false;
      stopButton.disabled = false;
      for (const button of rateButtons) button.disabled = false;
      document.title = `${sentenceText} | EDE Pronunciation`;
      renderSentence(sentenceText);
      setRate(DEFAULT_RATE);
    }
  });

  window.addEventListener("pagehide", stopSpeech);
  initialize();
})();
