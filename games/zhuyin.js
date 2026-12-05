(() => {
  'use strict';

  const App = window.KidsApp;

  // All 37 Bopomofo symbols with 3 varied kid-friendly example words each
  const ZHUYIN_LIST = [
    // 聲母 (21)
    { sym: 'ㄅ', read: '波', group: '聲母', examples: [{ word: '包子', emoji: '🥟' }, { word: '書包', emoji: '🎒' }, { word: '布丁', emoji: '🍮' }] },
    { sym: 'ㄆ', read: '坡', group: '聲母', examples: [{ word: '葡萄', emoji: '🍇' }, { word: '蘋果', emoji: '🍎' }, { word: '螃蟹', emoji: '🦀' }] },
    { sym: 'ㄇ', read: '摸', group: '聲母', examples: [{ word: '貓咪', emoji: '🐱' }, { word: '帽子', emoji: '🧢' }, { word: '蜜蜂', emoji: '🐝' }] },
    { sym: 'ㄈ', read: '佛', group: '聲母', examples: [{ word: '飛機', emoji: '✈️' }, { word: '飯糰', emoji: '🍙' }, { word: '鳳梨', emoji: '🍍' }] },
    { sym: 'ㄉ', read: '得', group: '聲母', examples: [{ word: '大象', emoji: '🐘' }, { word: '蛋糕', emoji: '🎂' }, { word: '電燈', emoji: '💡' }] },
    { sym: 'ㄊ', read: '特', group: '聲母', examples: [{ word: '兔子', emoji: '🐰' }, { word: '太陽', emoji: '☀️' }, { word: '糖果', emoji: '🍬' }] },
    { sym: 'ㄋ', read: '呢', group: '聲母', examples: [{ word: '牛奶', emoji: '🥛' }, { word: '小鳥', emoji: '🐦' }, { word: '南瓜', emoji: '🎃' }] },
    { sym: 'ㄌ', read: '勒', group: '聲母', examples: [{ word: '老鼠', emoji: '🐭' }, { word: '老虎', emoji: '🐯' }, { word: '禮物', emoji: '🎁' }] },
    { sym: 'ㄍ', read: '哥', group: '聲母', examples: [{ word: '狗狗', emoji: '🐶' }, { word: '公車', emoji: '🚌' }, { word: '果汁', emoji: '🧃' }] },
    { sym: 'ㄎ', read: '科', group: '聲母', examples: [{ word: '恐龍', emoji: '🦕' }, { word: '褲子', emoji: '👖' }, { word: '口罩', emoji: '😷' }] },
    { sym: 'ㄏ', read: '喝', group: '聲母', examples: [{ word: '花朵', emoji: '🌸' }, { word: '猴子', emoji: '🐵' }, { word: '蝴蝶', emoji: '🦋' }] },
    { sym: 'ㄐ', read: '雞', group: '聲母', examples: [{ word: '小雞', emoji: '🐤' }, { word: '橘子', emoji: '🍊' }, { word: '雞蛋', emoji: '🥚' }] },
    { sym: 'ㄑ', read: '七', group: '聲母', examples: [{ word: '氣球', emoji: '🎈' }, { word: '企鵝', emoji: '🐧' }, { word: '汽車', emoji: '🚗' }] },
    { sym: 'ㄒ', read: '西', group: '聲母', examples: [{ word: '西瓜', emoji: '🍉' }, { word: '星星', emoji: '⭐' }, { word: '鞋子', emoji: '👟' }] },
    { sym: 'ㄓ', read: '知', group: '聲母', examples: [{ word: '小豬', emoji: '🐷' }, { word: '蜘蛛', emoji: '🕷️' }, { word: '竹子', emoji: '🎋' }] },
    { sym: 'ㄔ', read: '吃', group: '聲母', examples: [{ word: '車子', emoji: '🚗' }, { word: '長頸鹿', emoji: '🦒' }, { word: '茶杯', emoji: '🍵' }] },
    { sym: 'ㄕ', read: '獅', group: '聲母', examples: [{ word: '獅子', emoji: '🦁' }, { word: '書本', emoji: '📖' }, { word: '手套', emoji: '🧤' }] },
    { sym: 'ㄖ', read: '日', group: '聲母', examples: [{ word: '太陽日', emoji: '☀️' }, { word: '熱狗', emoji: '🌭' }, { word: '日曆', emoji: '📅' }] },
    { sym: 'ㄗ', read: '資', group: '聲母', examples: [{ word: '草莓籽', emoji: '🌱' }, { word: '嘴巴', emoji: '👄' }, { word: '足球', emoji: '⚽' }] },
    { sym: 'ㄘ', read: '雌', group: '聲母', examples: [{ word: '刺蝟', emoji: '🦔' }, { word: '草莓', emoji: '🍓' }, { word: '彩虹', emoji: '🌈' }] },
    { sym: 'ㄙ', read: '思', group: '聲母', examples: [{ word: '雨傘', emoji: '☂️' }, { word: '松鼠', emoji: '🐿️' }, { word: '三明治', emoji: '🥪' }] },
    // 介音 (3)
    { sym: 'ㄧ', read: '衣', group: '介音', examples: [{ word: '衣服', emoji: '👕' }, { word: '椅子', emoji: '🪑' }, { word: '醫生', emoji: '🩺' }] },
    { sym: 'ㄨ', read: '屋', group: '介音', examples: [{ word: '烏龜', emoji: '🐢' }, { word: '房子屋', emoji: '🏠' }, { word: '無尾熊', emoji: '🐨' }] },
    { sym: 'ㄩ', read: '魚', group: '介音', examples: [{ word: '小魚', emoji: '🐟' }, { word: '雨傘', emoji: '☂️' }, { word: '月亮', emoji: '🌙' }] },
    // 韻母 (13)
    { sym: 'ㄚ', read: '阿', group: '韻母', examples: [{ word: '阿姨', emoji: '👩' }, { word: '小鴨', emoji: '🦆' }, { word: '西瓜', emoji: '🍉' }] },
    { sym: 'ㄛ', read: '喔', group: '韻母', examples: [{ word: '公雞喔', emoji: '🐓' }, { word: '蘿蔔', emoji: '🥕' }, { word: '蘋果', emoji: '🍎' }] },
    { sym: 'ㄜ', read: '鵝', group: '韻母', examples: [{ word: '天鵝', emoji: '🦢' }, { word: '車子', emoji: '🚗' }, { word: '可樂', emoji: '🥤' }] },
    { sym: 'ㄝ', read: '耶', group: '韻母', examples: [{ word: '樹葉', emoji: '🍃' }, { word: '蝴蝶', emoji: '🦋' }, { word: '雪花', emoji: '❄️' }] },
    { sym: 'ㄞ', read: '哀', group: '韻母', examples: [{ word: '愛心', emoji: '❤️' }, { word: '白菜', emoji: '🥬' }, { word: '牛奶', emoji: '🥛' }] },
    { sym: 'ㄟ', read: '欸', group: '韻母', examples: [{ word: '杯子', emoji: '🥤' }, { word: '飛機', emoji: '✈️' }, { word: '草莓', emoji: '🍓' }] },
    { sym: 'ㄠ', read: '凹', group: '韻母', examples: [{ word: '包包', emoji: '🎒' }, { word: '小貓', emoji: '🐱' }, { word: '桃子', emoji: '🍑' }] },
    { sym: 'ㄡ', read: '歐', group: '韻母', examples: [{ word: '海鷗', emoji: '🕊️' }, { word: '小狗', emoji: '🐶' }, { word: '猴子', emoji: '🐵' }] },
    { sym: 'ㄢ', read: '安', group: '韻母', examples: [{ word: '高山', emoji: '⛰️' }, { word: '飯糰', emoji: '🍙' }, { word: '香蕉', emoji: '🍌' }] },
    { sym: 'ㄣ', read: '恩', group: '韻母', examples: [{ word: '大門', emoji: '🚪' }, { word: '森林', emoji: '🌲' }, { word: '盆栽', emoji: '🪴' }] },
    { sym: 'ㄤ', read: '昂', group: '韻母', examples: [{ word: '糖果', emoji: '🍬' }, { word: '綿羊', emoji: '🐑' }, { word: '大象', emoji: '🐘' }] },
    { sym: 'ㄥ', read: '亨', group: '韻母', examples: [{ word: '蜜蜂', emoji: '🐝' }, { word: '電燈', emoji: '💡' }, { word: '風箏', emoji: '🪁' }] },
    { sym: 'ㄦ', read: '兒', group: '韻母', examples: [{ word: '耳朵', emoji: '👂' }, { word: '兒童', emoji: '🧒' }, { word: '耳機', emoji: '🎧' }] }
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
        const wordCycleIdx = {};
        let lastItem = ZHUYIN_LIST[0];
        let lastEx = ZHUYIN_LIST[0].examples[0];

        function selectSymbol(item, tileEl) {
          const isSame = lastItem && lastItem.sym === item.sym;
          const prevIdx = wordCycleIdx[item.sym] ?? -1;
          const nextIdx = isSame ? (prevIdx + 1) % item.examples.length : (prevIdx === -1 ? 0 : prevIdx);
          wordCycleIdx[item.sym] = nextIdx;
          const ex = item.examples[nextIdx];

          lastItem = item;
          lastEx = ex;
          App.sfx.pop(720);
          spotlight.querySelector('.spotlight-symbol').textContent = item.sym;
          spotlight.querySelector('.spotlight-emoji').textContent = ex.emoji;
          spotlight.querySelector('.spotlight-word').textContent = `${item.sym}・${ex.word}`;
          if (tileEl) {
            tileEl.querySelector('.zhuyin-mini').textContent = ex.emoji;
          }
          body.querySelectorAll('.zhuyin-tile').forEach((t) => t.classList.remove('active-speak'));
          if (tileEl) tileEl.classList.add('active-speak');
          App.playZhuyin(item.sym, {
            force: true,
            onEnded: () => App.speak(ex.word, 'zh-TW', true)
          });
        }

        body.querySelector('#zy-replay').addEventListener('click', () => {
          App.playZhuyin(lastItem.sym, {
            force: true,
            onEnded: () => App.speak(lastEx.word, 'zh-TW', true)
          });
        });

        const speakWordOnly = () => App.speak(lastEx.word, 'zh-TW', true);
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
            btn.innerHTML = `<span class="zhuyin-char">${item.sym}</span><span class="zhuyin-mini">${item.examples[0].emoji}</span>`;
            btn.addEventListener('click', () => selectSymbol(item, btn));
            grid.appendChild(btn);
          });

          wrap.appendChild(grid);
          board.appendChild(wrap);
        });
      }

      let quizDeck = [];
      function nextQuizTarget() {
        if (quizDeck.length === 0) quizDeck = App.shuffle(ZHUYIN_LIST);
        return quizDeck.pop();
      }

      function renderQuiz(shouldSpeak = true) {
        currentTarget = nextQuizTarget();
        const targetEx = App.pickRandom(currentTarget.examples);
        const distractors = App.shuffle(ZHUYIN_LIST.filter((z) => z.sym !== currentTarget.sym)).slice(0, 3);
        const options = App.shuffle([currentTarget, ...distractors]);

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🦉</div>
            <div class="speech-bubble">
              <p>請聽聲音，找出「<strong>${targetEx.word}</strong> ${targetEx.emoji}」開頭或代表的注音符號！</p>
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
            onEnded: () => App.speak(`${targetEx.word}的注音`, 'zh-TW', true)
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
                emoji: `${targetEx.emoji}🎉`,
                title: '答對了！你好厲害！',
                equation: `${currentTarget.sym} ＝ ${targetEx.word}`,
                message: `你認識注音「${currentTarget.sym}」囉！`,
                speakText: `答對了！${targetEx.word}`,
                onNext: () => renderQuiz(true)
              });
            } else {
              btn.classList.add('wrong');
              App.sfx.nudge();
              const optWord = opt.examples[0].word;
              const msg = `那是「${opt.sym}」（${optWord}），再聽一次找找看喔！`;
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
            onEnded: () => App.speak(`${targetEx.word}的注音`, 'zh-TW')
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
    { word: '猴', emoji: '🐵', init: 'ㄏ', final: 'ㄡ', tone: 'ˊ', hint: 'ㄏ + ㄡ（二聲）' },
    { word: '蜂', emoji: '🐝', init: 'ㄈ', final: 'ㄥ', tone: 'ˉ', hint: 'ㄈ + ㄥ（一聲）' },
    { word: '鼠', emoji: '🐭', init: 'ㄕ', final: 'ㄨ', tone: 'ˇ', hint: 'ㄕ + ㄨ（三聲）' },
    { word: '蛇', emoji: '🐍', init: 'ㄕ', final: 'ㄜ', tone: 'ˊ', hint: 'ㄕ + ㄜ（二聲）' },
    { word: '雞', emoji: '🐔', init: 'ㄐ', final: 'ㄧ', tone: 'ˉ', hint: 'ㄐ + ㄧ（一聲）' },
    { word: '鴨', emoji: '🦆', init: 'ㄧ', final: 'ㄚ', tone: 'ˉ', hint: 'ㄧ + ㄚ（一聲）' },
    { word: '蛙', emoji: '🐸', init: 'ㄨ', final: 'ㄚ', tone: 'ˉ', hint: 'ㄨ + ㄚ（一聲）' },
    { word: '羊', emoji: '🐑', init: 'ㄧ', final: 'ㄤ', tone: 'ˊ', hint: 'ㄧ + ㄤ（二聲）' },
    { word: '車', emoji: '🚗', init: 'ㄔ', final: 'ㄜ', tone: 'ˉ', hint: 'ㄔ + ㄜ（一聲）' },
    { word: '書', emoji: '📖', init: 'ㄕ', final: 'ㄨ', tone: 'ˉ', hint: 'ㄕ + ㄨ（一聲）' },
    { word: '筆', emoji: '✏️', init: 'ㄅ', final: 'ㄧ', tone: 'ˇ', hint: 'ㄅ + ㄧ（三聲）' },
    { word: '樹', emoji: '🌳', init: 'ㄕ', final: 'ㄨ', tone: 'ˋ', hint: 'ㄕ + ㄨ（四聲）' },
    { word: '草', emoji: '🌿', init: 'ㄘ', final: 'ㄠ', tone: 'ˇ', hint: 'ㄘ + ㄠ（三聲）' },
    { word: '葉', emoji: '🍃', init: 'ㄧ', final: 'ㄝ', tone: 'ˋ', hint: 'ㄧ + ㄝ（四聲）' },
    { word: '糖', emoji: '🍬', init: 'ㄊ', final: 'ㄤ', tone: 'ˊ', hint: 'ㄊ + ㄤ（二聲）' },
    { word: '蛋', emoji: '🥚', init: 'ㄉ', final: 'ㄢ', tone: 'ˋ', hint: 'ㄉ + ㄢ（四聲）' },
    { word: '飯', emoji: '🍚', init: 'ㄈ', final: 'ㄢ', tone: 'ˋ', hint: 'ㄈ + ㄢ（四聲）' },
    { word: '茶', emoji: '🍵', init: 'ㄔ', final: 'ㄚ', tone: 'ˊ', hint: 'ㄔ + ㄚ（二聲）' },
    { word: '湯', emoji: '🍲', init: 'ㄊ', final: 'ㄤ', tone: 'ˉ', hint: 'ㄊ + ㄤ（一聲）' },
    { word: '桃', emoji: '🍑', init: 'ㄊ', final: 'ㄠ', tone: 'ˊ', hint: 'ㄊ + ㄠ（二聲）' },
    { word: '梨', emoji: '🍐', init: 'ㄌ', final: 'ㄧ', tone: 'ˊ', hint: 'ㄌ + ㄧ（二聲）' },
    { word: '莓', emoji: '🍓', init: 'ㄇ', final: 'ㄟ', tone: 'ˊ', hint: 'ㄇ + ㄟ（二聲）' },
    { word: '奶', emoji: '🥛', init: 'ㄋ', final: 'ㄞ', tone: 'ˇ', hint: 'ㄋ + ㄞ（三聲）' },
    { word: '菜', emoji: '🥬', init: 'ㄘ', final: 'ㄞ', tone: 'ˋ', hint: 'ㄘ + ㄞ（四聲）' },
    { word: '帽', emoji: '🧢', init: 'ㄇ', final: 'ㄠ', tone: 'ˋ', hint: 'ㄇ + ㄠ（四聲）' },
    { word: '褲', emoji: '👖', init: 'ㄎ', final: 'ㄨ', tone: 'ˋ', hint: 'ㄎ + ㄨ（四聲）' },
    { word: '傘', emoji: '☂️', init: 'ㄙ', final: 'ㄢ', tone: 'ˇ', hint: 'ㄙ + ㄢ（三聲）' },
    { word: '燈', emoji: '💡', init: 'ㄉ', final: 'ㄥ', tone: 'ˉ', hint: 'ㄉ + ㄥ（一聲）' },
    { word: '門', emoji: '🚪', init: 'ㄇ', final: 'ㄣ', tone: 'ˊ', hint: 'ㄇ + ㄣ（二聲）' },
    { word: '杯', emoji: '🥤', init: 'ㄅ', final: 'ㄟ', tone: 'ˉ', hint: 'ㄅ + ㄟ（一聲）' },
    { word: '包', emoji: '🎒', init: 'ㄅ', final: 'ㄠ', tone: 'ˉ', hint: 'ㄅ + ㄠ（一聲）' },
    { word: '山', emoji: '⛰️', init: 'ㄕ', final: 'ㄢ', tone: 'ˉ', hint: 'ㄕ + ㄢ（一聲）' },
    { word: '風', emoji: '💨', init: 'ㄈ', final: 'ㄥ', tone: 'ˉ', hint: 'ㄈ + ㄥ（一聲）' },
    { word: '雷', emoji: '⚡', init: 'ㄌ', final: 'ㄟ', tone: 'ˊ', hint: 'ㄌ + ㄟ（二聲）' },
    { word: '月', emoji: '🌙', init: 'ㄩ', final: 'ㄝ', tone: 'ˋ', hint: 'ㄩ + ㄝ（四聲）' },
    { word: '手', emoji: '✋', init: 'ㄕ', final: 'ㄡ', tone: 'ˇ', hint: 'ㄕ + ㄡ（三聲）' },
    { word: '鼻', emoji: '👃', init: 'ㄅ', final: 'ㄧ', tone: 'ˊ', hint: 'ㄅ + ㄧ（二聲）' },
    { word: '牙', emoji: '🦷', init: 'ㄧ', final: 'ㄚ', tone: 'ˊ', hint: 'ㄧ + ㄚ（二聲）' },
    { word: '鼓', emoji: '🥁', init: 'ㄍ', final: 'ㄨ', tone: 'ˇ', hint: 'ㄍ + ㄨ（三聲）' }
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
    { word: '鍋', emoji: '🍳', init: 'ㄍ', medial: 'ㄨ', final: 'ㄛ', tone: 'ˉ', hint: 'ㄍ + ㄨ + ㄛ（一聲）' },
    { word: '船', emoji: '⛵', init: 'ㄔ', medial: 'ㄨ', final: 'ㄢ', tone: 'ˊ', hint: 'ㄔ + ㄨ + ㄢ（二聲）' },
    { word: '雪', emoji: '❄️', init: 'ㄒ', medial: 'ㄩ', final: 'ㄝ', tone: 'ˇ', hint: 'ㄒ + ㄩ + ㄝ（三聲）' },
    { word: '鞋', emoji: '👟', init: 'ㄒ', medial: 'ㄧ', final: 'ㄝ', tone: 'ˊ', hint: 'ㄒ + ㄧ + ㄝ（二聲）' },
    { word: '蝶', emoji: '🦋', init: 'ㄉ', medial: 'ㄧ', final: 'ㄝ', tone: 'ˊ', hint: 'ㄉ + ㄧ + ㄝ（二聲）' },
    { word: '熊', emoji: '🐻', init: 'ㄒ', medial: 'ㄩ', final: 'ㄥ', tone: 'ˊ', hint: 'ㄒ + ㄩ + ㄥ（二聲）' },
    { word: '龍', emoji: '🐉', init: 'ㄌ', medial: 'ㄨ', final: 'ㄥ', tone: 'ˊ', hint: 'ㄌ + ㄨ + ㄥ（二聲）' },
    { word: '鐘', emoji: '⏰', init: 'ㄓ', medial: 'ㄨ', final: 'ㄥ', tone: 'ˉ', hint: 'ㄓ + ㄨ + ㄥ（一聲）' },
    { word: '星', emoji: '⭐', init: 'ㄒ', medial: 'ㄧ', final: 'ㄥ', tone: 'ˉ', hint: 'ㄒ + ㄧ + ㄥ（一聲）' },
    { word: '冰', emoji: '🧊', init: 'ㄅ', medial: 'ㄧ', final: 'ㄥ', tone: 'ˉ', hint: 'ㄅ + ㄧ + ㄥ（一聲）' },
    { word: '餅', emoji: '🍪', init: 'ㄅ', medial: 'ㄧ', final: 'ㄥ', tone: 'ˇ', hint: 'ㄅ + ㄧ + ㄥ（三聲）' },
    { word: '牛', emoji: '🐮', init: 'ㄋ', medial: 'ㄧ', final: 'ㄡ', tone: 'ˊ', hint: 'ㄋ + ㄧ + ㄡ（二聲）' },
    { word: '球', emoji: '⚽', init: 'ㄑ', medial: 'ㄧ', final: 'ㄡ', tone: 'ˊ', hint: 'ㄑ + ㄧ + ㄡ（二聲）' },
    { word: '天', emoji: '☁️', init: 'ㄊ', medial: 'ㄧ', final: 'ㄢ', tone: 'ˉ', hint: 'ㄊ + ㄧ + ㄢ（一聲）' },
    { word: '麵', emoji: '🍜', init: 'ㄇ', medial: 'ㄧ', final: 'ㄢ', tone: 'ˋ', hint: 'ㄇ + ㄧ + ㄢ（四聲）' },
    { word: '田', emoji: '🌾', init: 'ㄊ', medial: 'ㄧ', final: 'ㄢ', tone: 'ˊ', hint: 'ㄊ + ㄧ + ㄢ（二聲）' },
    { word: '象', emoji: '🐘', init: 'ㄒ', medial: 'ㄧ', final: 'ㄤ', tone: 'ˋ', hint: 'ㄒ + ㄧ + ㄤ（四聲）' },
    { word: '箱', emoji: '📦', init: 'ㄒ', medial: 'ㄧ', final: 'ㄤ', tone: 'ˉ', hint: 'ㄒ + ㄧ + ㄤ（一聲）' },
    { word: '床', emoji: '🛏️', init: 'ㄔ', medial: 'ㄨ', final: 'ㄤ', tone: 'ˊ', hint: 'ㄔ + ㄨ + ㄤ（二聲）' },
    { word: '窗', emoji: '🪟', init: 'ㄔ', medial: 'ㄨ', final: 'ㄤ', tone: 'ˉ', hint: 'ㄔ + ㄨ + ㄤ（一聲）' },
    { word: '光', emoji: '✨', init: 'ㄍ', medial: 'ㄨ', final: 'ㄤ', tone: 'ˉ', hint: 'ㄍ + ㄨ + ㄤ（一聲）' },
    { word: '水', emoji: '💧', init: 'ㄕ', medial: 'ㄨ', final: 'ㄟ', tone: 'ˇ', hint: 'ㄕ + ㄨ + ㄟ（三聲）' },
    { word: '龜', emoji: '🐢', init: 'ㄍ', medial: 'ㄨ', final: 'ㄟ', tone: 'ˉ', hint: 'ㄍ + ㄨ + ㄟ（一聲）' },
    { word: '嘴', emoji: '👄', init: 'ㄗ', medial: 'ㄨ', final: 'ㄟ', tone: 'ˇ', hint: 'ㄗ + ㄨ + ㄟ（三聲）' },
    { word: '筷', emoji: '🥢', init: 'ㄎ', medial: 'ㄨ', final: 'ㄞ', tone: 'ˋ', hint: 'ㄎ + ㄨ + ㄞ（四聲）' }
  ];

  const TONES = [
    { mark: 'ˉ', label: '一聲' },
    { mark: 'ˊ', label: '二聲' },
    { mark: 'ˇ', label: '三聲' },
    { mark: 'ˋ', label: '四聲' }
  ];

  const INITIAL_POOL = ['ㄅ', 'ㄆ', 'ㄇ', 'ㄈ', 'ㄉ', 'ㄊ', 'ㄋ', 'ㄌ', 'ㄍ', 'ㄎ', 'ㄏ', 'ㄐ', 'ㄑ', 'ㄒ', 'ㄓ', 'ㄔ', 'ㄕ', 'ㄗ', 'ㄘ', 'ㄙ', 'ㄧ', 'ㄨ', 'ㄩ'];
  const MEDIAL_POOL = ['ㄧ', 'ㄨ', 'ㄩ'];
  const FINAL_POOL = ['ㄚ', 'ㄛ', 'ㄜ', 'ㄝ', 'ㄞ', 'ㄟ', 'ㄠ', 'ㄡ', 'ㄢ', 'ㄣ', 'ㄤ', 'ㄥ', 'ㄧ', 'ㄨ'];
  const FINAL_POOL_3 = ['ㄚ', 'ㄛ', 'ㄝ', 'ㄞ', 'ㄟ', 'ㄠ', 'ㄡ', 'ㄢ', 'ㄤ', 'ㄥ'];

  App.registerGame('pinyin', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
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

      const pinyinDecks = { two: [], three: [], mix: [] };
      function pickWord() {
        const deck = pinyinDecks[comboMode];
        if (!deck.length) {
          const source = comboMode === 'two'
            ? PINYIN_WORDS_2
            : comboMode === 'three'
              ? PINYIN_WORDS_3
              : [...PINYIN_WORDS_2, ...PINYIN_WORDS_3];
          pinyinDecks[comboMode] = App.shuffle(source);
        }
        return pinyinDecks[comboMode].pop();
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

      renderRound(autoSpeak);
    }
  });
})();
