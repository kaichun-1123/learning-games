(() => {
  'use strict';

  const App = window.KidsApp;

  // ==================== 16. 火眼金睛找不同 (finddiff) ====================
  const ODD_PAIRS = [
    ['🐻', '🐨'], ['🍎', '🍅'], ['🐶', '🦊'], ['🐱', '🐯'],
    ['🍓', '🍒'], ['🌻', '🌼'], ['🚗', '🚕'], ['🐸', '🐢'],
    ['🍩', '🍪'], ['⭐', '🌟'], ['🐰', '🐭'], ['🍇', '🫐'],
    ['🦋', '🐝'], ['🍌', '🌽'], ['🧁', '🍰'], ['🐼', '🐮']
  ];

  App.registerGame('finddiff', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let gridSize = 3; // 3 (9 cells) | 4 (16 cells) | 5 (25 cells)

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-sz="3">🐣 3×3 簡單</button>
            <button class="mode-tab" data-sz="4">🌟 4×4 標準</button>
            <button class="mode-tab" data-sz="5">🚀 5×5 挑戰</button>
          </div>
        </div>
        <section class="panel-card" id="fd-body"></section>
      `;

      const body = container.querySelector('#fd-body');

      function startRound(shouldSpeak = true) {
        const pair = App.pickRandom(ODD_PAIRS);
        const flip = Math.random() < 0.5;
        const mainEmoji = flip ? pair[0] : pair[1];
        const oddEmoji = flip ? pair[1] : pair[0];
        const total = gridSize * gridSize;
        const oddIndex = App.randInt(0, total - 1);

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">👀</div>
            <div class="speech-bubble">
              <p>睜大眼睛找找看，裡面藏了 <strong>1 個不一樣的圖案</strong>，快把它點出來！</p>
            </div>
          </div>
          <div class="finddiff-grid" id="fd-grid" style="grid-template-columns:repeat(${gridSize}, 1fr);"></div>
          <div class="feedback-banner" id="fd-feedback"></div>
        `;

        const grid = body.querySelector('#fd-grid');
        const feedback = body.querySelector('#fd-feedback');

        for (let i = 0; i < total; i++) {
          const btn = document.createElement('button');
          btn.className = 'finddiff-cell';
          btn.type = 'button';
          btn.textContent = i === oddIndex ? oddEmoji : mainEmoji;
          if (gridSize === 5) btn.style.fontSize = '1.65rem';
          btn.addEventListener('click', () => {
            if (i === oddIndex) {
              btn.classList.add('correct');
              App.showCelebration({
                emoji: `${oddEmoji}🎉`,
                title: '火眼金睛！找到了！',
                equation: `藏起來的是 ${oddEmoji}`,
                message: '你的觀察力超敏銳！',
                speakText: '太棒了！你找到不一樣的圖案囉！',
                onNext: () => startRound(false)
              });
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedback.textContent = '這個跟大家一樣喔，再仔細看看哪一個不同！';
              feedback.className = 'feedback-banner warn';
              setTimeout(() => btn.classList.remove('wrong'), 380);
            }
          });
          grid.appendChild(btn);
        }

        if (shouldSpeak) App.speak('睜大眼睛找找看，哪一個圖案不一樣呢？');
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          gridSize = parseInt(tab.dataset.sz, 10);
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound(false);
        });
      });

      startRound(autoSpeak);
    }
  });

  // ==================== 17. 形狀配對拼圖 (shapes) ====================
  const SHAPES = [
    { id: 'circle', name: '圓形', color: '#FF6B6B', svg: '<circle cx="60" cy="60" r="44"/>' },
    { id: 'triangle', name: '三角形', color: '#FF8C42', svg: '<polygon points="60,14 108,100 12,100"/>' },
    { id: 'square', name: '正方形', color: '#4D96FF', svg: '<rect x="18" y="18" width="84" height="84" rx="8"/>' },
    { id: 'rect', name: '長方形', color: '#52C41A', svg: '<rect x="10" y="32" width="100" height="56" rx="8"/>' },
    { id: 'star', name: '星形', color: '#FAAD14', svg: '<polygon points="60,10 74,42 109,46 82,70 90,105 60,87 30,105 38,70 11,46 46,42"/>' },
    { id: 'diamond', name: '菱形', color: '#9254DE', svg: '<polygon points="60,12 106,60 60,108 14,60"/>' },
    { id: 'heart', name: '愛心', color: '#EB2F96', svg: '<path d="M60 102 C22 76 12 48 26 30 C38 16 54 24 60 36 C66 24 82 16 94 30 C108 48 98 76 60 102 Z"/>' },
    { id: 'hex', name: '六邊形', color: '#13C2C2', svg: '<polygon points="60,12 102,36 102,84 60,108 18,84 18,36"/>' }
  ];

  function renderShapeSVG(shape, size = 110, silhouette = false) {
    const fill = silhouette ? '#D9D0E8' : shape.color;
    const stroke = silhouette ? '#9254DE' : '#3A2E2A';
    const dash = silhouette ? 'stroke-dasharray="6 5"' : '';
    return `<svg width="${size}" height="${size}" viewBox="0 0 120 120"><g fill="${fill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round" ${dash}>${shape.svg}</g></svg>`;
  }

  App.registerGame('shapes', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let mode = 'silhouette'; // 'silhouette' | 'name'

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="silhouette">🧩 剪影形狀配對</button>
            <button class="mode-tab" data-mode="name">🗣️ 聽名稱找形狀</button>
          </div>
        </div>
        <section class="panel-card" id="sh-body"></section>
      `;

      const body = container.querySelector('#sh-body');

      function startRound(shouldSpeak = true) {
        const pool = App.shuffle(SHAPES);
        const target = pool[0];
        const options = App.shuffle(pool.slice(0, 4));

        const prompt = mode === 'silhouette'
          ? '看看上面的剪影，哪一個彩色形狀可以剛好放進去呢？'
          : `請找出「${target.name}」！`;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🔷</div>
            <div class="speech-bubble">
              <p>${prompt}</p>
              <div class="speech-actions">
                <button id="sh-speak" class="mini-pill" type="button">🔈 再聽一次</button>
              </div>
            </div>
          </div>

          <div class="shape-display-box" id="sh-target">
            ${mode === 'silhouette'
              ? renderShapeSVG(target, 124, true)
              : `<div style="font-size:2.2rem;font-weight:900;color:#531DAB;">${target.name}</div>`}
          </div>

          <div class="quiz-choices" id="sh-choices"></div>
          <div class="feedback-banner" id="sh-feedback"></div>
        `;

        const feedback = body.querySelector('#sh-feedback');
        body.querySelector('#sh-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));

        options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.className = 'quiz-choice-btn';
          btn.innerHTML = `${renderShapeSVG(opt, 74, false)}<span style="font-size:0.95rem;">${mode === 'silhouette' ? opt.name : ''}</span>`;
          btn.addEventListener('click', () => {
            if (opt.id === target.id) {
              btn.classList.add('correct');
              body.querySelector('#sh-target').innerHTML = renderShapeSVG(target, 124, false);
              App.showCelebration({
                emoji: '🔷🎉',
                title: '形狀配對成功！',
                equation: target.name,
                message: `太棒了！這就是「${target.name}」！`,
                speakText: `答對了！這是${target.name}`,
                onNext: () => startRound(true)
              });
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedback.textContent = `那是「${opt.name}」，再比對一下邊和角喔！`;
              feedback.className = 'feedback-banner warn';
              setTimeout(() => btn.classList.remove('wrong'), 420);
            }
          });
          body.querySelector('#sh-choices').appendChild(btn);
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
})();
