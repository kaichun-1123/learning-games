(() => {
  'use strict';

  const App = window.KidsApp;

  // ==================== 11. 比大小天平 (compare) ====================
  const COMPARE_FRUITS = ['🍎', '🍓', '🍌', '🍊', '🍇', '🍉', '🍑', '🍒'];

  App.registerGame('compare', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let mode = 'fruits'; // 'fruits' | 'numbers'
      let maxNum = 10;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="fruits">🍓 水果比多少</button>
            <button class="mode-tab" data-mode="numbers">🔢 數字比大小</button>
          </div>
          <div class="level-toggle">
            <button class="level-btn active" data-max="10">10 以內</button>
            <button class="level-btn" data-max="20">20 以內</button>
          </div>
        </div>
        <section class="panel-card" id="cmp-body"></section>
      `;

      const body = container.querySelector('#cmp-body');

      function startRound(shouldSpeak = true) {
        const fruit = App.pickRandom(COMPARE_FRUITS);
        const cap = mode === 'fruits' ? Math.min(maxNum, 10) : maxNum;
        const left = App.randInt(1, cap);
        // Give equal ~20% chance so kids practice '=' too
        const right = Math.random() < 0.2 ? left : App.randInt(1, cap);
        const answer = left > right ? '>' : left < right ? '<' : '=';
        const tiltCls = left > right ? 'tilt-left' : left < right ? 'tilt-right' : '';

        const renderFruits = (count) => Array.from({ length: count }, () => `<span class="scale-fruit">${fruit}</span>`).join('');
        const leftHtml = mode === 'fruits' ? renderFruits(left) : String(left);
        const rightHtml = mode === 'fruits' ? renderFruits(right) : String(right);
        const prompt = mode === 'fruits'
          ? '數一數左邊和右邊哪邊比較多，還是一樣多？'
          : `比比看，${left} 和 ${right} 哪一個比較大，還是一樣大？`;

        const ropeSvg = `
          <svg class="scale-ropes" viewBox="0 0 120 28" preserveAspectRatio="none" aria-hidden="true">
            <line x1="60" y1="2" x2="14" y2="27" stroke="#B87A2E" stroke-width="3" stroke-linecap="round"/>
            <line x1="60" y1="2" x2="106" y2="27" stroke="#B87A2E" stroke-width="3" stroke-linecap="round"/>
          </svg>
        `;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">⚖️</div>
            <div class="speech-bubble">
              <p>${prompt}</p>
              <div class="speech-actions">
                <button id="cmp-speak" class="mini-pill" type="button">🔈 再聽一次</button>
              </div>
            </div>
          </div>

          <div class="scale-stage">
            <div class="scale-assembly">
              <div class="scale-center-box" id="cmp-box">?</div>

              <div class="scale-stand" aria-hidden="true">
                <div class="scale-pillar"></div>
                <div class="scale-pedestal"></div>
              </div>

              <div class="scale-beam-wrap ${tiltCls}" id="cmp-beam">
                <div class="scale-crossbar"></div>
                <div class="scale-pivot-pin"></div>

                <div class="scale-hanger left">
                  ${ropeSvg}
                  <div class="scale-pan ${mode === 'numbers' ? 'num-pan' : ''}">${leftHtml}</div>
                  <div class="scale-saucer"></div>
                </div>

                <div class="scale-hanger right">
                  ${ropeSvg}
                  <div class="scale-pan ${mode === 'numbers' ? 'num-pan' : ''}">${rightHtml}</div>
                  <div class="scale-saucer"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="compare-btns" id="cmp-choices">
            <button class="quiz-choice-btn" data-op=">"><span>&gt;</span><span style="font-size:0.85rem;color:#7A6B63;">左邊大</span></button>
            <button class="quiz-choice-btn" data-op="="><span>=</span><span style="font-size:0.85rem;color:#7A6B63;">一樣大</span></button>
            <button class="quiz-choice-btn" data-op="<"><span>&lt;</span><span style="font-size:0.85rem;color:#7A6B63;">右邊大</span></button>
          </div>
          <div class="feedback-banner" id="cmp-feedback"></div>
        `;

        const feedback = body.querySelector('#cmp-feedback');
        body.querySelector('#cmp-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));

        body.querySelectorAll('#cmp-choices .quiz-choice-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const op = btn.dataset.op;
            if (op === answer) {
              btn.classList.add('correct');
              body.querySelector('#cmp-box').textContent = op;
              const word = op === '>' ? '大於' : op === '<' ? '小於' : '等於';
              App.showCelebration({
                emoji: '⚖️🎉',
                title: '比對成功！',
                equation: `${left} ${op} ${right}`,
                message: `答對了！${left} ${word} ${right}！`,
                speakText: `答對了！${left}${word}${right}`,
                onNext: () => startRound(true)
              });
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedback.textContent = '再看一次天平哪一邊比較重，或是再數一次喔！';
              feedback.className = 'feedback-banner warn';
              setTimeout(() => btn.classList.remove('wrong'), 420);
            }
          });
        });

        if (shouldSpeak) App.speak(prompt);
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
          maxNum = parseInt(btn.dataset.max, 10);
          container.querySelectorAll('.level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          startRound(true);
        });
      });

      startRound(autoSpeak);
    }
  });

  // ==================== 12. 10 的好朋友 (make10) ====================
  App.registerGame('make10', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let mode = 'ten'; // 'ten' | 'split'

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="ten">🌈 湊成 10</button>
            <button class="mode-tab" data-mode="split">🧱 數字分解（5–10）</button>
          </div>
        </div>
        <section class="panel-card" id="m10-body"></section>
      `;

      const body = container.querySelector('#m10-body');

      function startRound(shouldSpeak = true) {
        const total = mode === 'ten' ? 10 : App.randInt(5, 10);
        const given = App.randInt(1, total - 1);
        const answer = total - given;

        const choices = [answer];
        while (choices.length < 4) {
          const cand = App.randInt(1, total - 1);
          if (!choices.includes(cand)) choices.push(cand);
        }
        const shuffled = App.shuffle(choices);

        const prompt = mode === 'ten'
          ? `格子裡已經有 ${given} 顆草莓，還要再加幾顆才會變成 10 呢？`
          : `${total} 可以分成 ${given} 和多少呢？數數看還缺幾格！`;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🧸</div>
            <div class="speech-bubble">
              <p>${prompt}</p>
              <div class="speech-actions">
                <button id="m10-speak" class="mini-pill" type="button">🔈 再聽一次</button>
              </div>
            </div>
          </div>

          <div class="bond-equation">${given} + <span style="color:#FF6B6B;">?</span> = ${total}</div>
          <div class="ten-frame" id="m10-frame"></div>
          <div class="quiz-choices" id="m10-choices"></div>
          <div class="feedback-banner" id="m10-feedback"></div>
        `;

        const frame = body.querySelector('#m10-frame');
        for (let i = 0; i < 10; i++) {
          const cell = document.createElement('div');
          if (i < given) {
            cell.className = 'ten-cell filled-a';
            cell.textContent = '🍓';
          } else if (i < total) {
            cell.className = 'ten-cell';
            cell.textContent = '';
          } else {
            cell.className = 'ten-cell hidden-slot';
          }
          frame.appendChild(cell);
        }

        const feedback = body.querySelector('#m10-feedback');
        body.querySelector('#m10-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));

        shuffled.forEach((num) => {
          const btn = document.createElement('button');
          btn.className = 'quiz-choice-btn';
          btn.style.fontFamily = "'Fredoka', sans-serif";
          btn.textContent = String(num);
          btn.addEventListener('click', () => {
            if (num === answer) {
              btn.classList.add('correct');
              const cells = frame.querySelectorAll('.ten-cell');
              for (let i = given; i < total; i++) {
                cells[i].classList.add('filled-b');
                cells[i].textContent = '🍏';
              }
              App.showCelebration({
                emoji: '🌈🎉',
                title: '找到好朋友囉！',
                equation: `${given} + ${answer} = ${total}`,
                message: `${given} 和 ${answer} 是湊成 ${total} 的好朋友！`,
                speakText: `太棒了！${given}加${answer}等於${total}`,
                onNext: () => startRound(true)
              });
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedback.textContent = `數數看空白的格子有幾格喔！`;
              feedback.className = 'feedback-banner warn';
              setTimeout(() => btn.classList.remove('wrong'), 420);
            }
          });
          body.querySelector('#m10-choices').appendChild(btn);
        });

        if (shouldSpeak) App.speak(prompt);
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          mode = tab.dataset.mode;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound(true);
        });
      });

      startRound(autoSpeak);
    }
  });

  // ==================== 13. 小動物走迷宮 (maze) ====================
  function generateMaze(n) {
    // Classic recursive backtracker on odd-sized grid (5x5 or 7x7)
    const grid = Array.from({ length: n }, () => Array(n).fill(1));
    function carve(r, c) {
      grid[r][c] = 0;
      const dirs = App.shuffle([[-2, 0], [2, 0], [0, -2], [0, 2]]);
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] === 1) {
          grid[r + dr / 2][c + dc / 2] = 0;
          carve(nr, nc);
        }
      }
    }
    carve(0, 0);
    grid[n - 1][n - 1] = 0;
    return grid;
  }

  App.registerGame('maze', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let size = 5;
      let maze = [];
      let pr = 0, pc = 0;
      let visited = new Set();

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-size="5">🐣 5×5 入門</button>
            <button class="mode-tab" data-size="7">🌟 7×7 標準</button>
            <button class="mode-tab" data-size="9">🚀 9×9 進階</button>
            <button class="mode-tab" data-size="11">👑 11×11 大師</button>
          </div>
        </div>
        <section class="panel-card" id="maze-body"></section>
      `;

      const body = container.querySelector('#maze-body');

      function renderMaze() {
        const gridEl = body.querySelector('#maze-grid');
        if (!gridEl) return;
        const maxBoardPx = Math.min(320, window.innerWidth - 68);
        const cellPx = Math.max(22, Math.min(44, Math.floor((maxBoardPx - (size - 1) * 3 - 12) / size)));
        const fontPx = Math.max(13, Math.floor(cellPx * 0.62));
        gridEl.style.gridTemplateColumns = `repeat(${size}, ${cellPx}px)`;
        gridEl.innerHTML = '';

        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const cell = document.createElement('div');
            const isWall = maze[r][c] === 1;
            cell.className = 'maze-cell';
            cell.style.width = `${cellPx}px`;
            cell.style.height = `${cellPx}px`;
            cell.style.fontSize = `${fontPx}px`;
            if (isWall) {
              cell.classList.add('wall');
              cell.textContent = '🌳';
            } else if (r === pr && c === pc) {
              cell.textContent = '🐰';
            } else if (r === size - 1 && c === size - 1) {
              cell.classList.add('goal');
              cell.textContent = '🥕';
            } else if (visited.has(`${r},${c}`)) {
              cell.classList.add('visited');
              cell.textContent = '·';
            }
            gridEl.appendChild(cell);
          }
        }
      }

      function tryMove(dr, dc) {
        const nr = pr + dr, nc = pc + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size || maze[nr][nc] === 1) {
          App.sfx.nudge();
          return;
        }
        pr = nr;
        pc = nc;
        visited.add(`${pr},${pc}`);
        App.sfx.pop(700);
        renderMaze();

        if (pr === size - 1 && pc === size - 1) {
          App.showCelebration({
            emoji: '🐰🥕',
            title: '走出迷宮囉！',
            equation: '小兔吃到紅蘿蔔了！',
            message: '你的方向感超棒！',
            nextLabel: '挑戰新迷宮 ➡️',
            speakText: '太棒了！小兔走出迷宮吃到紅蘿蔔囉！',
            onNext: () => startRound(false)
          });
        }
      }

      function onKeyDown(e) {
        if (e.key === 'ArrowUp') { e.preventDefault(); tryMove(-1, 0); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); tryMove(1, 0); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); tryMove(0, -1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); tryMove(0, 1); }
      }
      window.addEventListener('keydown', onKeyDown);

      function startRound(shouldSpeak = true) {
        maze = generateMaze(size);
        pr = 0; pc = 0;
        visited = new Set(['0,0']);

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🐰</div>
            <div class="speech-bubble">
              <p>按下面的方向按鈕（或滑動迷宮），帶小兔找到紅蘿蔔 🥕 吧！</p>
            </div>
          </div>
          <div class="maze-wrap">
            <div class="maze-grid" id="maze-grid"></div>
            <div class="maze-dpad">
              <div></div>
              <button class="dpad-btn" data-d="-1,0" type="button" aria-label="往上">⬆️</button>
              <div></div>
              <button class="dpad-btn" data-d="0,-1" type="button" aria-label="往左">⬅️</button>
              <button class="dpad-btn" data-d="1,0" type="button" aria-label="往下">⬇️</button>
              <button class="dpad-btn" data-d="0,1" type="button" aria-label="往右">➡️</button>
            </div>
          </div>
        `;

        body.querySelectorAll('.dpad-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const [dr, dc] = btn.dataset.d.split(',').map(Number);
            tryMove(dr, dc);
          });
        });

        // Swipe support directly on the maze grid
        const gridEl = body.querySelector('#maze-grid');
        let sx = 0, sy = 0;
        gridEl.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
        gridEl.addEventListener('pointerup', (e) => {
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (Math.hypot(dx, dy) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) tryMove(0, dx > 0 ? 1 : -1);
          else tryMove(dy > 0 ? 1 : -1, 0);
        });

        renderMaze();
        if (shouldSpeak) App.speak('帶小兔走出迷宮找紅蘿蔔吧！');
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          size = parseInt(tab.dataset.size, 10);
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound(false);
        });
      });

      startRound(autoSpeak);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  });
})();
