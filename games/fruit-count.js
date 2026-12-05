(() => {
  'use strict';

  const App = window.KidsApp;

  const FRUITS = [
    { name: '草莓', unit: '顆', emoji: '🍓' },
    { name: '蘋果', unit: '顆', emoji: '🍎' },
    { name: '香蕉', unit: '根', emoji: '🍌' },
    { name: '橘子', unit: '顆', emoji: '🍊' },
    { name: '葡萄', unit: '串', emoji: '🍇' },
    { name: '西瓜', unit: '片', emoji: '🍉' },
    { name: '水蜜桃', unit: '顆', emoji: '🍑' },
    { name: '鳳梨', unit: '顆', emoji: '🍍' },
    { name: '櫻桃', unit: '顆', emoji: '🍒' },
    { name: '奇異果', unit: '顆', emoji: '🥝' }
  ];

  App.registerGame('fruitcount', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let mode = 'single'; // 'single' | 'mix'
      let maxNum = 10;     // 5 | 10 | 20
      let countedCount = 0;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="single">🍓 數一數有幾個</button>
            <button class="mode-tab" data-mode="mix">🧺 混合水果找指定</button>
          </div>
          <div class="level-toggle">
            <button class="level-btn" data-max="5">1–5</button>
            <button class="level-btn active" data-max="10">1–10</button>
            <button class="level-btn" data-max="20">1–20</button>
          </div>
        </div>
        <section class="panel-card" id="fc-body"></section>
      `;

      const body = container.querySelector('#fc-body');

      function startRound(shouldSpeak = true) {
        countedCount = 0;
        const shuffledFruits = App.shuffle(FRUITS);
        const targetFruit = shuffledFruits[0];
        const otherFruit = shuffledFruits[1];

        const minCount = maxNum === 5 ? 1 : maxNum === 10 ? 2 : 6;
        const targetCount = App.randInt(minCount, maxNum);
        const items = [];

        for (let i = 0; i < targetCount; i++) {
          items.push({ fruit: targetFruit, isTarget: true });
        }

        if (mode === 'mix') {
          const distractorMax = Math.min(6, Math.max(2, Math.floor(maxNum / 2)));
          const otherCount = App.randInt(2, distractorMax);
          for (let i = 0; i < otherCount; i++) {
            items.push({ fruit: otherFruit, isTarget: false });
          }
        }

        const displayItems = App.shuffle(items);

        // Build 4 answer choices
        const choices = [targetCount];
        while (choices.length < 4) {
          const delta = App.pickRandom([-3, -2, -1, 1, 2, 3]);
          const cand = targetCount + delta;
          if (cand >= 1 && cand <= Math.max(maxNum + 2, 6) && !choices.includes(cand)) {
            choices.push(cand);
          }
        }
        const sortedChoices = App.shuffle(choices);

        const prompt = mode === 'single'
          ? `點一點畫面上的水果，一起數數看總共有幾${targetFruit.unit}「${targetFruit.name} ${targetFruit.emoji}」？`
          : `果園裡有好多水果！請只數「${targetFruit.name} ${targetFruit.emoji}」，總共有幾${targetFruit.unit}呢？`;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🐰</div>
            <div class="speech-bubble">
              <p>${prompt}</p>
              <div class="speech-actions">
                <button id="fc-speak" class="mini-pill">🔈 再聽一次</button>
                <button id="fc-reset-count" class="mini-pill">🔄 重新數數</button>
              </div>
            </div>
          </div>

          <div class="fruit-counter-pill">
            <span>目前點數到：</span>
            <strong id="fc-counted" style="font-size:1.3rem;color:#D4380D;">0</strong>
            <span>${targetFruit.unit}</span>
          </div>

          <div class="fruit-garden" id="fc-garden"></div>
          <div class="quiz-choices" id="fc-choices"></div>
          <div class="feedback-banner" id="fc-feedback"></div>
        `;

        const garden = body.querySelector('#fc-garden');
        const countedEl = body.querySelector('#fc-counted');
        const feedbackEl = body.querySelector('#fc-feedback');

        body.querySelector('#fc-speak').addEventListener('click', () => {
          App.speak(prompt, 'zh-TW', true);
        });

        function renderGarden() {
          countedCount = 0;
          countedEl.textContent = '0';
          garden.innerHTML = '';

          displayItems.forEach((entry) => {
            const btn = document.createElement('button');
            btn.className = 'fruit-item-btn';
            btn.type = 'button';
            btn.textContent = entry.fruit.emoji;
            btn.setAttribute('aria-label', entry.fruit.name);

            btn.addEventListener('click', () => {
              if (mode === 'mix' && !entry.isTarget) {
                App.sfx.nudge();
                feedbackEl.textContent = `那是${entry.fruit.name}喔！我們這次要數的是「${targetFruit.name} ${targetFruit.emoji}」～`;
                feedbackEl.className = 'feedback-banner info';
                return;
              }
              if (btn.classList.contains('counted')) return;

              countedCount += 1;
              btn.classList.add('counted');
              const badge = document.createElement('span');
              badge.className = 'fruit-badge';
              badge.textContent = countedCount;
              btn.appendChild(badge);
              countedEl.textContent = countedCount;
              App.sfx.pop(620 + Math.min(countedCount, 15) * 35);
              App.speak(String(countedCount), 'zh-TW');
            });

            garden.appendChild(btn);
          });
        }

        body.querySelector('#fc-reset-count').addEventListener('click', () => {
          App.sfx.remove();
          feedbackEl.textContent = '';
          feedbackEl.className = 'feedback-banner';
          renderGarden();
        });

        sortedChoices.forEach((num) => {
          const btn = document.createElement('button');
          btn.className = 'quiz-choice-btn';
          btn.style.fontFamily = "'Fredoka', 'Noto Sans TC', sans-serif";
          btn.textContent = String(num);
          btn.addEventListener('click', () => {
            if (num === targetCount) {
              btn.classList.add('correct');
              App.showCelebration({
                emoji: `${targetFruit.emoji}🎉`,
                title: '數得太準了！',
                equation: `${targetFruit.emoji} 共有 ${targetCount} ${targetFruit.unit}${targetFruit.name}`,
                message: '你一顆一顆數得超仔細！',
                speakText: `答對了！一共有 ${targetCount} ${targetFruit.unit}${targetFruit.name}`,
                onNext: () => startRound(true)
              });
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedbackEl.textContent = `不是 ${num} ${targetFruit.unit}喔！可以點畫面上的水果一顆一顆數數看～`;
              feedbackEl.className = 'feedback-banner warn';
              App.speak(`再數數看喔`);
              setTimeout(() => btn.classList.remove('wrong'), 420);
            }
          });
          body.querySelector('#fc-choices').appendChild(btn);
        });

        renderGarden();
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
})();
