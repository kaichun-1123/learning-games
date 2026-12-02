(() => {
  'use strict';

  const STORAGE_KEY = 'little_shop_math_stars_v1';
  const VOICE_URI_KEY = 'little_shop_voice_uri_v1';
  const VOICE_RATE_KEY = 'little_shop_voice_rate_v1';

  const STICKERS = [
    { icon: '🌟', name: '好奇小寶寶', stars: 3 },
    { icon: '🍓', name: '水果數數王', stars: 6 },
    { icon: '🗣️', name: '注音小達人', stars: 9 },
    { icon: '🧩', name: '拼音魔法師', stars: 12 },
    { icon: '🔗', name: '連線神射手', stars: 15 },
    { icon: '⏰', name: '守時小管家', stars: 18 },
    { icon: '🔮', name: '規律小偵探', stars: 21 },
    { icon: '🃏', name: '記憶超人', stars: 24 },
    { icon: '✏️', name: '小小書法家', stars: 27 },
    { icon: '🔤', name: 'ABC 探險家', stars: 30 },
    { icon: '🚀', name: '太空小學霸', stars: 36 },
    { icon: '👑', name: '全能小博士', stars: 45 }
  ];

  function safeGet(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // ignore
    }
  }

  // --- Audio Engine (Web Audio API) ---
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  const state = {
    soundEnabled: true,
    voiceEnabled: true,
    stars: Math.max(0, parseInt(safeGet(STORAGE_KEY, '0'), 10) || 0),
    selectedVoiceURI: safeGet(VOICE_URI_KEY, ''),
    speechRate: parseFloat(safeGet(VOICE_RATE_KEY, '0.88')) || 0.88
  };

  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
    if (!state.soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    pop(freq = 660) {
      playTone(freq, 0.09, 'sine', 0.13, 0);
      playTone(freq * 1.25, 0.1, 'triangle', 0.1, 0.04);
    },
    coin(value) {
      const base = value === 10 ? 1046 : value === 5 ? 880 : 740;
      playTone(base, 0.1, 'triangle', 0.15, 0);
      playTone(base * 1.25, 0.14, 'sine', 0.12, 0.05);
    },
    remove() {
      playTone(520, 0.09, 'sine', 0.1, 0);
      playTone(390, 0.1, 'sine', 0.08, 0.04);
    },
    nudge() {
      playTone(330, 0.14, 'triangle', 0.12, 0);
      playTone(270, 0.18, 'triangle', 0.12, 0.12);
    },
    success() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
        playTone(n, 0.22, 'triangle', 0.15, idx * 0.09);
      });
    },
    flip() {
      playTone(480, 0.06, 'sine', 0.1, 0);
      playTone(620, 0.07, 'sine', 0.09, 0.04);
    }
  };

  // --- Speech Synthesis (prefer authentic zh-TW / user-selected voice) ---
  let cachedVoices = [];
  function refreshVoices() {
    if ('speechSynthesis' in window) {
      cachedVoices = window.speechSynthesis.getVoices() || [];
    }
  }
  refreshVoices();
  if ('speechSynthesis' in window && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  function isTaiwanVoice(v) {
    return /zh[-_]tw|taiwan|臺灣|台灣|meijia|hsiaochen|hsiaoyu|yunjhe|yating|hanhan/i.test(`${v.lang} ${v.name}`);
  }

  function getZhVoices() {
    if (!cachedVoices.length) refreshVoices();
    const zh = cachedVoices.filter((v) => /^zh/i.test(v.lang) || /chinese|中文|國語|華語|meijia|hsiao/i.test(v.name));
    return zh.sort((a, b) => {
      const aTw = isTaiwanVoice(a) ? 0 : 1;
      const bTw = isTaiwanVoice(b) ? 0 : 1;
      if (aTw !== bTw) return aTw - bTw;
      const aPref = /meijia|hsiaochen|google|yating/i.test(a.name) ? 0 : 1;
      const bPref = /meijia|hsiaochen|google|yating/i.test(b.name) ? 0 : 1;
      return aPref - bPref;
    });
  }

  function pickBestVoice(lang) {
    if (!cachedVoices.length) refreshVoices();
    const target = lang.toLowerCase();
    if (target.startsWith('zh')) {
      if (state.selectedVoiceURI) {
        const chosen = cachedVoices.find((v) => v.voiceURI === state.selectedVoiceURI);
        if (chosen) return chosen;
      }
      const list = getZhVoices();
      return list[0] || null;
    }
    const enVoices = cachedVoices.filter((v) => /en[-_]us/i.test(v.lang));
    return enVoices[0] || null;
  }

  function setVoiceURI(uri) {
    state.selectedVoiceURI = uri || '';
    safeSet(VOICE_URI_KEY, state.selectedVoiceURI);
  }

  function setSpeechRate(rate) {
    state.speechRate = rate;
    safeSet(VOICE_RATE_KEY, rate);
  }

  // Unlock iOS Safari / mobile speechSynthesis synchronously inside a user tap gesture
  function unlockSpeech() {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.resume();
      const silent = new SpeechSynthesisUtterance(' ');
      silent.volume = 0;
      silent.rate = 2;
      window.speechSynthesis.speak(silent);
    } catch {
      // ignore
    }
  }

  // --- Official MOE Zhuyin Audio Player (ㄅ U+3105 -> F1.wav ... ㄩ U+3129 -> F37.wav) ---
  let activeAudio = null;
  let audioSeqToken = 0;
  const zhuyinAudioCache = {};

  function stopZhuyinAudio() {
    audioSeqToken += 1;
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch {
        // ignore
      }
      activeAudio = null;
    }
  }

  function playZhuyin(symbol, { force = false, onEnded = null } = {}) {
    if (!force && !state.voiceEnabled) {
      if (typeof onEnded === 'function') onEnded();
      return;
    }
    // Synchronously unlock mobile TTS within the tap gesture so onEnded speech works on iOS Safari!
    if (typeof onEnded === 'function') {
      unlockSpeech();
    }

    const code = symbol ? symbol.charCodeAt(0) : 0;
    if (code >= 0x3105 && code <= 0x3129) {
      const idx = code - 0x3105 + 1;
      const src = `audio/zhuyin/F${idx}.wav`;
      stopZhuyinAudio();
      const myToken = audioSeqToken;

      let audio = zhuyinAudioCache[idx];
      if (!audio) {
        audio = new Audio(src);
        zhuyinAudioCache[idx] = audio;
      }
      audio.currentTime = 0;
      activeAudio = audio;

      let done = false;
      const finish = () => {
        if (done || myToken !== audioSeqToken) return;
        done = true;
        if (activeAudio === audio) activeAudio = null;
        if (typeof onEnded === 'function') onEnded();
      };

      audio.onended = finish;
      audio.onerror = () => {
        if (myToken !== audioSeqToken) return;
        speak(symbol, 'zh-TW', force);
        finish();
      };
      audio.play().catch(() => {
        if (myToken !== audioSeqToken) return;
        speak(symbol, 'zh-TW', force);
        finish();
      });
      return;
    }
    speak(symbol, 'zh-TW', force);
    if (typeof onEnded === 'function') onEnded();
  }

  function speak(text, lang = 'zh-TW', force = false) {
    if (!force && !state.voiceEnabled) return;
    if (!('speechSynthesis' in window) || !text) return;
    try {
      stopZhuyinAudio();
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      const voice = pickBestVoice(lang);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || lang;
      }
      utter.rate = lang.startsWith('en') ? 0.85 : state.speechRate;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore
    }
  }

  function stopSpeaking() {
    stopZhuyinAudio();
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  // --- Clear Data & Force Reload ---
  function clearAllData() {
    try { localStorage.clear(); } catch {}
    try { sessionStorage.clear(); } catch {}
    try {
      document.cookie.split(';').forEach((c) => {
        const name = c.split('=')[0].trim();
        if (name) {
          document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        }
      });
    } catch {}
    state.stars = 0;
    state.selectedVoiceURI = '';
    state.speechRate = 0.88;
    updateStarUI();
  }

  async function forceReloadLatest() {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch {
      // ignore
    }
    const cleanUrl = `${location.origin}${location.pathname}?t=${Date.now()}${location.hash}`;
    location.replace(cleanUrl);
  }

  // --- Confetti ---
  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#FF6B6B', '#FFD166', '#4ECDC4', '#52C41A', '#4D96FF', '#FF8C42', '#B37FEB'];
    const particles = Array.from({ length: 75 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 220,
      y: canvas.height / 2 - 40,
      vx: (Math.random() - 0.5) * 13,
      vy: Math.random() * -11 - 3,
      size: Math.random() * 8 + 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
      life: 1
    }));

    let frame = 0;
    function tick() {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rotation += p.vr;
        p.life -= 0.015;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      });
      if (alive && frame < 95) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  // --- Stars & Celebration Modal ---
  let celebrationNextCallback = null;

  function updateStarUI() {
    const el = document.getElementById('star-count');
    if (el) el.textContent = state.stars;
  }

  function addStar(amount = 1) {
    state.stars += amount;
    safeSet(STORAGE_KEY, state.stars);
    updateStarUI();
  }

  function showCelebration({ emoji = '🎉', title = '太棒了！答對囉！', equation = '', message = '', nextLabel = '下一題 ➡️', stars = 1, speakText = '', onNext }) {
    if (stars > 0) addStar(stars);
    sfx.success();
    launchConfetti();

    const modal = document.getElementById('celebration-modal');
    const eqEl = document.getElementById('celebration-equation');
    document.getElementById('celebration-emoji').textContent = emoji;
    document.getElementById('celebration-title').textContent = title;
    if (equation) {
      eqEl.textContent = equation;
      eqEl.style.display = 'block';
    } else {
      eqEl.style.display = 'none';
    }
    document.getElementById('celebration-msg').textContent = message;
    document.getElementById('celebration-stars').textContent = `⭐ +${stars} 顆星星`;
    document.getElementById('btn-celebration-next').textContent = nextLabel;

    celebrationNextCallback = onNext || null;
    modal.classList.remove('hidden');

    if (speakText) {
      speak(speakText, 'zh-TW');
    }
  }

  function hideCelebration() {
    const modal = document.getElementById('celebration-modal');
    modal.classList.add('hidden');
  }

  function openStickerBook() {
    const modal = document.getElementById('sticker-modal');
    const grid = document.getElementById('sticker-grid');
    document.getElementById('sticker-star-total').textContent = state.stars;
    grid.innerHTML = '';

    STICKERS.forEach((sticker) => {
      const unlocked = state.stars >= sticker.stars;
      const slot = document.createElement('div');
      slot.className = `sticker-slot ${unlocked ? '' : 'locked'}`;
      slot.innerHTML = `
        <div class="sticker-icon">${sticker.icon}</div>
        <div class="sticker-name">${sticker.name}</div>
        <div class="sticker-req">${unlocked ? '已獲得 ✨' : `需要 ${sticker.stars} 顆 ⭐`}</div>
      `;
      grid.appendChild(slot);
    });

    modal.classList.remove('hidden');
  }

  // --- Utilities ---
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // --- Game Registry ---
  const games = {};
  function registerGame(id, moduleObj) {
    games[id] = moduleObj;
  }

  window.KidsApp = {
    state,
    sfx,
    speak,
    playZhuyin,
    unlockSpeech,
    stopSpeaking,
    getZhVoices,
    isTaiwanVoice,
    setVoiceURI,
    setSpeechRate,
    clearAllData,
    forceReloadLatest,
    launchConfetti,
    addStar,
    updateStarUI,
    showCelebration,
    hideCelebration,
    openStickerBook,
    randInt,
    pickRandom,
    shuffle,
    registerGame,
    games,
    _runCelebrationNext() {
      hideCelebration();
      if (typeof celebrationNextCallback === 'function') {
        const cb = celebrationNextCallback;
        celebrationNextCallback = null;
        cb();
      }
    }
  };
})();
