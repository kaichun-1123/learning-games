(() => {
  'use strict';

  const App = window.KidsApp;

  const SHOP_ITEMS = [
    { name: '蘋果', emoji: '🍎' }, { name: '香蕉', emoji: '🍌' },
    { name: '草莓', emoji: '🍓' }, { name: '西瓜', emoji: '🍉' },
    { name: '葡萄', emoji: '🍇' }, { name: '牛奶', emoji: '🥛' },
    { name: '甜甜圈', emoji: '🍩' }, { name: '小蛋糕', emoji: '🧁' },
    { name: '飯糰', emoji: '🍙' }, { name: '餅乾', emoji: '🍪' },
    { name: '布丁', emoji: '🍮' }, { name: '冰淇淋', emoji: '🍦' },
    { name: '果汁', emoji: '🧃' }, { name: '氣球', emoji: '🎈' },
    { name: '玩具車', emoji: '🚗' }, { name: '彩色筆', emoji: '🖍️' },
    { name: '小鴨鴨', emoji: '🦆' }, { name: '泰迪熊', emoji: '🧸' }
  ];

  const CUSTOMERS = [
    { name: '小熊', emoji: '🐻' }, { name: '小兔', emoji: '🐰' },
    { name: '小貓', emoji: '🐱' }, { name: '小狗', emoji: '🐶' },
    { name: '熊貓', emoji: '🐼' }, { name: '小狐狸', emoji: '🦊' },
    { name: '無尾熊', emoji: '🐨' }, { name: '小青蛙', emoji: '🐸' }
  ];

  function pickTwoDistinct(arr) {
    const first = App.pickRandom(arr);
    let second = App.pickRandom(arr);
    while (second.name === first.name) second = App.pickRandom(arr);
    return [first, second];
  }

  App.registerGame('shop', {
    mount(container, opts = {}) {
      const autoSpeak = Boolean(opts && opts.autoSpeak);
      const local = {
        mode: 'single',
        maxAmount: 10,
        trayCoins: [],
        hintVisible: false,
        question: null
      };

      container.innerHTML = `
        <div class="mode-bar">
          <div class="mode-tabs" role="tablist">
            <button class="mode-tab active" data-mode="single">🍎 認識價錢</button>
            <button class="mode-tab" data-mode="addition">🛍️ 買兩樣算加法</button>
            <button class="mode-tab" data-mode="change">🪙 小老闆找零錢</button>
          </div>
          <div class="level-toggle">
            <button class="level-btn active" data-max="10">10 元以內</button>
            <button class="level-btn" data-max="20">20 元以內</button>
          </div>
        </div>

        <section class="panel-card">
          <div class="customer-area">
            <div class="customer-avatar" id="shop-avatar">🐻</div>
            <div class="speech-bubble">
              <p id="shop-prompt"></p>
              <div class="speech-actions">
                <button id="shop-speak" class="mini-pill">🔈 再聽一次</button>
                <button id="shop-hint-btn" class="mini-pill hint-pill">💡 數數提示</button>
              </div>
            </div>
          </div>

          <div class="counter-display" id="shop-counter"></div>
          <div class="hint-panel hidden" id="shop-hint-panel"></div>

          <div class="tray-header">
            <span class="tray-title" id="shop-tray-title">🪙 把硬幣放進盤子裡付錢</span>
            <div class="tray-total-wrap">盤子裡有：<strong class="tray-total" id="shop-tray-total">0</strong>元</div>
          </div>
          <div class="coin-tray" id="shop-tray"></div>
          <div class="feedback-banner" id="shop-feedback"></div>

          <div class="wallet-coins" id="shop-wallet">
            <button class="coin-btn coin-1" data-value="1"><span class="coin-face"><span class="coin-num">1</span><span class="coin-unit">元</span></span></button>
            <button class="coin-btn coin-5" data-value="5"><span class="coin-face"><span class="coin-num">5</span><span class="coin-unit">元</span></span></button>
            <button class="coin-btn coin-10" data-value="10"><span class="coin-face"><span class="coin-num">10</span><span class="coin-unit">元</span></span></button>
          </div>

          <div class="action-buttons">
            <button id="shop-clear" class="action-btn btn-secondary">↩️ 清空重放</button>
            <button id="shop-check" class="action-btn btn-primary">✨ <span id="shop-check-label">結帳付錢！</span></button>
          </div>
        </section>
      `;

      const $ = (sel) => container.querySelector(sel);
      const els = {
        avatar: $('#shop-avatar'),
        prompt: $('#shop-prompt'),
        speakBtn: $('#shop-speak'),
        hintBtn: $('#shop-hint-btn'),
        counter: $('#shop-counter'),
        hintPanel: $('#shop-hint-panel'),
        trayTitle: $('#shop-tray-title'),
        trayTotal: $('#shop-tray-total'),
        tray: $('#shop-tray'),
        feedback: $('#shop-feedback'),
        checkLabel: $('#shop-check-label')
      };

      function getSum() {
        return local.trayCoins.reduce((a, b) => a + b, 0);
      }

      function generateQuestion() {
        const customer = App.pickRandom(CUSTOMERS);
        const maxAmt = local.maxAmount;

        if (local.mode === 'single') {
          const item = App.pickRandom(SHOP_ITEMS);
          const price = App.randInt(1, maxAmt);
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

        if (local.mode === 'addition') {
          const [a, b] = pickTwoDistinct(SHOP_ITEMS);
          const total = App.randInt(3, maxAmt);
          const priceA = App.randInt(1, total - 1);
          const priceB = total - priceA;
          return {
            type: 'addition',
            customer,
            items: [{ ...a, price: priceA }, { ...b, price: priceB }],
            target: total,
            prompt: `${customer.name}買了「${a.name} ${priceA} 元」和「${b.name} ${priceB} 元」，一共要付多少錢呢？`,
            equation: `${priceA} + ${priceB} = ${total} 元`,
            successMsg: `${customer.name}把${a.name}和${b.name}放進購物袋囉！`
          };
        }

        const item = App.pickRandom(SHOP_ITEMS);
        const paid = maxAmt === 10 ? 10 : App.pickRandom([10, 15, 20]);
        const price = App.randInt(1, paid - 1);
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

      function createItemCard(item) {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.innerHTML = `<div class="item-emoji">${item.emoji}</div><div class="item-name">${item.name}</div><div class="price-tag">${item.price} 元</div>`;
        return div;
      }

      function createDotGroup(count, cls, start) {
        const g = document.createElement('div');
        g.className = 'dot-group';
        for (let i = 0; i < count; i++) {
          const d = document.createElement('span');
          d.className = `count-dot ${cls}`;
          d.textContent = start + i;
          g.appendChild(d);
        }
        return g;
      }

      function renderHint() {
        const q = local.question;
        els.hintPanel.innerHTML = '';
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
        } else {
          const price = q.items[0].price;
          title.textContent = `💡 客人給了 ${q.paid} 元，扣掉商品 ${price} 元（灰色），剩下的綠色就是找零喔！`;
          const g = document.createElement('div');
          g.className = 'dot-group';
          for (let i = 1; i <= q.paid; i++) {
            const d = document.createElement('span');
            d.className = i <= price ? 'count-dot dot-crossed' : 'count-dot dot-remain';
            d.textContent = i <= price ? i : i - price;
            g.appendChild(d);
          }
          row.appendChild(g);
        }

        els.hintPanel.appendChild(title);
        els.hintPanel.appendChild(row);
      }

      function renderTray() {
        els.trayTotal.textContent = getSum();
        els.tray.innerHTML = '';
        if (local.trayCoins.length === 0) {
          els.tray.innerHTML = '<span class="tray-placeholder">點下面的硬幣放進來 👆</span>';
          return;
        }
        local.trayCoins.forEach((v, idx) => {
          const btn = document.createElement('button');
          btn.className = `tray-coin coin-${v}`;
          btn.innerHTML = `<span class="coin-num">${v}</span><span class="coin-unit">元</span>`;
          btn.addEventListener('click', () => {
            local.trayCoins.splice(idx, 1);
            App.sfx.remove();
            setFeedback('');
            renderTray();
          });
          els.tray.appendChild(btn);
        });
      }

      function setFeedback(msg, type = '') {
        els.feedback.textContent = msg;
        els.feedback.className = type ? `feedback-banner ${type}` : 'feedback-banner';
      }

      function startRound(shouldSpeak = true) {
        local.trayCoins = [];
        local.hintVisible = false;
        local.question = generateQuestion();
        els.hintBtn.classList.remove('active');
        els.hintPanel.classList.add('hidden');
        setFeedback('');

        const q = local.question;
        els.avatar.textContent = q.customer.emoji;
        els.prompt.textContent = q.prompt;
        els.trayTitle.textContent = q.type === 'change' ? '🪙 把要找給客人的零錢放進盤子裡' : '🪙 把硬幣放進盤子裡付錢';
        els.checkLabel.textContent = q.type === 'change' ? '把零錢找給客人！' : '結帳付錢！';

        els.counter.innerHTML = '';
        if (q.type === 'single') {
          els.counter.appendChild(createItemCard(q.items[0]));
        } else if (q.type === 'addition') {
          els.counter.appendChild(createItemCard(q.items[0]));
          const op = document.createElement('div');
          op.className = 'math-operator';
          op.textContent = '+';
          els.counter.appendChild(op);
          els.counter.appendChild(createItemCard(q.items[1]));
        } else {
          const paidCard = document.createElement('div');
          paidCard.className = 'item-card customer-paid-card';
          paidCard.innerHTML = `<div class="item-emoji">💰</div><div class="item-name">${q.customer.name}付了</div><div class="price-tag paid-tag">${q.paid} 元</div>`;
          els.counter.appendChild(paidCard);
          const op = document.createElement('div');
          op.className = 'math-operator';
          op.textContent = '−';
          els.counter.appendChild(op);
          els.counter.appendChild(createItemCard(q.items[0]));
        }

        renderHint();
        renderTray();
        if (shouldSpeak) App.speak(q.prompt);
      }

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          local.mode = tab.dataset.mode;
          container.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
          startRound(true);
        });
      });

      container.querySelectorAll('.level-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          local.maxAmount = parseInt(btn.dataset.max, 10);
          container.querySelectorAll('.level-btn').forEach((b) => b.classList.toggle('active', b === btn));
          startRound(true);
        });
      });

      container.querySelectorAll('.coin-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (local.trayCoins.length >= 25) {
            setFeedback('盤子快裝不下囉！可以試試用 5 元或 10 元硬幣喔！', 'info');
            return;
          }
          const v = parseInt(btn.dataset.value, 10);
          local.trayCoins.push(v);
          App.sfx.coin(v);
          setFeedback('');
          renderTray();
        });
      });

      $('#shop-clear').addEventListener('click', () => {
        if (!local.trayCoins.length) return;
        local.trayCoins = [];
        App.sfx.remove();
        setFeedback('');
        renderTray();
      });

      $('#shop-check').addEventListener('click', () => {
        const q = local.question;
        const sum = getSum();
        if (sum === 0) {
          App.sfx.nudge();
          const msg = '盤子還是空的喔！先點下面的硬幣放進來吧～';
          setFeedback(msg, 'info');
          App.speak(msg);
          return;
        }
        if (sum < q.target) {
          App.sfx.nudge();
          const msg = `現在有 ${sum} 元，還差 ${q.target - sum} 元喔！再放一點硬幣試試看～`;
          setFeedback(msg, 'warn');
          App.speak(msg);
          return;
        }
        if (sum > q.target) {
          App.sfx.nudge();
          const msg = `現在有 ${sum} 元，多了 ${sum - q.target} 元喔！點一下盤子上的硬幣拿回來吧～`;
          setFeedback(msg, 'warn');
          App.speak(msg);
          return;
        }
        App.showCelebration({
          emoji: `${q.customer.emoji}🎉`,
          title: '太棒了！算對囉！',
          equation: q.equation,
          message: q.successMsg,
          nextLabel: '下一位客人 ➡️',
          speakText: `太棒了！算對囉！${q.successMsg}`,
          onNext: () => startRound(true)
        });
      });

      els.speakBtn.addEventListener('click', () => App.speak(local.question.prompt, 'zh-TW', true));
      els.hintBtn.addEventListener('click', () => {
        local.hintVisible = !local.hintVisible;
        els.hintBtn.classList.toggle('active', local.hintVisible);
        els.hintPanel.classList.toggle('hidden', !local.hintVisible);
      });

      startRound(autoSpeak);
    }
  });
})();
