(() => {
  'use strict';

  const STORAGE_KEY = 'little_shop_math_stars_v1';
  const PROFILES_KEY = 'little_shop_profiles_v1';
  const VOICE_URI_KEY = 'little_shop_voice_uri_v1';
  const VOICE_RATE_KEY = 'little_shop_voice_rate_v1';
  const ZHUYIN_VOL_KEY = 'little_shop_zhuyin_vol_v1';

  // 5 basic animal avatars (free from the start)
  const AVATARS = [
    { emoji: '🐰', defaultName: '小兔寶' },
    { emoji: '🐻', defaultName: '小熊寶' },
    { emoji: '🐱', defaultName: '小貓咪' },
    { emoji: '🐶', defaultName: '小狗狗' },
    { emoji: '🐼', defaultName: '小熊貓' }
  ];

  // Milestone rare avatars unlocked automatically by cumulative totalStars (free, no spending)
  const MILESTONE_AVATARS = [
    { emoji: '👸', name: '皇冠小公主', stars: 10 },
    { emoji: '🦸', name: '超人小英雄', stars: 20 },
    { emoji: '🧚', name: '彩虹小仙子', stars: 30 },
    { emoji: '🧙', name: '星星魔法師', stars: 45 },
    { emoji: '🧑‍🚀', name: '太空探險家', stars: 60 },
    { emoji: '🐉', name: '金色神龍', stars: 80 }
  ];

  // Extensible Gacha Series (add gen3, gen4... anytime; catalogs & progress auto-separate!)
  const GACHA_COST = 10;
  const GACHA_SERIES = [
    {
      id: 'gen1',
      label: '第 1 彈',
      name: '🌿 森林動物派對',
      theme: 'theme-green',
      items: [
        { emoji: '🦁', name: '小獅子', rarity: 'rare' },
        { emoji: '🦊', name: '小狐狸', rarity: 'rare' },
        { emoji: '🐸', name: '小青蛙', rarity: 'common' },
        { emoji: '🐧', name: '小企鵝', rarity: 'common' },
        { emoji: '🦋', name: '小蝴蝶', rarity: 'rare' },
        { emoji: '🐨', name: '無尾熊', rarity: 'common' },
        { emoji: '🐷', name: '小豬仔', rarity: 'common' },
        { emoji: '🐥', name: '小黃雞', rarity: 'common' },
        { emoji: '🦉', name: '貓頭鷹', rarity: 'common' },
        { emoji: '🐝', name: '小蜜蜂', rarity: 'rare' },
        { emoji: '🦩', name: '粉紅鶴', rarity: 'legend' },
        { emoji: '🦚', name: '孔雀王', rarity: 'legend' }
      ]
    },
    {
      id: 'gen2',
      label: '第 2 彈',
      name: '🦄 恐龍與奇幻冒險',
      theme: 'theme-purple',
      items: [
        { emoji: '🦄', name: '彩虹獨角獸', rarity: 'legend' },
        { emoji: '🦖', name: '霸王龍', rarity: 'legend' },
        { emoji: '🦕', name: '長頸腕龍', rarity: 'rare' },
        { emoji: '🐙', name: '小章魚', rarity: 'common' },
        { emoji: '🐳', name: '小鯨魚', rarity: 'common' },
        { emoji: '🐬', name: '快樂海豚', rarity: 'common' },
        { emoji: '🧜‍♀️', name: '美人魚', rarity: 'rare' },
        { emoji: '🤖', name: '機器人', rarity: 'rare' },
        { emoji: '👽', name: '外星寶寶', rarity: 'rare' },
        { emoji: '🧞', name: '魔法精靈', rarity: 'legend' }
      ]
    }
  ];

  const TITLES = [
    { minStars: 0, icon: '🐣', name: '見習小寶寶' },
    { minStars: 5, icon: '🌟', name: '好奇小萌新' },
    { minStars: 15, icon: '🎒', name: '快樂小達人' },
    { minStars: 30, icon: '🚀', name: '聰明探險家' },
    { minStars: 50, icon: '🏅', name: '超級小學霸' },
    { minStars: 80, icon: '👑', name: '全能小博士' }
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
          const basicSet = new Set(AVATARS.map((a) => a.emoji));
          const cleanProfiles = parsed.profiles
            .filter((p) => p && typeof p.id === 'string')
            .map((p) => {
              const avail = Math.max(0, parseInt(p.stars, 10) || 0);
              const spent = Math.max(0, parseInt(p.spentStars, 10) || 0);
              const total = Math.max(avail + spent, parseInt(p.totalStars, 10) || avail);
              const avatar = String(p.avatar || '🐰');
              const unlocked = Array.isArray(p.gachaUnlocked) ? Array.from(new Set(p.gachaUnlocked.map(String))) : [];
              // Backward-compat: preserve any previously-equipped avatar that moved into the gacha pool
              if (!basicSet.has(avatar) && !unlocked.includes(avatar)) {
                unlocked.push(avatar);
              }
              return {
                id: p.id,
                name: String(p.name || '小朋友').slice(0, 12),
                avatar,
                stars: avail,
                totalStars: total,
                spentStars: spent,
                gachaUnlocked: unlocked
              };
            });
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
      stars: initialStars,
      totalStars: initialStars,
      spentStars: 0,
      gachaUnlocked: []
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

  function ensureAmbientAudioSession() {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try {
        if (navigator.audioSession.type !== 'ambient') {
          navigator.audioSession.type = 'ambient';
        }
      } catch {
        // ignore
      }
    }
  }
  ensureAmbientAudioSession();

  function getAudioCtx() {
    ensureAmbientAudioSession();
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
    const lang = (v.lang || '').replace(/_/g, '-');
    const name = v.name || '';
    return /^(zh|cmn)-(hant-)?tw\b/i.test(lang) ||
      /taiwan|臺灣|台灣|meijia|美佳|hsiaochen|hsiaoyu|yunjhe|yating|hanhan|zhiwei/i.test(name);
  }

  function isChinaVoice(v) {
    const lang = (v.lang || '').replace(/_/g, '-');
    const name = v.name || '';
    return /^(zh|cmn)-(cn|hans)\b/i.test(lang) || /[-_]cn\b|mainland|china|中国|中國|普通话|普通話/i.test(`${lang} ${name}`);
  }

  function getZhVoices() {
    if (!cachedVoices.length) refreshVoices();
    const tw = cachedVoices.filter((v) => isTaiwanVoice(v) && !isChinaVoice(v));
    tw.sort((a, b) => {
      const aPref = /meijia|美佳|siri|hsiaochen|google|yating/i.test(a.name) ? 0 : 1;
      const bPref = /meijia|美佳|siri|hsiaochen|google|yating/i.test(b.name) ? 0 : 1;
      return aPref - bPref;
    });
    const seen = new Set();
    return tw.filter((v) => {
      const key = (v.name || '').trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function pickBestVoice(lang) {
    if (!cachedVoices.length) refreshVoices();
    const target = lang.toLowerCase();
    if (target.startsWith('zh')) {
      const list = getZhVoices();
      if (state.selectedVoiceURI) {
        const chosen = list.find((v) => v.voiceURI === state.selectedVoiceURI);
        if (chosen) return chosen;
      }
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
  // Plays via Web Audio API under `audioSession.type = 'ambient'` so iOS background music
  // (Spotify / Apple Music / YouTube) keeps playing alongside the game; falls back to <audio>
  // only when Web Audio or fetch (e.g. file://) is unavailable.
  const zhuyinPlayer = typeof Audio !== 'undefined' ? new Audio() : null;
  if (zhuyinPlayer) {
    zhuyinPlayer.preload = 'auto';
    zhuyinPlayer.setAttribute('playsinline', '');
  }

  let audioSeqToken = 0;
  let activeZhuyinSource = null;
  const zhuyinRawCache = {};       // idx -> ArrayBuffer
  const zhuyinRawPending = {};     // idx -> Promise<ArrayBuffer>
  const zhuyinBlobCache = {};      // idx -> objectURL (fallback for <audio>)
  const zhuyinAudioBufCache = {};  // idx -> AudioBuffer (built for current state.zhuyinVolume)
  let preloadStarted = false;

  function clearZhuyinBlobCache() {
    Object.keys(zhuyinBlobCache).forEach((k) => {
      try { URL.revokeObjectURL(zhuyinBlobCache[k]); } catch {}
      delete zhuyinBlobCache[k];
    });
    Object.keys(zhuyinAudioBufCache).forEach((k) => {
      delete zhuyinAudioBufCache[k];
    });
  }

  function stopZhuyinAudio() {
    audioSeqToken += 1;
    if (activeZhuyinSource) {
      try {
        activeZhuyinSource.onended = null;
        activeZhuyinSource.stop();
        activeZhuyinSource.disconnect();
      } catch {
        // ignore
      }
      activeZhuyinSource = null;
    }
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

  // Pure-JS 16-bit PCM WAV parser + silence trimmer + runtime amplifier
  function processBoostedWavPcm(rawBuffer, volMode) {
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

      // 3. Determine runtime gain (soft-limited so extra mode never clips harshly)
      let gain = 1.25;
      if (volMode === 'loud') {
        gain = Math.min(5.2, Math.max(1.8, 0.94 / peak));
      } else if (volMode === 'extra') {
        gain = Math.min(7.5, Math.max(2.6, 1.45 / peak));
      }

      const channels = Array.from({ length: numChannels }, () => new Float32Array(outFrames));
      const fadeFrames = Math.min(Math.floor(sampleRate * 0.008), Math.floor(outFrames / 4));
      for (let i = 0; i < outFrames; i++) {
        let env = 1;
        if (i < fadeFrames) env = i / fadeFrames;
        else if (i > outFrames - fadeFrames) env = (outFrames - i) / fadeFrames;

        const srcFrame = startFrame + i;
        for (let ch = 0; ch < numChannels; ch++) {
          const sample = view.getInt16(dataOffset + srcFrame * bytesPerFrame + ch * 2, true) / 32768;
          let boosted = sample * gain * env;
          if (Math.abs(boosted) > 0.85) {
            boosted = Math.sign(boosted) * (0.85 + 0.14 * Math.tanh((Math.abs(boosted) - 0.85) / 0.35));
          }
          channels[ch][i] = Math.max(-0.99, Math.min(0.99, boosted));
        }
      }

      return { numChannels, sampleRate, outFrames, channels };
    } catch {
      return null;
    }
  }

  function buildBoostedAudioBuffer(ctx, rawBuffer, volMode) {
    if (!ctx || typeof ctx.createBuffer !== 'function') return null;
    const pcm = processBoostedWavPcm(rawBuffer, volMode);
    if (!pcm) return null;
    try {
      const audioBuf = ctx.createBuffer(pcm.numChannels, pcm.outFrames, pcm.sampleRate);
      for (let ch = 0; ch < pcm.numChannels; ch++) {
        audioBuf.getChannelData(ch).set(pcm.channels[ch]);
      }
      return audioBuf;
    } catch {
      return null;
    }
  }

  function buildBoostedWavBlobUrl(rawBuffer, volMode) {
    const pcm = processBoostedWavPcm(rawBuffer, volMode);
    if (!pcm) return null;
    try {
      const bytesPerFrame = pcm.numChannels * 2;
      const outDataSize = pcm.outFrames * bytesPerFrame;
      const outBuf = new ArrayBuffer(44 + outDataSize);
      const outView = new DataView(outBuf);
      writeAscii(outView, 0, 'RIFF');
      outView.setUint32(4, 36 + outDataSize, true);
      writeAscii(outView, 8, 'WAVE');
      writeAscii(outView, 12, 'fmt ');
      outView.setUint32(16, 16, true);
      outView.setUint16(20, 1, true);
      outView.setUint16(22, pcm.numChannels, true);
      outView.setUint32(24, pcm.sampleRate, true);
      outView.setUint32(28, pcm.sampleRate * bytesPerFrame, true);
      outView.setUint16(32, bytesPerFrame, true);
      outView.setUint16(34, 16, true);
      writeAscii(outView, 36, 'data');
      outView.setUint32(40, outDataSize, true);

      for (let i = 0; i < pcm.outFrames; i++) {
        for (let ch = 0; ch < pcm.numChannels; ch++) {
          outView.setInt16(44 + i * bytesPerFrame + ch * 2, Math.round(pcm.channels[ch][i] * 32767), true);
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

  function playZhuyinWithWebAudio(idx, ctx, myToken, finish) {
    let audioBuf = zhuyinAudioBufCache[idx];
    if (!audioBuf && zhuyinRawCache[idx]) {
      audioBuf = buildBoostedAudioBuffer(ctx, zhuyinRawCache[idx], state.zhuyinVolume);
      if (audioBuf) zhuyinAudioBufCache[idx] = audioBuf;
    }
    if (!audioBuf) return false;
    try {
      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(ctx.destination);
      src.onended = () => {
        if (activeZhuyinSource === src) activeZhuyinSource = null;
        if (myToken === audioSeqToken) finish();
      };
      activeZhuyinSource = src;
      src.start(0);
      return true;
    } catch {
      return false;
    }
  }

  function playZhuyin(symbol, { force = false, onEnded = null } = {}) {
    if (!force && !state.voiceEnabled) {
      if (typeof onEnded === 'function') onEnded();
      return;
    }
    ensureAmbientAudioSession();
    // Synchronously unlock iOS Safari TTS within the tap gesture so onEnded speech works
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
        if (typeof onEnded === 'function') onEnded();
      };

      const playHtmlFallback = () => {
        if (myToken !== audioSeqToken) return;
        if (!zhuyinPlayer) {
          speak(symbol, 'zh-TW', force);
          finish();
          return;
        }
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
      };

      const ctx = getAudioCtx();
      if (ctx && location.protocol !== 'file:') {
        if (zhuyinAudioBufCache[idx] || zhuyinRawCache[idx]) {
          if (playZhuyinWithWebAudio(idx, ctx, myToken, finish)) return;
        } else {
          fetchZhuyinRaw(idx).then((raw) => {
            if (myToken !== audioSeqToken) return;
            if (raw && playZhuyinWithWebAudio(idx, ctx, myToken, finish)) return;
            playHtmlFallback();
          });
          return;
        }
      }

      playHtmlFallback();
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
      active.totalStars = 0;
      active.spentStars = 0;
      active.gachaUnlocked = [];
      if (!AVATARS.some((a) => a.emoji === active.avatar)) {
        active.avatar = AVATARS[0].emoji;
      }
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

    const pulls = Math.floor(state.stars / GACHA_COST);
    const homeGachaBtn = document.getElementById('btn-home-gacha');
    const homeGachaBadge = document.getElementById('home-gacha-badge');
    const topGachaBtn = document.getElementById('btn-gacha-top');
    if (homeGachaBtn) homeGachaBtn.classList.toggle('can-pull', pulls > 0);
    if (topGachaBtn) topGachaBtn.classList.toggle('can-pull', pulls > 0);
    if (homeGachaBadge) {
      homeGachaBadge.textContent = pulls > 0
        ? `✨ 可抽 ${pulls} 次！`
        : `再差 ${GACHA_COST - state.stars} ⭐`;
    }
  }

  function getStarStats(profile = null) {
    const p = profile || getActiveProfile();
    const available = p ? p.stars : state.stars;
    const spent = p ? (p.spentStars || 0) : 0;
    const total = p ? Math.max(available + spent, p.totalStars || 0) : available;
    let title = TITLES[0];
    TITLES.forEach((t) => {
      if (total >= t.minStars) title = t;
    });
    return { available, total, spent, title };
  }

  function getUnlockedAvatarSet(profile = null) {
    const p = profile || getActiveProfile();
    const { total } = getStarStats(p);
    const set = new Set(AVATARS.map((a) => a.emoji));
    MILESTONE_AVATARS.forEach((m) => {
      if (total >= m.stars) set.add(m.emoji);
    });
    if (p && Array.isArray(p.gachaUnlocked)) {
      p.gachaUnlocked.forEach((e) => set.add(e));
    }
    return set;
  }

  function getUnlockedAvatarList(profile = null) {
    const set = getUnlockedAvatarSet(profile);
    const list = [];
    const seen = new Set();
    const pushIf = (emoji, defaultName, source) => {
      if (set.has(emoji) && !seen.has(emoji)) {
        seen.add(emoji);
        list.push({ emoji, defaultName, source });
      }
    };
    AVATARS.forEach((a) => pushIf(a.emoji, a.defaultName, '基本'));
    MILESTONE_AVATARS.forEach((m) => pushIf(m.emoji, m.name, '累積限定'));
    GACHA_SERIES.forEach((s) => {
      s.items.forEach((it) => pushIf(it.emoji, it.name, s.label));
    });
    return list;
  }

  function equipAvatar(emoji) {
    let active = getActiveProfile();
    if (!active) {
      active = addProfile({ avatar: AVATARS[0].emoji, name: AVATARS[0].defaultName });
    }
    if (!getUnlockedAvatarSet(active).has(emoji)) return false;
    active.avatar = emoji;
    saveProfileStore();
    updateStarUI();
    return true;
  }

  function pullGacha(seriesId) {
    let active = getActiveProfile();
    if (!active) {
      active = addProfile({ avatar: AVATARS[0].emoji, name: AVATARS[0].defaultName });
    }
    const series = GACHA_SERIES.find((s) => s.id === seriesId);
    if (!series) return { ok: false, reason: 'invalid' };
    const unlockedSet = new Set(active.gachaUnlocked || []);
    const remaining = series.items.filter((it) => !unlockedSet.has(it.emoji));
    if (remaining.length === 0) {
      return { ok: false, reason: 'complete', series };
    }
    if (active.stars < GACHA_COST) {
      return { ok: false, reason: 'not_enough', need: GACHA_COST - active.stars, series };
    }
    const picked = pickRandom(remaining);
    active.stars -= GACHA_COST;
    active.spentStars = (active.spentStars || 0) + GACHA_COST;
    active.totalStars = Math.max(active.totalStars || 0, active.stars + active.spentStars);
    if (!Array.isArray(active.gachaUnlocked)) active.gachaUnlocked = [];
    active.gachaUnlocked.push(picked.emoji);
    saveProfileStore();
    updateStarUI();
    return { ok: true, item: picked, series, remainingCount: remaining.length - 1 };
  }

  function addStar(amount = 1) {
    let active = getActiveProfile();
    if (!active) {
      active = addProfile({ avatar: AVATARS[0].emoji, name: AVATARS[0].defaultName });
    }
    active.stars += amount;
    active.totalStars = (active.totalStars || 0) + amount;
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

  let rewardActiveTab = 'stickers';
  let rewardGachaSeriesId = GACHA_SERIES[0].id;
  let lastPulledEmoji = '';
  let rewardBound = false;

  const RARITY_LABELS = {
    common: { text: '可愛', cls: 'rar-common' },
    rare: { text: '閃亮', cls: 'rar-rare' },
    legend: { text: '傳說', cls: 'rar-legend' }
  };

  function bindRewardModalOnce() {
    if (rewardBound) return;
    rewardBound = true;

    document.querySelectorAll('#reward-tabs .reward-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        rewardActiveTab = tab.dataset.rtab;
        sfx.pop(700);
        renderRewardCenter();
      });
    });

    const pullBtn = document.getElementById('btn-pull-gacha');
    const equipBtn = document.getElementById('btn-equip-pulled');
    if (pullBtn) {
      pullBtn.addEventListener('click', () => {
        const cap = document.getElementById('gacha-capsule');
        const resText = document.getElementById('gacha-result-text');
        const res = pullGacha(rewardGachaSeriesId);

        if (!res.ok) {
          sfx.nudge();
          if (res.reason === 'complete') {
            resText.textContent = `🎉 ${res.series.label}的角色已經全部收集完成囉！可以換下一彈抽抽看！`;
          } else if (res.reason === 'not_enough') {
            resText.textContent = `可用星星還差 ${res.need} 顆喔！再去玩小遊戲賺星星吧～`;
          }
          return;
        }

        lastPulledEmoji = res.item.emoji;
        cap.classList.remove('pop-reveal');
        cap.classList.add('shaking');
        cap.textContent = '🥚';
        pullBtn.disabled = true;
        if (equipBtn) equipBtn.classList.add('hidden');
        resText.textContent = '扭蛋滾動中... 🥁';
        sfx.pop(580);
        setTimeout(() => sfx.pop(740), 180);

        setTimeout(() => {
          cap.classList.remove('shaking');
          cap.classList.add('pop-reveal');
          cap.textContent = res.item.emoji;
          pullBtn.disabled = false;
          const rInfo = RARITY_LABELS[res.item.rarity] || RARITY_LABELS.common;
          resText.innerHTML = `🎉 恭喜抽中【${rInfo.text}】<strong>${res.item.name}</strong>！`;
          if (equipBtn) equipBtn.classList.remove('hidden');
          sfx.success();
          launchConfetti();
          speak(`恭喜你抽到${res.item.name}！`, 'zh-TW');
          renderRewardCenter(true);
        }, 560);
      });
    }

    if (equipBtn) {
      equipBtn.addEventListener('click', () => {
        if (lastPulledEmoji && equipAvatar(lastPulledEmoji)) {
          sfx.pop(860);
          equipBtn.classList.add('hidden');
          renderRewardCenter(true);
        }
      });
    }
  }

  function renderRewardCenter(keepGachaResult = false) {
    const active = getActiveProfile();
    const stats = getStarStats(active);
    const unlockedSet = getUnlockedAvatarSet(active);
    const currentAvatar = active ? active.avatar : AVATARS[0].emoji;

    const titleEl = document.getElementById('sticker-title');
    if (titleEl) {
      titleEl.textContent = active ? `${active.avatar} ${active.name}的獎勵中心` : '🌟 獎勵與扭蛋中心';
    }
    const elTotal = document.getElementById('stat-total-stars');
    const elAvail = document.getElementById('stat-avail-stars');
    const elSpent = document.getElementById('stat-spent-stars');
    const elBanner = document.getElementById('reward-title-banner');
    if (elTotal) elTotal.textContent = stats.total;
    if (elAvail) elAvail.textContent = stats.available;
    if (elSpent) elSpent.textContent = stats.spent;
    if (elBanner) elBanner.textContent = `${stats.title.icon} 目前稱號：${stats.title.name}（累積 ${stats.total} ⭐）`;

    // Tabs visibility
    document.querySelectorAll('#reward-tabs .reward-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.rtab === rewardActiveTab);
    });
    ['stickers', 'gacha', 'avatars'].forEach((id) => {
      const pane = document.getElementById(`reward-pane-${id}`);
      if (pane) pane.classList.toggle('hidden', id !== rewardActiveTab);
    });

    // Tab 1: Stickers (based on cumulative totalStars!)
    const grid = document.getElementById('sticker-grid');
    if (grid) {
      grid.innerHTML = '';
      STICKERS.forEach((sticker) => {
        const unlocked = stats.total >= sticker.stars;
        const slot = document.createElement('div');
        slot.className = `sticker-slot ${unlocked ? '' : 'locked'}`;
        slot.innerHTML = `
          <div class="sticker-icon">${sticker.icon}</div>
          <div class="sticker-name">${sticker.name}</div>
          <div class="sticker-req">${unlocked ? '已達成 ✨' : `累積 ${sticker.stars} ⭐`}</div>
        `;
        grid.appendChild(slot);
      });
    }

    // Tab 2: Multi-Series Gacha
    const seriesTabs = document.getElementById('gacha-series-tabs');
    const series = GACHA_SERIES.find((s) => s.id === rewardGachaSeriesId) || GACHA_SERIES[0];
    if (seriesTabs) {
      seriesTabs.innerHTML = '';
      GACHA_SERIES.forEach((s) => {
        const ownedCnt = s.items.filter((it) => unlockedSet.has(it.emoji)).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `mode-tab ${s.id === series.id ? 'active' : ''}`;
        btn.textContent = `${s.label} ${s.name} (${ownedCnt}/${s.items.length})`;
        btn.addEventListener('click', () => {
          rewardGachaSeriesId = s.id;
          lastPulledEmoji = '';
          sfx.pop(700);
          renderRewardCenter(false);
        });
        seriesTabs.appendChild(btn);
      });
    }

    const ownedInSeries = series.items.filter((it) => unlockedSet.has(it.emoji)).length;
    const isComplete = ownedInSeries >= series.items.length;
    const pullBtn = document.getElementById('btn-pull-gacha');
    const equipBtn = document.getElementById('btn-equip-pulled');
    if (!keepGachaResult) {
      const cap = document.getElementById('gacha-capsule');
      const resText = document.getElementById('gacha-result-text');
      if (cap) { cap.textContent = isComplete ? '🏆' : '🥚'; cap.classList.remove('pop-reveal', 'shaking'); }
      if (resText) {
        resText.textContent = isComplete
          ? `🎉 ${series.label}全部 ${series.items.length} 隻已收集完成！`
          : `花費 ${GACHA_COST} ⭐ 轉一次，保證抽到未擁有的新角色！`;
      }
      if (equipBtn) equipBtn.classList.add('hidden');
    }
    if (pullBtn) {
      pullBtn.textContent = isComplete ? '✅ 本彈已全收集' : `🎰 花 ${GACHA_COST} ⭐ 轉扭蛋！`;
      pullBtn.disabled = isComplete;
    }

    const poolTitle = document.getElementById('gacha-pool-title');
    const poolProg = document.getElementById('gacha-pool-progress');
    const poolGrid = document.getElementById('gacha-pool-grid');
    if (poolTitle) poolTitle.textContent = `${series.label} 可抽角色圖鑑`;
    if (poolProg) poolProg.textContent = `已收集 ${ownedInSeries} / ${series.items.length}`;
    if (poolGrid) {
      poolGrid.innerHTML = '';
      series.items.forEach((it) => {
        const owned = unlockedSet.has(it.emoji);
        const equipped = currentAvatar === it.emoji;
        const rInfo = RARITY_LABELS[it.rarity] || RARITY_LABELS.common;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `avatar-catalog-card ${owned ? 'owned' : 'locked'} ${equipped ? 'equipped' : ''}`;
        card.innerHTML = `
          <span class="rar-tag ${rInfo.cls}">${rInfo.text}</span>
          <span class="cat-av-emoji">${it.emoji}</span>
          <span class="cat-av-name">${it.name}</span>
          <span class="cat-av-status">${equipped ? '使用中 ✓' : owned ? '點我換上' : '扭蛋獲得'}</span>
        `;
        card.addEventListener('click', () => {
          if (!owned) { sfx.nudge(); return; }
          if (equipAvatar(it.emoji)) {
            sfx.pop(820);
            renderRewardCenter(keepGachaResult);
          }
        });
        poolGrid.appendChild(card);
      });
    }

    // Tab 3: Full Avatar Catalog (separated by Basic / Milestone / each Gacha Series)
    const sectionsEl = document.getElementById('avatar-catalog-sections');
    if (sectionsEl) {
      sectionsEl.innerHTML = '';

      const addSection = (heading, items) => {
        const sec = document.createElement('div');
        sec.className = 'catalog-section';
        sec.innerHTML = `<div class="catalog-section-title">${heading}</div>`;
        const g = document.createElement('div');
        g.className = 'avatar-catalog-grid';
        items.forEach((it) => {
          const owned = unlockedSet.has(it.emoji);
          const equipped = currentAvatar === it.emoji;
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `avatar-catalog-card ${owned ? 'owned' : 'locked'} ${equipped ? 'equipped' : ''}`;
          card.innerHTML = `
            ${it.badge ? `<span class="rar-tag ${it.badgeCls || 'rar-common'}">${it.badge}</span>` : ''}
            <span class="cat-av-emoji">${it.emoji}</span>
            <span class="cat-av-name">${it.name}</span>
            <span class="cat-av-status">${equipped ? '使用中 ✓' : owned ? '點我換上' : it.lockText}</span>
          `;
          card.addEventListener('click', () => {
            if (!owned) { sfx.nudge(); return; }
            if (equipAvatar(it.emoji)) {
              sfx.pop(820);
              renderRewardCenter(keepGachaResult);
            }
          });
          g.appendChild(card);
        });
        sec.appendChild(g);
        sectionsEl.appendChild(sec);
      };

      addSection('🎈 基本動物頭像（5）', AVATARS.map((a) => ({
        emoji: a.emoji, name: a.defaultName, lockText: ''
      })));

      const msOwned = MILESTONE_AVATARS.filter((m) => unlockedSet.has(m.emoji)).length;
      addSection(`🏆 累積星星限定稀有頭像（${msOwned}/${MILESTONE_AVATARS.length}）`, MILESTONE_AVATARS.map((m) => ({
        emoji: m.emoji, name: m.name, badge: '限定', badgeCls: 'rar-legend', lockText: `累積 ${m.stars} ⭐`
      })));

      GACHA_SERIES.forEach((s) => {
        const cnt = s.items.filter((it) => unlockedSet.has(it.emoji)).length;
        addSection(`🎰 扭蛋 ${s.label}・${s.name}（${cnt}/${s.items.length}）`, s.items.map((it) => {
          const rInfo = RARITY_LABELS[it.rarity] || RARITY_LABELS.common;
          return { emoji: it.emoji, name: it.name, badge: rInfo.text, badgeCls: rInfo.cls, lockText: `${s.label}扭蛋` };
        }));
      });
    }
  }

  function openStickerBook(initialTab = null) {
    bindRewardModalOnce();
    if (initialTab) rewardActiveTab = initialTab;
    renderRewardCenter(false);
    const modal = document.getElementById('sticker-modal');
    if (modal) modal.classList.remove('hidden');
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
    MILESTONE_AVATARS,
    GACHA_COST,
    GACHA_SERIES,
    TITLES,
    STICKERS,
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
    getStarStats,
    getUnlockedAvatarSet,
    getUnlockedAvatarList,
    equipAvatar,
    pullGacha,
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
