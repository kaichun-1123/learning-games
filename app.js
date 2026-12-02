(() => {
  'use strict';

  const App = window.KidsApp;
  let currentGameId = null;
  let currentCleanup = null;

  const el = {
    btnSound: document.getElementById('btn-sound'),
    btnVoice: document.getElementById('btn-voice'),
    btnVoiceSettings: document.getElementById('btn-voice-settings'),
    btnStickers: document.getElementById('btn-stickers'),
    btnCloseStickers: document.getElementById('btn-close-stickers'),
    btnClearData: document.getElementById('btn-clear-data'),
    btnReloadLatest: document.getElementById('btn-reload-latest'),
    stickerModal: document.getElementById('sticker-modal'),
    voiceModal: document.getElementById('voice-modal'),
    btnCloseVoice: document.getElementById('btn-close-voice'),
    voiceList: document.getElementById('voice-list'),
    voiceRateGroup: document.getElementById('voice-rate-group'),
    btnCelebrationNext: document.getElementById('btn-celebration-next'),
    navButtons: document.querySelectorAll('.game-nav-btn'),
    stage: document.getElementById('game-stage')
  };

  function switchGame(gameId, fromHash = false) {
    if (!App.games[gameId]) return;
    if (currentGameId === gameId) return;

    App.stopSpeaking();
    App.hideCelebration();

    if (typeof currentCleanup === 'function') {
      try {
        currentCleanup();
      } catch {
        // ignore
      }
      currentCleanup = null;
    }

    currentGameId = gameId;
    el.navButtons.forEach((btn) => {
      const active = btn.dataset.game === gameId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
      if (active) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });

    if (!fromHash) {
      try {
        history.replaceState(null, '', `#${gameId}`);
      } catch {
        // ignore
      }
    }

    el.stage.innerHTML = '';
    const cleanup = App.games[gameId].mount(el.stage);
    if (typeof cleanup === 'function') {
      currentCleanup = cleanup;
    }
  }

  function renderVoiceModal() {
    const voices = App.getZhVoices();
    el.voiceList.innerHTML = '';

    // Rate buttons
    el.voiceRateGroup.querySelectorAll('.level-btn').forEach((btn) => {
      const r = parseFloat(btn.dataset.rate);
      btn.classList.toggle('active', Math.abs(r - App.state.speechRate) < 0.03);
    });

    if (!voices.length) {
      el.voiceList.innerHTML = '<p class="voice-empty">目前瀏覽器尚未載入中文語音清單，將自動使用預設台灣中文語音。</p>';
      return;
    }

    const currentURI = App.state.selectedVoiceURI || voices[0].voiceURI;

    voices.forEach((v) => {
      const isTw = App.isTaiwanVoice(v);
      const isSelected = v.voiceURI === currentURI;
      const row = document.createElement('div');
      row.className = `voice-item ${isSelected ? 'active' : ''}`;
      row.innerHTML = `
        <button class="voice-pick-btn" type="button">
          <span class="voice-name">${isTw ? '🇹🇼 ' : ''}${v.name}</span>
          <span class="voice-lang">${v.lang}${isTw ? '・推薦台灣口音' : ''}</span>
        </button>
        <button class="mini-pill voice-test-btn" type="button">🔊 試聽</button>
      `;

      row.querySelector('.voice-pick-btn').addEventListener('click', () => {
        App.setVoiceURI(v.voiceURI);
        App.sfx.pop(740);
        renderVoiceModal();
        App.speak('你好！歡迎來到小小學習樂園！', 'zh-TW', true);
      });

      row.querySelector('.voice-test-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        App.setVoiceURI(v.voiceURI);
        renderVoiceModal();
        App.speak('哈囉小朋友，我們一起來玩學習遊戲吧！', 'zh-TW', true);
      });

      el.voiceList.appendChild(row);
    });
  }

  function bindGlobalEvents() {
    el.navButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        App.sfx.pop(700);
        switchGame(btn.dataset.game);
      });
    });

    el.btnSound.addEventListener('click', () => {
      App.state.soundEnabled = !App.state.soundEnabled;
      el.btnSound.classList.toggle('active', App.state.soundEnabled);
      el.btnSound.querySelector('.btn-emoji').textContent = App.state.soundEnabled ? '🔊' : '🔇';
    });

    el.btnVoice.addEventListener('click', () => {
      App.state.voiceEnabled = !App.state.voiceEnabled;
      el.btnVoice.classList.toggle('active', App.state.voiceEnabled);
      if (!App.state.voiceEnabled) App.stopSpeaking();
    });

    // Voice settings modal
    el.btnVoiceSettings.addEventListener('click', () => {
      App.sfx.pop(760);
      renderVoiceModal();
      el.voiceModal.classList.remove('hidden');
    });

    el.btnCloseVoice.addEventListener('click', () => {
      el.voiceModal.classList.add('hidden');
    });

    el.voiceModal.addEventListener('click', (e) => {
      if (e.target === el.voiceModal) el.voiceModal.classList.add('hidden');
    });

    el.voiceRateGroup.querySelectorAll('.level-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rate = parseFloat(btn.dataset.rate);
        App.setSpeechRate(rate);
        App.sfx.pop(720);
        renderVoiceModal();
        App.speak('這是現在的說話速度喔！', 'zh-TW', true);
      });
    });

    // Sticker modal & clear/reload
    el.btnStickers.addEventListener('click', () => {
      App.sfx.pop(800);
      App.openStickerBook();
    });

    el.btnCloseStickers.addEventListener('click', () => {
      el.stickerModal.classList.add('hidden');
    });

    el.stickerModal.addEventListener('click', (e) => {
      if (e.target === el.stickerModal) {
        el.stickerModal.classList.add('hidden');
      }
    });

    el.btnClearData.addEventListener('click', () => {
      if (confirm('確定要清除所有星星、貼紙與語音設定紀錄嗎？')) {
        App.clearAllData();
        App.sfx.remove();
        App.openStickerBook();
      }
    });

    el.btnReloadLatest.addEventListener('click', () => {
      App.forceReloadLatest();
    });

    el.btnCelebrationNext.addEventListener('click', () => {
      App._runCelebrationNext();
    });

    window.addEventListener('hashchange', () => {
      const hashId = location.hash.replace('#', '');
      if (App.games[hashId]) {
        switchGame(hashId, true);
      }
    });

    // Prevent accidental pinch-zoom on iOS Safari
    document.addEventListener('gesturestart', (e) => {
      e.preventDefault();
    }, { passive: false });
  }

  // Init
  App.updateStarUI();
  bindGlobalEvents();
  const initialHash = location.hash.replace('#', '');
  const startId = App.games[initialHash] ? initialHash : 'shop';
  switchGame(startId, true);

  // Register PWA Service Worker (works on HTTPS & localhost)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=__BUILD_VER__').catch(() => {});
    });
  }
})();
