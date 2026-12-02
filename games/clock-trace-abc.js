(() => {
  'use strict';

  const App = window.KidsApp;

  // ==================== GAME 7: 認識時鐘 (clock) ====================
  function renderClockSVG(hour, minute) {
    const hourAngle = ((hour % 12) + minute / 60) * 30;
    const minAngle = minute * 6;
    let nums = '';
    for (let i = 1; i <= 12; i++) {
      const rad = ((i * 30 - 90) * Math.PI) / 180;
      const x = 100 + Math.cos(rad) * 74;
      const y = 100 + Math.sin(rad) * 74 + 6;
      nums += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="#3A2E2A">${i}</text>`;
    }
    return `
      <svg class="clock-svg" viewBox="0 0 200 200" aria-label="時鐘 ${hour} 點 ${minute} 分">
        <circle cx="100" cy="100" r="94" fill="#FFFDF9" stroke="#FF8C42" stroke-width="8"/>
        <circle cx="100" cy="100" r="86" fill="none" stroke="#FFE0B2" stroke-width="2" stroke-dasharray="4 4"/>
        ${nums}
        <line x1="100" y1="100" x2="100" y2="54" stroke="#FF6B6B" stroke-width="8" stroke-linecap="round" transform="rotate(${hourAngle} 100 100)"/>
        <line x1="100" y1="100" x2="100" y2="34" stroke="#4D96FF" stroke-width="5.5" stroke-linecap="round" transform="rotate(${minAngle} 100 100)"/>
        <circle cx="100" cy="100" r="7" fill="#3A2E2A"/>
      </svg>
    `;
  }

  function formatTimeText(h, m) {
    return m === 0 ? `${h} 點整` : `${h} 點半`;
  }

  function formatDigital(h, m) {
    return `${h}:${m === 0 ? '00' : '30'}`;
  }

  App.registerGame('clock', {
    mount(container) {
      let mode = 'read'; // 'read' | 'set'
      let includeHalf = false;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="read">👀 看時鐘選時間</button>
            <button class="mode-tab" data-mode="set">🖐️ 動手撥時鐘</button>
          </div>
          <div class="level-toggle">
            <button class="level-btn active" data-half="0">整點</button>
            <button class="level-btn" data-half="1">整點＋半點</button>
          </div>
        </div>
        <section class="panel-card" id="clock-body"></section>
      `;

      const body = container.querySelector('#clock-body');

      function startRound(shouldSpeak = true) {
        const targetH = App.randInt(1, 12);
        const targetM = includeHalf ? App.pickRandom([0, 30]) : 0;

        if (mode === 'read') {
          const correctLabel = formatTimeText(targetH, targetM);
          const choices = [{ h: targetH, m: targetM }];
          while (choices.length < 4) {
            const h = App.randInt(1, 12);
            const m = includeHalf ? App.pickRandom([0, 30]) : 0;
            if (!choices.some((c) => c.h === h && c.m === m)) {
              choices.push({ h, m });
            }
          }
          const shuffled = App.shuffle(choices);

          body.innerHTML = `
            <div class="customer-area">
              <div class="customer-avatar">⏰</div>
              <div class="speech-bubble">
                <p>紅色短針指著幾點？現在是幾點鐘呢？</p>
                <div class="speech-actions">
                  <button id="clk-speak" class="mini-pill">🔈 再聽一次</button>
                </div>
              </div>
            </div>
            <div class="clock-stage">${renderClockSVG(targetH, targetM)}</div>
            <div class="quiz-choices" id="clk-choices"></div>
            <div class="feedback-banner" id="clk-feedback"></div>
          `;

          const feedback = body.querySelector('#clk-feedback');
          body.querySelector('#clk-speak').addEventListener('click', () => {
            App.speak('紅色短針指著幾點？現在是幾點鐘呢？', 'zh-TW', true);
          });

          shuffled.forEach((opt) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-choice-btn';
            btn.style.fontSize = '1.45rem';
            btn.innerHTML = `<span>${formatTimeText(opt.h, opt.m)}</span><span style="font-size:0.9rem;color:#7A6B63;">${formatDigital(opt.h, opt.m)}</span>`;
            btn.addEventListener('click', () => {
              if (opt.h === targetH && opt.m === targetM) {
                btn.classList.add('correct');
                App.showCelebration({
                  emoji: '⏰🎉',
                  title: '看時鐘好厲害！',
                  equation: `${correctLabel}（${formatDigital(targetH, targetM)}）`,
                  message: '你已經會看時間囉！',
                  speakText: `答對了！現在是${correctLabel}`,
                  onNext: () => startRound(true)
                });
              } else {
                App.sfx.nudge();
                btn.classList.add('wrong');
                feedback.textContent = '再看一次紅色的短針指在哪個數字喔！';
                feedback.className = 'feedback-banner warn';
                setTimeout(() => btn.classList.remove('wrong'), 420);
              }
            });
            body.querySelector('#clk-choices').appendChild(btn);
          });

          if (shouldSpeak) App.speak('現在是幾點鐘呢？');
        } else {
          // Set clock mode
          let curH = 12;
          let curM = 0;
          const targetLabel = formatTimeText(targetH, targetM);

          body.innerHTML = `
            <div class="customer-area">
              <div class="customer-avatar">🐻</div>
              <div class="speech-bubble">
                <p>請把時鐘撥到「<strong>${targetLabel}</strong>（${formatDigital(targetH, targetM)}）」喔！</p>
                <div class="speech-actions">
                  <button id="clk-speak" class="mini-pill">🔈 再聽一次</button>
                </div>
              </div>
            </div>
            <div class="clock-stage">
              <div id="clk-svg-wrap">${renderClockSVG(curH, curM)}</div>
              <div class="clock-digital-readout" id="clk-readout">${formatDigital(curH, curM)}</div>
              <div class="clock-controls">
                <button id="clk-h-minus" class="action-btn btn-secondary">⏪ 少 1 小時</button>
                <button id="clk-h-plus" class="action-btn btn-secondary">⏩ 多 1 小時</button>
                ${includeHalf ? '<button id="clk-m-toggle" class="action-btn btn-secondary">🔄 切換 整點 / 半點</button>' : ''}
              </div>
            </div>
            <div class="feedback-banner" id="clk-feedback"></div>
            <div class="action-buttons">
              <button id="clk-check" class="action-btn btn-primary">✨ 我撥好了！</button>
            </div>
          `;

          const svgWrap = body.querySelector('#clk-svg-wrap');
          const readout = body.querySelector('#clk-readout');
          const feedback = body.querySelector('#clk-feedback');

          function refreshClock() {
            svgWrap.innerHTML = renderClockSVG(curH, curM);
            readout.textContent = `${formatTimeText(curH, curM)}（${formatDigital(curH, curM)}）`;
          }

          body.querySelector('#clk-h-plus').addEventListener('click', () => {
            curH = curH === 12 ? 1 : curH + 1;
            App.sfx.pop(700);
            refreshClock();
          });
          body.querySelector('#clk-h-minus').addEventListener('click', () => {
            curH = curH === 1 ? 12 : curH - 1;
            App.sfx.pop(580);
            refreshClock();
          });
          const mBtn = body.querySelector('#clk-m-toggle');
          if (mBtn) {
            mBtn.addEventListener('click', () => {
              curM = curM === 0 ? 30 : 0;
              App.sfx.pop(820);
              refreshClock();
            });
          }
          body.querySelector('#clk-speak').addEventListener('click', () => {
            App.speak(`請把時鐘撥到，${targetLabel}`, 'zh-TW', true);
          });
          body.querySelector('#clk-check').addEventListener('click', () => {
            if (curH === targetH && curM === targetM) {
              App.showCelebration({
                emoji: '⏰🎉',
                title: '撥對時間囉！',
                equation: `${targetLabel}（${formatDigital(targetH, targetM)}）`,
                message: '你是超準時的守時小管家！',
                speakText: `太棒了！撥對了，${targetLabel}`,
                onNext: () => startRound(true)
              });
            } else {
              App.sfx.nudge();
              feedback.textContent = `現在是 ${formatTimeText(curH, curM)}，目標是 ${targetLabel}，再調一下喔！`;
              feedback.className = 'feedback-banner warn';
            }
          });

          refreshClock();
          if (shouldSpeak) App.speak(`請把時鐘撥到，${targetLabel}`);
        }
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          mode = tab.dataset.mode;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound(true);
        });
      });

      container.querySelectorAll('.level-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          includeHalf = btn.dataset.half === '1';
          container.querySelectorAll('.level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          startRound(true);
        });
      });

      startRound(false);
    }
  });

  // ==================== GAME 8: 手指描寫畫板 (trace) ====================
  const TRACE_SETS = {
    zhuyin: 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ'.split(''),
    numbers: '0123456789'.split(''),
    abc: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
  };

  const CRAYONS = ['#FF4D4F', '#FF8C42', '#52C41A', '#4D96FF', '#9254DE'];
  const STROKE_HINT_COLORS = ['#FF6B6B', '#13C2C2', '#722ED1', '#FA8C16'];

  function strokeLength(pts) {
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    return total;
  }

  function samplePointAt(pts, dist) {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0];
      const dy = pts[i][1] - pts[i - 1][1];
      const seg = Math.hypot(dx, dy) || 0.001;
      if (acc + seg >= dist) {
        const t = Math.max(0, Math.min(1, (dist - acc) / seg));
        return {
          x: pts[i - 1][0] + dx * t,
          y: pts[i - 1][1] + dy * t,
          angle: Math.atan2(dy, dx)
        };
      }
      acc += seg;
    }
    const last = pts[pts.length - 1];
    const prev = pts[Math.max(0, pts.length - 2)];
    return {
      x: last[0],
      y: last[1],
      angle: Math.atan2(last[1] - prev[1], last[0] - prev[0])
    };
  }

  function drawArrowHead(c, x, y, angle, color, size = 10) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(size * 0.75, 0);
    c.lineTo(-size * 0.65, -size * 0.58);
    c.lineTo(-size * 0.35, 0);
    c.lineTo(-size * 0.65, size * 0.58);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawStartBadge(c, x, y, num, color) {
    c.save();
    c.beginPath();
    c.arc(x, y, 12, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    c.lineWidth = 2.5;
    c.strokeStyle = '#FFFFFF';
    c.stroke();
    c.fillStyle = '#FFFFFF';
    c.font = '900 13px "Fredoka", "Noto Sans TC", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(num), x, y + 0.5);
    c.restore();
  }

  function drawStrokePathUpTo(c, pts, targetDist) {
    if (!pts.length) return;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0];
      const dy = pts[i][1] - pts[i - 1][1];
      const seg = Math.hypot(dx, dy) || 0.001;
      if (acc + seg >= targetDist) {
        const t = Math.max(0, Math.min(1, (targetDist - acc) / seg));
        c.lineTo(pts[i - 1][0] + dx * t, pts[i - 1][1] + dy * t);
        break;
      }
      c.lineTo(pts[i][0], pts[i][1]);
      acc += seg;
    }
    c.stroke();
  }

  App.registerGame('trace', {
    mount(container) {
      let setKey = 'zhuyin';
      let charIndex = 0;
      let strokeColor = CRAYONS[0];
      let strictness = 'easy'; // 'easy' (3-4 yrs) | 'standard' (5-7 yrs)
      let showStrokeHints = true;
      let hasDrawn = false;
      let demoRaf = null;
      let demoRunning = false;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-set="zhuyin">🗣️ 描寫 ㄅㄆㄇ</button>
            <button class="mode-tab" data-set="numbers">🔢 描寫 123</button>
            <button class="mode-tab" data-set="abc">🔤 描寫 ABC</button>
          </div>
          <div class="level-toggle">
            <button class="level-btn active" data-strict="easy">🐣 寬鬆</button>
            <button class="level-btn" data-strict="standard">📏 標準</button>
          </div>
        </div>
        <section class="panel-card">
          <div class="trace-wrap">
            <div class="trace-picker" id="trace-picker"></div>
            <div class="trace-tools-bar">
              <span class="trace-stroke-badge" id="trace-stroke-count">共 2 筆</span>
              <button id="trace-demo-btn" class="mini-pill" type="button">▶️ 看筆順示範</button>
              <button id="trace-hint-toggle" class="mini-pill active" type="button">🔢 筆順提示：開</button>
              <button id="trace-speak-btn" class="mini-pill" type="button">🔈 聽發音</button>
            </div>
            <div class="trace-canvas-box">
              <canvas id="trace-guide-canvas" class="trace-layer-canvas trace-guide-layer" width="320" height="320"></canvas>
              <canvas id="trace-canvas" class="trace-canvas trace-layer-canvas" width="320" height="320"></canvas>
              <canvas id="trace-demo-canvas" class="trace-layer-canvas trace-demo-layer" width="320" height="320"></canvas>
            </div>
            <div class="crayon-bar" id="crayon-bar"></div>
            <div class="feedback-banner" id="trace-feedback"></div>
            <div class="action-buttons">
              <button id="trace-clear" class="action-btn btn-secondary">🧹 擦掉重寫</button>
              <button id="trace-done" class="action-btn btn-primary">⭐ 我寫好了！</button>
            </div>
          </div>
        </section>
      `;

      const picker = container.querySelector('#trace-picker');
      const guideCanvas = container.querySelector('#trace-guide-canvas');
      const guideCtx = guideCanvas.getContext('2d');
      const canvas = container.querySelector('#trace-canvas');
      const ctx = canvas.getContext('2d');
      const demoCanvas = container.querySelector('#trace-demo-canvas');
      const demoCtx = demoCanvas.getContext('2d');
      const crayonBar = container.querySelector('#crayon-bar');
      const feedbackEl = container.querySelector('#trace-feedback');
      const strokeCountEl = container.querySelector('#trace-stroke-count');
      const demoBtn = container.querySelector('#trace-demo-btn');
      const hintToggleBtn = container.querySelector('#trace-hint-toggle');
      const speakBtn = container.querySelector('#trace-speak-btn');

      // Offscreen canvas recording ONLY the child's strokes for accurate glyph checking
      const userCanvas = document.createElement('canvas');
      userCanvas.width = 320;
      userCanvas.height = 320;
      const userCtx = userCanvas.getContext('2d');

      function getCurrentChar() {
        return TRACE_SETS[setKey][charIndex];
      }

      function getStrokes(ch) {
        return (App.TRACE_STROKES && App.TRACE_STROKES[ch]) || [];
      }

      function setTraceFeedback(msg, type = '') {
        feedbackEl.textContent = msg;
        feedbackEl.className = type ? `feedback-banner ${type}` : 'feedback-banner';
      }

      function stopDemo() {
        if (demoRaf) {
          cancelAnimationFrame(demoRaf);
          demoRaf = null;
        }
        demoRunning = false;
        demoCtx.clearRect(0, 0, demoCanvas.width, demoCanvas.height);
        demoBtn.textContent = '▶️ 看筆順示範';
      }

      function playStrokeDemo() {
        const ch = getCurrentChar();
        const strokes = getStrokes(ch);
        if (!strokes.length) return;
        stopDemo();
        demoRunning = true;
        demoBtn.textContent = '⏹️ 停止示範';

        const lengths = strokes.map(strokeLength);
        const speedPxPerMs = 0.24;
        const pauseMs = 300;
        const durations = lengths.map((len) => Math.max(380, len / speedPxPerMs));
        let strokeIdx = 0;
        let strokeStartTime = null;
        let waitingPause = false;
        let pauseStartTime = null;

        function tick(ts) {
          if (!demoRunning) return;
          if (strokeStartTime === null) strokeStartTime = ts;

          demoCtx.clearRect(0, 0, demoCanvas.width, demoCanvas.height);

          // Draw already completed demo strokes softly
          for (let i = 0; i < strokeIdx; i++) {
            const color = STROKE_HINT_COLORS[i % STROKE_HINT_COLORS.length];
            demoCtx.save();
            demoCtx.strokeStyle = color;
            demoCtx.globalAlpha = 0.45;
            demoCtx.lineWidth = 10;
            demoCtx.lineCap = 'round';
            demoCtx.lineJoin = 'round';
            drawStrokePathUpTo(demoCtx, strokes[i], lengths[i]);
            demoCtx.restore();
            drawStartBadge(demoCtx, strokes[i][0][0], strokes[i][0][1], i + 1, color);
          }

          if (strokeIdx >= strokes.length) {
            stopDemo();
            return;
          }

          const pts = strokes[strokeIdx];
          const len = lengths[strokeIdx];
          const color = STROKE_HINT_COLORS[strokeIdx % STROKE_HINT_COLORS.length];

          if (!waitingPause) {
            const elapsed = ts - strokeStartTime;
            const progress = Math.min(1, elapsed / durations[strokeIdx]);
            const curDist = len * progress;

            demoCtx.save();
            demoCtx.strokeStyle = color;
            demoCtx.lineWidth = 12;
            demoCtx.lineCap = 'round';
            demoCtx.lineJoin = 'round';
            drawStrokePathUpTo(demoCtx, pts, curDist);
            demoCtx.restore();

            drawStartBadge(demoCtx, pts[0][0], pts[0][1], strokeIdx + 1, color);

            const tip = samplePointAt(pts, curDist);
            // Glowing animated pen tip
            demoCtx.save();
            demoCtx.beginPath();
            demoCtx.arc(tip.x, tip.y, 13, 0, Math.PI * 2);
            demoCtx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            demoCtx.fill();
            demoCtx.beginPath();
            demoCtx.arc(tip.x, tip.y, 9, 0, Math.PI * 2);
            demoCtx.fillStyle = color;
            demoCtx.fill();
            demoCtx.restore();

            if (progress >= 1) {
              waitingPause = true;
              pauseStartTime = ts;
            }
          } else {
            demoCtx.save();
            demoCtx.strokeStyle = color;
            demoCtx.lineWidth = 12;
            demoCtx.lineCap = 'round';
            demoCtx.lineJoin = 'round';
            drawStrokePathUpTo(demoCtx, pts, len);
            demoCtx.restore();
            drawStartBadge(demoCtx, pts[0][0], pts[0][1], strokeIdx + 1, color);

            if (ts - pauseStartTime >= pauseMs) {
              strokeIdx += 1;
              waitingPause = false;
              strokeStartTime = ts;
              if (strokeIdx >= strokes.length) {
                // Hold full completed demo briefly then finish
                setTimeout(() => {
                  if (demoRunning) stopDemo();
                }, 480);
                return;
              }
            }
          }

          demoRaf = requestAnimationFrame(tick);
        }

        demoRaf = requestAnimationFrame(tick);
      }

      function evaluateDrawing(ch) {
        const size = 320;
        const tolWidth = strictness === 'easy' ? 46 : 30;

        // 1. Core target glyph (what should be covered)
        const coreCanvas = document.createElement('canvas');
        coreCanvas.width = size;
        coreCanvas.height = size;
        const coreCtx = coreCanvas.getContext('2d');
        coreCtx.font = '900 210px "Noto Sans TC", "Fredoka", sans-serif';
        coreCtx.textAlign = 'center';
        coreCtx.textBaseline = 'middle';
        coreCtx.fillStyle = '#000';
        coreCtx.fillText(ch, 160, 168);

        // 2. Allowed tolerance zone (target glyph expanded with thick stroke)
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = size;
        maskCanvas.height = size;
        const maskCtx = maskCanvas.getContext('2d');
        maskCtx.font = '900 210px "Noto Sans TC", "Fredoka", sans-serif';
        maskCtx.textAlign = 'center';
        maskCtx.textBaseline = 'middle';
        maskCtx.lineJoin = 'round';
        maskCtx.lineCap = 'round';
        maskCtx.lineWidth = tolWidth;
        maskCtx.strokeStyle = '#000';
        maskCtx.fillStyle = '#000';
        maskCtx.strokeText(ch, 160, 168);
        maskCtx.fillText(ch, 160, 168);

        // 3. Compare user strokes vs core & tolerance mask
        const userData = userCtx.getImageData(0, 0, size, size).data;
        const coreData = coreCtx.getImageData(0, 0, size, size).data;
        const maskData = maskCtx.getImageData(0, 0, size, size).data;

        // Sample every 2px for fast performance on mobile
        let userPixels = 0;
        let userInsideMask = 0;
        let corePixels = 0;
        let coreCovered = 0;

        for (let y = 0; y < size; y += 2) {
          for (let x = 0; x < size; x += 2) {
            const idx = (y * size + x) * 4 + 3;
            const u = userData[idx] > 40;
            const c = coreData[idx] > 40;
            const m = maskData[idx] > 40;

            if (u) {
              userPixels += 1;
              if (m) userInsideMask += 1;
            }
            if (c) {
              corePixels += 1;
              if (u) coreCovered += 1;
            }
          }
        }

        if (userPixels < 40) {
          return { ok: false, reason: 'too_short' };
        }

        const accuracy = userInsideMask / userPixels;
        const coverage = corePixels > 0 ? coreCovered / corePixels : 0;

        const minAcc = strictness === 'easy' ? 0.50 : 0.62;
        const minCov = strictness === 'easy' ? 0.30 : 0.44;

        if (accuracy < minAcc) {
          return { ok: false, reason: 'outside', accuracy, coverage };
        }
        if (coverage < minCov) {
          return { ok: false, reason: 'incomplete', accuracy, coverage };
        }
        return { ok: true, accuracy, coverage };
      }

      function drawGuideLayer() {
        const ch = getCurrentChar();
        const strokes = getStrokes(ch);
        strokeCountEl.textContent = strokes.length ? `共 ${strokes.length} 筆` : '自由描寫';

        guideCtx.clearRect(0, 0, guideCanvas.width, guideCanvas.height);

        // Soft 2x2 practice grid lines (田字格)
        guideCtx.save();
        guideCtx.strokeStyle = '#F0DEC6';
        guideCtx.lineWidth = 2;
        guideCtx.setLineDash([6, 6]);
        guideCtx.beginPath();
        guideCtx.moveTo(160, 0); guideCtx.lineTo(160, 320);
        guideCtx.moveTo(0, 160); guideCtx.lineTo(320, 160);
        guideCtx.stroke();
        guideCtx.restore();

        // Big faint guide glyph
        guideCtx.save();
        guideCtx.font = '900 210px "Noto Sans TC", "Fredoka", sans-serif';
        guideCtx.textAlign = 'center';
        guideCtx.textBaseline = 'middle';
        guideCtx.fillStyle = 'rgba(210, 190, 165, 0.32)';
        guideCtx.fillText(ch, 160, 168);
        guideCtx.setLineDash([7, 7]);
        guideCtx.strokeStyle = '#D9B99B';
        guideCtx.lineWidth = 3;
        guideCtx.strokeText(ch, 160, 168);
        guideCtx.restore();

        // Stroke-order numbers, dashed guide paths, and direction arrows (Option A)
        if (showStrokeHints && strokes.length) {
          // 1. Dashed guide paths & directional arrowheads
          strokes.forEach((pts, idx) => {
            const color = STROKE_HINT_COLORS[idx % STROKE_HINT_COLORS.length];
            const len = strokeLength(pts);

            guideCtx.save();
            guideCtx.strokeStyle = color;
            guideCtx.globalAlpha = 0.65;
            guideCtx.lineWidth = 3;
            guideCtx.lineCap = 'round';
            guideCtx.lineJoin = 'round';
            guideCtx.setLineDash([5, 5]);
            drawStrokePathUpTo(guideCtx, pts, len);
            guideCtx.restore();

            // Place 1 arrow for short/medium strokes, 2 arrows for long/curved strokes
            const fracs = len > 200 ? [0.42, 0.85] : [0.68];
            fracs.forEach((f) => {
              const sample = samplePointAt(pts, len * f);
              drawArrowHead(guideCtx, sample.x, sample.y, sample.angle, color, 10);
            });
          });

          // 2. Draw numbered start badges on top so they're never obscured by lines
          const usedOffsets = [];
          strokes.forEach((pts, idx) => {
            const color = STROKE_HINT_COLORS[idx % STROKE_HINT_COLORS.length];
            let bx = pts[0][0];
            let by = pts[0][1];
            // Slightly nudge overlapping start dots (e.g., A / M / E / 4) so every number stays readable
            for (const prev of usedOffsets) {
              if (Math.hypot(bx - prev[0], by - prev[1]) < 22) {
                bx += 18;
                by -= 12;
              }
            }
            usedOffsets.push([bx, by]);
            drawStartBadge(guideCtx, bx, by, idx + 1, color);
          });
        }
      }

      function resetCanvas() {
        stopDemo();
        hasDrawn = false;
        setTraceFeedback('');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        userCtx.clearRect(0, 0, userCanvas.width, userCanvas.height);
        drawGuideLayer();
      }

      function renderPicker() {
        const list = TRACE_SETS[setKey];
        picker.innerHTML = '';
        list.forEach((ch, idx) => {
          const btn = document.createElement('button');
          btn.className = `trace-char-pill ${idx === charIndex ? 'active' : ''}`;
          btn.textContent = ch;
          btn.addEventListener('click', () => {
            charIndex = idx;
            App.sfx.pop(700);
            renderPicker();
            resetCanvas();
            if (setKey === 'zhuyin') App.playZhuyin(ch);
            else App.speak(ch, setKey === 'abc' ? 'en-US' : 'zh-TW');
          });
          picker.appendChild(btn);
        });
        const activeBtn = picker.querySelector('.trace-char-pill.active');
        if (activeBtn) {
          activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }

      // Crayons
      CRAYONS.forEach((color) => {
        const btn = document.createElement('button');
        btn.className = `crayon-btn ${color === strokeColor ? 'active' : ''}`;
        btn.style.background = color;
        btn.setAttribute('aria-label', '切換畫筆顏色');
        btn.addEventListener('click', () => {
          strokeColor = color;
          App.sfx.pop(780);
          crayonBar.querySelectorAll('.crayon-btn').forEach((b) => b.classList.toggle('active', b === btn));
        });
        crayonBar.appendChild(btn);
      });

      demoBtn.addEventListener('click', () => {
        App.sfx.pop(740);
        if (demoRunning) stopDemo();
        else playStrokeDemo();
      });

      hintToggleBtn.addEventListener('click', () => {
        showStrokeHints = !showStrokeHints;
        App.sfx.pop(700);
        hintToggleBtn.classList.toggle('active', showStrokeHints);
        hintToggleBtn.textContent = showStrokeHints ? '🔢 筆順提示：開' : '🔢 筆順提示：關';
        drawGuideLayer();
      });

      speakBtn.addEventListener('click', () => {
        const ch = getCurrentChar();
        if (setKey === 'zhuyin') App.playZhuyin(ch, { force: true });
        else App.speak(ch, setKey === 'abc' ? 'en-US' : 'zh-TW', true);
      });

      // Prevent mobile page scroll while finger-tracing (crucial for iOS Safari)
      const canvasBox = container.querySelector('.trace-canvas-box');
      const blockTouchScroll = (e) => {
        if (e.cancelable) e.preventDefault();
      };
      canvasBox.addEventListener('touchstart', blockTouchScroll, { passive: false });
      canvasBox.addEventListener('touchmove', blockTouchScroll, { passive: false });
      canvas.addEventListener('touchstart', blockTouchScroll, { passive: false });
      canvas.addEventListener('touchmove', blockTouchScroll, { passive: false });

      // Drawing events (pointer works on both mouse & touch)
      let drawing = false;
      function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - rect.left) / rect.width) * canvas.width,
          y: ((e.clientY - rect.top) / rect.height) * canvas.height
        };
      }

      canvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (demoRunning) stopDemo();
        drawing = true;
        hasDrawn = true;
        setTraceFeedback('');
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        const p = getPos(e);

        [ctx, userCtx].forEach((c, idx) => {
          c.beginPath();
          c.moveTo(p.x, p.y);
          c.lineCap = 'round';
          c.lineJoin = 'round';
          c.lineWidth = idx === 0 ? 16 : 22;
          c.strokeStyle = idx === 0 ? strokeColor : '#000';
          c.lineTo(p.x + 0.1, p.y + 0.1);
          c.stroke();
        });
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!drawing) return;
        e.preventDefault();
        const p = getPos(e);
        [ctx, userCtx].forEach((c) => {
          c.lineTo(p.x, p.y);
          c.stroke();
        });
      });

      canvas.addEventListener('pointerup', () => { drawing = false; });
      canvas.addEventListener('pointercancel', () => { drawing = false; });

      container.querySelector('#trace-clear').addEventListener('click', () => {
        App.sfx.remove();
        resetCanvas();
      });

      container.querySelector('#trace-done').addEventListener('click', () => {
        const ch = getCurrentChar();
        if (!hasDrawn) {
          App.sfx.nudge();
          const msg = '先用手指跟著筆順虛線描寫一次喔！';
          setTraceFeedback(msg, 'info');
          App.speak(msg);
          return;
        }
        const res = evaluateDrawing(ch);
        if (!res.ok) {
          App.sfx.nudge();
          let msg = '再跟著虛線把字寫完整喔！';
          if (res.reason === 'outside') {
            msg = '好像畫到虛線外面太多囉！按「🧹 擦掉重寫」再沿著格子內的虛線描一次吧～';
          } else if (res.reason === 'incomplete' || res.reason === 'too_short') {
            msg = '還有虛線沒有描完喔！把整個字都描好再按「我寫好了」吧～';
          }
          setTraceFeedback(msg, 'warn');
          App.speak(msg);
          return;
        }

        App.showCelebration({
          emoji: '✏️🎉',
          title: '寫得真標準！',
          equation: ch,
          message: `你把「${ch}」寫得又整齊又好看！`,
          nextLabel: '練習下一個 ➡️',
          speakText: '寫得真標準！你好棒！',
          onNext: () => {
            charIndex = (charIndex + 1) % TRACE_SETS[setKey].length;
            renderPicker();
            resetCanvas();
          }
        });
      });

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          setKey = tab.dataset.set;
          charIndex = 0;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          renderPicker();
          resetCanvas();
        });
      });

      container.querySelectorAll('.level-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          strictness = btn.dataset.strict;
          container.querySelectorAll('.level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          setTraceFeedback('');
        });
      });

      renderPicker();
      resetCanvas();

      return () => {
        stopDemo();
      };
    }
  });

  // ==================== GAME 9: ABC 樂園 (abc) ====================
  const ABC_LIST = [
    { u: 'A', l: 'a', word: 'Apple', zh: '蘋果', emoji: '🍎' },
    { u: 'B', l: 'b', word: 'Bear', zh: '小熊', emoji: '🐻' },
    { u: 'C', l: 'c', word: 'Cat', zh: '小貓', emoji: '🐱' },
    { u: 'D', l: 'd', word: 'Dog', zh: '小狗', emoji: '🐶' },
    { u: 'E', l: 'e', word: 'Elephant', zh: '大象', emoji: '🐘' },
    { u: 'F', l: 'f', word: 'Fish', zh: '小魚', emoji: '🐟' },
    { u: 'G', l: 'g', word: 'Grape', zh: '葡萄', emoji: '🍇' },
    { u: 'H', l: 'h', word: 'Hat', zh: '帽子', emoji: '🧢' },
    { u: 'I', l: 'i', word: 'Ice cream', zh: '冰淇淋', emoji: '🍦' },
    { u: 'J', l: 'j', word: 'Juice', zh: '果汁', emoji: '🧃' },
    { u: 'K', l: 'k', word: 'Koala', zh: '無尾熊', emoji: '🐨' },
    { u: 'L', l: 'l', word: 'Lion', zh: '獅子', emoji: '🦁' },
    { u: 'M', l: 'm', word: 'Monkey', zh: '猴子', emoji: '🐵' },
    { u: 'N', l: 'n', word: 'Noodle', zh: '麵條', emoji: '🍜' },
    { u: 'O', l: 'o', word: 'Orange', zh: '橘子', emoji: '🍊' },
    { u: 'P', l: 'p', word: 'Panda', zh: '熊貓', emoji: '🐼' },
    { u: 'Q', l: 'q', word: 'Queen', zh: '皇后', emoji: '👑' },
    { u: 'R', l: 'r', word: 'Rabbit', zh: '兔子', emoji: '🐰' },
    { u: 'S', l: 's', word: 'Sun', zh: '太陽', emoji: '☀️' },
    { u: 'T', l: 't', word: 'Tiger', zh: '老虎', emoji: '🐯' },
    { u: 'U', l: 'u', word: 'Umbrella', zh: '雨傘', emoji: '☂️' },
    { u: 'V', l: 'v', word: 'Violin', zh: '小提琴', emoji: '🎻' },
    { u: 'W', l: 'w', word: 'Whale', zh: '鯨魚', emoji: '🐳' },
    { u: 'X', l: 'x', word: 'Xylophone', zh: '木琴', emoji: '🎵' },
    { u: 'Y', l: 'y', word: 'Yellow', zh: '黃色', emoji: '⭐' },
    { u: 'Z', l: 'z', word: 'Zebra', zh: '斑馬', emoji: '🦓' }
  ];

  App.registerGame('abc', {
    mount(container) {
      let mode = 'learn'; // 'learn' | 'case'

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="learn">📖 點讀 ABC</button>
            <button class="mode-tab" data-mode="case">🔎 大小寫配對挑戰</button>
          </div>
        </div>
        <section class="panel-card" id="abc-body"></section>
      `;

      const body = container.querySelector('#abc-body');

      function renderLearn() {
        body.innerHTML = `
          <div class="zhuyin-spotlight" id="abc-spot">
            <div class="spotlight-symbol" style="color:#0958D9;">Aa</div>
            <div class="spotlight-emoji">🍎</div>
            <div>
              <div class="spotlight-word">Apple（蘋果）</div>
              <button id="abc-replay" class="mini-pill" style="margin-top:6px;">🔈 Listen Again</button>
            </div>
          </div>
          <div class="abc-grid" id="abc-grid"></div>
        `;

        const spot = body.querySelector('#abc-spot');
        const grid = body.querySelector('#abc-grid');
        let last = ABC_LIST[0];

        body.querySelector('#abc-replay').addEventListener('click', () => {
          App.speak(`${last.u}, ${last.word}`, 'en-US', true);
        });

        ABC_LIST.forEach((item) => {
          const btn = document.createElement('button');
          btn.className = 'abc-tile';
          btn.innerHTML = `<span class="abc-letter">${item.u}${item.l}</span><span>${item.emoji}</span><span class="abc-word-mini">${item.word}</span>`;
          btn.addEventListener('click', () => {
            last = item;
            App.sfx.pop(740);
            spot.querySelector('.spotlight-symbol').textContent = `${item.u}${item.l}`;
            spot.querySelector('.spotlight-emoji').textContent = item.emoji;
            spot.querySelector('.spotlight-word').textContent = `${item.word}（${item.zh}）`;
            App.speak(`${item.u}, ${item.word}`, 'en-US', true);
          });
          grid.appendChild(btn);
        });
      }

      function renderCaseQuiz(shouldSpeak = true) {
        const pool = App.shuffle(ABC_LIST);
        const target = pool[0];
        const options = App.shuffle(pool.slice(0, 4));

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🦁</div>
            <div class="speech-bubble">
              <p>請幫大寫字母「<strong style="font-size:1.5rem;color:#0958D9;">${target.u}</strong>」（${target.emoji} ${target.word}）找到牠的小寫好朋友！</p>
              <div class="speech-actions">
                <button id="abc-q-speak" class="mini-pill">🔈 聽英文發音</button>
              </div>
            </div>
          </div>
          <div class="quiz-choices" id="abc-choices"></div>
          <div class="feedback-banner" id="abc-feedback"></div>
        `;

        const feedback = body.querySelector('#abc-feedback');
        body.querySelector('#abc-q-speak').addEventListener('click', () => {
          App.speak(`${target.u}, ${target.word}`, 'en-US', true);
        });

        options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.className = 'quiz-choice-btn';
          btn.style.fontFamily = "'Fredoka', sans-serif";
          btn.textContent = opt.l;
          btn.addEventListener('click', () => {
            if (opt.l === target.l) {
              btn.classList.add('correct');
              App.showCelebration({
                emoji: `${target.emoji}🎉`,
                title: 'Awesome！答對了！',
                equation: `${target.u} ↔ ${target.l}（${target.word}）`,
                message: `你幫 ${target.u} 找到小寫好朋友 ${target.l} 囉！`,
                speakText: `太棒了！答對囉！`,
                onNext: () => renderCaseQuiz(true)
              });
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedback.textContent = `那是小寫 ${opt.l}（${opt.u}），再找找看 ${target.u} 的小寫喔！`;
              feedback.className = 'feedback-banner warn';
              setTimeout(() => btn.classList.remove('wrong'), 420);
            }
          });
          body.querySelector('#abc-choices').appendChild(btn);
        });

        if (shouldSpeak) App.speak(`${target.u}, ${target.word}`, 'en-US');
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          mode = tab.dataset.mode;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          if (mode === 'learn') renderLearn();
          else renderCaseQuiz(true);
        });
      });

      renderLearn();
    }
  });
})();
