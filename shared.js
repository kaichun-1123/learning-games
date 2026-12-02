(() => {
  'use strict';

  const STORAGE_KEY = 'little_shop_math_stars_v1';
  const PROFILES_KEY = 'little_shop_profiles_v1';
  const VOICE_URI_KEY = 'little_shop_voice_uri_v1';
  const VOICE_RATE_KEY = 'little_shop_voice_rate_v1';
  const ZHUYIN_VOL_KEY = 'little_shop_zhuyin_vol_v1';

  const AVATARS = [
    { emoji: '🐰', defaultName: '小兔寶' },
    { emoji: '🐻', defaultName: '小熊寶' },
    { emoji: '🐱', defaultName: '小貓咪' },
    { emoji: '🐶', defaultName: '小狗狗' },
    { emoji: '🦄', defaultName: '獨角獸' },
    { emoji: '🦁', defaultName: '小獅子' },
    { emoji: '🐼', defaultName: '小熊貓' },
    { emoji: '🦊', defaultName: '小狐狸' },
    { emoji: '🐸', defaultName: '小青蛙' },
    { emoji: '🐧', defaultName: '小企鵝' },
    { emoji: '🦖', defaultName: '小恐龍' },
    { emoji: '🦋', defaultName: '小蝴蝶' }
  ];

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

  // --- Multi-User Profile Storage ---
  let legacyStars = Math.max(0, parseInt(safeGet(STORAGE_KEY, '0'), 10) || 0);
  let profileStore = loadProfileStore();

  function loadProfileStore() {
    try {
      const raw = safeGet(PROFILES_KEY, '');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles)) {
          const cleanProfiles = parsed.profiles
            .filter((p) => p && typeof p.id === 'string')
            .map((p) => ({
              id: p.id,
              name: String(p.name || '小朋友').slice(0, 12),
              avatar: String(p.avatar || '🐰'),
              stars: Math.max(0, parseInt(p.stars, 10) || 0)
            }));
          const activeId = cleanProfiles.some((p) => p.id === parsed.activeId)
            ? parsed.activeId
            : (cleanProfiles[0] ? cleanProfiles[0].id : null);
          return { activeId, profiles: cleanProfiles };
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return { activeId: null, profiles: [] };
  }

  function saveProfileStore() {
    try {
      safeSet(PROFILES_KEY, JSON.stringify(profileStore));
    } catch {
      // ignore
    }
    const active = getActiveProfile();
    state.stars = active ? active.stars : legacyStars;
    state.activeProfileId = active ? active.id : null;
    safeSet(STORAGE_KEY, state.stars);
  }

  function getProfiles() {
    return profileStore.profiles.slice();
  }

  function getActiveProfile() {
    if (!profileStore.profiles.length) return null;
    return profileStore.profiles.find((p) => p.id === profileStore.activeId) || profileStore.profiles[0];
  }

  function getLegacyStars() {
    return profileStore.profiles.length === 0 ? legacyStars : 0;
  }

  function createProfileId() {
    return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function addProfile({ avatar = '🐰', name = '' } = {}) {
    const preset = AVATARS.find((a) => a.emoji === avatar);
    const trimmed = String(name || '').trim().slice(0, 12);
    const finalName = trimmed || (preset ? preset.defaultName : `小朋友 ${profileStore.profiles.length + 1}`);
    const initialStars = profileStore.profiles.length === 0 ? legacyStars : 0;
    const profile = {
      id: createProfileId(),
      name: finalName,
      avatar,
      stars: initialStars
    };
    profileStore.profiles.push(profile);
    profileStore.activeId = profile.id;
    legacyStars = 0;
    saveProfileStore();
    updateStarUI();
    return profile;
  }

  function selectProfile(id) {
    const found = profileStore.profiles.find((p) => p.id === id);
    if (!found) return null;
    profileStore.activeId = found.id;
    saveProfileStore();
    updateStarUI();
    return found;
  }

  function updateProfile(id, { avatar, name } = {}) {
    const found = profileStore.profiles.find((p) => p.id === id);
    if (!found) return null;
    if (avatar) found.avatar = String(avatar);
    if (typeof name === 'string') {
      const trimmed = name.trim().slice(0, 12);
      if (trimmed) found.name = trimmed;
    }
    saveProfileStore();
    updateStarUI();
    return found;
  }

  function deleteProfile(id) {
    const idx = profileStore.profiles.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    profileStore.profiles.splice(idx, 1);
    if (profileStore.activeId === id) {
      profileStore.activeId = profileStore.profiles[0] ? profileStore.profiles[0].id : null;
    }
    saveProfileStore();
    updateStarUI();
    return true;
  }

  // --- Audio Engine (Web Audio API) ---
  let audioCtx = null;
  let zhuyinCompressor = null;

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

  function getZhuyinOutputNode(ctx) {
    if (!zhuyinCompressor || zhuyinCompressor.context !== ctx) {
      zhuyinCompressor = ctx.createDynamicsCompressor();
      zhuyinCompressor.threshold.setValueAtTime(-6, ctx.currentTime);
      zhuyinCompressor.knee.setValueAtTime(12, ctx.currentTime);
      zhuyinCompressor.ratio.setValueAtTime(6, ctx.currentTime);
      zhuyinCompressor.attack.setValueAtTime(0.003, ctx.currentTime);
      zhuyinCompressor.release.setValueAtTime(0.15, ctx.currentTime);
      zhuyinCompressor.connect(ctx.destination);
    }
    return zhuyinCompressor;
  }

  const initialActive = getActiveProfile();
  const savedZhuyinVol = safeGet(ZHUYIN_VOL_KEY, 'loud');
  const state = {
    soundEnabled: true,
    voiceEnabled: true,
    stars: initialActive ? initialActive.stars : legacyStars,
    activeProfileId: initialActive ? initialActive.id : null,
    selectedVoiceURI: safeGet(VOICE_URI_KEY, ''),
    speechRate: parseFloat(safeGet(VOICE_RATE_KEY, '0.88')) || 0.88,
    zhuyinVolume: ['normal', 'loud', 'extra'].includes(savedZhuyinVol) ? savedZhuyinVol : 'loud'
  };

  function setZhuyinVolume(mode) {
    if (!['normal', 'loud', 'extra'].includes(mode)) return;
    state.zhuyinVolume = mode;
    safeSet(ZHUYIN_VOL_KEY, mode);
  }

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

  // Strip emojis / pictographs so mobile TTS won't read "香蕉 🍌" as "香蕉 香蕉"
  function sanitizeSpeechText(text) {
    if (!text) return '';
    return String(text)
      .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/「\s+/g, '「')
      .replace(/\s+」/g, '」')
      .trim();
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
  // Uses Web Audio API runtime peak normalization + GainNode + Compressor so original CC BY-ND WAVs remain untouched
  let activeAudio = null;
  let activeSourceNode = null;
  let audioSeqToken = 0;
  const zhuyinAudioCache = {};
  const zhuyinBufferCache = {}; // idx -> Promise<{ buffer, peak }>

  function stopZhuyinAudio() {
    audioSeqToken += 1;
    if (activeSourceNode) {
      try {
        activeSourceNode.onended = null;
        activeSourceNode.stop();
        activeSourceNode.disconnect();
      } catch {
        // ignore
      }
      activeSourceNode = null;
    }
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

  function computeBufferPeak(buffer) {
    let peak = 0;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.abs(data[i]);
        if (v > peak) peak = v;
      }
    }
    return peak > 0.01 ? peak : 0.3;
  }

  function loadZhuyinBuffer(idx, ctx) {
    if (!zhuyinBufferCache[idx]) {
      const src = `audio/zhuyin/F${idx}.wav`;
      zhuyinBufferCache[idx] = fetch(src)
        .then((res) => {
          if (!res.ok) throw new Error('Audio fetch failed');
          return res.arrayBuffer();
        })
        .then((arr) => ctx.decodeAudioData(arr))
        .then((buffer) => ({ buffer, peak: computeBufferPeak(buffer) }))
        .catch((err) => {
          delete zhuyinBufferCache[idx];
          throw err;
        });
    }
    return zhuyinBufferCache[idx];
  }

  function getZhuyinTargetGain(peak) {
    if (state.zhuyinVolume === 'normal') {
      return 1.25;
    }
    // Runtime normalization: bring quiet MOE recordings (~0.17-0.37 peak) up to clear listening loudness
    const targetPeak = state.zhuyinVolume === 'extra' ? 1.45 : 0.96;
    return Math.min(6.0, Math.max(1.5, targetPeak / peak));
  }

  function playZhuyinFallbackElement(idx, symbol, force, myToken, finish) {
    const src = `audio/zhuyin/F${idx}.wav`;
    let audio = zhuyinAudioCache[idx];
    if (!audio) {
      audio = new Audio(src);
      zhuyinAudioCache[idx] = audio;
    }
    audio.volume = 1.0;
    audio.currentTime = 0;
    activeAudio = audio;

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
  }

  function playZhuyin(symbol, { force = false, onEnded = null } = {}) {
    if (!force && !state.voiceEnabled) {
      if (typeof onEnded === 'function') onEnded();
      return;
    }
    // Synchronously unlock mobile TTS within the tap gesture so onEnded speech works on iOS Safari
    if (typeof onEnded === 'function') {
      unlockSpeech();
    }

    const code = symbol ? symbol.charCodeAt(0) : 0;
    if (code >= 0x3105 && code <= 0x3129) {
      const idx = code - 0x3105 + 1;
      stopZhuyinAudio();
      const myToken = audioSeqToken;

      let done = false;
      const finish = () => {
        if (done || myToken !== audioSeqToken) return;
        done = true;
        activeSourceNode = null;
        if (activeAudio) activeAudio = null;
        if (typeof onEnded === 'function') onEnded();
      };

      const ctx = getAudioCtx();
      if (ctx && typeof fetch === 'function' && location.protocol !== 'file:') {
        loadZhuyinBuffer(idx, ctx)
          .then(({ buffer, peak }) => {
            if (myToken !== audioSeqToken) return;
            if (ctx.state === 'suspended') {
              ctx.resume().catch(() => {});
            }
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            const gainNode = ctx.createGain();
            gainNode.gain.setValueAtTime(getZhuyinTargetGain(peak), ctx.currentTime);
            source.connect(gainNode);
            gainNode.connect(getZhuyinOutputNode(ctx));
            activeSourceNode = source;
            source.onended = finish;
            source.start(0);
          })
          .catch(() => {
            if (myToken !== audioSeqToken) return;
            playZhuyinFallbackElement(idx, symbol, force, myToken, finish);
          });
        return;
      }

      playZhuyinFallbackElement(idx, symbol, force, myToken, finish);
      return;
    }
    speak(symbol, 'zh-TW', force);
    if (typeof onEnded === 'function') onEnded();
  }

  function speak(text, lang = 'zh-TW', force = false) {
    if (!force && !state.voiceEnabled) return;
    const cleanText = sanitizeSpeechText(text);
    if (!('speechSynthesis' in window) || !cleanText) return;
    try {
      stopZhuyinAudio();
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const utter = new SpeechSynthesisUtterance(cleanText);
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
  function clearCurrentProfileStars() {
    const active = getActiveProfile();
    if (active) {
      active.stars = 0;
      saveProfileStore();
    } else {
      legacyStars = 0;
      state.stars = 0;
      safeSet(STORAGE_KEY, 0);
    }
    updateStarUI();
  }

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
    legacyStars = 0;
    profileStore = { activeId: null, profiles: [] };
    state.stars = 0;
    state.activeProfileId = null;
    state.selectedVoiceURI = '';
    state.speechRate = 0.88;
    state.zhuyinVolume = 'loud';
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
    const active = getActiveProfile();
    state.stars = active ? active.stars : legacyStars;
    const starEl = document.getElementById('star-count');
    if (starEl) starEl.textContent = state.stars;

    const avatarEl = document.getElementById('active-avatar-emoji');
    if (avatarEl) avatarEl.textContent = active ? active.avatar : '👤';

    const nameEl = document.getElementById('active-profile-name');
    if (nameEl) nameEl.textContent = active ? active.name : '選頭像';

    const homeGreetingAvatar = document.getElementById('home-greeting-avatar');
    if (homeGreetingAvatar) homeGreetingAvatar.textContent = active ? active.avatar : '🌈';

    const homeGreetingName = document.getElementById('home-greeting-name');
    if (homeGreetingName) homeGreetingName.textContent = active ? active.name : '小朋友';
  }

  function addStar(amount = 1) {
    let active = getActiveProfile();
    if (!active) {
      active = addProfile({ avatar: AVATARS[0].emoji, name: AVATARS[0].defaultName });
    }
    active.stars += amount;
    saveProfileStore();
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
    const active = getActiveProfile();
    const titleEl = document.getElementById('sticker-title');
    if (titleEl) {
      titleEl.textContent = active ? `${active.avatar} ${active.name}的貼紙本` : '🌟 我的小小博士貼紙本';
    }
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
    AVATARS,
    state,
    sfx,
    speak,
    sanitizeSpeechText,
    playZhuyin,
    setZhuyinVolume,
    unlockSpeech,
    stopSpeaking,
    getZhVoices,
    isTaiwanVoice,
    setVoiceURI,
    setSpeechRate,
    getProfiles,
    getActiveProfile,
    getLegacyStars,
    addProfile,
    selectProfile,
    updateProfile,
    deleteProfile,
    clearCurrentProfileStars,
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
