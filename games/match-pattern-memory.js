(() => {
  'use strict';

  const App = window.KidsApp;

  // ==================== GAME 4: 趣味連連看 (match) ====================
  const MATCH_THEMES = {
    animals: {
      label: '🐾 動物愛吃什麼',
      prompt: '點左邊的小動物，再點右邊牠最喜歡的食物連起來！',
      pairs: [
        { left: '🐵 小猴', right: '🍌 香蕉' },
        { left: '🐰 小兔', right: '🥕 紅蘿蔔' },
        { left: '🐱 小貓', right: '🐟 小魚' },
        { left: '🐻 小熊', right: '🍯 蜂蜜' },
        { left: '🐶 小狗', right: '🦴 骨頭' },
        { left: '🐼 熊貓', right: '🎋 竹子' },
        { left: '🐭 小鼠', right: '🧀 起司' },
        { left: '🐝 蜜蜂', right: '🌸 花朵' }
      ]
    },
    zhuyin: {
      label: '🗣️ 注音連圖片',
      prompt: '把左邊的注音符號，和右邊對應的圖片連起來吧！',
      pairs: [
        { left: 'ㄇ', right: '🐱 貓咪' },
        { left: 'ㄍ', right: '🐶 狗狗' },
        { left: 'ㄊ', right: '🐰 兔子' },
        { left: 'ㄋ', right: '🥛 牛奶' },
        { left: 'ㄏ', right: '🌸 花朵' },
        { left: 'ㄒ', right: '🍉 西瓜' },
        { left: 'ㄑ', right: '🎈 氣球' },
        { left: 'ㄔ', right: '🚗 車子' },
        { left: 'ㄓ', right: '🐷 小豬' },
        { left: 'ㄉ', right: '🐘 大象' }
      ]
    },
    math: {
      label: '➕ 算式連答案',
      prompt: '算一算左邊的算式，再把右邊正確的數字連起來！',
      generate() {
        const usedAns = new Set();
        const result = [];
        while (result.length < 4) {
          const isAdd = Math.random() > 0.35;
          let a, b, ans, text;
          if (isAdd) {
            a = App.randInt(1, 7);
            b = App.randInt(1, 10 - a);
            ans = a + b;
            text = `${a} + ${b}`;
          } else {
            a = App.randInt(3, 10);
            b = App.randInt(1, a - 1);
            ans = a - b;
            text = `${a} − ${b}`;
          }
          if (!usedAns.has(ans)) {
            usedAns.add(ans);
            result.push({ left: text, right: String(ans) });
          }
        }
        return result;
      }
    }
  };

  const LINE_COLORS = ['#FF6B6B', '#4ECDC4', '#FF8C42', '#9254DE'];

  App.registerGame('match', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let themeKey = 'animals';
      let pairs = [];
      let leftOrder = [];
      let rightOrder = [];
      let selectedLeft = null;
      let matchedIds = new Set();
      let lines = [];

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-theme="animals">🐾 動物找食物</button>
            <button class="mode-tab" data-theme="zhuyin">🗣️ 注音連圖片</button>
            <button class="mode-tab" data-theme="math">➕ 算式連答案</button>
          </div>
        </div>
        <section class="panel-card" id="match-body"></section>
      `;

      const body = container.querySelector('#match-body');

      function drawLines() {
        const svg = body.querySelector('#match-svg');
        const arena = body.querySelector('#match-arena');
        if (!svg || !arena) return;
        const rect = arena.getBoundingClientRect();
        svg.innerHTML = '';

        lines.forEach((ln, idx) => {
          const lEl = body.querySelector(`[data-side="left"][data-id="${ln.id}"]`);
          const rEl = body.querySelector(`[data-side="right"][data-id="${ln.id}"]`);
          if (!lEl || !rEl) return;
          const lr = lEl.getBoundingClientRect();
          const rr = rEl.getBoundingClientRect();
          const x1 = lr.right - rect.left;
          const y1 = lr.top + lr.height / 2 - rect.top;
          const x2 = rr.left - rect.left;
          const y2 = rr.top + rr.height / 2 - rect.top;

          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', x1);
          line.setAttribute('y1', y1);
          line.setAttribute('x2', x2);
          line.setAttribute('y2', y2);
          line.setAttribute('stroke', LINE_COLORS[idx % LINE_COLORS.length]);
          line.setAttribute('stroke-width', '6');
          line.setAttribute('stroke-linecap', 'round');
          svg.appendChild(line);
        });
      }

      const onResize = () => drawLines();
      window.addEventListener('resize', onResize);

      function startRound(shouldSpeak = true) {
        const theme = MATCH_THEMES[themeKey];
        const raw = theme.generate ? theme.generate() : App.shuffle(theme.pairs).slice(0, 4);
        pairs = raw.map((p, idx) => ({ id: idx, left: p.left, right: p.right }));
        leftOrder = App.shuffle(pairs);
        rightOrder = App.shuffle(pairs);
        selectedLeft = null;
        matchedIds = new Set();
        lines = [];

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🦊</div>
            <div class="speech-bubble">
              <p>${theme.prompt}</p>
              <div class="speech-actions">
                <button id="match-speak" class="mini-pill">🔈 再聽一次</button>
              </div>
            </div>
          </div>
          <div class="match-arena" id="match-arena">
            <svg class="match-svg" id="match-svg"></svg>
            <div class="match-col" id="match-left"></div>
            <div class="match-col" id="match-right"></div>
          </div>
          <div class="feedback-banner" id="match-feedback"></div>
        `;

        const leftCol = body.querySelector('#match-left');
        const rightCol = body.querySelector('#match-right');
        const feedback = body.querySelector('#match-feedback');

        body.querySelector('#match-speak').addEventListener('click', () => {
          App.speak(theme.prompt, 'zh-TW', true);
        });

        leftOrder.forEach((item) => {
          const btn = document.createElement('button');
          btn.className = 'match-node';
          btn.dataset.side = 'left';
          btn.dataset.id = item.id;
          btn.textContent = item.left;
          btn.addEventListener('click', () => {
            if (matchedIds.has(item.id)) return;
            App.sfx.pop(660);
            selectedLeft = item.id;
            leftCol.querySelectorAll('.match-node').forEach((n) => n.classList.toggle('selected', n === btn));
            feedback.textContent = '';
            feedback.className = 'feedback-banner';
          });
          leftCol.appendChild(btn);
        });

        rightOrder.forEach((item) => {
          const btn = document.createElement('button');
          btn.className = 'match-node';
          btn.dataset.side = 'right';
          btn.dataset.id = item.id;
          btn.textContent = item.right;
          btn.addEventListener('click', () => {
            if (matchedIds.has(item.id)) return;
            if (selectedLeft === null) {
              App.sfx.nudge();
              feedback.textContent = '先點左邊的一個方塊，再點右邊來連線喔！';
              feedback.className = 'feedback-banner info';
              return;
            }
            if (selectedLeft === item.id) {
              matchedIds.add(item.id);
              lines.push({ id: item.id });
              const leftBtn = leftCol.querySelector(`[data-id="${item.id}"]`);
              leftBtn.classList.remove('selected');
              leftBtn.classList.add('matched');
              btn.classList.add('matched');
              selectedLeft = null;
              App.sfx.pop(920);
              drawLines();

              if (matchedIds.size === pairs.length) {
                setTimeout(() => {
                  App.showCelebration({
                    emoji: '🔗🎉',
                    title: '全部連對囉！',
                    equation: `${pairs.length} 組全部配對成功！`,
                    message: '你的眼睛跟小腦袋都超厲害！',
                    speakText: '太棒了！全部連對囉！',
                    onNext: () => startRound(true)
                  });
                }, 320);
              }
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedback.textContent = '這兩個不是一對喔，再想一想！';
              feedback.className = 'feedback-banner warn';
              setTimeout(() => btn.classList.remove('wrong'), 420);
            }
          });
          rightCol.appendChild(btn);
        });

        if (shouldSpeak) App.speak(theme.prompt);
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          themeKey = tab.dataset.theme;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound(true);
        });
      });

      startRound(autoSpeak);
      return () => window.removeEventListener('resize', onResize);
    }
  });

  // ==================== GAME 5: 規律排排看 (pattern) ====================
  const PATTERN_EMOJIS = ['🍎', '🍌', '🍓', '🍇', '🍉', '⭐', '🌸', '🚗', '🐶', '🐱', '🎈', '🍩'];

  App.registerGame('pattern', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let level = 'easy'; // 'easy' (ABAB) | 'hard' (ABC / AABB)

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-lv="easy">🐣 簡單規律（3–5 歲）</button>
            <button class="mode-tab" data-lv="hard">🚀 挑戰規律（5–7 歲）</button>
          </div>
        </div>
        <section class="panel-card" id="pat-body"></section>
      `;

      const body = container.querySelector('#pat-body');

      function startRound(shouldSpeak = true) {
        const picked = App.shuffle(PATTERN_EMOJIS).slice(0, 4);
        const [A, B, C, D] = picked;
        let seq, answer;

        if (level === 'easy') {
          seq = [A, B, A, B, A];
          answer = B;
        } else {
          const type = App.pickRandom(['ABC', 'AABB']);
          if (type === 'ABC') {
            seq = [A, B, C, A, B];
            answer = C;
          } else {
            seq = [A, A, B, B, A];
            answer = A;
          }
        }

        const options = App.shuffle([A, B, C, D]);

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🔮</div>
            <div class="speech-bubble">
              <p>仔細看排隊的規律，問號「？」裡面應該放哪一個呢？</p>
              <div class="speech-actions">
                <button id="pat-speak" class="mini-pill">🔈 再聽一次</button>
              </div>
            </div>
          </div>

          <div class="pattern-strip" id="pat-strip"></div>
          <div class="quiz-choices" id="pat-choices"></div>
          <div class="feedback-banner" id="pat-feedback"></div>
        `;

        const strip = body.querySelector('#pat-strip');
        seq.forEach((em) => {
          const cell = document.createElement('div');
          cell.className = 'pattern-cell';
          cell.textContent = em;
          strip.appendChild(cell);
        });
        const mystery = document.createElement('div');
        mystery.className = 'pattern-cell mystery';
        mystery.textContent = '?';
        strip.appendChild(mystery);

        const feedback = body.querySelector('#pat-feedback');
        body.querySelector('#pat-speak').addEventListener('click', () => {
          App.speak('仔細看排隊的規律，問號裡面應該放哪一個呢？', 'zh-TW', true);
        });

        options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.className = 'quiz-choice-btn';
          btn.textContent = opt;
          btn.addEventListener('click', () => {
            if (opt === answer) {
              btn.classList.add('correct');
              mystery.textContent = opt;
              mystery.classList.remove('mystery');
              App.showCelebration({
                emoji: `${opt}🎉`,
                title: '找到規律囉！',
                equation: `${seq.join(' ')} ${opt}`,
                message: '你是超級小偵探！',
                speakText: '太棒了！你找到規律囉！',
                onNext: () => startRound(true)
              });
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedback.textContent = '再從左到右唸一次順序看看喔！';
              feedback.className = 'feedback-banner warn';
              setTimeout(() => btn.classList.remove('wrong'), 420);
            }
          });
          body.querySelector('#pat-choices').appendChild(btn);
        });

        if (shouldSpeak) App.speak('仔細看排隊的規律，問號裡面應該放哪一個呢？');
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          level = tab.dataset.lv;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound(true);
        });
      });

      startRound(autoSpeak);
    }
  });

  // ==================== GAME 6: 記憶翻牌 (memory) ====================
  const MEMORY_POOL = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦊', '🦁', '🐸', '🍎', '🍓', '🍩', '🚗'];

  App.registerGame('memory', {
    mount(container) {
      let pairCount = 3; // 3 pairs (6 cards) or 6 pairs (12 cards)
      let flipped = [];
      let matched = 0;
      let moves = 0;
      let locked = false;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-pairs="3">🐣 6 張牌（3–5 歲）</button>
            <button class="mode-tab" data-pairs="6">🚀 12 張牌（5–7 歲）</button>
          </div>
        </div>
        <section class="panel-card" id="mem-body"></section>
      `;

      const body = container.querySelector('#mem-body');

      function startRound() {
        flipped = [];
        matched = 0;
        moves = 0;
        locked = false;

        const chosen = App.shuffle(MEMORY_POOL).slice(0, pairCount);
        const deck = App.shuffle([...chosen, ...chosen]);

        body.innerHTML = `
          <div class="memory-stats">
            <span>已配對：<strong id="mem-matched">0</strong> / ${pairCount}</span>
            <span>翻牌次數：<strong id="mem-moves">0</strong></span>
          </div>
          <div class="memory-grid ${pairCount === 3 ? 'grid-3' : 'grid-4'}" id="mem-grid"></div>
          <div class="action-buttons">
            <button id="mem-restart" class="action-btn btn-secondary">🔄 重新洗牌</button>
          </div>
        `;

        const grid = body.querySelector('#mem-grid');
        const matchedEl = body.querySelector('#mem-matched');
        const movesEl = body.querySelector('#mem-moves');
        body.querySelector('#mem-restart').addEventListener('click', startRound);

        deck.forEach((emoji) => {
          const card = document.createElement('button');
          card.className = 'mem-card';
          card.innerHTML = `
            <div class="mem-inner">
              <div class="mem-face mem-back">❓</div>
              <div class="mem-face mem-front">${emoji}</div>
            </div>
          `;
          card.addEventListener('click', () => {
            if (locked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
            App.sfx.flip();
            card.classList.add('flipped');
            flipped.push({ card, emoji });

            if (flipped.length === 2) {
              moves += 1;
              movesEl.textContent = moves;
              locked = true;
              const [a, b] = flipped;
              if (a.emoji === b.emoji) {
                setTimeout(() => {
                  a.card.classList.add('matched');
                  b.card.classList.add('matched');
                  matched += 1;
                  matchedEl.textContent = matched;
                  App.sfx.pop(940);
                  flipped = [];
                  locked = false;

                  if (matched === pairCount) {
                    App.showCelebration({
                      emoji: '🃏🎉',
                      title: '記憶力超棒！',
                      equation: `共翻了 ${moves} 次就全部配對成功！`,
                      message: '每一張圖案你都記得清清楚楚！',
                      nextLabel: '再玩一局 🔄',
                      stars: pairCount === 6 ? 2 : 1,
                      speakText: '太棒了！記憶力超厲害！',
                      onNext: startRound
                    });
                  }
                }, 260);
              } else {
                setTimeout(() => {
                  a.card.classList.remove('flipped');
                  b.card.classList.remove('flipped');
                  flipped = [];
                  locked = false;
                }, 720);
              }
            }
          });
          grid.appendChild(card);
        });
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          pairCount = parseInt(tab.dataset.pairs, 10);
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound();
        });
      });

      startRound();
    }
  });
})();
