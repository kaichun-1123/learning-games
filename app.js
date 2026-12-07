(() => {
  'use strict';

  const App = window.KidsApp;
  let currentGameId = null;
  let currentCategoryId = null;
  let currentCleanup = null;

  const CATEGORIES = {
    math: {
      emoji: '🧮',
      title: '數學與空間館',
      games: [
        { id: 'shop', emoji: '🛒', title: '買東西算術', sub: '價錢・加減・找零', theme: 'theme-orange' },
        { id: 'fruitcount', emoji: '🍓', title: '水果數數看', sub: '點數 1–20・找水果', theme: 'theme-green' },
        { id: 'clock', emoji: '⏰', title: '認識時鐘', sub: '看時間・撥指針', theme: 'theme-coral' },
        { id: 'compare', emoji: '⚖️', title: '比大小天平', sub: '多與少・> < =', theme: 'theme-amber' },
        { id: 'make10', emoji: '🔢', title: '10 的好朋友', sub: '數字合成分解', theme: 'theme-blue' },
        { id: 'maze', emoji: '🧭', title: '小動物走迷宮', sub: '上下左右空間感', theme: 'theme-teal' }
      ]
    },
    lang: {
      emoji: '🗣️',
      title: '語文與英文館',
      games: [
        { id: 'zhuyin', emoji: '🗣️', title: '注音練習', sub: '37 符號真人發音', theme: 'theme-amber' },
        { id: 'pinyin', emoji: '🧩', title: '注音拼音', sub: '二拼・三拼・聲調', theme: 'theme-blue' },
        { id: 'trace', emoji: '✏️', title: '手指描寫', sub: 'ㄅㄆㄇ・123・筆順', theme: 'theme-sky' },
        { id: 'hanzi', emoji: '🏔️', title: '象形字小探險', sub: '看圖認國字與注音', theme: 'theme-orange' },
        { id: 'abc', emoji: '🔤', title: 'ABC 樂園', sub: '英文點讀・大小寫', theme: 'theme-indigo' },
        { id: 'spell', emoji: '🐝', title: '英文單字拼拼樂', sub: '拼出簡單英文單字', theme: 'theme-green' }
      ]
    },
    logic: {
      emoji: '🧠',
      title: '邏輯與專注館',
      games: [
        { id: 'match', emoji: '🔗', title: '趣味連連看', sub: '動物・注音・算式', theme: 'theme-teal' },
        { id: 'pattern', emoji: '🔮', title: '規律排排看', sub: '圖案邏輯推理', theme: 'theme-purple' },
        { id: 'memory', emoji: '🃏', title: '記憶翻牌', sub: '專注力配對訓練', theme: 'theme-pink' },
        { id: 'finddiff', emoji: '👀', title: '火眼金睛找不同', sub: '找出隱藏不一樣', theme: 'theme-coral' },
        { id: 'shapes', emoji: '🔷', title: '形狀配對拼圖', sub: '幾何圖形與剪影', theme: 'theme-sky' }
      ]
    },
    creative: {
      emoji: '🎨',
      title: '音樂與色彩館',
      games: [
        { id: 'piano', emoji: '🎹', title: '彩虹小小鋼琴', sub: '自由彈・跟著彈兒歌', theme: 'theme-pink' },
        { id: 'colormix', emoji: '🧪', title: '顏色魔法鍋', sub: '攪拌混色・深淺變化・圖鑑', theme: 'theme-purple' }
      ]
    },
    habits: {
      emoji: '🧼',
      title: '生活好習慣館',
      games: [
        { id: 'brush', emoji: '🦷', title: '刷牙小超人', sub: '擠牙膏・刷泡泡・消滅蛀牙怪', theme: 'theme-sky' },
        { id: 'tidyup', emoji: '🎒', title: '書包房間收一收', sub: '出門收書包・玩具歸位', theme: 'theme-amber' },
        { id: 'recycle', emoji: '♻️', title: '垃圾分類小幫手', sub: '環保回收・3 級難度', theme: 'theme-green' }
      ]
    }
  };

  const GAME_META = {};
  Object.entries(CATEGORIES).forEach(([catId, cat]) => {
    cat.games.forEach((g) => {
      GAME_META[g.id] = { emoji: g.emoji, title: g.title, category: catId };
    });
  });

  const el = {
    topBrand: document.getElementById('top-brand'),
    topGameBar: document.getElementById('top-game-bar'),
    btnBackHome: document.getElementById('btn-back-home'),
    currentGameTitle: document.getElementById('current-game-title'),
    homeMenu: document.getElementById('home-menu'),
    homeGreetingSub: document.getElementById('home-greeting-sub'),
    categoryGrid: document.getElementById('category-grid'),
    categoryCards: document.querySelectorAll('.category-card'),
    categoryView: document.getElementById('category-view'),
    categoryViewTitle: document.getElementById('category-view-title'),
    btnBackCategories: document.getElementById('btn-back-categories'),
    homeGrid: document.getElementById('home-grid'),
    btnHomeSwitchProfile: document.getElementById('btn-home-switch-profile'),
    btnSound: document.getElementById('btn-sound'),
    btnVoice: document.getElementById('btn-voice'),
    btnVoiceSettings: document.getElementById('btn-voice-settings'),
    btnProfile: document.getElementById('btn-profile'),
    btnGachaTop: document.getElementById('btn-gacha-top'),
    btnHomeGacha: document.getElementById('btn-home-gacha'),
    btnStickers: document.getElementById('btn-stickers'),
    btnCloseStickers: document.getElementById('btn-close-stickers'),
    btnClearCurrent: document.getElementById('btn-clear-current'),
    btnClearData: document.getElementById('btn-clear-data'),
    btnReloadLatest: document.getElementById('btn-reload-latest'),
    stickerModal: document.getElementById('sticker-modal'),
    voiceModal: document.getElementById('voice-modal'),
    btnCloseVoice: document.getElementById('btn-close-voice'),
    voiceList: document.getElementById('voice-list'),
    voiceRateGroup: document.getElementById('voice-rate-group'),
    zhuyinVolGroup: document.getElementById('zhuyin-vol-group'),
    btnTestZhuyinVol: document.getElementById('btn-test-zhuyin-vol'),
    profileModal: document.getElementById('profile-modal'),
    profileModalTitle: document.getElementById('profile-modal-title'),
    profileModalDesc: document.getElementById('profile-modal-desc'),
    profileLegacyNote: document.getElementById('profile-legacy-note'),
    btnCloseProfile: document.getElementById('btn-close-profile'),
    profileListWrap: document.getElementById('profile-list-wrap'),
    profileGrid: document.getElementById('profile-grid'),
    btnShowAddProfile: document.getElementById('btn-show-add-profile'),
    btnToggleManageProfiles: document.getElementById('btn-toggle-manage-profiles'),
    profileForm: document.getElementById('profile-form'),
    profileFormTitle: document.getElementById('profile-form-title'),
    avatarPickerGrid: document.getElementById('avatar-picker-grid'),
    profileNameInput: document.getElementById('profile-name-input'),
    btnProfileCancel: document.getElementById('btn-profile-cancel'),
    btnProfileSave: document.getElementById('btn-profile-save'),
    btnCelebrationNext: document.getElementById('btn-celebration-next'),
    stage: document.getElementById('game-stage')
  };

  // --- Navigation: Home Menu <-> Active Game ---
  function cleanupCurrentGame() {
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
  }

  function showHome(fromHash = false) {
    cleanupCurrentGame();
    currentGameId = null;
    currentCategoryId = null;
    el.stage.innerHTML = '';
    el.stage.classList.add('hidden');
    el.homeMenu.classList.remove('hidden');
    el.categoryGrid.classList.remove('hidden');
    if (el.btnHomeGacha) el.btnHomeGacha.classList.remove('hidden');
    el.categoryView.classList.add('hidden');
    if (el.homeGreetingSub) el.homeGreetingSub.textContent = '選一個主題館，開始今天的學習冒險吧！';
    el.topBrand.classList.remove('hidden');
    el.topGameBar.classList.add('hidden');

    if (!fromHash) {
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {
        // ignore
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function showCategory(catId, fromHash = false) {
    const cat = CATEGORIES[catId];
    if (!cat) {
      showHome(fromHash);
      return;
    }
    cleanupCurrentGame();
    currentGameId = null;
    currentCategoryId = catId;
    el.stage.innerHTML = '';
    el.stage.classList.add('hidden');
    el.homeMenu.classList.remove('hidden');
    el.categoryGrid.classList.add('hidden');
    if (el.btnHomeGacha) el.btnHomeGacha.classList.add('hidden');
    el.categoryView.classList.remove('hidden');
    el.categoryViewTitle.textContent = `${cat.emoji} ${cat.title}`;
    if (el.homeGreetingSub) el.homeGreetingSub.textContent = `目前在「${cat.title}」，挑一款遊戲來玩吧！`;
    el.topBrand.classList.remove('hidden');
    el.topGameBar.classList.add('hidden');

    el.homeGrid.innerHTML = '';
    cat.games.forEach((g) => {
      const btn = document.createElement('button');
      btn.className = `home-game-card ${g.theme}`;
      btn.type = 'button';
      btn.dataset.game = g.id;
      btn.innerHTML = `
        <span class="home-card-emoji">${g.emoji}</span>
        <span class="home-card-title">${g.title}</span>
        <span class="home-card-sub">${g.sub}</span>
      `;
      btn.addEventListener('click', () => {
        App.sfx.pop(720);
        switchGame(g.id);
      });
      el.homeGrid.appendChild(btn);
    });

    if (!fromHash) {
      try {
        history.replaceState(null, '', `#cat-${catId}`);
      } catch {
        // ignore
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function switchGame(gameId, fromHash = false) {
    if (!App.games[gameId]) {
      showHome(fromHash);
      return;
    }
    if (currentGameId === gameId) return;

    cleanupCurrentGame();
    currentGameId = gameId;

    const meta = GAME_META[gameId] || { emoji: '🎮', title: gameId, category: null };
    if (meta.category) currentCategoryId = meta.category;
    el.currentGameTitle.textContent = `${meta.emoji} ${meta.title}`;
    el.homeMenu.classList.add('hidden');
    el.topBrand.classList.add('hidden');
    el.topGameBar.classList.remove('hidden');
    el.stage.classList.remove('hidden');

    if (!fromHash) {
      try {
        history.replaceState(null, '', `#${gameId}`);
      } catch {
        // ignore
      }
    }

    el.stage.innerHTML = '';
    const cleanup = App.games[gameId].mount(el.stage, { autoSpeak: !fromHash });
    if (typeof cleanup === 'function') {
      currentCleanup = cleanup;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // --- Profile Picker Modal ---
  let profileManageMode = false;
  let editingProfileId = null;
  let pickedAvatar = App.AVATARS[0].emoji;
  let profileModalRequired = false;

  function renderAvatarPicker() {
    el.avatarPickerGrid.innerHTML = '';
    const editingProfile = editingProfileId
      ? App.getProfiles().find((p) => p.id === editingProfileId)
      : null;
    const pool = editingProfile ? App.getUnlockedAvatarList(editingProfile) : App.AVATARS;
    pool.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-choice-btn ${pickedAvatar === item.emoji ? 'active' : ''}`;
      btn.textContent = item.emoji;
      btn.title = item.defaultName;
      btn.setAttribute('aria-label', item.defaultName);
      btn.addEventListener('click', () => {
        pickedAvatar = item.emoji;
        App.sfx.pop(760);
        renderAvatarPicker();
      });
      el.avatarPickerGrid.appendChild(btn);
    });
  }

  function showProfileForm({ mode = 'add', profile = null } = {}) {
    const profiles = App.getProfiles();
    editingProfileId = mode === 'edit' && profile ? profile.id : null;
    if (mode === 'edit' && profile) {
      pickedAvatar = profile.avatar;
      el.profileNameInput.value = profile.name;
      el.profileFormTitle.textContent = '修改頭像與小名：';
      el.btnProfileSave.textContent = '💾 儲存修改';
    } else {
      const used = new Set(profiles.map((p) => p.avatar));
      const nextUnused = App.AVATARS.find((a) => !used.has(a.emoji)) || App.AVATARS[0];
      pickedAvatar = nextUnused.emoji;
      el.profileNameInput.value = '';
      el.profileFormTitle.textContent = profiles.length === 0 ? '選一個專屬頭像開始玩吧：' : '新增一位小朋友：';
      el.btnProfileSave.textContent = profiles.length === 0 ? '✨ 開始玩！' : '✨ 建立並切換';
    }

    el.profileListWrap.classList.add('hidden');
    el.profileForm.classList.remove('hidden');
    el.btnProfileCancel.classList.toggle('hidden', profiles.length === 0);
    renderAvatarPicker();
  }

  function renderProfileList() {
    const profiles = App.getProfiles();
    const active = App.getActiveProfile();
    const legacy = App.getLegacyStars();

    if (legacy > 0 && profiles.length === 0) {
      el.profileLegacyNote.textContent = `✨ 已偵測到原本累積的 ${legacy} 顆星星，選好頭像後會直接存進你的紀錄喔！`;
      el.profileLegacyNote.classList.remove('hidden');
    } else {
      el.profileLegacyNote.classList.add('hidden');
    }

    if (profiles.length === 0) {
      el.profileModalTitle.textContent = '🌟 歡迎！先選一個頭像';
      el.profileModalDesc.textContent = '選好頭像後，答對題目收集的星星 ⭐ 和貼紙都會自動幫你記下來喔！';
      el.btnCloseProfile.classList.add('hidden');
      showProfileForm({ mode: 'add' });
      return;
    }

    el.profileModalTitle.textContent = '👋 誰要來玩呢？';
    el.profileModalDesc.textContent = '點一下自己的頭像就能開玩，每位小朋友的星星 ⭐ 都會分開記錄！';
    el.btnCloseProfile.classList.toggle('hidden', profileModalRequired && !active);
    el.profileForm.classList.add('hidden');
    el.profileListWrap.classList.remove('hidden');
    el.btnToggleManageProfiles.textContent = profileManageMode ? '✅ 完成管理' : '⚙️ 管理頭像';
    el.btnToggleManageProfiles.classList.toggle('active', profileManageMode);

    el.profileGrid.innerHTML = '';
    profiles.forEach((prof) => {
      const isActive = active && active.id === prof.id;
      const card = document.createElement('div');
      card.className = `profile-card ${isActive ? 'active' : ''}`;

      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = 'profile-card-main';
      pickBtn.innerHTML = `
        <span class="profile-card-avatar">${prof.avatar}</span>
        <span class="profile-card-name">${prof.name}</span>
        <span class="profile-card-stars">⭐ ${prof.stars} 顆</span>
      `;
      pickBtn.addEventListener('click', () => {
        if (profileManageMode) return;
        App.selectProfile(prof.id);
        App.sfx.pop(820);
        closeProfileModal();
      });
      card.appendChild(pickBtn);

      if (profileManageMode) {
        const actions = document.createElement('div');
        actions.className = 'profile-card-manage';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'mini-pill';
        editBtn.textContent = '✏️';
        editBtn.title = '編輯';
        editBtn.addEventListener('click', () => {
          App.sfx.pop(700);
          showProfileForm({ mode: 'edit', profile: prof });
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'mini-pill danger-pill';
        delBtn.textContent = '🗑️';
        delBtn.title = '刪除';
        delBtn.addEventListener('click', () => {
          if (confirm(`確定要刪除「${prof.name}」（目前 ${prof.stars} 顆星星）嗎？`)) {
            App.deleteProfile(prof.id);
            App.sfx.remove();
            if (App.getProfiles().length === 0) {
              profileManageMode = false;
            }
            renderProfileList();
          }
        });

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        card.appendChild(actions);
      }

      el.profileGrid.appendChild(card);
    });
  }

  function openProfileModal({ required = false } = {}) {
    profileModalRequired = required;
    profileManageMode = false;
    editingProfileId = null;
    renderProfileList();
    el.profileModal.classList.remove('hidden');
  }

  function closeProfileModal() {
    if (App.getProfiles().length === 0) return;
    profileModalRequired = false;
    profileManageMode = false;
    el.profileModal.classList.add('hidden');
  }

  // --- Voice & Volume Settings Modal ---
  function renderVoiceModal() {
    const voices = App.getZhVoices();
    el.voiceList.innerHTML = '';

    // Zhuyin volume buttons
    el.zhuyinVolGroup.querySelectorAll('.level-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.vol === App.state.zhuyinVolume);
    });

    // Rate buttons
    el.voiceRateGroup.querySelectorAll('.level-btn').forEach((btn) => {
      const r = parseFloat(btn.dataset.rate);
      btn.classList.toggle('active', Math.abs(r - App.state.speechRate) < 0.03);
    });

    if (!voices.length) {
      el.voiceList.innerHTML = '<p class="voice-empty">目前瀏覽器尚未載入中文語音清單，將自動使用預設台灣中文語音。</p>';
      return;
    }

    const hasSelected = voices.some((v) => v.voiceURI === App.state.selectedVoiceURI);
    const currentURI = hasSelected ? App.state.selectedVoiceURI : voices[0].voiceURI;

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
    el.categoryCards.forEach((card) => {
      card.addEventListener('click', () => {
        App.sfx.pop(740);
        showCategory(card.dataset.category);
      });
    });

    el.btnBackCategories.addEventListener('click', () => {
      App.sfx.pop(620);
      showHome();
    });

    el.btnBackHome.addEventListener('click', () => {
      App.sfx.pop(620);
      if (currentCategoryId && CATEGORIES[currentCategoryId]) {
        showCategory(currentCategoryId);
      } else {
        showHome();
      }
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

    // Profile modal triggers
    el.btnProfile.addEventListener('click', () => {
      App.sfx.pop(760);
      openProfileModal({ required: false });
    });

    el.btnHomeSwitchProfile.addEventListener('click', () => {
      App.sfx.pop(760);
      openProfileModal({ required: false });
    });

    el.btnCloseProfile.addEventListener('click', closeProfileModal);

    el.profileModal.addEventListener('click', (e) => {
      if (e.target === el.profileModal && App.getProfiles().length > 0) {
        closeProfileModal();
      }
    });

    el.btnShowAddProfile.addEventListener('click', () => {
      App.sfx.pop(760);
      profileManageMode = false;
      showProfileForm({ mode: 'add' });
    });

    el.btnToggleManageProfiles.addEventListener('click', () => {
      App.sfx.pop(700);
      profileManageMode = !profileManageMode;
      renderProfileList();
    });

    el.btnProfileCancel.addEventListener('click', () => {
      App.sfx.pop(620);
      editingProfileId = null;
      renderProfileList();
    });

    el.btnProfileSave.addEventListener('click', () => {
      const name = el.profileNameInput.value;
      if (editingProfileId) {
        App.updateProfile(editingProfileId, { avatar: pickedAvatar, name });
        editingProfileId = null;
        App.sfx.pop(820);
        renderProfileList();
      } else {
        App.addProfile({ avatar: pickedAvatar, name });
        App.sfx.success();
        closeProfileModal();
      }
    });

    el.profileNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        el.btnProfileSave.click();
      }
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

    el.zhuyinVolGroup.querySelectorAll('.level-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.setZhuyinVolume(btn.dataset.vol);
        renderVoiceModal();
        App.playZhuyin('ㄅ', { force: true });
      });
    });

    el.btnTestZhuyinVol.addEventListener('click', () => {
      App.playZhuyin('ㄅ', { force: true });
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

    // Sticker modal & Gacha direct buttons
    const openGachaDirect = () => {
      App.sfx.pop(820);
      App.openStickerBook('gacha');
    };
    if (el.btnGachaTop) el.btnGachaTop.addEventListener('click', openGachaDirect);
    if (el.btnHomeGacha) el.btnHomeGacha.addEventListener('click', openGachaDirect);

    el.btnStickers.addEventListener('click', () => {
      App.sfx.pop(800);
      App.openStickerBook('stickers');
    });

    el.btnCloseStickers.addEventListener('click', () => {
      el.stickerModal.classList.add('hidden');
    });

    el.stickerModal.addEventListener('click', (e) => {
      if (e.target === el.stickerModal) {
        el.stickerModal.classList.add('hidden');
      }
    });

    el.btnClearCurrent.addEventListener('click', () => {
      const active = App.getActiveProfile();
      const label = active ? `「${active.name}」` : '目前';
      if (confirm(`確定要重置${label}的星星與貼紙進度嗎？`)) {
        App.clearCurrentProfileStars();
        App.sfx.remove();
        App.openStickerBook();
      }
    });

    el.btnClearData.addEventListener('click', () => {
      if (confirm('確定要清除所有小朋友頭像、星星、貼紙與語音設定紀錄嗎？')) {
        App.clearAllData();
        App.sfx.remove();
        el.stickerModal.classList.add('hidden');
        openProfileModal({ required: true });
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
      if (hashId.startsWith('cat-')) {
        showCategory(hashId.slice(4), true);
      } else if (App.games[hashId]) {
        switchGame(hashId, true);
      } else {
        showHome(true);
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
  if (initialHash.startsWith('cat-')) {
    showCategory(initialHash.slice(4), true);
  } else if (App.games[initialHash]) {
    switchGame(initialHash, true);
  } else {
    showHome(true);
  }

  // Profile startup rule:
  // - 0 profiles (first time): ask user to pick their first avatar
  // - 1 profile: enter directly without interruption
  // - 2+ profiles: always show "誰要來玩呢？" avatar picker on app open
  const savedProfiles = App.getProfiles();
  if (savedProfiles.length === 0) {
    openProfileModal({ required: true });
  } else if (savedProfiles.length >= 2) {
    openProfileModal({ required: false });
  }

  // Preload MOE Zhuyin WAVs gently in background for instant, boosted HTML5 playback
  setTimeout(() => {
    if (typeof App.preloadZhuyinAll === 'function') App.preloadZhuyinAll();
  }, 1000);

  // Register PWA Service Worker (works on HTTPS & localhost)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=__BUILD_VER__').catch(() => {});
    });
  }
})();
