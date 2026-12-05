(() => {
  'use strict';

  const App = window.KidsApp;

  // ==================== 18. 彩虹小小鋼琴 (piano) ====================
  const NOTES = [
    { num: '1', name: 'Do', freq: 261.63, color: '#FF4D4F' },
    { num: '2', name: 'Re', freq: 293.66, color: '#FF8C42' },
    { num: '3', name: 'Mi', freq: 329.63, color: '#FAAD14' },
    { num: '4', name: 'Fa', freq: 349.23, color: '#52C41A' },
    { num: '5', name: 'Sol', freq: 392.00, color: '#13C2C2' },
    { num: '6', name: 'La', freq: 440.00, color: '#1890FF' },
    { num: '7', name: 'Si', freq: 493.88, color: '#9254DE' },
    { num: '1̇', name: 'Do', freq: 523.25, color: '#EB2F96' }
  ];

  const SONGS = {
    free: { title: '🎵 自由彈奏', seq: [] },
    star: { title: '⭐ 小星星', seq: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    tiger: { title: '🐯 兩隻老虎', seq: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4] },
    bee: { title: '🐝 小蜜蜂', seq: [4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4] }
  };

  let pianoCtx = null;
  function playPianoNote(freq) {
    if (!App.state.soundEnabled) return;
    try {
      if (!pianoCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) pianoCtx = new Ctx();
      }
      if (!pianoCtx) return;
      if (pianoCtx.state === 'suspended') pianoCtx.resume().catch(() => {});
      const now = pianoCtx.currentTime;
      const osc = pianoCtx.createOscillator();
      const osc2 = pianoCtx.createOscillator();
      const gain = pianoCtx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.24, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(pianoCtx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.58);
      osc2.stop(now + 0.58);
    } catch {
      // ignore
    }
  }

  App.registerGame('piano', {
    mount(container) {
      let songKey = 'star';
      let stepIdx = 0;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs" id="piano-tabs">
            <button class="mode-tab active" data-song="star">⭐ 小星星</button>
            <button class="mode-tab" data-song="tiger">🐯 兩隻老虎</button>
            <button class="mode-tab" data-song="bee">🐝 小蜜蜂</button>
            <button class="mode-tab" data-song="free">🎵 自由彈奏</button>
          </div>
        </div>
        <section class="panel-card">
          <div class="customer-area">
            <div class="customer-avatar">🎹</div>
            <div class="speech-bubble">
              <p id="piano-prompt">跟著發亮的彩虹琴鍵，彈出《小星星》吧！</p>
            </div>
          </div>
          <div class="piano-keys" id="piano-keys"></div>
          <div class="feedback-banner" id="piano-progress"></div>
        </section>
      `;

      const keysEl = container.querySelector('#piano-keys');
      const promptEl = container.querySelector('#piano-prompt');
      const progressEl = container.querySelector('#piano-progress');

      function updateGuide() {
        const song = SONGS[songKey];
        const btns = keysEl.querySelectorAll('.piano-key');
        btns.forEach((b) => b.classList.remove('guide-glow'));

        if (song.seq.length === 0) {
          promptEl.textContent = '自由點點看彩色琴鍵，創作你自己的音樂吧！';
          progressEl.textContent = '';
          progressEl.className = 'feedback-banner';
          return;
        }
        const targetNoteIdx = song.seq[stepIdx];
        if (btns[targetNoteIdx]) btns[targetNoteIdx].classList.add('guide-glow');
        promptEl.textContent = `跟著跳動發亮的琴鍵彈《${song.title.replace(/^[^\s]+\s/, '')}》！`;
        progressEl.textContent = `進度：第 ${stepIdx + 1} / ${song.seq.length} 個音符（下一個：${NOTES[targetNoteIdx].name}）`;
        progressEl.className = 'feedback-banner info';
      }

      NOTES.forEach((n, idx) => {
        const btn = document.createElement('button');
        btn.className = 'piano-key';
        btn.type = 'button';
        btn.style.background = n.color;
        btn.innerHTML = `<span class="piano-note-num">${n.num}</span><span class="piano-note-name">${n.name}</span>`;
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          playPianoNote(n.freq);
          btn.classList.add('pressed');
          setTimeout(() => btn.classList.remove('pressed'), 160);

          const song = SONGS[songKey];
          if (song.seq.length > 0 && idx === song.seq[stepIdx]) {
            stepIdx += 1;
            if (stepIdx >= song.seq.length) {
              const title = song.title.replace(/^[^\s]+\s/, '');
              stepIdx = 0;
              setTimeout(() => {
                App.showCelebration({
                  emoji: '🎹🎉',
                  title: '小小音樂家！',
                  equation: `🎵 《${title}》演奏完成！`,
                  message: '你彈得好好聽喔！再來彈一首吧！',
                  speakText: `太棒了！你彈完了${title}！`,
                  onNext: () => updateGuide()
                });
              }, 320);
            } else {
              updateGuide();
            }
          }
        });
        keysEl.appendChild(btn);
      });

      container.querySelectorAll('#piano-tabs .mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          songKey = tab.dataset.song;
          stepIdx = 0;
          container.querySelectorAll('#piano-tabs .mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          updateGuide();
        });
      });

      updateGuide();
    }
  });

  // ==================== 19. 顏色魔法鍋 (colormix) — 升級互動混色版 ====================
  const PAINTS = [
    { id: 'red', name: '紅色', short: '紅', hex: '#FF2A2A', darkText: false },
    { id: 'yellow', name: '黃色', short: '黃', hex: '#FFE01E', darkText: true },
    { id: 'blue', name: '藍色', short: '藍', hex: '#2476FF', darkText: false },
    { id: 'white', name: '白色', short: '白', hex: '#FAFAFA', darkText: true },
    { id: 'black', name: '黑色', short: '黑', hex: '#2D2D34', darkText: false }
  ];
  const PAINT_MAP = Object.fromEntries(PAINTS.map((p) => [p.id, p]));
  const MAX_DROPS = 5;

  // Real-paint RYB trilinear interpolation (Gossett & Chen style) so Yellow+Blue -> bright Green!
  const RYB_CORNERS = {
    c000: [255, 255, 255],
    c100: [255, 42, 42],    // Red
    c010: [255, 224, 30],   // Yellow
    c001: [36, 118, 255],   // Blue
    c110: [255, 132, 20],   // Orange
    c011: [46, 196, 56],    // Green
    c101: [146, 68, 232],   // Purple
    c111: [130, 78, 42]     // Brown
  };

  function rybToRgb(r, y, b) {
    const out = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const x0 = RYB_CORNERS.c000[i] * (1 - r) + RYB_CORNERS.c100[i] * r;
      const x1 = RYB_CORNERS.c010[i] * (1 - r) + RYB_CORNERS.c110[i] * r;
      const x2 = RYB_CORNERS.c001[i] * (1 - r) + RYB_CORNERS.c101[i] * r;
      const x3 = RYB_CORNERS.c011[i] * (1 - r) + RYB_CORNERS.c111[i] * r;
      const y0 = x0 * (1 - y) + x1 * y;
      const y1 = x2 * (1 - y) + x3 * y;
      out[i] = Math.round(y0 * (1 - b) + y1 * b);
    }
    return out;
  }

  function rgbToHex([r, g, b]) {
    const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function mixDrops(drops) {
    if (!drops || drops.length === 0) {
      return { rgb: [244, 239, 234], hex: '#F4EFEA', isLight: true };
    }
    const counts = { red: 0, yellow: 0, blue: 0, white: 0, black: 0 };
    drops.forEach((id) => {
      if (counts[id] !== undefined) counts[id] += 1;
    });
    const cSum = counts.red + counts.yellow + counts.blue;
    const total = drops.length;
    let rgb;

    if (cSum === 0) {
      const ratio = counts.white / total;
      const v = Math.round(45 + ratio * 205);
      rgb = [v, v, Math.min(250, v + (ratio < 0.5 ? 5 : 0))];
    } else {
      const maxC = Math.max(counts.red, counts.yellow, counts.blue);
      const base = rybToRgb(counts.red / maxC, counts.yellow / maxC, counts.blue / maxC);
      const wRatio = counts.white / total;
      const kRatio = counts.black / total;
      const tint = Math.min(0.82, wRatio * 1.05);
      const shade = Math.min(0.82, kRatio * 1.12);
      rgb = base.map((ch, idx) => {
        const afterWhite = ch + (255 - ch) * tint;
        const darkFloor = idx === 2 ? 34 : 24;
        return Math.round(afterWhite + (darkFloor - afterWhite) * shade);
      });
    }

    const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    return { rgb, hex: rgbToHex(rgb), isLight: lum > 0.64 };
  }

  function colorDistance(rgbA, rgbB) {
    const dr = rgbA[0] - rgbB[0];
    const dg = rgbA[1] - rgbB[1];
    const db = rgbA[2] - rgbB[2];
    const rMean = (rgbA[0] + rgbB[0]) / 2;
    return Math.sqrt(((2 + rMean / 256) * dr * dr) + (4 * dg * dg) + ((2 + (255 - rMean) / 256) * db * db));
  }

  function colorSimilarity(rgbA, rgbB) {
    const d = colorDistance(rgbA, rgbB);
    return Math.max(0, Math.min(100, Math.round((1 - d / 420) * 100)));
  }

  const COLOR_CATALOG = [
    // Level 1: Classic 2-drop mixes (Red/Yellow/Blue/White)
    { id: 'orange', name: '橘色', emoji: '🍊', tier: 1, recipe: ['red', 'yellow'], hint: '紅色＋黃色' },
    { id: 'green', name: '草綠色', emoji: '🐸', tier: 1, recipe: ['yellow', 'blue'], hint: '黃色＋藍色' },
    { id: 'purple', name: '葡萄紫', emoji: '🍇', tier: 1, recipe: ['red', 'blue'], hint: '紅色＋藍色' },
    { id: 'pink', name: '粉紅色', emoji: '🌸', tier: 1, recipe: ['red', 'white'], hint: '紅色＋白色' },
    { id: 'skyblue', name: '天空藍', emoji: '☁️', tier: 1, recipe: ['blue', 'white'], hint: '藍色＋白色' },
    { id: 'cream', name: '奶油黃', emoji: '🧈', tier: 1, recipe: ['yellow', 'white'], hint: '黃色＋白色' },
    // Level 2: Shades, tints & 3-drop mixes (adds Black + multi-drop)
    { id: 'brown', name: '巧克力棕', emoji: '🐻', tier: 2, recipe: ['red', 'yellow', 'blue'], hint: '紅＋黃＋藍三色混合' },
    { id: 'mint', name: '薄荷綠', emoji: '🍦', tier: 2, recipe: ['yellow', 'blue', 'white'], hint: '調出綠色再加白色變淺' },
    { id: 'lavender', name: '薰衣草紫', emoji: '🪻', tier: 2, recipe: ['red', 'blue', 'white'], hint: '調出紫色再加白色變粉嫩' },
    { id: 'navy', name: '深夜藍', emoji: '🌌', tier: 2, recipe: ['blue', 'black'], hint: '藍色加黑色變深' },
    { id: 'forest', name: '森林深綠', emoji: '🌲', tier: 2, recipe: ['yellow', 'blue', 'black'], hint: '調出綠色再加黑色變深' },
    { id: 'tomato', name: '番茄紅橘', emoji: '🍅', tier: 2, recipe: ['red', 'red', 'yellow'], hint: '多一點紅色＋一點黃色' },
    { id: 'teal', name: '海洋藍綠', emoji: '🐳', tier: 2, recipe: ['yellow', 'blue', 'blue'], hint: '多一點藍色＋一點黃色' },
    { id: 'lime', name: '檸檬嫩綠', emoji: '🍐', tier: 2, recipe: ['yellow', 'yellow', 'blue'], hint: '多一點黃色＋一點藍色' },
    { id: 'wine', name: '櫻桃深紅', emoji: '🍒', tier: 2, recipe: ['red', 'black'], hint: '紅色加黑色變深' },
    { id: 'gray', name: '小象灰', emoji: '🐘', tier: 2, recipe: ['white', 'black'], hint: '白色＋黑色' }
  ].map((entry) => {
    const mixed = mixDrops(entry.recipe);
    return { ...entry, rgb: mixed.rgb, hex: mixed.hex, isLight: mixed.isLight };
  });

  function identifyMixedColor(drops) {
    if (!drops.length) return { id: null, name: '空魔法鍋', emoji: '🧪', exact: false };
    const uniq = Array.from(new Set(drops));
    if (uniq.length === 1) {
      const p = PAINT_MAP[uniq[0]];
      const iconMap = { red: '🍎', yellow: '⭐', blue: '💧', white: '🥛', black: '🖤' };
      return { id: null, name: p.name, emoji: iconMap[p.id] || '🎨', exact: false };
    }
    const mixed = mixDrops(drops);
    const sortedKey = drops.slice().sort().join('+');
    const exactMatch = COLOR_CATALOG.find((c) => c.recipe.slice().sort().join('+') === sortedKey);
    if (exactMatch) return { ...exactMatch, exact: true, sim: 100 };

    let best = COLOR_CATALOG[0];
    let bestDist = Infinity;
    COLOR_CATALOG.forEach((c) => {
      const d = colorDistance(mixed.rgb, c.rgb);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    });
    const sim = colorSimilarity(mixed.rgb, best.rgb);
    return { ...best, exact: sim >= 88, sim };
  }

  function suggestNextDrop(drops, target, allowedPaintIds) {
    if (drops.length >= MAX_DROPS) return '鍋子滿了！按「拿掉一滴」或「倒掉重調」再試一次吧！';
    const curDist = colorDistance(mixDrops(drops).rgb, target.rgb);
    let bestId = null;
    let bestDist = curDist;
    allowedPaintIds.forEach((pid) => {
      const nextDist = colorDistance(mixDrops([...drops, pid]).rgb, target.rgb);
      if (nextDist < bestDist - 8) {
        bestDist = nextDist;
        bestId = pid;
      }
    });
    if (bestId) {
      const p = PAINT_MAP[bestId];
      if (bestId === 'white') return '💡 小提示：試試加一滴「白色」讓顏色變淺一點！';
      if (bestId === 'black') return '💡 小提示：試試加一滴「黑色」讓顏色變深一點！';
      return `💡 小提示：試試再加一滴「${p.name}」看看變化！`;
    }
    return '💡 好像加錯方向囉！點「↩️ 拿掉一滴」或「🧹 倒掉重調」再調調看！';
  }

  // Per-profile Color Compendium storage
  const DEX_KEY = 'kids_colormix_dex_v1';
  function getDexProfileKey() {
    const prof = App.getActiveProfile && App.getActiveProfile();
    return prof ? prof.id : 'guest';
  }

  function loadColorDex() {
    try {
      const all = JSON.parse(localStorage.getItem(DEX_KEY) || '{}');
      return new Set(Array.isArray(all[getDexProfileKey()]) ? all[getDexProfileKey()] : []);
    } catch {
      return new Set();
    }
  }

  function saveColorDex(set) {
    try {
      const all = JSON.parse(localStorage.getItem(DEX_KEY) || '{}');
      all[getDexProfileKey()] = Array.from(set);
      localStorage.setItem(DEX_KEY, JSON.stringify(all));
    } catch {
      // ignore
    }
  }

  // Synthesized liquid plop & magical swirl SFX
  let mixAudioCtx = null;
  function getMixCtx() {
    if (!App.state.soundEnabled) return null;
    try {
      if (!mixAudioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) mixAudioCtx = new Ctx();
      }
      if (mixAudioCtx && mixAudioCtx.state === 'suspended') mixAudioCtx.resume().catch(() => {});
      return mixAudioCtx;
    } catch {
      return null;
    }
  }

  function playPlopSfx() {
    const ctx = getMixCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.11);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function playSwirlSfx() {
    const ctx = getMixCtx();
    if (!ctx) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      const now = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.13, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    });
  }

  App.registerGame('colormix', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let mode = 'quest'; // 'quest' | 'free'
      let level = 'easy'; // 'easy' | 'medium' | 'hard'
      let target = null;
      let lastTargetId = null;
      let drops = [];
      let needsStir = false;
      let prevMixed = null; // { hex, name, isLight } for Before -> After comparison
      let currentMixed = mixDrops([]);
      let isStirring = false;
      let stirTimer = null;
      let stirProgress = 0;
      let lastPointer = null;
      let solvedLock = false;
      let discovered = loadColorDex();

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs" id="cm-mode-tabs">
            <button class="mode-tab active" data-mode="quest">✨ 魔法調色任務</button>
            <button class="mode-tab" data-mode="free">📖 自由實驗與圖鑑</button>
          </div>
          <div class="level-toggle" id="cm-level-toggle">
            <button class="level-btn active" data-level="easy">⭐ 基礎</button>
            <button class="level-btn" data-level="medium">⭐⭐ 進階</button>
            <button class="level-btn" data-level="hard">⭐⭐⭐ 大師</button>
          </div>
        </div>
        <section class="panel-card" id="cm-body"></section>
      `;

      const body = container.querySelector('#cm-body');
      const levelToggle = container.querySelector('#cm-level-toggle');

      function getAllowedPaints() {
        if (mode === 'free' || level !== 'easy') return PAINTS;
        return PAINTS.filter((p) => p.id !== 'black');
      }

      function pickQuestTarget() {
        let pool = COLOR_CATALOG.filter((c) => c.tier === 1);
        if (level === 'medium') pool = COLOR_CATALOG.filter((c) => c.tier === 2);
        if (level === 'hard') pool = COLOR_CATALOG;
        const filtered = pool.filter((c) => c.id !== lastTargetId);
        const picked = App.pickRandom(filtered.length ? filtered : pool);
        lastTargetId = picked.id;
        return picked;
      }

      function renderUI(shouldSpeak = false) {
        if (stirTimer) {
          clearTimeout(stirTimer);
          stirTimer = null;
        }
        isStirring = false;
        stirProgress = 0;
        solvedLock = false;
        levelToggle.classList.toggle('hidden', mode === 'free');

        const allowed = getAllowedPaints();
        let prompt = '';
        if (mode === 'quest') {
          if (level === 'easy') {
            prompt = `請調出「${target.name} ${target.emoji}」！點選顏料滴進鍋裡，再攪拌看看變化喔！`;
          } else if (level === 'medium') {
            prompt = `進階挑戰！調出「${target.name} ${target.emoji}」（提示：${target.hint}）！`;
          } else {
            prompt = `魔法大師考驗！看看左邊的目標魔法瓶，自己調出一模一樣的「${target.name}」吧！`;
          }
        } else {
          prompt = '滴進不同顏料並攪拌，觀察顏色怎麼慢慢變淺、變深或變身！收集 16 種魔法顏色吧！';
        }

        const simVal = (mode === 'quest' && drops.length > 0 && !needsStir)
          ? colorSimilarity(currentMixed.rgb, target.rgb)
          : 0;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🧙</div>
            <div class="speech-bubble">
              <p id="cm-prompt">${prompt}</p>
              <div class="speech-actions">
                <button id="cm-speak" class="mini-pill" type="button">🔈 再聽一次</button>
                ${mode === 'quest' && level !== 'hard' ? `<span class="mini-pill cm-hint-tag">💧 建議 ${target.recipe.length} 滴</span>` : ''}
              </div>
            </div>
          </div>

          <div class="cm-workbench ${mode === 'quest' ? 'has-target' : ''}">
            ${mode === 'quest' ? `
              <div class="cm-target-card">
                <div class="cm-target-label">🎯 目標顏色</div>
                <div class="cm-potion-bottle" aria-label="目標顏色：${target.name}">
                  <div class="cm-bottle-neck"></div>
                  <div class="cm-bottle-body" style="background:${target.hex}; color:${target.isLight ? '#3A2E2A' : '#FFF'};">
                    <span class="cm-bottle-emoji" id="cm-target-emoji">${target.emoji}</span>
                  </div>
                </div>
                <div class="cm-target-name">${target.name}</div>
                <div class="cm-sim-wrap">
                  <div class="cm-sim-bar"><div class="cm-sim-fill" id="cm-sim-fill" style="width:${simVal}%"></div></div>
                  <span class="cm-sim-text" id="cm-sim-text">${drops.length && !needsStir ? `接近度 ${simVal}%` : '開始調色！'}</span>
                </div>
              </div>
            ` : ''}

            <div class="cm-cauldron-zone">
              <div class="cm-drop-fx" id="cm-drop-fx" aria-hidden="true"></div>
              <div class="cm-cauldron-wrap" id="cm-cauldron-wrap" title="在鍋子裡畫圈攪拌">
                <div class="cm-cauldron-rim"></div>
                <div class="cm-cauldron-pot" id="cm-pot">
                  <div class="cm-liquid" id="cm-liquid"></div>
                  <div class="cm-swirl-layer hidden" id="cm-swirl"></div>
                  <div class="cm-bubbles" id="cm-bubbles" aria-hidden="true">
                    <span></span><span></span><span></span><span></span>
                  </div>
                  <div class="cm-wand" id="cm-wand" aria-hidden="true">🪄</div>
                  <div class="cm-pot-caption" id="cm-pot-caption">加入顏料</div>
                </div>
                <div class="cm-cauldron-feet" aria-hidden="true"><span></span><span></span></div>
              </div>

              <button id="cm-stir-btn" class="action-btn btn-primary cm-stir-btn hidden" type="button">
                🪄 攪拌變色！
              </button>
            </div>
          </div>

          <div class="cm-formula-card">
            <div class="cm-formula-row" id="cm-formula-row"></div>
            <div class="cm-compare-row hidden" id="cm-compare-row"></div>
          </div>

          <div class="cm-palette-wrap">
            <div class="cm-palette-title">點選顏料滴進魔法鍋（最多 ${MAX_DROPS} 滴）：</div>
            <div class="paint-palette" id="cm-palette"></div>
          </div>

          <div class="feedback-banner" id="cm-feedback"></div>

          <div class="action-buttons">
            <button id="cm-undo" class="action-btn btn-secondary" type="button">↩️ 拿掉一滴</button>
            <button id="cm-reset" class="action-btn btn-secondary" type="button">🧹 倒掉重調</button>
          </div>

          ${mode === 'free' ? `
            <div class="cm-dex-card">
              <div class="cm-dex-head">
                <strong>📖 我的顏色魔法圖鑑</strong>
                <span id="cm-dex-count">${discovered.size} / ${COLOR_CATALOG.length}</span>
              </div>
              <div class="cm-dex-grid" id="cm-dex-grid"></div>
            </div>
          ` : ''}
        `;

        const potEl = body.querySelector('#cm-pot');
        const liquidEl = body.querySelector('#cm-liquid');
        const swirlEl = body.querySelector('#cm-swirl');
        const wandEl = body.querySelector('#cm-wand');
        const captionEl = body.querySelector('#cm-pot-caption');
        const dropFxEl = body.querySelector('#cm-drop-fx');
        const stirBtn = body.querySelector('#cm-stir-btn');
        const formulaEl = body.querySelector('#cm-formula-row');
        const compareEl = body.querySelector('#cm-compare-row');
        const paletteEl = body.querySelector('#cm-palette');
        const feedbackEl = body.querySelector('#cm-feedback');

        function setFeedback(text, cls = 'info') {
          feedbackEl.textContent = text;
          feedbackEl.className = text ? `feedback-banner ${cls}` : 'feedback-banner';
        }

        function renderDex() {
          const grid = body.querySelector('#cm-dex-grid');
          const countEl = body.querySelector('#cm-dex-count');
          if (!grid) return;
          if (countEl) countEl.textContent = `${discovered.size} / ${COLOR_CATALOG.length}`;
          grid.innerHTML = '';
          COLOR_CATALOG.forEach((c) => {
            const found = discovered.has(c.id);
            const cell = document.createElement('div');
            cell.className = `cm-dex-item ${found ? 'found' : 'locked'}`;
            cell.innerHTML = `
              <span class="cm-dex-swatch" style="background:${found ? c.hex : '#E8E2DC'}">${found ? c.emoji : '？'}</span>
              <span class="cm-dex-name">${found ? c.name : '未發現'}</span>
            `;
            grid.appendChild(cell);
          });
        }

        function updatePotVisuals() {
          const info = identifyMixedColor(drops);
          const fillPct = drops.length === 0 ? 0 : Math.min(92, 34 + drops.length * 12);
          liquidEl.style.height = `${fillPct}%`;

          if (drops.length === 0) {
            liquidEl.style.background = '#F4EFEA';
            swirlEl.classList.add('hidden');
            potEl.classList.remove('needs-stir', 'stirring');
            captionEl.textContent = '點下方顏料加入';
            captionEl.style.color = '#7A6B63';
            stirBtn.classList.add('hidden');
          } else if (needsStir) {
            const lastPaint = PAINT_MAP[drops[drops.length - 1]];
            const baseHex = prevMixed ? prevMixed.hex : PAINT_MAP[drops[0]].hex;
            liquidEl.style.background = baseHex;
            swirlEl.style.height = `${fillPct}%`;
            swirlEl.style.background = `conic-gradient(from 0deg, ${baseHex} 0deg 85deg, ${lastPaint.hex} 95deg 175deg, ${baseHex} 185deg 265deg, ${lastPaint.hex} 275deg 360deg)`;
            swirlEl.classList.remove('hidden');
            potEl.classList.add('needs-stir');
            captionEl.textContent = '👆 滑動攪拌變色';
            captionEl.style.color = '#FFF';
            stirBtn.classList.remove('hidden');
          } else {
            liquidEl.style.background = currentMixed.hex;
            swirlEl.classList.add('hidden');
            potEl.classList.remove('needs-stir');
            captionEl.textContent = `${info.emoji} ${info.name}`;
            captionEl.style.color = currentMixed.isLight ? '#3A2E2A' : '#FFF';
            stirBtn.classList.add('hidden');
          }

          // Update visual formula bar
          if (drops.length === 0) {
            formulaEl.innerHTML = '<span class="cm-formula-empty">還沒加入顏料，點下面圓球滴進去吧！</span>';
          } else {
            const chips = drops.map((id) => {
              const p = PAINT_MAP[id];
              return `<span class="cm-chip" style="background:${p.hex};color:${p.darkText ? '#3A2E2A' : '#FFF'}">${p.short}</span>`;
            }).join('<span class="cm-plus">+</span>');
            const resBg = needsStir ? '#FFF7E6' : currentMixed.hex;
            const resColor = needsStir ? '#D46B08' : (currentMixed.isLight ? '#3A2E2A' : '#FFF');
            const resLabel = needsStir ? '？攪拌中' : `${info.emoji} ${info.name}`;
            formulaEl.innerHTML = `${chips}<span class="cm-arrow">➔</span><span class="cm-result-chip" style="background:${resBg};color:${resColor}">${resLabel}</span>`;
          }

          // Before -> After color comparison bar (makes color change unmistakably visible!)
          if (prevMixed && drops.length >= 2 && !needsStir) {
            compareEl.classList.remove('hidden');
            compareEl.innerHTML = `
              <span class="cm-cmp-label">顏色變化：</span>
              <span class="cm-cmp-box" style="background:${prevMixed.hex};color:${prevMixed.isLight ? '#3A2E2A' : '#FFF'}">${prevMixed.name}</span>
              <span class="cm-cmp-arrow">➜</span>
              <span class="cm-cmp-box now" style="background:${currentMixed.hex};color:${currentMixed.isLight ? '#3A2E2A' : '#FFF'}">${info.name}</span>
            `;
          } else {
            compareEl.classList.add('hidden');
          }

          // Update similarity meter in Quest mode
          if (mode === 'quest') {
            const simFill = body.querySelector('#cm-sim-fill');
            const simText = body.querySelector('#cm-sim-text');
            if (simFill && simText) {
              const sim = drops.length > 0 && !needsStir ? colorSimilarity(currentMixed.rgb, target.rgb) : 0;
              simFill.style.width = `${sim}%`;
              simFill.style.background = sim >= 84 ? '#52C41A' : sim >= 62 ? '#FAAD14' : '#FF8C42';
              simText.textContent = drops.length === 0
                ? '開始調色！'
                : needsStir
                  ? '快攪拌看看！'
                  : `接近度 ${sim}%`;
            }
          }
        }

        function triggerDropAnimation(hex) {
          dropFxEl.innerHTML = '';
          const dot = document.createElement('span');
          dot.className = 'cm-falling-drop';
          dot.style.background = hex;
          dropFxEl.appendChild(dot);
          setTimeout(() => { if (dot.parentNode) dot.remove(); }, 460);
        }

        function finishStir() {
          if (!needsStir || isStirring) return;
          isStirring = true;
          stirProgress = 0;
          potEl.classList.add('stirring');
          wandEl.classList.add('spinning');
          swirlEl.classList.add('spinning');
          playSwirlSfx();

          stirTimer = setTimeout(() => {
            stirTimer = null;
            isStirring = false;
            needsStir = false;
            potEl.classList.remove('stirring');
            wandEl.classList.remove('spinning');
            swirlEl.classList.remove('spinning');

            currentMixed = mixDrops(drops);
            const info = identifyMixedColor(drops);
            updatePotVisuals();

            // Check Quest or Free Discovery
            if (mode === 'free') {
              if (info.id && info.exact && !discovered.has(info.id)) {
                discovered.add(info.id);
                saveColorDex(discovered);
                renderDex();
                App.addStar(1);
                App.sfx.success();
                App.launchConfetti();
                const msg = `✨ 哇！發現新顏色「${info.name} ${info.emoji}」！（獲得 +1 ⭐）`;
                setFeedback(msg, 'ok');
                App.speak(`太棒了！發現新顏色，${info.name}！`);
              } else {
                const beforeName = prevMixed ? prevMixed.name : '';
                const msg = beforeName && beforeName !== info.name
                  ? `看！${beforeName}變成了「${info.name} ${info.emoji}」！再多滴幾滴看看變化吧！`
                  : `現在是「${info.name} ${info.emoji}」，試試加白色變淺、加黑色變深喔！`;
                setFeedback(msg, 'ok');
                App.speak(`變成了${info.name}`);
              }
            } else if (mode === 'quest') {
              const sim = colorSimilarity(currentMixed.rgb, target.rgb);
              const exactRecipe = drops.slice().sort().join('+') === target.recipe.slice().sort().join('+');
              const passThreshold = level === 'hard' ? 85 : 84;
              if (exactRecipe || (drops.length >= 2 && sim >= passThreshold)) {
                solvedLock = true;
                const dropLabels = drops.map((id) => PAINT_MAP[id].name).join('＋');
                const starsEarned = level === 'hard' ? 2 : 1;
                App.showCelebration({
                  emoji: `${target.emoji}✨`,
                  title: level === 'hard' ? '魔法大師調色成功！' : '魔法調色成功！',
                  equation: `${dropLabels} ＝ ${target.emoji} ${target.name}`,
                  message: `好厲害！${target.emoji} 被你染上漂亮的${target.name}囉！`,
                  stars: starsEarned,
                  speakText: `太棒了！你成功調出了漂亮的${target.name}！`,
                  onNext: () => {
                    drops = [];
                    prevMixed = null;
                    needsStir = false;
                    currentMixed = mixDrops([]);
                    target = pickQuestTarget();
                    renderUI(true);
                  }
                });
              } else {
                App.sfx.nudge();
                const hintMsg = suggestNextDrop(drops, target, allowed.map((p) => p.id));
                setFeedback(`變成「${info.name}」（接近度 ${sim}%）。${hintMsg}`, 'warn');
                App.speak(`現在變成${info.name}囉，再試試看調整顏色！`);
              }
            }
          }, 680);
        }

        // Paint buttons
        allowed.forEach((p) => {
          const btn = document.createElement('button');
          btn.className = `paint-blob ${p.id === 'white' ? 'white-blob' : ''} ${p.id === 'black' ? 'black-blob' : ''}`;
          btn.type = 'button';
          btn.style.background = p.hex;
          btn.innerHTML = `<span class="paint-blob-drop">💧</span><span>${p.name}</span>`;
          btn.addEventListener('click', () => {
            if (isStirring || solvedLock) return;
            if (drops.length >= MAX_DROPS) {
              App.sfx.nudge();
              setFeedback(`魔法鍋最多放 ${MAX_DROPS} 滴喔！先點「拿掉一滴」或「倒掉重調」吧！`, 'warn');
              return;
            }
            // If previous drop wasn't stirred yet, commit its mixed state first
            if (drops.length > 0) {
              const prevInfo = identifyMixedColor(drops);
              const pm = mixDrops(drops);
              prevMixed = { hex: pm.hex, name: prevInfo.name, isLight: pm.isLight };
            } else {
              prevMixed = null;
            }

            drops.push(p.id);
            playPlopSfx();
            triggerDropAnimation(p.hex);

            if (drops.length === 1) {
              needsStir = false;
              currentMixed = mixDrops(drops);
              updatePotVisuals();
              setFeedback(`滴入了${p.name}！再滴進第二種顏色看看會怎麼變色喔！`, 'info');
            } else {
              needsStir = true;
              updatePotVisuals();
              setFeedback(`滴入了${p.name}！用手指在鍋裡畫圈攪拌，或點「🪄 攪拌變色！」`, 'info');
            }
          });
          paletteEl.appendChild(btn);
        });

        // Stir by button OR finger circular swipe on cauldron
        stirBtn.addEventListener('click', () => finishStir());
        potEl.addEventListener('pointerdown', (e) => {
          if (!needsStir || isStirring) return;
          e.preventDefault();
          lastPointer = { x: e.clientX, y: e.clientY };
          stirProgress = 0;
          if (potEl.setPointerCapture) {
            try { potEl.setPointerCapture(e.pointerId); } catch {}
          }
        });
        potEl.addEventListener('pointermove', (e) => {
          if (!lastPointer || !needsStir || isStirring) return;
          const dx = e.clientX - lastPointer.x;
          const dy = e.clientY - lastPointer.y;
          stirProgress += Math.hypot(dx, dy);
          lastPointer = { x: e.clientX, y: e.clientY };
          swirlEl.style.transform = `rotate(${Math.round(stirProgress * 2.2)}deg)`;
          if (stirProgress >= 75) {
            lastPointer = null;
            finishStir();
          }
        });
        const endPointer = () => { lastPointer = null; };
        potEl.addEventListener('pointerup', endPointer);
        potEl.addEventListener('pointercancel', endPointer);

        // Undo / Reset / Speak
        body.querySelector('#cm-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));
        body.querySelector('#cm-undo').addEventListener('click', () => {
          if (isStirring || solvedLock || drops.length === 0) return;
          drops.pop();
          needsStir = false;
          currentMixed = mixDrops(drops);
          if (drops.length <= 1) {
            prevMixed = null;
          } else {
            const earlier = drops.slice(0, -1);
            const em = mixDrops(earlier);
            prevMixed = { hex: em.hex, name: identifyMixedColor(earlier).name, isLight: em.isLight };
          }
          App.sfx.remove();
          updatePotVisuals();
          setFeedback(drops.length ? '已拿掉最後一滴，可以換別的顏色試試看！' : '', 'info');
        });
        body.querySelector('#cm-reset').addEventListener('click', () => {
          if (isStirring) return;
          drops = [];
          needsStir = false;
          prevMixed = null;
          currentMixed = mixDrops([]);
          App.sfx.remove();
          updatePotVisuals();
          setFeedback('', 'info');
        });

        updatePotVisuals();
        if (mode === 'free') renderDex();
        if (shouldSpeak) App.speak(prompt);
      }

      container.querySelectorAll('#cm-mode-tabs .mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          mode = tab.dataset.mode;
          container.querySelectorAll('#cm-mode-tabs .mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          drops = [];
          prevMixed = null;
          needsStir = false;
          currentMixed = mixDrops([]);
          if (mode === 'quest') target = pickQuestTarget();
          renderUI(true);
        });
      });

      container.querySelectorAll('#cm-level-toggle .level-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          level = btn.dataset.level;
          container.querySelectorAll('#cm-level-toggle .level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          drops = [];
          prevMixed = null;
          needsStir = false;
          currentMixed = mixDrops([]);
          target = pickQuestTarget();
          renderUI(true);
        });
      });

      target = pickQuestTarget();
      renderUI(autoSpeak);

      return () => {
        if (stirTimer) clearTimeout(stirTimer);
      };
    }
  });
})();
