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
              stepIdx = 0;
              setTimeout(() => {
                App.showCelebration({
                  emoji: '🎹🌟',
                  title: '小小音樂家！',
                  equation: `${song.title} 演奏完成！`,
                  message: '彈得太好聽了！給你一顆星星！',
                  nextLabel: '再彈一次 🎵',
                  speakText: '彈得太好聽了！你是小小音樂家！',
                  onNext: updateGuide
                });
              }, 300);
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

  // ==================== 19. 顏色魔法鍋 (colormix) ====================
  const PAINTS = [
    { id: 'red', name: '紅色', hex: '#FF4D4F' },
    { id: 'yellow', name: '黃色', hex: '#FFD166' },
    { id: 'blue', name: '藍色', hex: '#4D96FF' },
    { id: 'white', name: '白色', hex: '#FFFFFF' }
  ];

  const MIX_RECIPES = [
    { pair: ['red', 'yellow'], name: '橘色', hex: '#FF8C42', emoji: '🍊' },
    { pair: ['blue', 'yellow'], name: '綠色', hex: '#52C41A', emoji: '🐸' },
    { pair: ['blue', 'red'], name: '紫色', hex: '#9254DE', emoji: '🍇' },
    { pair: ['red', 'white'], name: '粉紅色', hex: '#FF85C0', emoji: '🌸' },
    { pair: ['blue', 'white'], name: '淺藍色', hex: '#69C0FF', emoji: '☁️' }
  ];

  function findRecipe(a, b) {
    const key = [a, b].sort().join('+');
    return MIX_RECIPES.find((r) => r.pair.slice().sort().join('+') === key) || null;
  }

  App.registerGame('colormix', {
    mount(container) {
      let mode = 'quest'; // 'quest' | 'free'
      let target = null;
      let inPot = [];

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs">
            <button class="mode-tab active" data-mode="quest">✨ 魔法調色任務</button>
            <button class="mode-tab" data-mode="free">🎨 自由混色實驗</button>
          </div>
        </div>
        <section class="panel-card" id="cm-body"></section>
      `;

      const body = container.querySelector('#cm-body');

      function startRound(shouldSpeak = true) {
        inPot = [];
        target = mode === 'quest' ? App.pickRandom(MIX_RECIPES) : null;
        const prompt = mode === 'quest'
          ? `請把兩種顏料倒進魔法鍋，調出「${target.name} ${target.emoji}」吧！`
          : '點選任意兩種顏料倒進魔法鍋，看看會變出什麼神奇顏色！';

        body.innerHTML = `
          <div class="customer-area">
            <div class="customer-avatar">🧪</div>
            <div class="speech-bubble">
              <p>${prompt}</p>
              <div class="speech-actions">
                <button id="cm-speak" class="mini-pill" type="button">🔈 再聽一次</button>
              </div>
            </div>
          </div>

          <div class="pot-stage">
            <div class="magic-pot" id="cm-pot">魔法鍋</div>
            <div class="paint-palette" id="cm-palette"></div>
          </div>
          <div class="feedback-banner" id="cm-feedback"></div>
          <div class="action-buttons">
            <button id="cm-reset" class="action-btn btn-secondary" type="button">🧹 倒掉重調</button>
          </div>
        `;

        const potEl = body.querySelector('#cm-pot');
        const paletteEl = body.querySelector('#cm-palette');
        const feedback = body.querySelector('#cm-feedback');

        body.querySelector('#cm-speak').addEventListener('click', () => App.speak(prompt, 'zh-TW', true));
        body.querySelector('#cm-reset').addEventListener('click', () => {
          inPot = [];
          potEl.style.background = '#F4EFEA';
          potEl.style.color = '#3A2E2A';
          potEl.textContent = '魔法鍋';
          feedback.textContent = '';
          feedback.className = 'feedback-banner';
          App.sfx.remove();
        });

        PAINTS.forEach((p) => {
          const btn = document.createElement('button');
          btn.className = `paint-blob ${p.id === 'white' ? 'white-blob' : ''}`;
          btn.type = 'button';
          btn.style.background = p.hex;
          btn.textContent = p.name;
          btn.addEventListener('click', () => {
            if (inPot.length >= 2) return;
            if (inPot.includes(p.id)) {
              App.sfx.nudge();
              feedback.textContent = '這色已經加過了，試試看加另一種不同顏色喔！';
              feedback.className = 'feedback-banner info';
              return;
            }
            inPot.push(p.id);
            App.sfx.pop(740);

            if (inPot.length === 1) {
              potEl.style.background = p.hex;
              potEl.style.color = p.id === 'white' || p.id === 'yellow' ? '#3A2E2A' : '#FFF';
              potEl.textContent = `${p.name} + ?`;
              feedback.textContent = `已加入${p.name}，再選第二種顏色！`;
              feedback.className = 'feedback-banner info';
            } else {
              const recipe = findRecipe(inPot[0], inPot[1]);
              const p1 = PAINTS.find((x) => x.id === inPot[0]);
              const p2 = PAINTS.find((x) => x.id === inPot[1]);
              if (recipe) {
                potEl.style.background = recipe.hex;
                potEl.style.color = '#FFF';
                potEl.textContent = `${recipe.emoji} ${recipe.name}`;
                if (mode === 'free') {
                  App.sfx.success();
                  const msg = `哇！${p1.name}＋${p2.name} 變成了「${recipe.name} ${recipe.emoji}」！`;
                  feedback.textContent = msg;
                  feedback.className = 'feedback-banner ok';
                  App.speak(msg);
                } else if (recipe.name === target.name) {
                  App.showCelebration({
                    emoji: `${recipe.emoji}🎉`,
                    title: '魔法調色成功！',
                    equation: `${p1.name} + ${p2.name} = ${recipe.name}`,
                    message: `太神了！你調出漂亮的${recipe.name}囉！`,
                    speakText: `太棒了！${p1.name}加${p2.name}變成${recipe.name}`,
                    onNext: () => startRound(true)
                  });
                } else {
                  App.sfx.nudge();
                  feedback.textContent = `變成了${recipe.name}，但任務要的是「${target.name}」，按「倒掉重調」再試一次喔！`;
                  feedback.className = 'feedback-banner warn';
                }
              } else {
                potEl.style.background = '#FFF7CC';
                potEl.style.color = '#3A2E2A';
                potEl.textContent = '淺黃色';
                feedback.textContent = `${p1.name}＋${p2.name}變成淺黃色了，按「倒掉重調」試試其他組合吧！`;
                feedback.className = 'feedback-banner info';
              }
            }
          });
          paletteEl.appendChild(btn);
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

      startRound(false);
    }
  });

  // ==================== 20. 垃圾分類小幫手 (recycle) ====================
  const TRASH_ITEMS = [
    { name: '寶特瓶', emoji: '🧴', bin: 'recycle', tip: '寶特瓶洗乾淨要丟資源回收喔！' },
    { name: '廢報紙', emoji: '📰', bin: 'recycle', tip: '紙類可以回收再做成新紙！' },
    { name: '鋁罐飲料', emoji: '🥫', bin: 'recycle', tip: '金屬鐵鋁罐屬於資源回收！' },
    { name: '紙箱', emoji: '📦', bin: 'recycle', tip: '紙箱壓扁後要丟資源回收！' },
    { name: '香蕉皮', emoji: '🍌', bin: 'compost', tip: '果皮可以做成肥料，要丟廚餘桶！' },
    { name: '蘋果核', emoji: '🍎', bin: 'compost', tip: '吃剩的水果皮核屬於廚餘喔！' },
    { name: '西瓜皮', emoji: '🍉', bin: 'compost', tip: '西瓜皮是果皮，要丟廚餘！' },
    { name: '菜葉', emoji: '🥬', bin: 'compost', tip: '蔬菜葉子屬於廚餘回收！' },
    { name: '用過的衛生紙', emoji: '🧻', bin: 'trash', tip: '髒掉的衛生紙不能回收，要丟一般垃圾！' },
    { name: '破掉的氣球', emoji: '🎈', bin: 'trash', tip: '橡膠氣球屬於一般垃圾！' },
    { name: '髒掉的塑膠袋', emoji: '🛍️', bin: 'trash', tip: '油膩髒掉的袋子要丟一般垃圾！' },
    { name: '用完的電池', emoji: '🔋', bin: 'battery', tip: '廢電池含有化學物質，一定要交給電池回收！' }
  ];

  const BINS = [
    { id: 'recycle', cls: 'bin-recycle', emoji: '♻️', label: '資源回收' },
    { id: 'compost', cls: 'bin-compost', emoji: '🍏', label: '廚餘桶' },
    { id: 'trash', cls: 'bin-trash', emoji: '🗑️', label: '一般垃圾' },
    { id: 'battery', cls: 'bin-battery', emoji: '🔋', label: '電池回收' }
  ];

  App.registerGame('recycle', {
    mount(container) {
      container.innerHTML = `<section class="panel-card" id="rc-body"></section>`;
      const body = container.querySelector('#rc-body');

      function startRound(shouldSpeak = true) {
        const item = App.pickRandom(TRASH_ITEMS);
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

        BINS.forEach((b) => {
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

      startRound(false);
    }
  });
})();
