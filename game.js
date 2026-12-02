(() => {
  'use strict';

  // --- Shop Data ---
  const SHOP_ITEMS = [
    { name: '蘋果', emoji: '🍎' },
    { name: '香蕉', emoji: '🍌' },
    { name: '草莓', emoji: '🍓' },
    { name: '西瓜', emoji: '🍉' },
    { name: '葡萄', emoji: '🍇' },
    { name: '牛奶', emoji: '🥛' },
    { name: '甜甜圈', emoji: '🍩' },
    { name: '小蛋糕', emoji: '🧁' },
    { name: '飯糰', emoji: '🍙' },
    { name: '餅乾', emoji: '🍪' },
    { name: '布丁', emoji: '🍮' },
    { name: '冰淇淋', emoji: '🍦' },
    { name: '果汁', emoji: '🧃' },
    { name: '氣球', emoji: '🎈' },
    { name: '玩具車', emoji: '🚗' },
    { name: '彩色筆', emoji: '🖍️' },
    { name: '小鴨鴨', emoji: '🦆' },
    { name: '泰迪熊', emoji: '🧸' }
  ];

  const CUSTOMERS = [
    { name: '小熊', emoji: '🐻' },
    { name: '小兔', emoji: '🐰' },
    { name: '小貓', emoji: '🐱' },
    { name: '小狗', emoji: '🐶' },
    { name: '熊貓', emoji: '🐼' },
    { name: '小狐狸', emoji: '🦊' },
    { name: '無尾熊', emoji: '🐨' },
    { name: '小青蛙', emoji: '🐸' }
  ];

  const STICKERS = [
    { icon: '🌟', name: '見習小店員', stars: 3 },
    { icon: '🍎', name: '水果小達人', stars: 6 },
    { icon: '🧁', name: '甜點收銀員', stars: 9 },
    { icon: '🪙', name: '硬幣魔法師', stars: 12 },
    { icon: '🛒', name: '超級採購王', stars: 15 },
    { icon: '👑', name: '金牌小店長', stars: 18 }
  ];

  // --- Game State ---
  const STORAGE_KEY = 'little_shop_math_stars_v1';
  const state = {
    mode: 'single', // 'single' | 'addition' | 'change'
    maxAmount: 10,  // 10 | 20
    soundEnabled: true,
    voiceEnabled: true,
    stars: loadStars(),
    trayCoins: [],
    hintVisible: false,
    question: null
  };

  // --- DOM Elements ---
  const el = {
    starCount: document.getElementById('star-count'),
    btnSound: document.getElementById('btn-sound'),
    btnVoice: document.getElementById('btn-voice'),
    btnStickers: document.getElementById('btn-stickers'),
    modeTabs: document.querySelectorAll('.mode-tab'),
    levelBtns: document.querySelectorAll('.level-btn'),
    customerAvatar: document.getElementById('customer-avatar'),
    promptText: document.getElementById('prompt-text'),
    btnSpeakAgain: document.getElementById('btn-speak-again'),
    btnHint: document.getElementById('btn-hint'),
    counterDisplay: document.getElementById('counter-display'),
    hintPanel: document.getElementById('hint-panel'),
    trayTitle: document.getElementById('tray-title'),
    trayTotal: document.getElementById('tray-total'),
    coinTray: document.getElementById('coin-tray'),
    feedbackBanner: document.getElementById('feedback-banner'),
    walletCoins: document.getElementById('wallet-coins'),
    btnClear: document.getElementById('btn-clear'),
    btnCheck: document.getElementById('btn-check'),
    btnCheckLabel: document.getElementById('btn-check-label'),
    celebrationModal: document.getElementById('celebration-modal'),
    celebrationEmoji: document.getElementById('celebration-emoji'),
    celebrationEquation: document.getElementById('celebration-equation'),
    celebrationMsg: document.getElementById('celebration-msg'),
    btnNext: document.getElementById('btn-next'),
    stickerModal: document.getElementById('sticker-modal'),
    btnCloseStickers: document.getElementById('btn-close-stickers'),
    stickerStarTotal: document.getElementById('sticker-star-total'),
    stickerGrid: document.getElementById('sticker-grid'),
    confettiCanvas: document.getElementById('confetti-canvas')
  };

  // --- Audio (Web Audio API) ---
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
    if (!state.soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playCoinAdd(value) {
    const base = value === 10 ? 1046 : value === 5 ? 880 : 740;
    playTone(base, 0.1, 'triangle', 0.15, 0);
    playTone(base * 1.25, 0.14, 'sine', 0.12, 0.05);
  }

  function playCoinRemove() {
    playTone(520, 0.09, 'sine', 0.1, 0);
    playTone(390, 0.1, 'sine', 0.08, 0.04);
  }

  function playGentleNudge() {
    playTone(330, 0.14, 'triangle', 0.12, 0);
    playTone(280, 0.18, 'triangle', 0.12, 0.12);
  }

  function playSuccessFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, 0.22, 'triangle', 0.15, idx * 0.09);
    });
  }

  // --- Speech Synthesis (zh-TW) ---
  function speak(text) {
    if (!state.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-TW';
      utter.rate = 0.92;
      utter.pitch = 1.1;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore if speech synthesis is unavailable
    }
  }

  // --- Storage ---
  function loadStars() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  }

  function saveStars(count) {
    try {
      localStorage.setItem(STORAGE_KEY, String(count));
    } catch {
      // Ignore storage errors
    }
  }

  // --- Helpers ---
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickTwoDistinct(arr) {
    const first = pickRandom(arr);
    let second = pickRandom(arr);
    while (second.name === first.name) {
      second = pickRandom(arr);
    }
    return [first, second];
  }

  function getTraySum() {
    return state.trayCoins.reduce((sum, v) => sum + v, 0);
  }

  // --- Question Generation ---
  function generateQuestion() {
    const customer = pickRandom(CUSTOMERS);
    const maxAmt = state.maxAmount;

    if (state.mode === 'single') {
      const item = pickRandom(SHOP_ITEMS);
      const price = randInt(1, maxAmt);
      return {
        type: 'single',
        customer,
        items: [{ ...item, price }],
        target: price,
        prompt: `${customer.name}想買「${item.name}」，要 ${price} 元！請放剛好的硬幣付錢喔！`,
        equation: `${item.emoji} ${item.name} = ${price} 元`,
        successMsg: `${customer.name}開心地拿著${item.name}說謝謝你！`
      };
    }

    if (state.mode === 'addition') {
      const [itemA, itemB] = pickTwoDistinct(SHOP_ITEMS);
      const total = randInt(3, maxAmt);
      const priceA = randInt(1, total - 1);
      const priceB = total - priceA;
      return {
        type: 'addition',
        customer,
        items: [
          { ...itemA, price: priceA },
          { ...itemB, price: priceB }
        ],
        target: total,
        prompt: `${customer.name}買了「${itemA.name} ${priceA} 元」和「${itemB.name} ${priceB} 元」，一共要付多少錢呢？`,
        equation: `${priceA} + ${priceB} = ${total} 元`,
        successMsg: `${customer.name}把${itemA.name}和${itemB.name}放進購物袋囉！`
      };
    }

    // mode === 'change' (小老闆找零錢)
    const item = pickRandom(SHOP_ITEMS);
    const paid = maxAmt === 10 ? 10 : pickRandom([10, 15, 20]);
    const price = randInt(1, paid - 1);
    const change = paid - price;
    return {
      type: 'change',
      customer,
      items: [{ ...item, price }],
      paid,
      target: change,
      prompt: `${customer.name}買 ${price} 元的「${item.name}」，給了你 ${paid} 元，小老闆要找多少錢呢？`,
      equation: `${paid} - ${price} = ${change} 元`,
      successMsg: `${customer.name}收到 ${change} 元零錢，誇獎你是超棒的小老闆！`
    };
  }

  // --- Rendering ---
  function startNewRound(shouldSpeak = true) {
    state.trayCoins = [];
    state.hintVisible = false;
    state.question = generateQuestion();

    el.btnHint.classList.remove('active');
    el.hintPanel.classList.add('hidden');
    clearFeedback();

    renderQuestion();
    renderTray();
    updateWalletButtons();

    if (shouldSpeak) {
      speak(state.question.prompt);
    }
  }

  function renderQuestion() {
    const q = state.question;
    el.customerAvatar.textContent = q.customer.emoji;
    el.promptText.textContent = q.prompt;

    if (q.type === 'change') {
      el.trayTitle.textContent = '🪙 把要找給客人的零錢放進盤子裡';
      el.btnCheckLabel.textContent = '把零錢找給客人！';
    } else {
      el.trayTitle.textContent = '🪙 把硬幣放進盤子裡付錢';
      el.btnCheckLabel.textContent = '結帳付錢！';
    }

    el.counterDisplay.innerHTML = '';

    if (q.type === 'single') {
      el.counterDisplay.appendChild(createItemCard(q.items[0]));
    } else if (q.type === 'addition') {
      el.counterDisplay.appendChild(createItemCard(q.items[0]));
      const plus = document.createElement('div');
      plus.className = 'math-operator';
      plus.textContent = '+';
      el.counterDisplay.appendChild(plus);
      el.counterDisplay.appendChild(createItemCard(q.items[1]));
    } else if (q.type === 'change') {
      // Customer paid card
      const paidCard = document.createElement('div');
      paidCard.className = 'item-card customer-paid-card';
      paidCard.innerHTML = `
        <div class="item-emoji">💰</div>
        <div class="item-name">${q.customer.name}付了</div>
        <div class="price-tag paid-tag">${q.paid} 元</div>
      `;
      el.counterDisplay.appendChild(paidCard);

      const minus = document.createElement('div');
      minus.className = 'math-operator';
      minus.textContent = '−';
      el.counterDisplay.appendChild(minus);

      el.counterDisplay.appendChild(createItemCard(q.items[0]));
    }

    renderHintPanel();
  }

  function createItemCard(item) {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-emoji">${item.emoji}</div>
      <div class="item-name">${item.name}</div>
      <div class="price-tag">${item.price} 元</div>
    `;
    return card;
  }

  function renderHintPanel() {
    const q = state.question;
    el.hintPanel.innerHTML = '';

    const title = document.createElement('div');
    title.className = 'hint-title';
    const row = document.createElement('div');
    row.className = 'hint-dots-row';

    if (q.type === 'single') {
      title.textContent = `💡 一起數數看：${q.items[0].name}需要 ${q.target} 個 1 元`;
      row.appendChild(createDotGroup(q.target, 'dot-a', 1));
    } else if (q.type === 'addition') {
      const a = q.items[0].price;
      const b = q.items[1].price;
      title.textContent = `💡 數一數全部有幾個圓點：${a} 個加上 ${b} 個`;
      row.appendChild(createDotGroup(a, 'dot-a', 1));
      const plus = document.createElement('strong');
      plus.textContent = '+';
      row.appendChild(plus);
      row.appendChild(createDotGroup(b, 'dot-b', a + 1));
    } else if (q.type === 'change') {
      const price = q.items[0].price;
      const remain = q.target;
      title.textContent = `💡 客人給了 ${q.paid} 元，扣掉商品 ${price} 元（灰色），剩下的綠色就是找零喔！`;
      const group = document.createElement('div');
      group.className = 'dot-group';
      for (let i = 1; i <= q.paid; i++) {
        const dot = document.createElement('span');
        if (i <= price) {
          dot.className = 'count-dot dot-crossed';
          dot.textContent = i;
        } else {
          dot.className = 'count-dot dot-remain';
          dot.textContent = i - price;
        }
        group.appendChild(dot);
      }
      row.appendChild(group);
    }

    el.hintPanel.appendChild(title);
    el.hintPanel.appendChild(row);
  }

  function createDotGroup(count, cls, startNum) {
    const group = document.createElement('div');
    group.className = 'dot-group';
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('span');
      dot.className = `count-dot ${cls}`;
      dot.textContent = startNum + i;
      group.appendChild(dot);
    }
    return group;
  }

  function updateWalletButtons() {
    // Always show 1, 5, 10元 coins so kids can practice real Taiwan coins
    const coin10 = el.walletCoins.querySelector('[data-value="10"]');
    if (coin10) {
      coin10.style.display = 'flex';
    }
  }

  function renderTray() {
    const sum = getTraySum();
    el.trayTotal.textContent = sum;
    el.coinTray.innerHTML = '';

    if (state.trayCoins.length === 0) {
      const placeholder = document.createElement('span');
      placeholder.className = 'tray-placeholder';
      placeholder.textContent = '點下面的硬幣放進來 👆';
      el.coinTray.appendChild(placeholder);
      return;
    }

    state.trayCoins.forEach((value, idx) => {
      const btn = document.createElement('button');
      btn.className = `tray-coin coin-${value}`;
      btn.title = `點一下拿回 ${value} 元`;
      btn.setAttribute('aria-label', `拿回 ${value} 元硬幣`);
      btn.innerHTML = `<span class="coin-num">${value}</span><span class="coin-unit">元</span>`;
      btn.addEventListener('click', () => {
        removeCoinAt(idx);
      });
      el.coinTray.appendChild(btn);
    });
  }

  function addCoin(value) {
    if (state.trayCoins.length >= 25) {
      showFeedback('盤子快裝不下囉！可以試試看用 5 元或 10 元硬幣喔！', 'info');
      return;
    }
    state.trayCoins.push(value);
    playCoinAdd(value);
    clearFeedback();
    renderTray();
  }

  function removeCoinAt(index) {
    state.trayCoins.splice(index, 1);
    playCoinRemove();
    clearFeedback();
    renderTray();
  }

  function clearTray() {
    if (state.trayCoins.length === 0) return;
    state.trayCoins = [];
    playCoinRemove();
    clearFeedback();
    renderTray();
  }

  function showFeedback(message, type) {
    el.feedbackBanner.textContent = message;
    el.feedbackBanner.className = `feedback-banner ${type}`;
  }

  function clearFeedback() {
    el.feedbackBanner.textContent = '';
    el.feedbackBanner.className = 'feedback-banner';
  }

  // --- Check Answer ---
  function checkAnswer() {
    const q = state.question;
    const sum = getTraySum();

    if (sum === 0) {
      playGentleNudge();
      const msg = '盤子還是空的喔！先點下面的硬幣放進來吧～';
      showFeedback(msg, 'info');
      speak(msg);
      return;
    }

    if (sum < q.target) {
      playGentleNudge();
      const diff = q.target - sum;
      const msg = `現在有 ${sum} 元，還差 ${diff} 元喔！再放一點硬幣試試看～`;
      showFeedback(msg, 'warn');
      speak(msg);
      return;
    }

    if (sum > q.target) {
      playGentleNudge();
      const diff = sum - q.target;
      const msg = `現在有 ${sum} 元，多了 ${diff} 元喔！點一下盤子上的硬幣拿回來吧～`;
      showFeedback(msg, 'warn');
      speak(msg);
      return;
    }

    // Correct!
    handleCorrectAnswer();
  }

  function handleCorrectAnswer() {
    const q = state.question;
    state.stars += 1;
    saveStars(state.stars);
    updateStarDisplay();

    playSuccessFanfare();
    launchConfetti();

    el.celebrationEmoji.textContent = `${q.customer.emoji}🎉`;
    el.celebrationEquation.textContent = q.equation;
    el.celebrationMsg.textContent = q.successMsg;
    el.celebrationModal.classList.remove('hidden');

    speak(`太棒了！算對囉！${q.successMsg}`);
  }

  function updateStarDisplay() {
    el.starCount.textContent = state.stars;
  }

  // --- Sticker Book ---
  function openStickerBook() {
    el.stickerStarTotal.textContent = state.stars;
    el.stickerGrid.innerHTML = '';

    STICKERS.forEach((sticker) => {
      const unlocked = state.stars >= sticker.stars;
      const slot = document.createElement('div');
      slot.className = `sticker-slot ${unlocked ? '' : 'locked'}`;
      slot.innerHTML = `
        <div class="sticker-icon">${sticker.icon}</div>
        <div class="sticker-name">${sticker.name}</div>
        <div class="sticker-req">${unlocked ? '已獲得 ✨' : `需要 ${sticker.stars} 顆 ⭐`}</div>
      `;
      el.stickerGrid.appendChild(slot);
    });

    el.stickerModal.classList.remove('hidden');
  }

  // --- Confetti Effect ---
  function launchConfetti() {
    const canvas = el.confettiCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#FF6B6B', '#FFD166', '#4ECDC4', '#52C41A', '#4D96FF', '#FF8C42'];
    const particles = Array.from({ length: 70 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 200,
      y: canvas.height / 2 - 40,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -11 - 3,
      size: Math.random() * 8 + 6,
      color: pickRandom(colors),
      rotation: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
      life: 1
    }));

    let frame = 0;
    function tick() {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rotation += p.vr;
        p.life -= 0.015;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      });

      if (alive && frame < 90) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    requestAnimationFrame(tick);
  }

  // --- Event Listeners ---
  function bindEvents() {
    // Coin wallet buttons
    el.walletCoins.querySelectorAll('.coin-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.dataset.value, 10);
        addCoin(val);
      });
    });

    el.btnClear.addEventListener('click', clearTray);
    el.btnCheck.addEventListener('click', checkAnswer);

    el.btnNext.addEventListener('click', () => {
      el.celebrationModal.classList.add('hidden');
      startNewRound(true);
    });

    el.btnSpeakAgain.addEventListener('click', () => {
      if (state.question) {
        const prevVoice = state.voiceEnabled;
        state.voiceEnabled = true;
        speak(state.question.prompt);
        state.voiceEnabled = prevVoice;
      }
    });

    el.btnHint.addEventListener('click', () => {
      state.hintVisible = !state.hintVisible;
      el.btnHint.classList.toggle('active', state.hintVisible);
      el.hintPanel.classList.toggle('hidden', !state.hintVisible);
    });

    // Mode tabs
    el.modeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const newMode = tab.dataset.mode;
        if (newMode === state.mode) return;
        state.mode = newMode;
        el.modeTabs.forEach((t) => {
          const active = t.dataset.mode === newMode;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        startNewRound(true);
      });
    });

    // Level toggle (10 / 20)
    el.levelBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const newMax = parseInt(btn.dataset.max, 10);
        if (newMax === state.maxAmount) return;
        state.maxAmount = newMax;
        el.levelBtns.forEach((b) => b.classList.toggle('active', b === btn));
        startNewRound(true);
      });
    });

    // Sound & Voice toggles
    el.btnSound.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      el.btnSound.classList.toggle('active', state.soundEnabled);
      el.btnSound.querySelector('.btn-emoji').textContent = state.soundEnabled ? '🔊' : '🔇';
    });

    el.btnVoice.addEventListener('click', () => {
      state.voiceEnabled = !state.voiceEnabled;
      el.btnVoice.classList.toggle('active', state.voiceEnabled);
      if (!state.voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    });

    // Sticker book modal
    el.btnStickers.addEventListener('click', openStickerBook);
    el.btnCloseStickers.addEventListener('click', () => {
      el.stickerModal.classList.add('hidden');
    });
    el.stickerModal.addEventListener('click', (e) => {
      if (e.target === el.stickerModal) {
        el.stickerModal.classList.add('hidden');
      }
    });
  }

  // --- Init ---
  updateStarDisplay();
  bindEvents();
  startNewRound(false);
})();
