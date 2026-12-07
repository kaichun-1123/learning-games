(() => {
  'use strict';

  const App = window.KidsApp;

  // ==================== 21. 刷牙小超人 (brush) ====================
  const BRUSH_FRIENDS = [
    { emoji: '🦖', name: '小恐龍', snack: '巧克力餅乾 🍪', stainColor: '#8B5A2B' },
    { emoji: '🐰', name: '小兔寶', snack: '草莓蛋糕 🍰', stainColor: '#E86A82' },
    { emoji: '🦁', name: '小獅子', snack: '海苔飯糰 🍙', stainColor: '#4A7C3F' },
    { emoji: '🐻', name: '小熊寶', snack: '藍莓鬆餅 🫐', stainColor: '#6D5ACF' },
    { emoji: '🐼', name: '小熊貓', snack: '蜂蜜餅乾 🍯', stainColor: '#D99B26' }
  ];

  const PASTES = [
    { id: 'mint', name: '薄荷牙膏', short: '薄荷', emoji: '🌿', color: '#4ECDC4', bubble: '#E6FFFB' },
    { id: 'berry', name: '草莓牙膏', short: '草莓', emoji: '🍓', color: '#FF7899', bubble: '#FFF0F6' },
    { id: 'grape', name: '葡萄牙膏', short: '葡萄', emoji: '🍇', color: '#9D6BFF', bubble: '#F9F0FF' }
  ];

  const BRUSH_LEVELS = {
    easy: {
      label: '⭐ 簡單',
      perRow: 4,
      scrubNeeded: 1.0,
      germCount: 1,
      guidedZones: false,
      stars: 1,
      desc: '幫大牙齒輕輕刷一刷，把髒汙變成泡泡吧！'
    },
    medium: {
      label: '⭐⭐ 普通',
      perRow: 6,
      scrubNeeded: 1.6,
      germCount: 3,
      guidedZones: false,
      stars: 1,
      desc: '刷掉食物殘渣，把愛搗蛋的蛀牙小怪獸全部趕跑！'
    },
    hard: {
      label: '⭐⭐⭐ 挑戰',
      perRow: 7,
      scrubNeeded: 2.3,
      germCount: 5,
      guidedZones: true,
      stars: 2,
      desc: '依序刷乾淨「上排 → 下排 → 後面大臼齒」，變成刷牙達人！'
    }
  };

  let brushAudioCtx = null;
  let lastScrubSoundAt = 0;
  function playScrubSfx() {
    if (!App.state.soundEnabled) return;
    const nowMs = Date.now();
    if (nowMs - lastScrubSoundAt < 115) return;
    lastScrubSoundAt = nowMs;
    try {
      if (!brushAudioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) brushAudioCtx = new Ctx();
      }
      if (!brushAudioCtx) return;
      if (brushAudioCtx.state === 'suspended') brushAudioCtx.resume().catch(() => {});
      const sr = brushAudioCtx.sampleRate;
      const len = Math.floor(sr * 0.085);
      const buf = brushAudioCtx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * 0.24 * env;
      }
      const src = brushAudioCtx.createBufferSource();
      src.buffer = buf;
      const filter = brushAudioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800 + Math.random() * 700;
      filter.Q.value = 1.2;
      const gain = brushAudioCtx.createGain();
      gain.gain.value = 0.22;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(brushAudioCtx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  function playRinseSfx() {
    if (!App.state.soundEnabled) return;
    try {
      if (!brushAudioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) brushAudioCtx = new Ctx();
      }
      if (!brushAudioCtx) return;
      if (brushAudioCtx.state === 'suspended') brushAudioCtx.resume().catch(() => {});
      [392, 493.88, 587.33, 783.99].forEach((f, idx) => {
        const t = brushAudioCtx.currentTime + idx * 0.08;
        const osc = brushAudioCtx.createOscillator();
        const gain = brushAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(gain);
        gain.connect(brushAudioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    } catch {
      // ignore
    }
  }

  App.registerGame('brush', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let level = 'easy';
      let paste = PASTES[0];
      let friend = App.pickRandom(BRUSH_FRIENDS);
      let phase = 'paste'; // 'paste' | 'scrub' | 'rinse' | 'done'
      let teeth = [];
      let activeZone = 'upper'; // for hard mode: 'upper' -> 'lower' -> 'molar'
      let pointerDown = false;
      let lastPt = null;
      let rinseTimer = null;
      let squeezeTimer = null;
      let isSqueezing = false;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs" id="br-paste-tabs">
            ${PASTES.map((p, idx) => `<button class="mode-tab ${idx === 0 ? 'active' : ''}" data-paste="${p.id}">${p.emoji} ${p.short}</button>`).join('')}
          </div>
          <div class="level-toggle" id="br-level-toggle">
            <button class="level-btn active" data-level="easy">⭐ 簡單</button>
            <button class="level-btn" data-level="medium">⭐⭐ 普通</button>
            <button class="level-btn" data-level="hard">⭐⭐⭐ 挑戰</button>
          </div>
        </div>
        <section class="panel-card" id="br-body"></section>
      `;

      const body = container.querySelector('#br-body');

      function buildTeeth() {
        const cfg = BRUSH_LEVELS[level];
        const perRow = cfg.perRow;
        const list = [];
        const totalW = 300;
        const startX = 30;
        const gap = 4;
        const toothW = (totalW - gap * (perRow - 1)) / perRow;

        ['upper', 'lower'].forEach((row) => {
          for (let i = 0; i < perRow; i++) {
            const isMolar = i === 0 || i === perRow - 1;
            const zone = cfg.guidedZones
              ? (isMolar ? 'molar' : row)
              : row;
            const x = startX + i * (toothW + gap);
            const curveOffset = Math.round(Math.sin((i / (perRow - 1)) * Math.PI) * 7);
            const y = row === 'upper' ? (44 + curveOffset) : (152 - curveOffset);
            const h = isMolar ? 44 : 48;
            list.push({
              id: `${row}_${i}`,
              row,
              zone,
              isMolar,
              x,
              y,
              w: toothW,
              h,
              cx: x + toothW / 2,
              cy: y + h / 2,
              dirt: 1.0,
              hasGerm: false,
              germAlive: false,
              crumbSeed: (i * 37 + (row === 'upper' ? 11 : 23)) % 100
            });
          }
        });

        // Assign cavity germs to random teeth
        const shuffled = App.shuffle(list);
        for (let k = 0; k < Math.min(cfg.germCount, shuffled.length); k++) {
          shuffled[k].hasGerm = true;
          shuffled[k].germAlive = true;
        }
        return list;
      }

      function getZoneLabel(z) {
        if (z === 'upper') return '上排門牙';
        if (z === 'lower') return '下排門牙';
        return '後面大臼齒';
      }

      function isToothAllowedNow(t) {
        if (!BRUSH_LEVELS[level].guidedZones) return true;
        return t.zone === activeZone;
      }

      function getCleanPercent() {
        if (!teeth.length) return 0;
        const cleanSum = teeth.reduce((acc, t) => acc + (1 - t.dirt), 0);
        return Math.round((cleanSum / teeth.length) * 100);
      }

      function startRound(shouldSpeak = true) {
        if (rinseTimer) { clearTimeout(rinseTimer); rinseTimer = null; }
        if (squeezeTimer) { clearTimeout(squeezeTimer); squeezeTimer = null; }
        isSqueezing = false;
        friend = App.pickRandom(BRUSH_FRIENDS);
        phase = 'paste';
        activeZone = 'upper';
        teeth = buildTeeth();
        pointerDown = false;
        lastPt = null;
        render(shouldSpeak);
      }

      function render(shouldSpeak = false) {
        const cfg = BRUSH_LEVELS[level];
        const initPrompt = `${friend.name}剛吃完${friend.snack}，先點「擠牙膏」幫牠刷牙吧！`;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">${friend.emoji}</div>
            <div class="speech-bubble">
              <p id="br-prompt">${initPrompt}</p>
              <div class="speech-actions">
                <button id="br-speak" class="mini-pill" type="button">🔈 再聽一次</button>
                <span class="mini-pill" id="br-zone-pill">${cfg.guidedZones ? '🎯 第 1 步：先刷上排牙齒' : `🪥 ${cfg.label}`}</span>
              </div>
            </div>
          </div>

          <div class="br-steps">
            <span class="br-step active" data-step="paste">1. 擠牙膏</span>
            <span class="br-step" data-step="scrub">2. 刷刷牙</span>
            <span class="br-step" data-step="rinse">3. 漱漱口</span>
          </div>

          <div class="br-progress-row">
            <span>✨ 牙齒乾淨度</span>
            <div class="br-progress-bar"><div class="br-progress-fill" id="br-progress-fill" style="width:0%"></div></div>
            <strong id="br-progress-pct">0%</strong>
          </div>

          <div class="br-stage" id="br-stage">
            <svg class="br-mouth-svg" id="br-svg" viewBox="0 0 360 250" role="img" aria-label="${friend.name}的嘴巴與牙齒">
              <!-- Outer lips -->
              <rect x="10" y="12" width="340" height="226" rx="108" fill="#FF8FA3" stroke="#D95D76" stroke-width="5"/>
              <!-- Inner mouth cavity -->
              <rect x="24" y="28" width="312" height="194" rx="92" fill="#8C263B"/>
              <!-- Cute tongue -->
              <ellipse cx="180" cy="206" rx="84" ry="30" fill="#FF6B8B" opacity="0.88"/>
              <!-- Upper & Lower gums -->
              <path d="M 28 60 Q 180 28 332 60 L 332 38 Q 180 18 28 38 Z" fill="#FFB3C1"/>
              <path d="M 28 190 Q 180 222 332 190 L 332 212 Q 180 232 28 212 Z" fill="#FFB3C1"/>
              <!-- Teeth Layer -->
              <g id="br-teeth-layer"></g>
              <!-- Foam / Rinse overlay -->
              <g id="br-foam-layer"></g>
            </svg>
            <div class="br-paste-overlay" id="br-paste-overlay" role="button" tabindex="0" aria-label="點一下擠牙膏">
              <svg class="br-paste-svg" viewBox="0 0 320 190" aria-hidden="true">
                <!-- Toothbrush handle & head -->
                <g class="br-big-brush">
                  <rect x="34" y="132" width="236" height="24" rx="12" fill="#4FA8FF" stroke="#2575C7" stroke-width="3"/>
                  <rect x="174" y="138" width="76" height="12" rx="6" fill="#A6D4FF" opacity="0.7"/>
                  <!-- Bristles -->
                  <rect x="44" y="102" width="76" height="32" rx="8" fill="#FFFFFF" stroke="#C8D6E5" stroke-width="2.5"/>
                  <line x1="58" y1="104" x2="58" y2="132" stroke="#D9E2EC" stroke-width="2"/>
                  <line x1="72" y1="104" x2="72" y2="132" stroke="#D9E2EC" stroke-width="2"/>
                  <line x1="86" y1="104" x2="86" y2="132" stroke="#D9E2EC" stroke-width="2"/>
                  <line x1="100" y1="104" x2="100" y2="132" stroke="#D9E2EC" stroke-width="2"/>
                </g>
                <!-- Squeezed toothpaste ribbon on bristles -->
                <g class="br-paste-ribbon-group" id="br-paste-ribbon-group">
                  <path id="br-paste-ribbon" d="M 116 98 Q 102 82 88 94 Q 74 106 60 92 Q 50 84 44 96" fill="none" stroke="${paste.color}" stroke-width="15" stroke-linecap="round"/>
                  <path d="M 112 95 Q 100 84 88 93 Q 74 102 62 91 Q 53 85 48 93" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" opacity="0.65"/>
                  <text x="82" y="72" text-anchor="middle" font-size="22" class="br-paste-sparkle">✨</text>
                </g>
                <!-- Toothpaste tube tilted toward bristles -->
                <g class="br-tube-group" id="br-tube-group">
                  <g transform="translate(196, 56) rotate(-28)">
                    <!-- Tube crimp tail -->
                    <rect x="48" y="-22" width="16" height="44" rx="4" fill="#FFFFFF" stroke="#B8C4D0" stroke-width="2.5"/>
                    <!-- Tube body -->
                    <path id="br-tube-body" d="M -36 -16 L 50 -22 L 50 22 L -36 16 Z" fill="${paste.color}" stroke="#3A2E2A" stroke-width="3" stroke-linejoin="round"/>
                    <!-- White label stripe -->
                    <rect x="-12" y="-12" width="44" height="24" rx="8" fill="#FFFFFF" opacity="0.92"/>
                    <text id="br-tube-emoji" x="10" y="6" text-anchor="middle" font-size="18">${paste.emoji}</text>
                    <!-- Nozzle -->
                    <polygon points="-36,-10 -56,-5 -56,5 -36,10" fill="#FFFFFF" stroke="#3A2E2A" stroke-width="2.5" stroke-linejoin="round"/>
                  </g>
                </g>
              </svg>
              <div class="br-paste-hint" id="br-paste-hint">👆 點牙膏管或下方按鈕擠牙膏！</div>
            </div>
            <div class="br-water-wave hidden" id="br-water-wave" aria-hidden="true"></div>
            <div class="br-brush-cursor hidden" id="br-cursor" aria-hidden="true">
              <span class="br-brush-icon">🪥</span>
              <span class="br-paste-dot" id="br-paste-dot" style="background:${paste.color}"></span>
            </div>
          </div>

          <div class="br-controls" id="br-controls">
            <button id="br-squeeze-btn" class="action-btn btn-primary btn-large" type="button">
              ${paste.emoji} 擠上${paste.name}！
            </button>
            <button id="br-rinse-btn" class="action-btn btn-primary btn-large hidden" type="button">
              🥛 咕嚕咕嚕漱口！
            </button>
          </div>

          <div class="feedback-banner info" id="br-feedback">${cfg.desc}</div>
        `;

        const stageEl = body.querySelector('#br-stage');
        const svgEl = body.querySelector('#br-svg');
        const teethLayer = body.querySelector('#br-teeth-layer');
        const foamLayer = body.querySelector('#br-foam-layer');
        const cursorEl = body.querySelector('#br-cursor');
        const pasteOverlay = body.querySelector('#br-paste-overlay');
        const tubeGroup = body.querySelector('#br-tube-group');
        const ribbonGroup = body.querySelector('#br-paste-ribbon-group');
        const pasteHint = body.querySelector('#br-paste-hint');
        const waterWave = body.querySelector('#br-water-wave');
        const promptEl = body.querySelector('#br-prompt');
        const zonePill = body.querySelector('#br-zone-pill');
        const progressFill = body.querySelector('#br-progress-fill');
        const progressPct = body.querySelector('#br-progress-pct');
        const squeezeBtn = body.querySelector('#br-squeeze-btn');
        const rinseBtn = body.querySelector('#br-rinse-btn');
        const feedbackEl = body.querySelector('#br-feedback');

        function updateStepPills() {
          body.querySelectorAll('.br-step').forEach((s) => {
            const st = s.dataset.step;
            s.classList.toggle('active', st === phase);
            const done = (phase === 'scrub' && st === 'paste')
              || (phase === 'rinse' && (st === 'paste' || st === 'scrub'))
              || phase === 'done';
            s.classList.toggle('done', done);
          });
        }

        function renderTeethSvg() {
          const ns = 'http://www.w3.org/2000/svg';
          teethLayer.innerHTML = '';
          teeth.forEach((t) => {
            const g = document.createElementNS(ns, 'g');
            const isZoneTarget = phase === 'scrub' && cfg.guidedZones && t.zone === activeZone && t.dirt > 0.02;
            const rTop = t.row === 'upper' ? 6 : 12;
            const rBot = t.row === 'upper' ? 12 : 6;

            // Tooth base shape (smoothly transitions from yellowish to bright white!)
            const rCol = Math.round(255);
            const gCol = Math.round(255 - t.dirt * 18);
            const bCol = Math.round(255 - t.dirt * 78);
            const toothFill = `rgb(${rCol},${gCol},${bCol})`;

            const rect = document.createElementNS(ns, 'rect');
            rect.setAttribute('x', t.x.toFixed(1));
            rect.setAttribute('y', t.y.toFixed(1));
            rect.setAttribute('width', t.w.toFixed(1));
            rect.setAttribute('height', t.h.toFixed(1));
            rect.setAttribute('rx', Math.max(rTop, rBot));
            rect.setAttribute('fill', toothFill);
            rect.setAttribute('stroke', isZoneTarget ? '#FFD166' : '#D9CEC3');
            rect.setAttribute('stroke-width', isZoneTarget ? '3.5' : '2');
            g.appendChild(rect);

            // Stain & snack crumbs proportional to dirt
            if (t.dirt > 0.06) {
              const stain = document.createElementNS(ns, 'ellipse');
              stain.setAttribute('cx', (t.cx + ((t.crumbSeed % 7) - 3)).toFixed(1));
              stain.setAttribute('cy', (t.cy + (t.row === 'upper' ? 5 : -5)).toFixed(1));
              stain.setAttribute('rx', (t.w * 0.28 * t.dirt + 2).toFixed(1));
              stain.setAttribute('ry', (t.h * 0.19 * t.dirt + 2).toFixed(1));
              stain.setAttribute('fill', friend.stainColor);
              stain.setAttribute('opacity', Math.min(0.82, t.dirt * 0.82).toFixed(2));
              g.appendChild(stain);

              if (t.dirt > 0.35) {
                const crumb = document.createElementNS(ns, 'circle');
                crumb.setAttribute('cx', (t.cx - t.w * 0.18).toFixed(1));
                crumb.setAttribute('cy', (t.cy - (t.row === 'upper' ? 6 : -6)).toFixed(1));
                crumb.setAttribute('r', (3.2 * t.dirt).toFixed(1));
                crumb.setAttribute('fill', friend.stainColor);
                crumb.setAttribute('opacity', (t.dirt * 0.9).toFixed(2));
                g.appendChild(crumb);
              }
            }

            // Cavity germ!
            if (t.germAlive && t.dirt > 0.15) {
              const germ = document.createElementNS(ns, 'text');
              germ.setAttribute('x', t.cx.toFixed(1));
              germ.setAttribute('y', (t.cy + 7).toFixed(1));
              germ.setAttribute('text-anchor', 'middle');
              germ.setAttribute('font-size', Math.round(14 + t.dirt * 7));
              germ.setAttribute('class', 'br-germ');
              germ.textContent = '🦠';
              g.appendChild(germ);
            }

            // Sparkle once clean!
            if (t.dirt <= 0.02) {
              const sp = document.createElementNS(ns, 'text');
              sp.setAttribute('x', t.cx.toFixed(1));
              sp.setAttribute('y', (t.cy + 6).toFixed(1));
              sp.setAttribute('text-anchor', 'middle');
              sp.setAttribute('font-size', '15');
              sp.textContent = '✨';
              g.appendChild(sp);
            }

            teethLayer.appendChild(g);
          });
        }

        function spawnBubble(svgX, svgY) {
          const ns = 'http://www.w3.org/2000/svg';
          const c = document.createElementNS(ns, 'circle');
          c.setAttribute('cx', (svgX + (Math.random() - 0.5) * 18).toFixed(1));
          c.setAttribute('cy', (svgY + (Math.random() - 0.5) * 18).toFixed(1));
          c.setAttribute('r', (4 + Math.random() * 6).toFixed(1));
          c.setAttribute('fill', paste.bubble);
          c.setAttribute('stroke', paste.color);
          c.setAttribute('stroke-width', '1.4');
          c.setAttribute('opacity', '0.92');
          foamLayer.appendChild(c);
          // Cap foam bubbles so SVG stays light & smooth
          while (foamLayer.childNodes.length > 42) {
            foamLayer.removeChild(foamLayer.firstChild);
          }
        }

        function updateProgress() {
          const pct = getCleanPercent();
          progressFill.style.width = `${pct}%`;
          progressPct.textContent = `${pct}%`;

          if (cfg.guidedZones && phase === 'scrub') {
            const zoneRemaining = teeth.some((t) => t.zone === activeZone && t.dirt > 0.02);
            if (!zoneRemaining) {
              if (activeZone === 'upper') {
                activeZone = 'lower';
                App.sfx.pop(860);
                zonePill.textContent = '🎯 第 2 步：換刷下排牙齒！';
                promptEl.textContent = '上排好亮！現在換刷「下排發亮框框」的牙齒吧！';
                App.speak('上排好乾淨！換刷下排牙齒囉！');
              } else if (activeZone === 'lower') {
                activeZone = 'molar';
                App.sfx.pop(920);
                zonePill.textContent = '🎯 第 3 步：別忘了後面大臼齒！';
                promptEl.textContent = '最後一步！刷乾淨左右兩邊的「後面大臼齒」吧！';
                App.speak('很棒！最後刷乾淨左右兩邊的大臼齒！');
              }
            }
          }

          const allClean = teeth.every((t) => t.dirt <= 0.02);
          if (allClean && phase === 'scrub') {
            phase = 'rinse';
            pointerDown = false;
            cursorEl.classList.add('hidden');
            rinseBtn.classList.remove('hidden');
            updateStepPills();
            zonePill.textContent = '✨ 全部刷乾淨囉！';
            promptEl.textContent = '牙齒都刷乾淨了！點「🥛 咕嚕咕嚕漱口」把泡泡沖掉吧！';
            feedbackEl.textContent = '滿滿都是香香的泡泡！快按漱口杯沖乾淨吧！';
            feedbackEl.className = 'feedback-banner ok';
            App.sfx.success();
            App.speak('牙齒全部刷乾淨了！快按漱口杯咕嚕咕嚕漱口吧！');
          }
        }

        function clientToSvg(clientX, clientY) {
          const rect = svgEl.getBoundingClientRect();
          const sx = ((clientX - rect.left) / rect.width) * 360;
          const sy = ((clientY - rect.top) / rect.height) * 250;
          return { sx, sy, lx: clientX - rect.left, ly: clientY - rect.top };
        }

        function scrubAt(clientX, clientY, dist) {
          if (phase !== 'scrub') return;
          const { sx, sy, lx, ly } = clientToSvg(clientX, clientY);
          cursorEl.classList.remove('hidden');
          cursorEl.style.left = `${lx}px`;
          cursorEl.style.top = `${ly}px`;

          const hitPad = level === 'easy' ? 20 : 14;
          let touchedAny = false;
          let touchedWrongZone = false;
          const stepClean = Math.min(0.28, (dist / 85) / cfg.scrubNeeded);

          teeth.forEach((t) => {
            if (t.dirt <= 0.02) return;
            if (sx >= t.x - hitPad && sx <= t.x + t.w + hitPad && sy >= t.y - hitPad && sy <= t.y + t.h + hitPad) {
              if (!isToothAllowedNow(t)) {
                touchedWrongZone = true;
                return;
              }
              touchedAny = true;
              const prevDirt = t.dirt;
              t.dirt = Math.max(0, t.dirt - Math.max(0.06, stepClean));
              if (t.germAlive && t.dirt <= 0.18) {
                t.germAlive = false;
                App.sfx.pop(880);
              }
              if (prevDirt > 0.02 && t.dirt <= 0.02) {
                App.sfx.pop(980);
              }
            }
          });

          if (touchedAny) {
            playScrubSfx();
            spawnBubble(sx, sy);
            renderTeethSvg();
            updateProgress();
          } else if (touchedWrongZone) {
            feedbackEl.textContent = `先刷亮亮黃色框框的「${getZoneLabel(activeZone)}」喔！`;
            feedbackEl.className = 'feedback-banner info';
          }
        }

        // Pointer scrubbing
        stageEl.addEventListener('pointerdown', (e) => {
          if (phase !== 'scrub') return;
          e.preventDefault();
          pointerDown = true;
          lastPt = { x: e.clientX, y: e.clientY };
          if (stageEl.setPointerCapture) {
            try { stageEl.setPointerCapture(e.pointerId); } catch {}
          }
          scrubAt(e.clientX, e.clientY, 18);
        });
        stageEl.addEventListener('pointermove', (e) => {
          if (!pointerDown || phase !== 'scrub') return;
          e.preventDefault();
          const dist = lastPt ? Math.hypot(e.clientX - lastPt.x, e.clientY - lastPt.y) : 12;
          lastPt = { x: e.clientX, y: e.clientY };
          if (dist >= 4) scrubAt(e.clientX, e.clientY, dist);
        });
        const stopScrub = () => {
          pointerDown = false;
          lastPt = null;
        };
        stageEl.addEventListener('pointerup', stopScrub);
        stageEl.addEventListener('pointercancel', stopScrub);

        // Step 1: Squeeze toothpaste (visible tube -> ribbon onto bristles animation!)
        function triggerSqueeze() {
          if (phase !== 'paste' || isSqueezing) return;
          isSqueezing = true;
          squeezeBtn.disabled = true;
          App.sfx.pop(600);
          setTimeout(() => App.sfx.pop(860), 180);

          if (tubeGroup) tubeGroup.classList.add('squeezing');
          if (ribbonGroup) ribbonGroup.classList.add('extruded');
          if (pasteHint) pasteHint.textContent = `✨ 擠好香香的${paste.name}囉！`;
          feedbackEl.textContent = `擠好${paste.name}了！準備開始刷牙囉！`;
          feedbackEl.className = 'feedback-banner ok';

          squeezeTimer = setTimeout(() => {
            squeezeTimer = null;
            isSqueezing = false;
            phase = 'scrub';
            if (pasteOverlay) pasteOverlay.classList.add('hidden');
            squeezeBtn.classList.add('hidden');
            squeezeBtn.disabled = false;
            updateStepPills();
            renderTeethSvg();
            const scrubMsg = cfg.guidedZones
              ? `牙膏擠好了！用手指先來回刷「黃色框框的上排牙齒」吧！`
              : `牙膏擠好了！用手指在牙齒上來回滑動，刷出泡泡消滅髒汙吧！`;
            promptEl.textContent = scrubMsg;
            feedbackEl.textContent = '👆 手指壓著牙齒左右來回刷刷刷！';
            feedbackEl.className = 'feedback-banner info';
            App.speak(scrubMsg);
          }, 900);
        }

        squeezeBtn.addEventListener('click', triggerSqueeze);
        if (pasteOverlay) {
          pasteOverlay.addEventListener('click', triggerSqueeze);
          pasteOverlay.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerSqueeze();
            }
          });
        }

        // Step 3: Rinse
        rinseBtn.addEventListener('click', () => {
          if (phase !== 'rinse') return;
          phase = 'done';
          rinseBtn.classList.add('hidden');
          updateStepPills();
          playRinseSfx();
          waterWave.classList.remove('hidden');
          waterWave.classList.add('rinsing');

          rinseTimer = setTimeout(() => {
            rinseTimer = null;
            foamLayer.innerHTML = '';
            waterWave.classList.remove('rinsing');
            waterWave.classList.add('hidden');
            App.showCelebration({
              emoji: `${friend.emoji}✨`,
              title: '刷牙小超人！',
              equation: `🦷 ${friend.name}的牙齒亮晶晶！`,
              message: '早晚記得像這樣把每顆牙齒都刷乾淨，蛀牙怪獸就不敢來囉！',
              stars: cfg.stars,
              speakText: `太棒了！${friend.name}的牙齒變得亮晶晶！你真是刷牙小超人！`,
              onNext: () => startRound(true)
            });
          }, 720);
        });

        body.querySelector('#br-speak').addEventListener('click', () => {
          App.speak(promptEl.textContent, 'zh-TW', true);
        });

        updateStepPills();
        renderTeethSvg();
        if (shouldSpeak) App.speak(initPrompt);
      }

      container.querySelectorAll('#br-paste-tabs .mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          const picked = PASTES.find((p) => p.id === tab.dataset.paste);
          if (!picked) return;
          paste = picked;
          container.querySelectorAll('#br-paste-tabs .mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          App.sfx.pop(740);
          const dot = body.querySelector('#br-paste-dot');
          if (dot) dot.style.background = paste.color;
          const tubeBody = body.querySelector('#br-tube-body');
          if (tubeBody) tubeBody.setAttribute('fill', paste.color);
          const tubeEmoji = body.querySelector('#br-tube-emoji');
          if (tubeEmoji) tubeEmoji.textContent = paste.emoji;
          const ribbon = body.querySelector('#br-paste-ribbon');
          if (ribbon) ribbon.setAttribute('stroke', paste.color);
          const sq = body.querySelector('#br-squeeze-btn');
          if (sq) sq.textContent = `${paste.emoji} 擠上${paste.name}！`;
        });
      });

      container.querySelectorAll('#br-level-toggle .level-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          level = btn.dataset.level;
          container.querySelectorAll('#br-level-toggle .level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          startRound(true);
        });
      });

      startRound(autoSpeak);
      return () => {
        if (rinseTimer) clearTimeout(rinseTimer);
        if (squeezeTimer) clearTimeout(squeezeTimer);
      };
    }
  });

  // ==================== 22. 書包／房間收一收 (tidyup) ====================
  const BAG_SCENARIOS = [
    {
      id: 'school',
      title: '準備去上學囉！',
      emoji: '🏫',
      bagEmoji: '🎒',
      bagName: '小書包',
      needed: [
        { emoji: '🧴', name: '水壺' },
        { emoji: '🧻', name: '衛生紙' },
        { emoji: '📖', name: '繪本' },
        { emoji: '✏️', name: '鉛筆盒' },
        { emoji: '🧣', name: '小手帕' }
      ],
      distractors: [
        { emoji: '🍳', name: '平底鍋', why: '平底鍋是廚房煮菜用的，不用帶去上學喔！' },
        { emoji: '🛏️', name: '大枕頭', why: '大枕頭放在床上睡覺就好喔！' },
        { emoji: '🪴', name: '盆栽', why: '盆栽留在陽台曬太陽就好囉！' },
        { emoji: '🛁', name: '浴缸', why: '浴缸太大了，不能放進書包啦！' }
      ]
    },
    {
      id: 'rain',
      title: '下雨天要出門！',
      emoji: '🌧️',
      bagEmoji: '🎒',
      bagName: '雨天外出包',
      needed: [
        { emoji: '☂️', name: '雨傘' },
        { emoji: '🧥', name: '雨衣' },
        { emoji: '🥾', name: '雨鞋' },
        { emoji: '🧺', name: '小毛巾' },
        { emoji: '🧻', name: '面紙' }
      ],
      distractors: [
        { emoji: '🕶️', name: '太陽眼鏡', why: '下雨天沒有大太陽，不用戴太陽眼鏡喔！' },
        { emoji: '🛟', name: '游泳圈', why: '下雨天不是去海邊游泳喔！' },
        { emoji: '🍦', name: '冰淇淋', why: '冰淇淋放進包包會融化喔！' },
        { emoji: '🪁', name: '風箏', why: '下雨天不能去放風箏喔！' }
      ]
    },
    {
      id: 'picnic',
      title: '去公園野餐囉！',
      emoji: '🌳',
      bagEmoji: '🧺',
      bagName: '野餐籃',
      needed: [
        { emoji: '💧', name: '水壺' },
        { emoji: '🥪', name: '三明治' },
        { emoji: '🍎', name: '水果' },
        { emoji: '🧢', name: '遮陽帽' },
        { emoji: '🧻', name: '濕紙巾' }
      ],
      distractors: [
        { emoji: '⏰', name: '大鬧鐘', why: '去公園野餐不用帶大鬧鐘喔！' },
        { emoji: '🧹', name: '掃把', why: '掃把留在家裡打掃就好！' },
        { emoji: '🪥', name: '牙刷', why: '牙刷放在浴室裡就好囉！' },
        { emoji: '🛋️', name: '沙發', why: '沙發太重了，公園坐草地就好！' }
      ]
    },
    {
      id: 'swim',
      title: '去游泳池玩水！',
      emoji: '🏊',
      bagEmoji: '🎒',
      bagName: '游泳袋',
      needed: [
        { emoji: '🩱', name: '泳衣' },
        { emoji: '🥽', name: '蛙鏡' },
        { emoji: '🛟', name: '游泳圈' },
        { emoji: '🛁', name: '大浴巾' },
        { emoji: '🧴', name: '水壺' }
      ],
      distractors: [
        { emoji: '🧶', name: '毛線帽', why: '毛線帽是冬天戴的，游泳戴泳帽才對喔！' },
        { emoji: '📓', name: '作業本', why: '作業本碰到水會濕掉喔！' },
        { emoji: '🧸', name: '絨毛熊', why: '絨毛熊泡水會濕答答的，留在家裡等你！' },
        { emoji: '🧱', name: '積木盒', why: '積木留在家裡玩就好囉！' }
      ]
    }
  ];

  const ROOM_ZONES = [
    { id: 'toys', emoji: '🧸', name: '玩具箱', cls: 'zone-toys' },
    { id: 'books', emoji: '📚', name: '小書架', cls: 'zone-books' },
    { id: 'laundry', emoji: '🧺', name: '髒衣籃', cls: 'zone-laundry' },
    { id: 'trash', emoji: '🗑️', name: '垃圾桶', cls: 'zone-trash' }
  ];

  const ROOM_ITEMS = [
    { emoji: '🚗', name: '小汽車', zone: 'toys', tip: '玩具玩完要放回玩具箱才不會踩到喔！' },
    { emoji: '🧸', name: '小熊娃娃', zone: 'toys', tip: '小熊娃娃住在玩具箱裡！' },
    { emoji: '🧱', name: '積木', zone: 'toys', tip: '積木收進玩具箱最整齊！' },
    { emoji: '⚽', name: '小足球', zone: 'toys', tip: '球類玩具放回玩具箱！' },
    { emoji: '📖', name: '故事書', zone: 'books', tip: '故事書整齊排在書架上！' },
    { emoji: '🖍️', name: '畫冊蠟筆', zone: 'books', tip: '畫冊和文具收在書架區！' },
    { emoji: '📓', name: '貼紙本', zone: 'books', tip: '本子類收在書架上最好找！' },
    { emoji: '🧦', name: '髒襪子', zone: 'laundry', tip: '穿過的髒襪子要放進髒衣籃洗香香！' },
    { emoji: '👕', name: '流汗上衣', zone: 'laundry', tip: '流汗的衣服要放進髒衣籃！' },
    { emoji: '🩳', name: '換下的短褲', zone: 'laundry', tip: '換下來的褲子放進髒衣籃！' },
    { emoji: '🍬', name: '糖果包裝紙', zone: 'trash', tip: '吃完的糖果紙要丟進垃圾桶！' },
    { emoji: '🧻', name: '揉成球的衛生紙', zone: 'trash', tip: '用過的衛生紙放進垃圾桶！' }
  ];

  App.registerGame('tidyup', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let mode = 'bag'; // 'bag' | 'room'
      let level = 'easy'; // 'easy' | 'medium' | 'hard'
      let lastScenarioId = null;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs" id="tu-mode-tabs">
            <button class="mode-tab active" data-mode="bag">🎒 出門收書包</button>
            <button class="mode-tab" data-mode="room">🏠 房間收一收</button>
          </div>
          <div class="level-toggle" id="tu-level-toggle">
            <button class="level-btn active" data-level="easy">⭐ 簡單</button>
            <button class="level-btn" data-level="medium">⭐⭐ 普通</button>
            <button class="level-btn" data-level="hard">⭐⭐⭐ 挑戰</button>
          </div>
        </div>
        <section class="panel-card" id="tu-body"></section>
      `;

      const body = container.querySelector('#tu-body');

      function startBagRound(shouldSpeak = true) {
        const pool = BAG_SCENARIOS.filter((s) => s.id !== lastScenarioId);
        const sc = App.pickRandom(pool.length ? pool : BAG_SCENARIOS);
        lastScenarioId = sc.id;

        const needCount = level === 'easy' ? 3 : level === 'medium' ? 4 : 5;
        const distCount = level === 'easy' ? 2 : level === 'medium' ? 3 : 4;
        const needItems = App.shuffle(sc.needed).slice(0, needCount).map((it) => ({ ...it, ok: true }));
        const distItems = App.shuffle(sc.distractors).slice(0, distCount).map((it) => ({ ...it, ok: false }));
        const allItems = App.shuffle([...needItems, ...distItems]);
        const packed = [];

        const prompt = `${sc.title}請找出 ${needCount} 樣需要帶的東西，放進「${sc.bagName}」裡吧！`;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">${sc.emoji}</div>
            <div class="speech-bubble">
              <p>${prompt}</p>
              <div class="speech-actions">
                <button id="tu-speak" class="mini-pill" type="button">🔈 再聽一次</button>
                <span class="mini-pill" id="tu-bag-count">已收 0 / ${needCount} 樣</span>
              </div>
            </div>
          </div>

          <div class="tu-bag-zone">
            <div class="tu-bag-header"><span>${sc.bagEmoji} ${sc.bagName}</span></div>
            <div class="tu-bag-slots" id="tu-bag-slots">
              ${Array.from({ length: needCount }).map(() => '<span class="tu-slot empty">？</span>').join('')}
            </div>
          </div>

          <div class="tu-items-grid" id="tu-items-grid"></div>
          <div class="feedback-banner" id="tu-feedback"></div>
        `;

        const slotsEl = body.querySelector('#tu-bag-slots');
        const gridEl = body.querySelector('#tu-items-grid');
        const countEl = body.querySelector('#tu-bag-count');
        const feedbackEl = body.querySelector('#tu-feedback');
        body.querySelector('#tu-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));

        function renderSlots() {
          slotsEl.innerHTML = '';
          for (let i = 0; i < needCount; i++) {
            const span = document.createElement('span');
            if (packed[i]) {
              span.className = 'tu-slot filled';
              span.innerHTML = `<span>${packed[i].emoji}</span><small>${packed[i].name}</small>`;
            } else {
              span.className = 'tu-slot empty';
              span.textContent = '？';
            }
            slotsEl.appendChild(span);
          }
          countEl.textContent = `已收 ${packed.length} / ${needCount} 樣`;
        }

        allItems.forEach((item) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tu-item-card';
          btn.innerHTML = `<span class="tu-item-emoji">${item.emoji}</span><span class="tu-item-name">${item.name}</span>`;
          btn.addEventListener('click', () => {
            if (btn.disabled) return;
            if (item.ok) {
              btn.disabled = true;
              btn.classList.add('packed');
              packed.push(item);
              App.sfx.pop(820);
              renderSlots();
              feedbackEl.textContent = `答對了！把「${item.name}」收進${sc.bagName}囉！`;
              feedbackEl.className = 'feedback-banner ok';

              if (packed.length >= needCount) {
                setTimeout(() => {
                  App.showCelebration({
                    emoji: `${sc.bagEmoji}🎉`,
                    title: '自理小達人！',
                    equation: `${sc.emoji} ${sc.title}`,
                    message: `所有必備物品都收進${sc.bagName}了，可以開心出發囉！`,
                    stars: level === 'hard' ? 2 : 1,
                    speakText: `太棒了！${sc.bagName}全部收好了，可以出發囉！`,
                    onNext: () => startBagRound(true)
                  });
                }, 320);
              }
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              setTimeout(() => btn.classList.remove('wrong'), 420);
              feedbackEl.textContent = item.why || `「${item.name}」現在不用帶喔，找找其他需要的東西吧！`;
              feedbackEl.className = 'feedback-banner warn';
              App.speak(feedbackEl.textContent);
            }
          });
          gridEl.appendChild(btn);
        });

        if (shouldSpeak) App.speak(prompt);
      }

      function startRoomRound(shouldSpeak = true) {
        const zoneCount = level === 'easy' ? 2 : level === 'medium' ? 3 : 4;
        const itemTotal = level === 'easy' ? 6 : level === 'medium' ? 8 : 10;
        const activeZones = ROOM_ZONES.slice(0, zoneCount);
        const zoneIds = new Set(activeZones.map((z) => z.id));
        const pool = App.shuffle(ROOM_ITEMS.filter((it) => zoneIds.has(it.zone)));
        const remaining = pool.slice(0, Math.min(itemTotal, pool.length));
        let selectedIdx = 0;

        function renderRoom(speakNow = false) {
          const cur = remaining[selectedIdx] || remaining[0];
          const prompt = `房間亂糟糟！點下面正確的收納區，幫「${cur.name}」回家吧！`;

          body.innerHTML = `
            <div class="customer-area">
              <div class="customer-avatar">🏠</div>
              <div class="speech-bubble">
                <p>${prompt}</p>
                <div class="speech-actions">
                  <button id="tu-speak" class="mini-pill" type="button">🔈 再聽一次</button>
                  <span class="mini-pill">剩下 ${remaining.length} 樣待收</span>
                </div>
              </div>
            </div>

            <div class="tu-room-focus">
              <div class="tu-focus-label">現在要收：</div>
              <div class="tu-focus-item">
                <span class="tu-focus-emoji">${cur.emoji}</span>
                <strong class="tu-focus-name">${cur.name}</strong>
              </div>
              <div class="tu-queue-strip" id="tu-queue-strip"></div>
            </div>

            <div class="tu-zones-grid cols-${zoneCount}" id="tu-zones-grid"></div>
            <div class="feedback-banner" id="tu-feedback"></div>
          `;

          const queueEl = body.querySelector('#tu-queue-strip');
          const zonesEl = body.querySelector('#tu-zones-grid');
          const feedbackEl = body.querySelector('#tu-feedback');
          body.querySelector('#tu-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));

          remaining.forEach((it, idx) => {
            const pill = document.createElement('button');
            pill.type = 'button';
            pill.className = `tu-queue-pill ${idx === selectedIdx ? 'active' : ''}`;
            pill.textContent = it.emoji;
            pill.title = it.name;
            pill.addEventListener('click', () => {
              selectedIdx = idx;
              App.sfx.pop(700);
              renderRoom(false);
            });
            queueEl.appendChild(pill);
          });

          activeZones.forEach((z) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `tu-zone-btn ${z.cls}`;
            btn.innerHTML = `<span class="tu-zone-emoji">${z.emoji}</span><span>${z.name}</span>`;
            btn.addEventListener('click', () => {
              if (z.id === cur.zone) {
                App.sfx.pop(860);
                remaining.splice(selectedIdx, 1);
                if (remaining.length === 0) {
                  App.showCelebration({
                    emoji: '🏠✨',
                    title: '房間變得好整齊！',
                    equation: '🧸 玩具書本通通回家囉！',
                    message: '物歸原位的好習慣最棒了，房間閃閃發亮！',
                    stars: level === 'hard' ? 2 : 1,
                    speakText: '太棒了！房間收得乾乾淨淨，東西都回家囉！',
                    onNext: () => startRoomRound(true)
                  });
                } else {
                  selectedIdx = Math.min(selectedIdx, remaining.length - 1);
                  renderRoom(false);
                  const fb = body.querySelector('#tu-feedback');
                  if (fb) {
                    fb.textContent = `好棒！${cur.tip}`;
                    fb.className = 'feedback-banner ok';
                  }
                }
              } else {
                App.sfx.nudge();
                feedbackEl.textContent = `「${cur.name}」不是放${z.name}喔，再想想它住哪裡！`;
                feedbackEl.className = 'feedback-banner warn';
                App.speak(feedbackEl.textContent);
              }
            });
            zonesEl.appendChild(btn);
          });

          if (speakNow) App.speak(prompt);
        }

        renderRoom(shouldSpeak);
      }

      function startRound(shouldSpeak = true) {
        if (mode === 'bag') startBagRound(shouldSpeak);
        else startRoomRound(shouldSpeak);
      }

      container.querySelectorAll('#tu-mode-tabs .mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          mode = tab.dataset.mode;
          container.querySelectorAll('#tu-mode-tabs .mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound(true);
        });
      });

      container.querySelectorAll('#tu-level-toggle .level-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          level = btn.dataset.level;
          container.querySelectorAll('#tu-level-toggle .level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          startRound(true);
        });
      });

      startRound(autoSpeak);
    }
  });

  // ==================== 20. 垃圾分類小幫手 (recycle) — 含 3 級難度 ====================
  const TRASH_ITEMS = [
    { name: '寶特瓶', emoji: '🧴', bin: 'recycle', tip: '寶特瓶洗乾淨要丟資源回收喔！' },
    { name: '廢報紙', emoji: '📰', bin: 'recycle', tip: '紙類可以回收再做成新紙！' },
    { name: '鋁罐飲料', emoji: '🥫', bin: 'recycle', tip: '金屬鐵鋁罐屬於資源回收！' },
    { name: '紙箱', emoji: '📦', bin: 'recycle', tip: '紙箱壓扁後要丟資源回收！' },
    { name: '玻璃瓶', emoji: '🍾', bin: 'recycle', tip: '玻璃瓶沖乾淨要放資源回收！' },
    { name: '香蕉皮', emoji: '🍌', bin: 'compost', tip: '果皮可以做成肥料，要丟廚餘桶！' },
    { name: '蘋果核', emoji: '🍎', bin: 'compost', tip: '吃剩的水果皮核屬於廚餘喔！' },
    { name: '西瓜皮', emoji: '🍉', bin: 'compost', tip: '西瓜皮是果皮，要丟廚餘！' },
    { name: '菜葉', emoji: '🥬', bin: 'compost', tip: '蔬菜葉子屬於廚餘回收！' },
    { name: '用過的衛生紙', emoji: '🧻', bin: 'trash', tip: '髒掉的衛生紙不能回收，要丟一般垃圾！' },
    { name: '破掉的氣球', emoji: '🎈', bin: 'trash', tip: '橡膠氣球屬於一般垃圾！' },
    { name: '髒掉的塑膠袋', emoji: '🛍️', bin: 'trash', tip: '油膩髒掉的袋子要丟一般垃圾！' },
    { name: '用完的電池', emoji: '🔋', bin: 'battery', tip: '廢電池含有化學物質，一定要交給電池回收！' },
    { name: '壞掉的充電池', emoji: '🪫', bin: 'battery', tip: '廢電池不能丟一般垃圾，要放電池回收！' }
  ];

  const BINS = [
    { id: 'recycle', cls: 'bin-recycle', emoji: '♻️', label: '資源回收' },
    { id: 'trash', cls: 'bin-trash', emoji: '🗑️', label: '一般垃圾' },
    { id: 'compost', cls: 'bin-compost', emoji: '🍏', label: '廚餘桶' },
    { id: 'battery', cls: 'bin-battery', emoji: '🔋', label: '電池回收' }
  ];

  App.registerGame('recycle', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let level = 'medium'; // easy(2 bins) | medium(3 bins) | hard(4 bins)
      let lastItemName = null;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="level-toggle" id="rc-level-toggle">
            <button class="level-btn" data-level="easy">⭐ 簡單（2 桶）</button>
            <button class="level-btn active" data-level="medium">⭐⭐ 普通（3 桶）</button>
            <button class="level-btn" data-level="hard">⭐⭐⭐ 挑戰（4 桶）</button>
          </div>
        </div>
        <section class="panel-card" id="rc-body"></section>
      `;

      const body = container.querySelector('#rc-body');

      function startRound(shouldSpeak = true) {
        const binCount = level === 'easy' ? 2 : level === 'medium' ? 3 : 4;
        const activeBins = BINS.slice(0, binCount);
        const allowedBinIds = new Set(activeBins.map((b) => b.id));
        const pool = TRASH_ITEMS.filter((it) => allowedBinIds.has(it.bin) && it.name !== lastItemName);
        const item = App.pickRandom(pool.length ? pool : TRASH_ITEMS.filter((it) => allowedBinIds.has(it.bin)));
        lastItemName = item.name;

        const prompt = `「${item.name}」應該要丟進哪一個桶子呢？`;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🌍</div>
            <div class="speech-bubble">
              <p>${prompt}</p>
              <div class="speech-actions">
                <button id="rc-speak" class="mini-pill" type="button">🔈 再聽一次</button>
              </div>
            </div>
          </div>

          <div class="pinyin-target-card">
            <div class="pinyin-pic">${item.emoji}</div>
            <div class="pinyin-word-big">${item.name}</div>
          </div>

          <div class="recycle-bins" id="rc-bins"></div>
          <div class="feedback-banner" id="rc-feedback"></div>
        `;

        const feedback = body.querySelector('#rc-feedback');
        body.querySelector('#rc-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));

        activeBins.forEach((b) => {
          const btn = document.createElement('button');
          btn.className = `recycle-bin-btn ${b.cls}`;
          btn.type = 'button';
          btn.innerHTML = `<span style="font-size:2rem;">${b.emoji}</span><span>${b.label}</span>`;
          btn.addEventListener('click', () => {
            if (b.id === item.bin) {
              App.showCelebration({
                emoji: '🌍🎉',
                title: '環保小尖兵！',
                equation: `${item.emoji} ${item.name} → ${b.emoji} ${b.label}`,
                message: item.tip,
                stars: level === 'hard' ? 2 : 1,
                speakText: `答對了！${item.tip}`,
                onNext: () => startRound(true)
              });
            } else {
              App.sfx.nudge();
              feedback.textContent = `不是${b.label}喔！再想想看「${item.name}」該丟哪裡～`;
              feedback.className = 'feedback-banner warn';
            }
          });
          body.querySelector('#rc-bins').appendChild(btn);
        });

        if (shouldSpeak) App.speak(prompt);
      }

      container.querySelectorAll('#rc-level-toggle .level-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          level = btn.dataset.level;
          container.querySelectorAll('#rc-level-toggle .level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          startRound(true);
        });
      });

      startRound(autoSpeak);
    }
  });
})();
