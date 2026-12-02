(() => {
  'use strict';

  const App = window.KidsApp;
  let currentGameId = null;
  let currentCleanup = null;

  const el = {
    btnSound: document.getElementById('btn-sound'),
    btnVoice: document.getElementById('btn-voice'),
    btnStickers: document.getElementById('btn-stickers'),
    btnCloseStickers: document.getElementById('btn-close-stickers'),
    stickerModal: document.getElementById('sticker-modal'),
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
})();
