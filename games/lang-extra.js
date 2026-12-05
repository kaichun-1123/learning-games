(() => {
  'use strict';

  const App = window.KidsApp;

  // ==================== 14. 象形字小探險 (hanzi) ====================
  const HANZI_LIST = [
    { ch: '日', zy: 'ㄖˋ', emoji: '☀️', word: '太陽' },
    { ch: '月', zy: 'ㄩㄝˋ', emoji: '🌙', word: '月亮' },
    { ch: '山', zy: 'ㄕㄢ', emoji: '⛰️', word: '高山' },
    { ch: '水', zy: 'ㄕㄨㄟˇ', emoji: '💧', word: '水滴' },
    { ch: '火', zy: 'ㄏㄨㄛˇ', emoji: '🔥', word: '火焰' },
    { ch: '木', zy: 'ㄇㄨˋ', emoji: '🌳', word: '樹木' },
    { ch: '雨', zy: 'ㄩˇ', emoji: '🌧️', word: '下雨' },
    { ch: '田', zy: 'ㄊㄧㄢˊ', emoji: '🌾', word: '農田' },
    { ch: '門', zy: 'ㄇㄣˊ', emoji: '🚪', word: '大門' },
    { ch: '人', zy: 'ㄖㄣˊ', emoji: '🧑', word: '大人' },
    { ch: '口', zy: 'ㄎㄡˇ', emoji: '👄', word: '嘴巴' },
    { ch: '目', zy: 'ㄇㄨˋ', emoji: '👀', word: '眼睛' },
    { ch: '耳', zy: 'ㄦˇ', emoji: '👂', word: '耳朵' },
    { ch: '手', zy: 'ㄕㄡˇ', emoji: '✋', word: '小手' },
    { ch: '足', zy: 'ㄗㄨˊ', emoji: '🦶', word: '小腳' },
    { ch: '魚', zy: 'ㄩˊ', emoji: '🐟', word: '小魚' },
    { ch: '鳥', zy: 'ㄋㄧㄠˇ', emoji: '🐦', word: '小鳥' },
    { ch: '羊', zy: 'ㄧㄤˊ', emoji: '🐑', word: '綿羊' },
    { ch: '牛', zy: 'ㄋㄧㄡˊ', emoji: '🐮', word: '乳牛' },
    { ch: '馬', zy: 'ㄇㄚˇ', emoji: '🐴', word: '小馬' }
  ];

  App.registerGame('hanzi', {
    mount(container) {
      let mode = 'learn'; // 'learn' | 'quiz'

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="learn">📖 象形字點讀卡</button>
            <button class="mode-tab" data-mode="quiz">🎯 看圖找國字</button>
          </div>
        </div>
        <section class="panel-card" id="hz-body"></section>
      `;

      const body = container.querySelector('#hz-body');

      function renderLearn() {
        let last = HANZI_LIST[0];
        body.innerHTML = `
          <div class="zhuyin-spotlight" id="hz-spot">
            <div class="spotlight-symbol">日</div>
            <div class="spotlight-emoji">☀️</div>
            <div>
              <div class="spotlight-word">日（ㄖˋ）・太陽</div>
              <button id="hz-replay" class="mini-pill" type="button" style="margin-top:6px;">🔈 再聽一次</button>
            </div>
          </div>
          <div class="hanzi-grid" id="hz-grid"></div>
        `;

        const spot = body.querySelector('#hz-spot');
        const grid = body.querySelector('#hz-grid');

        body.querySelector('#hz-replay').addEventListener('click', () => {
          App.speak(`${last.ch}，${last.word}`, 'zh-TW', true);
        });

        HANZI_LIST.forEach((item) => {
          const btn = document.createElement('button');
          btn.className = 'hanzi-tile';
          btn.type = 'button';
          btn.innerHTML = `<span class="hanzi-char">${item.ch}</span><span class="hanzi-zy">${item.zy}</span><span>${item.emoji}</span>`;
          btn.addEventListener('click', () => {
            last = item;
            App.sfx.pop(740);
            spot.querySelector('.spotlight-symbol').textContent = item.ch;
            spot.querySelector('.spotlight-emoji').textContent = item.emoji;
            spot.querySelector('.spotlight-word').textContent = `${item.ch}（${item.zy}）・${item.word}`;
            App.speak(`${item.ch}，${item.word}`, 'zh-TW', true);
          });
          grid.appendChild(btn);
        });
      }

      function renderQuiz(shouldSpeak = true) {
        const pool = App.shuffle(HANZI_LIST);
        const target = pool[0];
        const options = App.shuffle(pool.slice(0, 4));
        const prompt = `哪一個國字代表「${target.word}」呢？`;

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🏔️</div>
            <div class="speech-bubble">
              <p>${prompt}</p>
              <div class="speech-actions">
                <button id="hz-q-speak" class="mini-pill" type="button">🔈 再聽一次</button>
              </div>
            </div>
          </div>
          <div class="pinyin-target-card">
            <div class="pinyin-pic">${target.emoji}</div>
            <div class="pinyin-word-big">${target.word}</div>
          </div>
          <div class="quiz-choices" id="hz-choices"></div>
          <div class="feedback-banner" id="hz-feedback"></div>
        `;

        const feedback = body.querySelector('#hz-feedback');
        body.querySelector('#hz-q-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));

        options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.className = 'quiz-choice-btn';
          btn.innerHTML = `<span>${opt.ch}</span><span style="font-size:0.85rem;color:#D46B08;">${opt.zy}</span>`;
          btn.addEventListener('click', () => {
            if (opt.ch === target.ch) {
              btn.classList.add('correct');
              App.showCelebration({
                emoji: `${target.emoji}🎉`,
                title: '認字小達人！',
                equation: `${target.ch}（${target.zy}）＝ ${target.word}`,
                message: `你認識國字「${target.ch}」囉！`,
                speakText: `答對了！${target.ch}，${target.word}`,
                onNext: () => renderQuiz(true)
              });
            } else {
              App.sfx.nudge();
              btn.classList.add('wrong');
              feedback.textContent = `那是「${opt.ch}」（${opt.word}），再找找看「${target.word}」喔！`;
              feedback.className = 'feedback-banner warn';
              setTimeout(() => btn.classList.remove('wrong'), 420);
            }
          });
          body.querySelector('#hz-choices').appendChild(btn);
        });

        if (shouldSpeak) App.speak(prompt);
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          mode = tab.dataset.mode;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          if (mode === 'learn') renderLearn();
          else renderQuiz(true);
        });
      });

      renderLearn();
    }
  });

  // ==================== 15. 英文單字拼拼樂 (spell) ====================
  const SPELL_WORDS = [
    { word: 'CAT', zh: '小貓', emoji: '🐱' },
    { word: 'DOG', zh: '小狗', emoji: '🐶' },
    { word: 'SUN', zh: '太陽', emoji: '☀️' },
    { word: 'BUS', zh: '公車', emoji: '🚌' },
    { word: 'PIG', zh: '小豬', emoji: '🐷' },
    { word: 'CUP', zh: '杯子', emoji: '☕' },
    { word: 'HAT', zh: '帽子', emoji: '🧢' },
    { word: 'BED', zh: '小床', emoji: '🛏️' },
    { word: 'BEE', zh: '蜜蜂', emoji: '🐝' },
    { word: 'FOX', zh: '狐狸', emoji: '🦊' },
    { word: 'COW', zh: '乳牛', emoji: '🐮' },
    { word: 'CAR', zh: '汽車', emoji: '🚗' },
    { word: 'BOX', zh: '箱子', emoji: '📦' },
    { word: 'ANT', zh: '螞蟻', emoji: '🐜' },
    { word: 'EGG', zh: '雞蛋', emoji: '🥚' },
    { word: 'KEY', zh: '鑰匙', emoji: '🔑' },
    { word: 'MAP', zh: '地圖', emoji: '🗺️' },
    { word: 'PEN', zh: '原子筆', emoji: '🖊️' }
  ];

  App.registerGame('spell', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      let current = null;
      let chosenIndices = [];
      let bankLetters = [];

      container.innerHTML = `<section class="panel-card" id="sp-body"></section>`;
      const body = container.querySelector('#sp-body');

      function startRound(shouldSpeak = true) {
        current = App.pickRandom(SPELL_WORDS);
        chosenIndices = [];
        const extra = App.pickRandom('ABCDEFGHLMNOPRSTW'.split('').filter((c) => !current.word.includes(c)));
        bankLetters = App.shuffle([...current.word.split(''), extra]);

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🐝</div>
            <div class="speech-bubble">
              <p>聽英文發音，依序點字母拼出「<strong>${current.zh}</strong>」的英文單字！</p>
              <div class="speech-actions">
                <button id="sp-speak" class="mini-pill" type="button">🔈 Listen</button>
                <button id="sp-hint" class="mini-pill hint-pill" type="button">💡 看拼法提示</button>
              </div>
            </div>
          </div>

          <div class="pinyin-target-card">
            <div class="pinyin-pic">${current.emoji}</div>
            <div class="pinyin-word-big">${current.zh}</div>
          </div>

          <div class="pinyin-slots" id="sp-slots"></div>
          <div class="pinyin-bank-row" id="sp-bank"></div>
          <div class="feedback-banner" id="sp-feedback"></div>
          <div class="action-buttons">
            <button id="sp-clear" class="action-btn btn-secondary" type="button">↩️ 重拼</button>
            <button id="sp-check" class="action-btn btn-primary" type="button">✨ 檢查拼字！</button>
          </div>
        `;

        const slotsEl = body.querySelector('#sp-slots');
        const bankEl = body.querySelector('#sp-bank');
        const feedback = body.querySelector('#sp-feedback');

        function renderState() {
          slotsEl.innerHTML = '';
          for (let i = 0; i < current.word.length; i++) {
            const slot = document.createElement('div');
            const idx = chosenIndices[i];
            slot.className = `pinyin-slot ${idx !== undefined ? 'filled' : ''}`;
            slot.style.fontFamily = "'Fredoka', sans-serif";
            slot.textContent = idx !== undefined ? bankLetters[idx] : '';
            slot.addEventListener('click', () => {
              if (idx !== undefined) {
                chosenIndices.splice(i, 1);
                App.sfx.remove();
                renderState();
              }
            });
            slotsEl.appendChild(slot);
          }

          bankEl.innerHTML = '';
          bankLetters.forEach((ch, idx) => {
            const btn = document.createElement('button');
            btn.className = `pinyin-pick-btn ${chosenIndices.includes(idx) ? 'selected' : ''}`;
            btn.style.fontFamily = "'Fredoka', sans-serif";
            btn.type = 'button';
            btn.textContent = ch;
            btn.disabled = chosenIndices.includes(idx);
            btn.addEventListener('click', () => {
              if (chosenIndices.length >= current.word.length) return;
              chosenIndices.push(idx);
              App.sfx.pop(740);
              App.speak(ch, 'en-US');
              feedback.textContent = '';
              feedback.className = 'feedback-banner';
              renderState();
            });
            bankEl.appendChild(btn);
          });
        }

        body.querySelector('#sp-speak').addEventListener('click', () => App.speak(current.word, 'en-US', true));
        body.querySelector('#sp-hint').addEventListener('click', () => {
          feedback.textContent = `💡 提示：${current.word.split('').join(' - ')}`;
          feedback.className = 'feedback-banner info';
        });
        body.querySelector('#sp-clear').addEventListener('click', () => {
          chosenIndices = [];
          App.sfx.remove();
          renderState();
        });
        body.querySelector('#sp-check').addEventListener('click', () => {
          if (chosenIndices.length < current.word.length) {
            App.sfx.nudge();
            feedback.textContent = '還沒填滿 3 個字母喔！';
            feedback.className = 'feedback-banner info';
            return;
          }
          const attempt = chosenIndices.map((i) => bankLetters[i]).join('');
          if (attempt === current.word) {
            App.showCelebration({
              emoji: `${current.emoji}🎉`,
              title: 'Awesome！拼對了！',
              equation: `${current.word} ＝ ${current.zh}`,
              message: `太棒了！你會拼 ${current.word} 囉！`,
              speakText: `太棒了！拼對囉！`,
              onNext: () => startRound(true)
            });
          } else {
            App.sfx.nudge();
            feedback.textContent = `拼成 ${attempt} 了，按「↩️ 重拼」或看提示再試一次！`;
            feedback.className = 'feedback-banner warn';
          }
        });

        renderState();
        if (shouldSpeak) App.speak(current.word, 'en-US');
      }

      startRound(autoSpeak);
    }
  });
})();
