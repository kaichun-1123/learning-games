(() => {
  'use strict';

  const App = window.KidsApp;

  // All 37 Bopomofo symbols with natural zh-TW TTS homophones + kid-friendly words
  const ZHUYIN_LIST = [
    // 聲母 (21)
    { sym: 'ㄅ', read: '波', word: '包子', emoji: '🥟', group: '聲母' },
    { sym: 'ㄆ', read: '坡', word: '葡萄', emoji: '🍇', group: '聲母' },
    { sym: 'ㄇ', read: '摸', word: '貓咪', emoji: '🐱', group: '聲母' },
    { sym: 'ㄈ', read: '佛', word: '飛機', emoji: '✈️', group: '聲母' },
    { sym: 'ㄉ', read: '得', word: '大象', emoji: '🐘', group: '聲母' },
    { sym: 'ㄊ', read: '特', word: '兔子', emoji: '🐰', group: '聲母' },
    { sym: 'ㄋ', read: '呢', word: '牛奶', emoji: '🥛', group: '聲母' },
    { sym: 'ㄌ', read: '勒', word: '老鼠', emoji: '🐭', group: '聲母' },
    { sym: 'ㄍ', read: '哥', word: '狗狗', emoji: '🐶', group: '聲母' },
    { sym: 'ㄎ', read: '科', word: '恐龍', emoji: '🦕', group: '聲母' },
    { sym: 'ㄏ', read: '喝', word: '花朵', emoji: '🌸', group: '聲母' },
    { sym: 'ㄐ', read: '雞', word: '小雞', emoji: '🐤', group: '聲母' },
    { sym: 'ㄑ', read: '七', word: '氣球', emoji: '🎈', group: '聲母' },
    { sym: 'ㄒ', read: '西', word: '西瓜', emoji: '🍉', group: '聲母' },
    { sym: 'ㄓ', read: '知', word: '小豬', emoji: '🐷', group: '聲母' },
    { sym: 'ㄔ', read: '吃', word: '車子', emoji: '🚗', group: '聲母' },
    { sym: 'ㄕ', read: '獅', word: '獅子', emoji: '🦁', group: '聲母' },
    { sym: 'ㄖ', read: '日', word: '太陽日', emoji: '☀️', group: '聲母' },
    { sym: 'ㄗ', read: '資', word: '草莓籽', emoji: '🌱', group: '聲母' },
    { sym: 'ㄘ', read: '雌', word: '刺蝟', emoji: '🦔', group: '聲母' },
    { sym: 'ㄙ', read: '思', word: '雨傘', emoji: '☂️', group: '聲母' },
    // 介音 (3)
    { sym: 'ㄧ', read: '衣', word: '衣服', emoji: '👕', group: '介音' },
    { sym: 'ㄨ', read: '屋', word: '烏龜', emoji: '🐢', group: '介音' },
    { sym: 'ㄩ', read: '魚', word: '小魚', emoji: '🐟', group: '介音' },
    // 韻母 (13)
    { sym: 'ㄚ', read: '阿', word: '阿姨', emoji: '👩', group: '韻母' },
    { sym: 'ㄛ', read: '喔', word: '公雞喔', emoji: '🐓', group: '韻母' },
    { sym: 'ㄜ', read: '鵝', word: '天鵝', emoji: '🦢', group: '韻母' },
    { sym: 'ㄝ', read: '耶', word: '樹葉', emoji: '🍃', group: '韻母' },
    { sym: 'ㄞ', read: '哀', word: '愛心', emoji: '❤️', group: '韻母' },
    { sym: 'ㄟ', read: '欸', word: '杯子', emoji: '🥤', group: '韻母' },
    { sym: 'ㄠ', read: '凹', word: '包包', emoji: '🎒', group: '韻母' },
    { sym: 'ㄡ', read: '歐', word: '海鷗', emoji: '🕊️', group: '韻母' },
    { sym: 'ㄢ', read: '安', word: '高山', emoji: '⛰️', group: '韻母' },
    { sym: 'ㄣ', read: '恩', word: '大門', emoji: '🚪', group: '韻母' },
    { sym: 'ㄤ', read: '昂', word: '糖果', emoji: '🍬', group: '韻母' },
    { sym: 'ㄥ', read: '亨', word: '蜜蜂', emoji: '🐝', group: '韻母' },
    { sym: 'ㄦ', read: '兒', word: '耳朵', emoji: '👂', group: '韻母' }
  ];

  // ==================== GAME 2: 注音練習 (zhuyin) ====================
  App.registerGame('zhuyin', {
    mount(container) {
      if (typeof App.preloadZhuyinAll === 'function') App.preloadZhuyinAll();
      let mode = 'learn'; // 'learn' | 'quiz'
      let currentTarget = null;

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="learn">📖 點讀發音表</button>
            <button class="mode-tab" data-mode="quiz">🎧 聽聲音找注音</button>
          </div>
        </div>
        <section class="panel-card" id="zy-body"></section>
      `;

      const body = container.querySelector('#zy-body');

      function renderLearn() {
        const groups = ['聲母', '介音', '韻母'];
        body.innerHTML = `
          <div class="zhuyin-spotlight" id="zy-spotlight">
            <div class="spotlight-symbol">ㄅ</div>
            <div class="spotlight-emoji">🥟</div>
            <div>
              <button id="zy-word-btn" class="spotlight-word-btn" title="點我聽詞語">
                <div class="spotlight-word">ㄅ・包子</div>
              </button>
              <div class="speech-actions" style="margin-top:6px;">
                <button id="zy-replay" class="mini-pill">🔈 注音＋詞語</button>
                <button id="zy-speak-word" class="mini-pill">🗣️ 只聽詞語</button>
              </div>
            </div>
          </div>
          <div class="zhuyin-board" id="zy-board"></div>
        `;

        const board = body.querySelector('#zy-board');
        const spotlight = body.querySelector('#zy-spotlight');
        let lastItem = ZHUYIN_LIST[0];

        function selectSymbol(item, tileEl) {
          lastItem = item;
          App.sfx.pop(720);
          spotlight.querySelector('.spotlight-symbol').textContent = item.sym;
          spotlight.querySelector('.spotlight-emoji').textContent = item.emoji;
          spotlight.querySelector('.spotlight-word').textContent = `${item.sym}・${item.word}`;
          body.querySelectorAll('.zhuyin-tile').forEach((t) => t.classList.remove('active-speak'));
          if (tileEl) tileEl.classList.add('active-speak');
          App.playZhuyin(item.sym, {
            force: true,
            onEnded: () => App.speak(item.word, 'zh-TW', true)
          });
        }

        body.querySelector('#zy-replay').addEventListener('click', () => {
          App.playZhuyin(lastItem.sym, {
            force: true,
            onEnded: () => App.speak(lastItem.word, 'zh-TW', true)
          });
        });

        const speakWordOnly = () => App.speak(lastItem.word, 'zh-TW', true);
        body.querySelector('#zy-speak-word').addEventListener('click', speakWordOnly);
        body.querySelector('#zy-word-btn').addEventListener('click', speakWordOnly);

        groups.forEach((grp) => {
          const wrap = document.createElement('div');
          wrap.innerHTML = `<div class="zhuyin-group-title">${grp}</div>`;
          const grid = document.createElement('div');
          grid.className = 'zhuyin-grid';

          ZHUYIN_LIST.filter((z) => z.group === grp).forEach((item) => {
            const btn = document.createElement('button');
            btn.className = 'zhuyin-tile';
            btn.innerHTML = `<span class="zhuyin-char">${item.sym}</span><span class="zhuyin-mini">${item.emoji}</span>`;
            btn.addEventListener('click', () => selectSymbol(item, btn));
            grid.appendChild(btn);
          });

          wrap.appendChild(grid);
          board.appendChild(wrap);
        });
      }

      function renderQuiz(shouldSpeak = true) {
        const pool = App.shuffle(ZHUYIN_LIST);
        currentTarget = pool[0];
        const options = App.shuffle(pool.slice(0, 4));

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🦉</div>
            <div class="speech-bubble">
              <p>請聽聲音，找出「<strong>${currentTarget.word}</strong> ${currentTarget.emoji}」開頭或代表的注音符號！</p>
              <div class="speech-actions">
                <button id="zy-quiz-speak" class="mini-pill">🔈 再聽一次發音</button>
              </div>
            </div>
          </div>
          <div class="quiz-choices" id="zy-choices"></div>
          <div class="feedback-banner" id="zy-feedback"></div>
        `;

        const choicesEl = body.querySelector('#zy-choices');
        const feedbackEl = body.querySelector('#zy-feedback');

        const speakPrompt = () => {
          App.playZhuyin(currentTarget.sym, {
            force: true,
            onEnded: () => App.speak(`${currentTarget.word}的注音`, 'zh-TW', true)
          });
        };
        body.querySelector('#zy-quiz-speak').addEventListener('click', speakPrompt);

        options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.className = 'quiz-choice-btn';
          btn.innerHTML = `<span>${opt.sym}</span>`;
          btn.addEventListener('click', () => {
            if (opt.sym === currentTarget.sym) {
              btn.classList.add('correct');
              App.showCelebration({
                emoji: `${currentTarget.emoji}🎉`,
                title: '答對了！你好厲害！',
                equation: `${currentTarget.sym} ＝ ${currentTarget.word}`,
                message: `你認識注音「${currentTarget.sym}」囉！`,
                speakText: `答對了！${currentTarget.word}`,
                onNext: () => renderQuiz(true)
              });
            } else {
              btn.classList.add('wrong');
              App.sfx.nudge();
              const msg = `那是「${opt.sym}」（${opt.word}），再聽一次找找看喔！`;
              feedbackEl.textContent = msg;
              feedbackEl.className = 'feedback-banner warn';
              App.playZhuyin(opt.sym, {
                onEnded: () => App.speak('再試一次喔', 'zh-TW')
              });
              setTimeout(() => btn.classList.remove('wrong'), 450);
            }
          });
          choicesEl.appendChild(btn);
        });

        if (shouldSpeak) {
          App.playZhuyin(currentTarget.sym, {
            onEnded: () => App.speak(`${currentTarget.word}的注音`, 'zh-TW')
          });
        }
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

  // ==================== GAME 3: 注音拼音 (pinyin) ====================
  const PINYIN_WORDS_2 = [
    { word: '貓', emoji: '🐱', init: 'ㄇ', final: 'ㄠ', tone: 'ˉ', hint: 'ㄇ + ㄠ（一聲）' },
    { word: '狗', emoji: '🐶', init: 'ㄍ', final: 'ㄡ', tone: 'ˇ', hint: 'ㄍ + ㄡ（三聲）' },
    { word: '豬', emoji: '🐷', init: 'ㄓ', final: 'ㄨ', tone: 'ˉ', hint: 'ㄓ + ㄨ（一聲）' },
    { word: '馬', emoji: '🐴', init: 'ㄇ', final: 'ㄚ', tone: 'ˇ', hint: 'ㄇ + ㄚ（三聲）' },
    { word: '兔', emoji: '🐰', init: 'ㄊ', final: 'ㄨ', tone: 'ˋ', hint: 'ㄊ + ㄨ（四聲）' },
    { word: '虎', emoji: '🐯', init: 'ㄏ', final: 'ㄨ', tone: 'ˇ', hint: 'ㄏ + ㄨ（三聲）' },
    { word: '鹿', emoji: '🦌', init: 'ㄌ', final: 'ㄨ', tone: 'ˋ', hint: 'ㄌ + ㄨ（四聲）' },
    { word: '車', emoji: '🚗', init: 'ㄔ', final: 'ㄜ', tone: 'ˉ', hint: 'ㄔ + ㄜ（一聲）' },
    { word: '書', emoji: '📖', init: 'ㄕ', final: 'ㄨ', tone: 'ˉ', hint: 'ㄕ + ㄨ（一聲）' },
    { word: '筆', emoji: '✏️', init: 'ㄅ', final: 'ㄧ', tone: 'ˇ', hint: 'ㄅ + ㄧ（三聲）' },
    { word: '樹', emoji: '🌳', init: 'ㄕ', final: 'ㄨ', tone: 'ˋ', hint: 'ㄕ + ㄨ（四聲）' },
    { word: '糖', emoji: '🍬', init: 'ㄊ', final: 'ㄤ', tone: 'ˊ', hint: 'ㄊ + ㄤ（二聲）' },
    { word: '蛋', emoji: '🥚', init: 'ㄉ', final: 'ㄢ', tone: 'ˋ', hint: 'ㄉ + ㄢ（四聲）' },
    { word: '飯', emoji: '🍚', init: 'ㄈ', final: 'ㄢ', tone: 'ˋ', hint: 'ㄈ + ㄢ（四聲）' },
    { word: '帽', emoji: '🧢', init: 'ㄇ', final: 'ㄠ', tone: 'ˋ', hint: 'ㄇ + ㄠ（四聲）' },
    { word: '燈', emoji: '💡', init: 'ㄉ', final: 'ㄥ', tone: 'ˉ', hint: 'ㄉ + ㄥ（一聲）' },
    { word: '門', emoji: '🚪', init: 'ㄇ', final: 'ㄣ', tone: 'ˊ', hint: 'ㄇ + ㄣ（二聲）' },
    { word: '杯', emoji: '🥤', init: 'ㄅ', final: 'ㄟ', tone: 'ˉ', hint: 'ㄅ + ㄟ（一聲）' },
    { word: '包', emoji: '🎒', init: 'ㄅ', final: 'ㄠ', tone: 'ˉ', hint: 'ㄅ + ㄠ（一聲）' },
    { word: '山', emoji: '⛰️', init: 'ㄕ', final: 'ㄢ', tone: 'ˉ', hint: 'ㄕ + ㄢ（一聲）' }
  ];

  // Three-symbol combinations: 聲母 + 介音 (ㄧ/ㄨ/ㄩ) + 韻母
  const PINYIN_WORDS_3 = [
    { word: '花', emoji: '🌼', init: 'ㄏ', medial: 'ㄨ', final: 'ㄚ', tone: 'ˉ', hint: 'ㄏ + ㄨ + ㄚ（一聲）' },
    { word: '瓜', emoji: '🍉', init: 'ㄍ', medial: 'ㄨ', final: 'ㄚ', tone: 'ˉ', hint: 'ㄍ + ㄨ + ㄚ（一聲）' },
    { word: '家', emoji: '🏠', init: 'ㄐ', medial: 'ㄧ', final: 'ㄚ', tone: 'ˉ', hint: 'ㄐ + ㄧ + ㄚ（一聲）' },
    { word: '蝦', emoji: '🦐', init: 'ㄒ', medial: 'ㄧ', final: 'ㄚ', tone: 'ˉ', hint: 'ㄒ + ㄧ + ㄚ（一聲）' },
    { word: '鳥', emoji: '🐦', init: 'ㄋ', medial: 'ㄧ', final: 'ㄠ', tone: 'ˇ', hint: 'ㄋ + ㄧ + ㄠ（三聲）' },
    { word: '橋', emoji: '🌉', init: 'ㄑ', medial: 'ㄧ', final: 'ㄠ', tone: 'ˊ', hint: 'ㄑ + ㄧ + ㄠ（二聲）' },
    { word: '笑', emoji: '😄', init: 'ㄒ', medial: 'ㄧ', final: 'ㄠ', tone: 'ˋ', hint: 'ㄒ + ㄧ + ㄠ（四聲）' },
    { word: '果', emoji: '🍎', init: 'ㄍ', medial: 'ㄨ', final: 'ㄛ', tone: 'ˇ', hint: 'ㄍ + ㄨ + ㄛ（三聲）' },
    { word: '火', emoji: '🔥', init: 'ㄏ', medial: 'ㄨ', final: 'ㄛ', tone: 'ˇ', hint: 'ㄏ + ㄨ + ㄛ（三聲）' },
    { word: '桌', emoji: '🪑', init: 'ㄓ', medial: 'ㄨ', final: 'ㄛ', tone: 'ˉ', hint: 'ㄓ + ㄨ + ㄛ（一聲）' },
    { word: '船', emoji: '⛵', init: 'ㄔ', medial: 'ㄨ', final: 'ㄢ', tone: 'ˊ', hint: 'ㄔ + ㄨ + ㄢ（二聲）' },
    { word: '雪', emoji: '❄️', init: 'ㄒ', medial: 'ㄩ', final: 'ㄝ', tone: 'ˇ', hint: 'ㄒ + ㄩ + ㄝ（三聲）' },
    { word: '熊', emoji: '🐻', init: 'ㄒ', medial: 'ㄩ', final: 'ㄥ', tone: 'ˊ', hint: 'ㄒ + ㄩ + ㄥ（二聲）' },
    { word: '星', emoji: '⭐', init: 'ㄒ', medial: 'ㄧ', final: 'ㄥ', tone: 'ˉ', hint: 'ㄒ + ㄧ + ㄥ（一聲）' },
    { word: '牛', emoji: '🐮', init: 'ㄋ', medial: 'ㄧ', final: 'ㄡ', tone: 'ˊ', hint: 'ㄋ + ㄧ + ㄡ（二聲）' },
    { word: '球', emoji: '⚽', init: 'ㄑ', medial: 'ㄧ', final: 'ㄡ', tone: 'ˊ', hint: 'ㄑ + ㄧ + ㄡ（二聲）' },
    { word: '天', emoji: '☁️', init: 'ㄊ', medial: 'ㄧ', final: 'ㄢ', tone: 'ˉ', hint: 'ㄊ + ㄧ + ㄢ（一聲）' },
    { word: '麵', emoji: '🍜', init: 'ㄇ', medial: 'ㄧ', final: 'ㄢ', tone: 'ˋ', hint: 'ㄇ + ㄧ + ㄢ（四聲）' },
    { word: '象', emoji: '🐘', init: 'ㄒ', medial: 'ㄧ', final: 'ㄤ', tone: 'ˋ', hint: 'ㄒ + ㄧ + ㄤ（四聲）' },
    { word: '水', emoji: '💧', init: 'ㄕ', medial: 'ㄨ', final: 'ㄟ', tone: 'ˇ', hint: 'ㄕ + ㄨ + ㄟ（三聲）' }
  ];

  const TONES = [
    { mark: 'ˉ', label: '一聲' },
    { mark: 'ˊ', label: '二聲' },
    { mark: 'ˇ', label: '三聲' },
    { mark: 'ˋ', label: '四聲' }
  ];

  const INITIAL_POOL = ['ㄅ', 'ㄆ', 'ㄇ', 'ㄈ', 'ㄉ', 'ㄊ', 'ㄋ', 'ㄌ', 'ㄍ', 'ㄎ', 'ㄏ', 'ㄐ', 'ㄑ', 'ㄒ', 'ㄓ', 'ㄔ', 'ㄕ'];
  const MEDIAL_POOL = ['ㄧ', 'ㄨ', 'ㄩ'];
  const FINAL_POOL = ['ㄚ', 'ㄛ', 'ㄜ', 'ㄝ', 'ㄧ', 'ㄨ', 'ㄟ', 'ㄠ', 'ㄡ', 'ㄢ', 'ㄣ', 'ㄤ', 'ㄥ'];
  const FINAL_POOL_3 = ['ㄚ', 'ㄛ', 'ㄝ', 'ㄟ', 'ㄠ', 'ㄡ', 'ㄢ', 'ㄤ', 'ㄥ'];

  App.registerGame('pinyin', {
    mount(container) {
      if (typeof App.preloadZhuyinAll === 'function') App.preloadZhuyinAll();

      let comboMode = 'two'; // 'two' (2拼) | 'three' (3拼) | 'mix' (混合)
      let withTone = false;  // false: 不含聲調 | true: 加上聲調
      let current = null;
      let pickedInit = '';
      let pickedMedial = '';
      let pickedFinal = '';
      let pickedTone = '';

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-combo="two">🐣 兩拼（2個）</button>
            <button class="mode-tab" data-combo="three">🌟 三拼（3個）</button>
            <button class="mode-tab" data-combo="mix">🎲 混合挑戰</button>
          </div>
          <div class="level-toggle">
            <button class="level-btn active" data-tone="0">不含聲調</button>
            <button class="level-btn" data-tone="1">加上聲調</button>
          </div>
        </div>
        <section class="panel-card" id="py-body"></section>
      `;

      const body = container.querySelector('#py-body');

      function pickDistractors(pool, answer, count) {
        const others = App.shuffle(pool.filter((x) => x !== answer)).slice(0, count);
        return App.shuffle([answer, ...others]);
      }

      function pickWord() {
        if (comboMode === 'two') return App.pickRandom(PINYIN_WORDS_2);
        if (comboMode === 'three') return App.pickRandom(PINYIN_WORDS_3);
        return App.pickRandom([...PINYIN_WORDS_2, ...PINYIN_WORDS_3]);
      }

      function renderRound(shouldSpeak = true) {
        current = pickWord();
        const isThree = Boolean(current.medial);
        pickedInit = '';
        pickedMedial = '';
        pickedFinal = '';
        pickedTone = '';

        const initChoices = pickDistractors(INITIAL_POOL, current.init, 3);
        const finalPool = isThree ? FINAL_POOL_3 : FINAL_POOL;
        const finalChoices = pickDistractors(finalPool, current.final, 3);

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🐼</div>
            <div class="speech-bubble">
              <p>請拼出「<strong>${current.word}</strong>」的${isThree ? '三個' : '兩個'}注音！</p>
              <div class="speech-actions">
                <button id="py-speak" class="mini-pill" type="button">🔈 聽讀音</button>
                <button id="py-hint" class="mini-pill hint-pill" type="button">💡 看提示</button>
              </div>
            </div>
          </div>

          <div class="pinyin-target-card">
            <div class="pinyin-pic">${current.emoji}</div>
            <div class="pinyin-word-big">${current.word}</div>
          </div>

          <div class="pinyin-slots ${isThree ? 'slots-three' : ''}">
            <div class="pinyin-slot" id="slot-init"><span class="pinyin-slot-label">聲母</span></div>
            <div class="math-operator">+</div>
            ${isThree ? '<div class="pinyin-slot" id="slot-medial"><span class="pinyin-slot-label">介音</span></div><div class="math-operator">+</div>' : ''}
            <div class="pinyin-slot" id="slot-final"><span class="pinyin-slot-label">韻母</span></div>
            ${withTone ? '<div class="pinyin-slot" id="slot-tone"><span class="pinyin-slot-label">聲調</span></div>' : ''}
          </div>

          <div class="pinyin-bank">
            <div>
              <div class="zhuyin-group-title" style="text-align:center;">① 選聲母（第一個）</div>
              <div class="pinyin-bank-row" id="bank-init"></div>
            </div>
            ${isThree ? `
              <div>
                <div class="zhuyin-group-title" style="text-align:center;">② 選介音（中間的 ㄧ / ㄨ / ㄩ）</div>
                <div class="pinyin-bank-row" id="bank-medial"></div>
              </div>
            ` : ''}
            <div>
              <div class="zhuyin-group-title" style="text-align:center;">${isThree ? '③ 選韻母（最後一個）' : '② 選韻母（第二個）'}</div>
              <div class="pinyin-bank-row" id="bank-final"></div>
            </div>
            ${withTone ? `
              <div>
                <div class="zhuyin-group-title" style="text-align:center;">${isThree ? '④ 選聲調' : '③ 選聲調'}</div>
                <div class="pinyin-bank-row" id="bank-tone"></div>
              </div>
            ` : ''}
          </div>

          <div class="feedback-banner" id="py-feedback"></div>
          <div class="action-buttons">
            <button id="py-check" class="action-btn btn-primary" type="button">✨ 檢查拼音！</button>
          </div>
        `;

        const feedback = body.querySelector('#py-feedback');
        const slotInit = body.querySelector('#slot-init');
        const slotMedial = body.querySelector('#slot-medial');
        const slotFinal = body.querySelector('#slot-final');
        const slotTone = body.querySelector('#slot-tone');

        function updateSlots() {
          slotInit.innerHTML = pickedInit ? pickedInit : '<span class="pinyin-slot-label">聲母</span>';
          slotInit.classList.toggle('filled', !!pickedInit);
          if (slotMedial) {
            slotMedial.innerHTML = pickedMedial ? pickedMedial : '<span class="pinyin-slot-label">介音</span>';
            slotMedial.classList.toggle('filled', !!pickedMedial);
          }
          slotFinal.innerHTML = pickedFinal ? pickedFinal : '<span class="pinyin-slot-label">韻母</span>';
          slotFinal.classList.toggle('filled', !!pickedFinal);
          if (slotTone) {
            slotTone.innerHTML = pickedTone ? pickedTone : '<span class="pinyin-slot-label">聲調</span>';
            slotTone.classList.toggle('filled', !!pickedTone);
          }
        }

        initChoices.forEach((sym) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'pinyin-pick-btn';
          btn.textContent = sym;
          btn.addEventListener('click', () => {
            pickedInit = sym;
            App.sfx.pop(680);
            body.querySelectorAll('#bank-init .pinyin-pick-btn').forEach((b) => b.classList.toggle('selected', b === btn));
            App.playZhuyin(sym);
            updateSlots();
          });
          body.querySelector('#bank-init').appendChild(btn);
        });

        if (isThree) {
          MEDIAL_POOL.forEach((sym) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pinyin-pick-btn';
            btn.textContent = sym;
            btn.addEventListener('click', () => {
              pickedMedial = sym;
              App.sfx.pop(730);
              body.querySelectorAll('#bank-medial .pinyin-pick-btn').forEach((b) => b.classList.toggle('selected', b === btn));
              App.playZhuyin(sym);
              updateSlots();
            });
            body.querySelector('#bank-medial').appendChild(btn);
          });
        }

        finalChoices.forEach((sym) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'pinyin-pick-btn';
          btn.textContent = sym;
          btn.addEventListener('click', () => {
            pickedFinal = sym;
            App.sfx.pop(780);
            body.querySelectorAll('#bank-final .pinyin-pick-btn').forEach((b) => b.classList.toggle('selected', b === btn));
            App.playZhuyin(sym);
            updateSlots();
          });
          body.querySelector('#bank-final').appendChild(btn);
        });

        if (withTone) {
          TONES.forEach((t) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pinyin-pick-btn';
            btn.textContent = t.mark;
            btn.title = t.label;
            btn.addEventListener('click', () => {
              pickedTone = t.mark;
              App.sfx.pop(860);
              body.querySelectorAll('#bank-tone .pinyin-pick-btn').forEach((b) => b.classList.toggle('selected', b === btn));
              updateSlots();
            });
            body.querySelector('#bank-tone').appendChild(btn);
          });
        }

        body.querySelector('#py-speak').addEventListener('click', () => {
          App.speak(`${current.word}，請拼出${current.word}的注音`, 'zh-TW', true);
        });

        body.querySelector('#py-hint').addEventListener('click', () => {
          feedback.textContent = `💡 小提示：${current.hint}`;
          feedback.className = 'feedback-banner info';
        });

        body.querySelector('#py-check').addEventListener('click', () => {
          if (!pickedInit || (isThree && !pickedMedial) || !pickedFinal || (withTone && !pickedTone)) {
            App.sfx.nudge();
            feedback.textContent = '還沒選完喔！每個格子都要選一個符號～';
            feedback.className = 'feedback-banner info';
            return;
          }
          const ok = pickedInit === current.init
            && (!isThree || pickedMedial === current.medial)
            && pickedFinal === current.final
            && (!withTone || pickedTone === current.tone);
          if (ok) {
            const fullZhuyin = `${current.init}${current.medial || ''}${current.final}${current.tone === 'ˉ' ? '' : current.tone}`;
            App.showCelebration({
              emoji: `${current.emoji}🎉`,
              title: '拼音小天才！',
              equation: `${current.word} ＝ ${fullZhuyin}`,
              message: `太棒了！你成功拼出「${current.word}」囉！`,
              speakText: `太棒了！你拼出了${current.word}`,
              onNext: () => renderRound(true)
            });
          } else {
            App.sfx.nudge();
            feedback.textContent = '差一點點喔！再聽一次讀音，或點「💡 看提示」試試看～';
            feedback.className = 'feedback-banner warn';
            App.speak(`再試試看喔，${current.word}`);
          }
        });

        if (shouldSpeak) App.speak(`請拼出，${current.word}`);
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          comboMode = tab.dataset.combo;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          renderRound(true);
        });
      });

      container.querySelectorAll('.level-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          withTone = btn.dataset.tone === '1';
          container.querySelectorAll('.level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          renderRound(true);
        });
      });

      renderRound(false);
    }
  });
})();
