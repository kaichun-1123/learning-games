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

  // --- Audio Engine (Web Audio API for synthesized SFX) ---
  let audioCtx = null;

  function ensurePlaybackAudioSession() {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try {
        if (navigator.audioSession.type !== 'playback') {
          navigator.audioSession.type = 'playback';
        }
      } catch {
        // ignore
      }
    }
  }

  function getAudioCtx() {
    ensurePlaybackAudioSession();
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state !== 'running') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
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
    if (state.zhuyinVolume !== mode) {
      state.zhuyinVolume = mode;
      safeSet(ZHUYIN_VOL_KEY, mode);
      clearZhuyinBlobCache();
    }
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

  // Only unlock speechSynthesis on iOS Safari (running this on desktop Chrome/Edge adds TTS queue latency)
  const isIOSDevice = typeof navigator !== 'undefined' && (
    /iP(ad|hone|od)/i.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );

  function unlockSpeech() {
    if (!isIOSDevice || !('speechSynthesis' in window)) return;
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
  // Uses HTML5 <audio> (plays even when iPhone silent switch is ON!) paired with pure-JS
  // in-memory PCM normalization & silence trimming so original CC BY-ND WAVs stay untouched.
  const zhuyinPlayer = typeof Audio !== 'undefined' ? new Audio() : null;
  if (zhuyinPlayer) {
    zhuyinPlayer.preload = 'auto';
    zhuyinPlayer.setAttribute('playsinline', '');
  }

  let audioSeqToken = 0;
  const zhuyinRawCache = {};       // idx -> ArrayBuffer
  const zhuyinRawPending = {};     // idx -> Promise<ArrayBuffer>
  const zhuyinBlobCache = {};      // idx -> objectURL (built for current state.zhuyinVolume)
  let preloadStarted = false;

  function clearZhuyinBlobCache() {
    Object.keys(zhuyinBlobCache).forEach((k) => {
      try { URL.revokeObjectURL(zhuyinBlobCache[k]); } catch {}
      delete zhuyinBlobCache[k];
    });
  }

  function stopZhuyinAudio() {
    audioSeqToken += 1;
    if (zhuyinPlayer) {
      try {
        zhuyinPlayer.onended = null;
        zhuyinPlayer.onerror = null;
        zhuyinPlayer.pause();
        zhuyinPlayer.currentTime = 0;
      } catch {
        // ignore
      }
    }
  }

  function writeAscii(view, offset, str) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  // Pure-JS 16-bit PCM WAV runtime amplifier + leading/trailing silence trimmer
  function buildBoostedWavBlobUrl(rawBuffer, volMode) {
    try {
      const view = new DataView(rawBuffer);
      if (rawBuffer.byteLength < 44) return null;

      let off = 12;
      let numChannels = 1;
      let sampleRate = 44100;
      let bitsPerSample = 16;
      let audioFormat = 1;
      let dataOffset = -1;
      let dataSize = 0;

      while (off <= rawBuffer.byteLength - 8) {
        const id = String.fromCharCode(
          view.getUint8(off), view.getUint8(off + 1),
          view.getUint8(off + 2), view.getUint8(off + 3)
        );
        const sz = view.getUint32(off + 4, true);
        if (id === 'fmt ') {
          audioFormat = view.getUint16(off + 8, true);
          numChannels = view.getUint16(off + 10, true);
          sampleRate = view.getUint32(off + 12, true);
          bitsPerSample = view.getUint16(off + 22, true);
        } else if (id === 'data') {
          dataOffset = off + 8;
          dataSize = Math.min(sz, rawBuffer.byteLength - dataOffset);
          break;
        }
        off += 8 + sz + (sz % 2);
      }

      if (audioFormat !== 1 || bitsPerSample !== 16 || dataOffset < 0 || dataSize <= 0) {
        return null;
      }

      const bytesPerFrame = numChannels * 2;
      const totalFrames = Math.floor(dataSize / bytesPerFrame);
      if (totalFrames < 64) return null;

      // 1. Measure peak amplitude
      let peak = 0;
      for (let f = 0; f < totalFrames; f += 2) {
        const s = Math.abs(view.getInt16(dataOffset + f * bytesPerFrame, true)) / 32768;
        if (s > peak) peak = s;
      }
      if (peak < 0.01) peak = 0.3;

      // 2. Detect active voice bounds to remove dead leading/trailing silence
      const thr = Math.max(0.015, peak * 0.06);
      let firstFrame = 0;
      let lastFrame = totalFrames - 1;
      for (let f = 0; f < totalFrames; f++) {
        const s = Math.abs(view.getInt16(dataOffset + f * bytesPerFrame, true)) / 32768;
        if (s >= thr) { firstFrame = f; break; }
      }
      for (let f = totalFrames - 1; f >= firstFrame; f--) {
        const s = Math.abs(view.getInt16(dataOffset + f * bytesPerFrame, true)) / 32768;
        if (s >= thr) { lastFrame = f; break; }
      }

      const leadPad = Math.floor(sampleRate * 0.012);
      const trailPad = Math.floor(sampleRate * 0.028);
      const startFrame = Math.max(0, firstFrame - leadPad);
      const endFrame = Math.min(totalFrames - 1, lastFrame + trailPad);
      const outFrames = Math.max(1, endFrame - startFrame + 1);
      const outDataSize = outFrames * bytesPerFrame;

      // 3. Determine runtime gain (soft-limited so extra mode never clips harshly)
      let gain = 1.25;
      if (volMode === 'loud') {
        gain = Math.min(5.2, Math.max(1.8, 0.94 / peak));
      } else if (volMode === 'extra') {
        gain = Math.min(7.5, Math.max(2.6, 1.45 / peak));
      }

      const outBuf = new ArrayBuffer(44 + outDataSize);
      const outView = new DataView(outBuf);
      writeAscii(outView, 0, 'RIFF');
      outView.setUint32(4, 36 + outDataSize, true);
      writeAscii(outView, 8, 'WAVE');
      writeAscii(outView, 12, 'fmt ');
      outView.setUint32(16, 16, true);
      outView.setUint16(20, 1, true);
      outView.setUint16(22, numChannels, true);
      outView.setUint32(24, sampleRate, true);
      outView.setUint32(28, sampleRate * bytesPerFrame, true);
      outView.setUint16(32, bytesPerFrame, true);
      outView.setUint16(34, 16, true);
      writeAscii(outView, 36, 'data');
      outView.setUint32(40, outDataSize, true);

      const fadeFrames = Math.min(Math.floor(sampleRate * 0.008), Math.floor(outFrames / 4));
      for (let i = 0; i < outFrames; i++) {
        let env = 1;
        if (i < fadeFrames) env = i / fadeFrames;
        else if (i > outFrames - fadeFrames) env = (outFrames - i) / fadeFrames;

        const srcFrame = startFrame + i;
        for (let ch = 0; ch < numChannels; ch++) {
          const sample = view.getInt16(dataOffset + srcFrame * bytesPerFrame + ch * 2, true) / 32768;
          let boosted = sample * gain * env;
          // Soft saturation above 0.85 prevents digital clipping
          if (Math.abs(boosted) > 0.85) {
            boosted = Math.sign(boosted) * (0.85 + 0.14 * Math.tanh((Math.abs(boosted) - 0.85) / 0.35));
          }
          const clamped = Math.max(-0.99, Math.min(0.99, boosted));
          outView.setInt16(44 + i * bytesPerFrame + ch * 2, Math.round(clamped * 32767), true);
        }
      }

      const blob = new Blob([outBuf], { type: 'audio/wav' });
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  }

  function fetchZhuyinRaw(idx) {
    if (zhuyinRawCache[idx]) return Promise.resolve(zhuyinRawCache[idx]);
    if (typeof fetch !== 'function' || location.protocol === 'file:') {
      return Promise.resolve(null);
    }
    if (!zhuyinRawPending[idx]) {
      zhuyinRawPending[idx] = fetch(`audio/zhuyin/F${idx}.wav`)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => {
          if (buf) {
            zhuyinRawCache[idx] = buf;
            if (!zhuyinBlobCache[idx]) {
              const url = buildBoostedWavBlobUrl(buf, state.zhuyinVolume);
              if (url) zhuyinBlobCache[idx] = url;
            }
          }
          delete zhuyinRawPending[idx];
          return buf;
        })
        .catch(() => {
          delete zhuyinRawPending[idx];
          return null;
        });
    }
    return zhuyinRawPending[idx];
  }

  function preloadZhuyinAll() {
    if (preloadStarted || typeof fetch !== 'function' || location.protocol === 'file:') return;
    preloadStarted = true;
    const indices = Array.from({ length: 37 }, (_, i) => i + 1);
    const batchSize = 6;
    function nextBatch(start) {
      if (start >= indices.length) return;
      Promise.all(indices.slice(start, start + batchSize).map((idx) => fetchZhuyinRaw(idx)))
        .then(() => {
          setTimeout(() => nextBatch(start + batchSize), 30);
        });
    }
    nextBatch(0);
  }

  function getZhuyinPlaySrcSync(idx) {
    if (zhuyinBlobCache[idx]) return zhuyinBlobCache[idx];
    if (zhuyinRawCache[idx]) {
      const url = buildBoostedWavBlobUrl(zhuyinRawCache[idx], state.zhuyinVolume);
      if (url) {
        zhuyinBlobCache[idx] = url;
        return url;
      }
    }
    // Kick off background fetch + boost for next play while playing original synchronously right now
    fetchZhuyinRaw(idx);
    return `audio/zhuyin/F${idx}.wav`;
  }

  function playZhuyin(symbol, { force = false, onEnded = null } = {}) {
    if (!force && !state.voiceEnabled) {
      if (typeof onEnded === 'function') onEnded();
      return;
    }
    ensurePlaybackAudioSession();
    // Synchronously unlock iOS Safari TTS within the tap gesture so onEnded speech works
    if (typeof onEnded === 'function') {
      unlockSpeech();
    }

    const code = symbol ? symbol.charCodeAt(0) : 0;
    if (code >= 0x3105 && code <= 0x3129 && zhuyinPlayer) {
      const idx = code - 0x3105 + 1;
      stopZhuyinAudio();
      const myToken = audioSeqToken;

      let done = false;
      const finish = () => {
        if (done || myToken !== audioSeqToken) return;
        done = true;
        if (typeof onEnded === 'function') onEnded();
      };

      const src = getZhuyinPlaySrcSync(idx);
      zhuyinPlayer.onended = finish;
      zhuyinPlayer.onerror = () => {
        if (myToken !== audioSeqToken) return;
        speak(symbol, 'zh-TW', force);
        finish();
      };
      zhuyinPlayer.src = src;
      zhuyinPlayer.volume = 1.0;
      zhuyinPlayer.currentTime = 0;

      const playPromise = zhuyinPlayer.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (myToken !== audioSeqToken) return;
          speak(symbol, 'zh-TW', force);
          finish();
        });
      }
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
    preloadZhuyinAll,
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
