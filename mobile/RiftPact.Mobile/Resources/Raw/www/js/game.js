function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff < -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;
  return a + diff * Math.min(1, t);
}

class NeonGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.visualViewport?.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 120));

    this.saveData = SaveSystem.load();
    SoundFX.muted = this.saveData.soundMuted === true;
    document.getElementById('btn-sound').textContent = SoundFX.muted ? '🔇' : '🔊';
    this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.state = 'MENU';
    this.activeTab = 'home';
    this.hangarSubTab = 'ships';
    this.hangarFilter = 'all';
    this.shopFilter = 'all';
    this.shopCategory = 'upgrades';
    this.lbSort = 'score';
    this.autoAim = true;
    this.menuTime = 0;
    this.lastRunEntryId = null;

    this.keys = {};
    this.mouse = { x: this.width / 2, y: this.height / 2 };

    this.isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    this.touchJoy = { active: false, id: null, startX: 0, startY: 0, curX: 0, curY: 0, dx: 0, dy: 0 };

    this.stars = Array.from({ length: 70 }, () => ({
      x: Math.random(), y: Math.random(),
      size: 1 + Math.random() * 2,
      speed: 0.015 + Math.random() * 0.045,
      alpha: 0.25 + Math.random() * 0.65
    }));

    this.bindInputs();
    MissionSystem.ensureToday(this.saveData);
    this.refreshMenuUI();
    this.checkDailyPopupOnStart();
    this.handleVisibility();

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  resize() {
    this.width = Math.max(1, document.documentElement.clientWidth || window.innerWidth);
    this.height = Math.max(1, window.visualViewport?.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.player) {
      this.player.x = Math.max(this.player.radius, Math.min(this.width - this.player.radius, this.player.x));
      this.player.y = Math.max(this.player.radius, Math.min(this.height - this.player.radius, this.player.y));
    }
  }

  handleVisibility() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'PLAYING') this.togglePause();
      this.lastTime = performance.now();
    });
  }

  getSelectedShip() {
    return SHIP_CLASSES.find((s) => s.id === this.saveData.selectedShip) || SHIP_CLASSES[0];
  }

  getSelectedWeapon() {
    return WEAPON_TYPES.find((w) => w.id === this.saveData.selectedWeapon) || WEAPON_TYPES[0];
  }

  getSelectedDifficulty() {
    return DIFFICULTIES.find((item) => item.id === this.saveData.selectedDifficulty) || DIFFICULTIES[1];
  }

  getDailyReward(day, difficulty = this.getSelectedDifficulty()) {
    return Math.round(DAILY_REWARDS[day - 1].shards * difficulty.rewardMult);
  }

  computeMetaBonuses() {
    const b = {
      damagePct: 0, maxHpFlat: 0, speedPct: 0, magnetPct: 0,
      critChance: 0, fireRatePct: 0, critMult: 0, shardPct: 0,
      xpPct: 0, hpRegen: 0, dashCdPct: 0, bossDmgPct: 0,
      startVampire: 0, startOrbital: 0
    };
    META_UPGRADES.forEach((item) => {
      const lvl = this.saveData.meta[item.id] || 0;
      if (lvl > 0) b[item.statKey] = (b[item.statKey] || 0) + lvl * item.perLevel;
    });
    return b;
  }

  getDailyState() {
    const today = getLocalDateStr(0);
    const yesterday = getLocalDateStr(-1);
    const daily = this.saveData.daily || { lastClaimDate: null, streak: 0 };

    if (daily.lastClaimDate === today) {
      return { claimedToday: true, dayIndex: Math.max(1, daily.streak || 1) };
    }
    const nextDay = daily.lastClaimDate === yesterday ? ((daily.streak || 0) % 7) + 1 : 1;
    return { claimedToday: false, dayIndex: nextDay };
  }

  checkDailyPopupOnStart() {
    const st = this.getDailyState();
    document.getElementById('dot-daily').classList.toggle('hidden', st.claimedToday);
  }

  recordMissionProgress(id, amount = 1, setMax = false) {
    MissionSystem.ensureToday(this.saveData);
    const entry = this.saveData.missions.items.find((item) => item.id === id);
    if (!entry || entry.claimed) return;
    const before = entry.progress;
    MissionSystem.addProgress(this.saveData, id, amount, setMax);
    if (entry.progress !== before) {
      SaveSystem.save(this.saveData);
      this.updateNotificationDots();
    }
  }

  openDailyModal() {
    const st = this.getDailyState();
    const difficulty = st.claimedToday
      ? DIFFICULTIES.find((item) => item.id === this.saveData.daily.claimedDifficulty) || this.getSelectedDifficulty()
      : this.getSelectedDifficulty();
    const grid = document.getElementById('daily-grid');
    grid.innerHTML = '';

    document.getElementById('daily-streak-text').textContent = st.claimedToday
      ? `Bugünkü hədiyyə alındı! Seriya: ${st.dayIndex} / 7`
      : `Ardıcıl giriş günü: ${st.dayIndex} / 7`;

    DAILY_REWARDS.forEach((rw) => {
      const isClaimed = st.claimedToday ? rw.day <= st.dayIndex : rw.day < st.dayIndex;
      const isToday = !st.claimedToday && rw.day === st.dayIndex;

      const box = document.createElement('div');
      box.className = `day-box ${rw.day === 7 ? 'day7' : ''} ${isClaimed ? 'claimed' : ''} ${isToday ? 'today' : ''}`;
      box.innerHTML = `
        <span class="day-num">GÜN ${rw.day}</span>
        <span class="day-icon">${isClaimed ? '✅' : rw.icon}</span>
        <span class="day-reward">+${this.getDailyReward(rw.day, difficulty)} 💎</span>
      `;
      grid.appendChild(box);
    });

    const btnClaim = document.getElementById('btn-claim-daily');
    btnClaim.disabled = st.claimedToday;
    btnClaim.textContent = st.claimedToday ? 'BU GÜN ALINIB ✓' : `HƏDİYYƏNİ AL (+${this.getDailyReward(st.dayIndex, difficulty)} 💎)`;
    const dailyDifficulty = document.getElementById('daily-difficulty');
    dailyDifficulty.replaceChildren();
    const name = document.createElement('span');
    name.textContent = difficulty.name;
    dailyDifficulty.append(name, ` • ×${difficulty.rewardMult}`);
    document.getElementById('daily-modal').classList.remove('hidden');
  }

  claimDailyReward() {
    const st = this.getDailyState();
    if (st.claimedToday) return;

    const reward = { shards: this.getDailyReward(st.dayIndex) };
    this.saveData.shards += reward.shards;
    this.saveData.daily = {
      lastClaimDate: getLocalDateStr(0),
      streak: st.dayIndex,
      claimedDifficulty: this.getSelectedDifficulty().id
    };
    SaveSystem.save(this.saveData);
    SoundFX.playUnlock();
    this.showToast(`Gün ${st.dayIndex} hədiyyəsi: +${reward.shards} 💎`, '#ffcc00');
    document.getElementById('daily-modal').classList.add('hidden');
    this.refreshMenuUI();
  }

  showToast(msg, color = '#00f5ff') {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.style.borderColor = color;
    el.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.add('hidden'), 1900);
  }

  setPlayerName(rawName) {
    const cleaned = (rawName || '').trim().slice(0, 16) || 'Pilot';
    this.saveData.playerName = cleaned;
    SaveSystem.save(this.saveData);
    document.getElementById('player-name-label').textContent = cleaned;
    return cleaned;
  }

  bindInputs() {
    const settings = document.getElementById('settings-modal');
    if (window.RIFT_STANDALONE || location.protocol === 'file:') {
      document.getElementById('btn-install').classList.add('hidden');
    }
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.installPrompt = event;
    });
    window.addEventListener('appinstalled', () => { this.installPrompt = null; });
    document.getElementById('btn-install').addEventListener('click', async () => {
      if (this.installPrompt) {
        const prompt = this.installPrompt;
        this.installPrompt = null;
        try { await prompt.prompt(); return; } catch {}
      }
      settings.classList.add('hidden');
      document.getElementById('install-modal').classList.remove('hidden');
    });
    document.getElementById('install-close').addEventListener('click', () => {
      document.getElementById('install-modal').classList.add('hidden');
      settings.classList.remove('hidden');
    });
    document.getElementById('btn-settings').addEventListener('click', () => settings.classList.remove('hidden'));
    document.getElementById('settings-close').addEventListener('click', () => settings.classList.add('hidden'));
    settings.addEventListener('click', (event) => {
      if (event.target === settings) settings.classList.add('hidden');
    });
    ['btn-missions', 'btn-daily', 'btn-player-chip'].forEach((id) => {
      document.getElementById(id).addEventListener('click', () => settings.classList.add('hidden'));
    });
    document.querySelectorAll('[data-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        this.saveData.selectedMode = button.dataset.mode;
        SaveSystem.save(this.saveData);
        this.renderModePicker();
        SoundFX.playClick();
      });
    });
    document.getElementById('recovery-restart').addEventListener('click', () => this.startRun());
    document.getElementById('recovery-home').addEventListener('click', () => this.openHome());
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.repeat && ['KeyQ', 'KeyE', 'KeyP', 'Escape', 'Space', 'ShiftLeft'].includes(e.code)) return;
      const code = e.code;
      this.keys[code] = true;

      if (this.state === 'PLAYING') {
        if (code === 'Space' || code === 'ShiftLeft') {
          e.preventDefault();
          this.triggerDash();
        } else if (code === 'KeyQ') {
          e.preventDefault();
          this.activateRift();
        } else if (code === 'KeyE') {
          this.toggleAutoAim();
        } else if (code === 'Escape' || code === 'KeyP') {
          this.togglePause();
        }
      } else if (this.state === 'PAUSED' && (code === 'Escape' || code === 'KeyP')) {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    window.addEventListener('blur', () => { this.keys = {}; this.resetJoystick(); });
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    this.canvas.addEventListener('touchstart', (e) => {
      if (this.state !== 'PLAYING') return;
      for (const t of e.changedTouches) {
        if (!this.touchJoy.active) {
          this.touchJoy = {
            active: true, id: t.identifier,
            startX: t.clientX, startY: t.clientY,
            curX: t.clientX, curY: t.clientY,
            dx: 0, dy: 0
          };
          e.preventDefault();
        }
      }
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      if (!this.touchJoy.active) return;
      for (const t of e.changedTouches) {
        if (t.identifier === this.touchJoy.id) {
          const maxR = 54;
          let rx = t.clientX - this.touchJoy.startX;
          let ry = t.clientY - this.touchJoy.startY;
          const dist = Math.hypot(rx, ry);
          if (dist > maxR) {
            rx = (rx / dist) * maxR;
            ry = (ry / dist) * maxR;
          }
          this.touchJoy.curX = this.touchJoy.startX + rx;
          this.touchJoy.curY = this.touchJoy.startY + ry;
          this.touchJoy.dx = rx / maxR;
          this.touchJoy.dy = ry / maxR;
          e.preventDefault();
        }
      }
    }, { passive: false });

    const endTouch = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.touchJoy.id) this.resetJoystick();
      }
    };
    this.canvas.addEventListener('touchend', endTouch);
    this.canvas.addEventListener('touchcancel', endTouch);

    document.getElementById('btn-start').addEventListener('click', () => this.startRun());
    document.getElementById('language-select').addEventListener('change', (event) => window.setGameLanguage(event.target.value));
    document.getElementById('btn-restart').addEventListener('click', () => this.startRun());
    document.getElementById('btn-hangar').addEventListener('click', () => this.openHome());

    document.getElementById('btn-pause').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-pause-restart').addEventListener('click', () => this.startRun());
    document.getElementById('btn-pause-home').addEventListener('click', () => this.openHome());

    document.getElementById('btn-daily').addEventListener('click', () => {
      SoundFX.playClick();
      this.openDailyModal();
    });
    document.getElementById('btn-missions').addEventListener('click', () => {
      SoundFX.playClick();
      this.switchTab('missions');
    });
    document.getElementById('btn-claim-daily').addEventListener('click', () => this.claimDailyReward());
    document.getElementById('btn-close-daily').addEventListener('click', () => {
      SoundFX.playClick();
      document.getElementById('daily-modal').classList.add('hidden');
    });

    document.getElementById('btn-player-chip').addEventListener('click', () => {
      SoundFX.playClick();
      this.switchTab('leaderboard');
      setTimeout(() => {
        const inp = document.getElementById('lb-name-input');
        if (inp) inp.focus();
      }, 150);
    });

    document.getElementById('btn-go-save-name').addEventListener('click', () => {
      const val = document.getElementById('go-name-input').value;
      const savedName = this.setPlayerName(val);
      if (this.lastRunEntryId) {
        const entry = this.saveData.leaderboard.find((r) => r.id === this.lastRunEntryId);
        if (entry) {
          entry.player = savedName;
          SaveSystem.save(this.saveData);
        }
      }
      SoundFX.playClick();
      this.showToast(`Ad yadda saxlandı: ${savedName}`, '#00ff88');
    });

    document.getElementById('btn-aim-toggle').addEventListener('click', () => this.toggleAutoAim());
    document.getElementById('btn-touch-dash').addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.state === 'PLAYING') this.triggerDash();
    }, { passive: false });
    document.getElementById('btn-touch-dash').addEventListener('click', () => {
      if (this.state === 'PLAYING') this.triggerDash();
    });
    document.getElementById('btn-touch-rift').addEventListener('click', () => this.activateRift());
    document.getElementById('desktop-rift-btn').addEventListener('click', () => this.activateRift());

    document.getElementById('btn-sound').addEventListener('click', (e) => {
      const muted = SoundFX.toggleMute();
      this.saveData.soundMuted = muted;
      SaveSystem.save(this.saveData);
      e.currentTarget.textContent = muted ? '🔇' : '🔊';
      if (!muted) SoundFX.playClick();
    });

    document.querySelectorAll('#bottom-nav .nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundFX.playClick();
        this.switchTab(btn.dataset.tab);
      });
    });

    document.getElementById('btn-close-sheet').addEventListener('click', () => {
      SoundFX.playClick();
      this.switchTab('home');
    });

    document.getElementById('sheet-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'sheet-overlay') this.switchTab('home');
    });
  }

  resetJoystick() {
    this.touchJoy.active = false;
    this.touchJoy.id = null;
    this.touchJoy.dx = 0;
    this.touchJoy.dy = 0;
  }

  toggleAutoAim() {
    this.autoAim = !this.autoAim;
    const badge = document.getElementById('autoaim-badge');
    badge.textContent = this.autoAim ? 'AVTO' : 'SİÇAN';
    badge.className = this.autoAim ? 'active' : '';
    SoundFX.playClick();
  }

  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.keys = {};
      this.resetJoystick();
      document.getElementById('pause-modal').classList.remove('hidden');
      SoundFX.playClick();
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      this.lastTime = performance.now();
      document.getElementById('pause-modal').classList.add('hidden');
      SoundFX.playClick();
    }
  }

  refreshMenuUI() {
    this.renderModePicker();
    this.renderDifficultyPicker();
    document.getElementById('total-shards').textContent = this.saveData.shards.toLocaleString();
    document.getElementById('sheet-shards-val').textContent = this.saveData.shards.toLocaleString();
    document.getElementById('best-score').textContent = this.saveData.bestScore.toLocaleString();
    document.getElementById('player-name-label').textContent = this.saveData.playerName;
    const st = this.getDailyState();
    document.getElementById('dot-daily').classList.toggle('hidden', st.claimedToday);

    this.updateNotificationDots();

    if (this.activeTab !== 'home') {
      this.renderSheetContent(this.activeTab);
    }
  }

  renderModePicker() {
    document.querySelectorAll('[data-mode]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.mode === this.saveData.selectedMode));
    });
  }

  renderDifficultyPicker() {
    const root = document.getElementById('difficulty-picker');
    root.replaceChildren();
    DIFFICULTIES.forEach((difficulty) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'difficulty-option';
      button.style.setProperty('--difficulty-color', difficulty.color);
      button.setAttribute('aria-pressed', String(this.saveData.selectedDifficulty === difficulty.id));
      button.innerHTML = `<strong>${difficulty.name}</strong><small>💎 ×${difficulty.rewardMult}</small>`;
      button.addEventListener('click', () => {
        this.saveData.selectedDifficulty = difficulty.id;
        SaveSystem.save(this.saveData);
        this.renderDifficultyPicker();
        SoundFX.playClick();
      });
      root.appendChild(button);
    });
  }

  updateNotificationDots() {
    MissionSystem.ensureToday(this.saveData);
    document.getElementById('dot-missions').classList.toggle('hidden', !MissionSystem.hasClaimable(this.saveData));
    const shards = this.saveData.shards;
    const canUnlockShip = SHIP_CLASSES.some((s) => !this.saveData.unlockedShips.includes(s.id) && shards >= s.cost);
    const canUnlockWeapon = WEAPON_TYPES.some((w) => !this.saveData.unlockedWeapons.includes(w.id) && shards >= w.cost);

    const canBuyMeta = META_UPGRADES.some((m) => {
      const lvl = this.saveData.meta[m.id] || 0;
      if (lvl >= m.maxLevel) return false;
      return shards >= Math.floor(m.baseCost * Math.pow(1.38, lvl));
    });
    document.getElementById('dot-shop').classList.toggle('hidden', !(canBuyMeta || canUnlockShip || canUnlockWeapon));
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('#bottom-nav .nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });

    const overlay = document.getElementById('sheet-overlay');
    if (tab === 'home') {
      overlay.classList.add('hidden');
      return;
    }

    const titles = {
      hangar: 'HANGAR (50 GƏMİ • 8 SİLAH)',
      shop: 'MAĞAZA',
      missions: 'GÜNDƏLİK TAPŞIRIQLAR',
      leaderboard: 'REKORDLAR'
    };
    document.getElementById('sheet-title').textContent = titles[tab] || 'HANGAR';
    document.getElementById('sheet-shards-val').textContent = this.saveData.shards.toLocaleString();
    overlay.classList.remove('hidden');
    this.renderSheetContent(tab);
  }

  renderSheetContent(tab) {
    const container = document.getElementById('sheet-content');
    container.innerHTML = '';
    const shopCatalog = tab === 'shop' && this.shopCategory !== 'upgrades';
    if (tab === 'shop') {
      const categories = document.createElement('div');
      categories.className = 'subtab-bar';
      [['ships', 'Gəmilər'], ['weapons', 'Silahlar'], ['upgrades', 'Gücləndirmələr']].forEach(([id, label]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `subtab-btn ${this.shopCategory === id ? 'active' : ''}`;
        button.textContent = label;
        button.addEventListener('click', () => {
          this.shopCategory = id;
          if (id !== 'upgrades') this.hangarSubTab = id;
          SoundFX.playClick();
          this.renderSheetContent('shop');
        });
        categories.appendChild(button);
      });
      container.appendChild(categories);
      if (shopCatalog) tab = 'hangar';
    }

    if (tab === 'hangar') {
      const subBar = document.createElement('div');
      subBar.className = 'subtab-bar';
      subBar.innerHTML = `
        <button type="button" class="subtab-btn ${this.hangarSubTab === 'ships' ? 'active' : ''}">🚀 Gəmilər (50)</button>
        <button type="button" class="subtab-btn ${this.hangarSubTab === 'weapons' ? 'active' : ''}">🔫 Silahlar (${WEAPON_TYPES.length})</button>
      `;
      const [btnS, btnW] = subBar.querySelectorAll('button');
      btnS.addEventListener('click', () => { this.hangarSubTab = 'ships'; SoundFX.playClick(); this.renderSheetContent('hangar'); });
      btnW.addEventListener('click', () => { this.hangarSubTab = 'weapons'; SoundFX.playClick(); this.renderSheetContent('hangar'); });
      if (!shopCatalog) container.appendChild(subBar);

      if (this.hangarSubTab === 'ships') {
        const filters = [
          { id: 'all', label: 'Hamısı' },
          { id: 'owned', label: `Açıq (${this.saveData.unlockedShips.length})` },
          { id: 't1', label: 'T1 (#1-10)' },
          { id: 't2', label: 'T2 (#11-20)' },
          { id: 't3', label: 'T3 (#21-30)' },
          { id: 't4', label: 'T4 (#31-40)' },
          { id: 't5', label: 'T5 (#41-50)' }
        ];
        const fRow = document.createElement('div');
        fRow.className = 'filter-row';
        filters.forEach((f) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `filter-chip ${this.hangarFilter === f.id ? 'active' : ''}`;
          chip.textContent = f.label;
          chip.addEventListener('click', () => {
            this.hangarFilter = f.id;
            SoundFX.playClick();
            this.renderSheetContent(shopCatalog ? 'shop' : 'hangar');
          });
          fRow.appendChild(chip);
        });
        container.appendChild(fRow);
      }

      const list = document.createElement('div');
      list.className = 'item-list';

      if (this.hangarSubTab === 'ships') {
        const filtered = SHIP_CLASSES.filter((s) => {
          if (this.hangarFilter === 'owned') return this.saveData.unlockedShips.includes(s.id);
          if (this.hangarFilter.startsWith('t')) return s.tier === Number(this.hangarFilter[1]);
          return true;
        });

        filtered.forEach((ship) => {
          const unlocked = this.saveData.unlockedShips.includes(ship.id);
          const selected = unlocked && this.saveData.selectedShip === ship.id;
          const canAfford = this.saveData.shards >= ship.cost;

          const card = document.createElement('div');
          card.className = `item-card ${selected ? 'selected' : ''}`;
          card.innerHTML = `
            <div class="item-icon-box" style="color:${ship.color}">${unlocked ? ship.icon : '🔒'}</div>
            <div class="item-info">
              <div class="item-title-row">
                <span class="tier-tag">#${ship.num} • T${ship.tier}</span>
                <h4 style="color:${ship.color}">${ship.name}</h4>
              </div>
              <div class="item-perk">${ship.perk}</div>
              <div class="mini-stats">
                <div class="mini-stat-row"><span>Can</span><div class="mini-track"><div class="mini-fill" style="width:${ship.bars.hp}%;background:#ff3b6b"></div></div></div>
                <div class="mini-stat-row"><span>Sürət</span><div class="mini-track"><div class="mini-fill" style="width:${ship.bars.spd}%;background:#00f5ff"></div></div></div>
                <div class="mini-stat-row"><span>Güc</span><div class="mini-track"><div class="mini-fill" style="width:${ship.bars.dmg}%;background:#ffcc00"></div></div></div>
              </div>
            </div>
            <button type="button" class="action-btn ${selected ? 'selected' : unlocked ? 'equip' : (canAfford ? 'unlock' : 'unlock cant-afford')}">
              ${selected ? '✓ SEÇİLİB' : unlocked ? 'SEÇ' : `💎 ${ship.cost.toLocaleString()}`}
            </button>
          `;

          card.querySelector('button').addEventListener('click', () => {
            if (unlocked) {
              this.saveData.selectedShip = ship.id;
              SaveSystem.save(this.saveData);
              SoundFX.playClick();
              this.refreshMenuUI();
            } else if (canAfford) {
              this.saveData.shards -= ship.cost;
              this.saveData.unlockedShips.push(ship.id);
              this.saveData.selectedShip = ship.id;
              SaveSystem.save(this.saveData);
              SoundFX.playUnlock();
              this.showToast(`${ship.name} açıldı!`, ship.color);
              this.refreshMenuUI();
            } else {
              SoundFX.playError();
              card.classList.remove('shake');
              void card.offsetWidth;
              card.classList.add('shake');
              this.showToast(`Daha ${(ship.cost - this.saveData.shards).toLocaleString()} 💎 lazımdır`, '#ff2a6d');
            }
          });
          list.appendChild(card);
        });
      } else {
        WEAPON_TYPES.forEach((wp) => {
          const unlocked = this.saveData.unlockedWeapons.includes(wp.id);
          const selected = unlocked && this.saveData.selectedWeapon === wp.id;
          const canAfford = this.saveData.shards >= wp.cost;

          const card = document.createElement('div');
          card.className = `item-card ${selected ? 'selected' : ''}`;
          card.innerHTML = `
            <div class="item-icon-box" style="color:${wp.color}">${unlocked ? wp.icon : '🔒'}</div>
            <div class="item-info">
              <div class="item-title-row">
                <h4 style="color:${wp.color}">${wp.name}</h4>
              </div>
              <div class="item-perk">${wp.perk}</div>
              <div class="mini-stats">
                <div class="mini-stat-row"><span>Zərər</span><div class="mini-track"><div class="mini-fill" style="width:${wp.bars.dmg}%;background:${wp.color}"></div></div></div>
                <div class="mini-stat-row"><span>Sürət</span><div class="mini-track"><div class="mini-fill" style="width:${wp.bars.rate}%;background:#00f5ff"></div></div></div>
              </div>
            </div>
            <button type="button" class="action-btn ${selected ? 'selected' : unlocked ? 'equip' : (canAfford ? 'unlock' : 'unlock cant-afford')}">
              ${selected ? '✓ SEÇİLİB' : unlocked ? 'SEÇ' : `💎 ${wp.cost.toLocaleString()}`}
            </button>
          `;

          card.querySelector('button').addEventListener('click', () => {
            if (unlocked) {
              this.saveData.selectedWeapon = wp.id;
              SaveSystem.save(this.saveData);
              SoundFX.playClick();
              this.refreshMenuUI();
            } else if (canAfford) {
              this.saveData.shards -= wp.cost;
              this.saveData.unlockedWeapons.push(wp.id);
              this.saveData.selectedWeapon = wp.id;
              SaveSystem.save(this.saveData);
              SoundFX.playUnlock();
              this.showToast(`${wp.name} açıldı!`, wp.color);
              this.refreshMenuUI();
            } else {
              SoundFX.playError();
              card.classList.remove('shake');
              void card.offsetWidth;
              card.classList.add('shake');
              this.showToast(`Daha ${(wp.cost - this.saveData.shards).toLocaleString()} 💎 lazımdır`, '#ff2a6d');
            }
          });
          list.appendChild(card);
        });
      }

      container.appendChild(list);
    } else if (tab === 'shop') {
      const fRow = document.createElement('div');
      fRow.className = 'filter-row';
      [
        { id: 'all', label: 'Hamısı (50)' },
        { id: 't1', label: 'T1 (#1-10)' },
        { id: 't2', label: 'T2 (#11-20)' },
        { id: 't3', label: 'T3 (#21-30)' },
        { id: 't4', label: 'T4 (#31-40)' },
        { id: 't5', label: 'T5 (#41-50)' }
      ].forEach((f) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `filter-chip ${this.shopFilter === f.id ? 'active' : ''}`;
        chip.textContent = f.label;
        chip.addEventListener('click', () => {
          this.shopFilter = f.id;
          SoundFX.playClick();
          this.renderSheetContent('shop');
        });
        fRow.appendChild(chip);
      });
      container.appendChild(fRow);

      const list = document.createElement('div');
      list.className = 'item-list';

      const filtered = META_UPGRADES.filter((item) => {
        if (this.shopFilter.startsWith('t')) return item.tier === Number(this.shopFilter[1]);
        return true;
      });

      filtered.forEach((item) => {
        const lvl = this.saveData.meta[item.id] || 0;
        const isMax = lvl >= item.maxLevel;
        const cost = Math.floor(item.baseCost * Math.pow(1.38, lvl));
        const pct = (lvl / item.maxLevel) * 100;

        const row = document.createElement('div');
        row.className = 'meta-row';
        row.innerHTML = `
          <div class="meta-icon">${item.icon}</div>
          <div class="meta-info">
            <div class="meta-title-line">
              <h4>#${item.num} ${item.name}</h4>
              <span class="meta-lvl-pill">${lvl}/${item.maxLevel}</span>
            </div>
            <p>${item.desc}</p>
            <div class="meta-bar"><div class="meta-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <button type="button" class="buy-btn" ${isMax || this.saveData.shards < cost ? 'disabled' : ''}>
            ${isMax ? 'MAKS' : `💎 ${cost.toLocaleString()}`}
          </button>
        `;

        row.querySelector('button').addEventListener('click', () => {
          if (!isMax && this.saveData.shards >= cost) {
            this.saveData.shards -= cost;
            this.saveData.meta[item.id] = lvl + 1;
            SaveSystem.save(this.saveData);
            SoundFX.playGem();
            this.refreshMenuUI();
          }
        });
        list.appendChild(row);
      });
      container.appendChild(list);
    } else if (tab === 'missions') {
      MissionSystem.ensureToday(this.saveData);
      const intro = document.createElement('div');
      intro.className = 'lb-note';
      intro.textContent = 'Tapşırıqlar bu cihazda saxlanılır. İstədiyin vaxt oynaya bilərsən.';
      container.appendChild(intro);

      const list = document.createElement('div');
      list.className = 'item-list mission-list';
      this.saveData.missions.items.forEach((entry) => {
        const mission = MissionSystem.getSpec(entry.id);
        if (!mission) return;
        const progress = Math.min(mission.target, entry.progress || 0);
        const complete = progress >= mission.target;
        const row = document.createElement('article');
        row.className = `mission-row ${complete ? 'complete' : ''}`;
        row.innerHTML = `
          <div class="mission-icon">${mission.icon}</div>
          <div class="mission-info">
            <h3>${mission.title}</h3>
            <p>${mission.desc}</p>
            <div class="mission-progress"><span style="width:${(progress / mission.target) * 100}%"></span></div>
            <small>${progress.toLocaleString()} / ${mission.target.toLocaleString()} • 💎 ${mission.reward}</small>
          </div>
          <button type="button" class="mission-claim-btn" ${!complete || entry.claimed ? 'disabled' : ''}>
            ${entry.claimed ? 'ALINDI ✓' : complete ? 'MÜKAFATI AL' : 'DAVAM ET'}
          </button>
        `;
        row.querySelector('.mission-claim-btn').addEventListener('click', () => {
          if (entry.claimed || entry.progress < mission.target) return;
          entry.claimed = true;
          this.saveData.shards += mission.reward;
          SaveSystem.save(this.saveData);
          SoundFX.playUnlock();
          this.showToast(`+${mission.reward} 💎`, '#ffcc00');
          this.refreshMenuUI();
        });
        list.appendChild(row);
      });
      container.appendChild(list);
    } else if (tab === 'leaderboard') {
      const editor = document.createElement('div');
      editor.className = 'name-editor-bar';
      editor.innerHTML = `
        <input id="lb-name-input" type="text" maxlength="16" placeholder="Oyunçu adını yaz..." value="${escapeHTML(this.saveData.playerName)}" />
        <button id="btn-lb-save-name" class="save-mini-btn" type="button">Yadda saxla</button>
      `;
      editor.querySelector('#btn-lb-save-name').addEventListener('click', () => {
        const val = editor.querySelector('#lb-name-input').value;
        const nm = this.setPlayerName(val);
        SoundFX.playClick();
        this.showToast(`Oyunçu adı: ${nm}`, '#00ff88');
      });
      container.appendChild(editor);

      const note = document.createElement('div');
      note.className = 'lb-note';
      note.textContent = 'İnternetsiz rejim: bu cihazda oynayanların nəticələri sıra ilə saxlanılır (Top 50).';
      container.appendChild(note);

      const sortBar = document.createElement('div');
      sortBar.className = 'subtab-bar';
      sortBar.innerHTML = `
        <button type="button" class="subtab-btn ${this.lbSort === 'score' ? 'active' : ''}">🏆 Xala görə</button>
        <button type="button" class="subtab-btn ${this.lbSort === 'stage' ? 'active' : ''}">∞ Səviyyəyə görə</button>
      `;
      const [s1, s2] = sortBar.querySelectorAll('button');
      s1.addEventListener('click', () => { this.lbSort = 'score'; SoundFX.playClick(); this.renderSheetContent('leaderboard'); });
      s2.addEventListener('click', () => { this.lbSort = 'stage'; SoundFX.playClick(); this.renderSheetContent('leaderboard'); });
      container.appendChild(sortBar);

      const list = [...(this.saveData.leaderboard || [])];
      if (this.lbSort === 'stage') {
        list.sort((a, b) => ((b.stage || 1) - (a.stage || 1)) || (b.score - a.score));
      } else {
        list.sort((a, b) => b.score - a.score);
      }

      if (list.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Hələ nəticə yoxdur. İlk oyunu oyna!';
        container.appendChild(empty);
        return;
      }

      const wrap = document.createElement('div');
      wrap.className = 'lb-list';
      const medals = ['🥇', '🥈', '🥉'];

      list.forEach((row, i) => {
        const el = document.createElement('div');
        el.className = `lb-row ${i === 0 ? 'top1' : ''}`;
        el.innerHTML = `
          <div class="lb-rank">${medals[i] || `#${i + 1}`}</div>
          <div class="lb-main">
            <div class="lb-name-line">
              <span class="lb-player">${escapeHTML(row.player || 'Pilot')}</span>
            </div>
            <div class="lb-sub">${escapeHTML(row.ship)} • ${escapeHTML(row.weapon)}</div>
            <div class="lb-meta">
              <span>${row.mode === 'expedition' ? 'Ekspedisiya' : 'Sonsuz'}</span>
              <span>• Səv ${row.stage || 1}${row.victory ? ' ✓' : ''}</span>
              <span>• ⏱ ${row.time}</span>
              <span>• 💀 ${row.kills}</span>
            </div>
          </div>
          <div class="lb-score">${Number(row.score).toLocaleString()}</div>
        `;
        wrap.appendChild(el);
      });
      container.appendChild(wrap);
    }
  }

  openHome() {
    document.getElementById('settings-modal').classList.add('hidden');
    document.getElementById('recovery-modal').classList.add('hidden');
    this.state = 'MENU';
    this.keys = {};
    this.resetJoystick();
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('pause-modal').classList.add('hidden');
    document.getElementById('levelup-modal').classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('boss-hud').classList.add('hidden');
    document.getElementById('stage-banner').classList.add('hidden');
    document.getElementById('touch-controls').classList.add('hidden');
    document.getElementById('desktop-rift-bar').classList.add('hidden');
    document.getElementById('rift-overlay').classList.remove('active');
    document.getElementById('start-screen').classList.remove('hidden');
    this.switchTab('home');
    this.refreshMenuUI();
  }

  startRun() {
    document.getElementById('settings-modal').classList.add('hidden');
    document.getElementById('recovery-modal').classList.add('hidden');
    SoundFX.init();
    const shipSpec = this.getSelectedShip();
    const weaponSpec = this.getSelectedWeapon();
    const meta = this.computeMetaBonuses();
    this.currentDiff = this.getSelectedDifficulty();
    this.runMode = this.saveData.selectedMode || 'expedition';
    this.riftEcho = null;
    this.metaBonuses = meta;

    const maxHp = Math.round((shipSpec.baseHp + meta.maxHpFlat));
    this.player = {
      shipSpec, weaponSpec,
      x: this.width / 2, y: this.height / 2,
      vx: 0, vy: 0, radius: 16,
      hp: maxHp, maxHp,
      hpRegen: meta.hpRegen,
      speed: shipSpec.baseSpeed * (1 + meta.speedPct),
      damage: 17 * shipSpec.bonusDamageMult * weaponSpec.damageMult * (1 + meta.damagePct),
      damageTakenMult: 1,
      bossDmgMult: 1 + meta.bossDmgPct,
      fireCooldown: Math.max(0.06, (weaponSpec.cooldown / shipSpec.bonusFireRateMult) / (1 + meta.fireRatePct)),
      fireTimer: 0,
      projectiles: shipSpec.startProjectiles || 1,
      pierce: weaponSpec.id === 'railgun' ? 4 : 0,
      bounces: 0,
      orbitals: shipSpec.startOrbitals + meta.startOrbital,
      orbitalAngle: 0,
      chainLightning: 0,
      vampireRank: meta.startVampire,
      vampireInterval: 12,
      singularityDash: false,
      dashNova: shipSpec.startDashNova,
      critChance: Math.min(0.95, shipSpec.bonusCrit + meta.critChance),
      critMult: 2.0 + meta.critMult,
      magnetRadius: 130 * (1 + meta.magnetPct),
      shardMult: (1 + meta.shardPct),
      xpMult: 1 + meta.xpPct,
      dashCooldown: Math.max(0.45, shipSpec.dashCooldown * Math.max(0.35, 1 - meta.dashCdPct)),
      dashTimer: 0, dashActiveTime: 0, dashDir: { x: 1, y: 0 },
      invulnTime: 0,
      hullAngle: -Math.PI / 2,
      aimAngle: -Math.PI / 2
    };

    document.getElementById('hud-ship-name').textContent = shipSpec.name;
    document.getElementById('hud-ship-name').style.color = shipSpec.color;

    this.bullets = [];
    this.lasers = [];
    this.enemyBullets = [];
    this.enemies = [];
    this.gems = [];
    this.powerups = [];
    this.particles = [];
    this.floatingTexts = [];
    this.lightnings = [];
    this.shockwaves = [];

    this.elapsedTime = 0;
    this.spawnTimer = 0;
    this.activeBoss = null;

    // Sonsuz Səviyyə (Mərhələ) sayğacı
    this.stage = 1;
    this.stageKills = 0;
    this.stageGoal = 10;
    this.stageBannerTimer = 0;

    this.level = 1;
    this.pendingLevels = 0;
    this.nextHudUpdate = 0;
    this.xp = 0;
    this.xpToNext = 25;

    this.score = 0;
    this.runShards = 0;
    this.shardFloat = 0;
    this.kills = 0;
    this.grazeCount = 0;
    this.evolutionsPicked = 0;
    this.runUpgradeIds = new Set();
    this.evolutionIds = new Set();
    this.riftCharge = 0;
    this.riftActiveTimer = 0;
    document.getElementById('rift-overlay').classList.remove('active');

    this.combo = 0;
    this.comboTimer = 0;
    this.feverEnergy = 0;
    this.feverActive = false;
    this.feverTimer = 0;
    document.getElementById('combo-box').classList.remove('fever-active');

    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.keys = {};
    this.resetJoystick();

    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('sheet-overlay').classList.add('hidden');
    document.getElementById('daily-modal').classList.add('hidden');
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('pause-modal').classList.add('hidden');
    document.getElementById('levelup-modal').classList.add('hidden');
    document.getElementById('boss-hud').classList.add('hidden');
    document.getElementById('stage-banner').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');

    if (this.isTouchDevice || this.width <= 900) {
      document.getElementById('touch-controls').classList.remove('hidden');
      document.getElementById('desktop-rift-bar').classList.add('hidden');
    } else {
      document.getElementById('touch-controls').classList.add('hidden');
      document.getElementById('desktop-rift-bar').classList.remove('hidden');
    }

    this.state = 'PLAYING';
    this.lastTime = performance.now();
    this.updateHUD();
  }

  advanceStage() {
    this.stage += 1;
    this.stageKills = 0;
    this.stageGoal = 10 + (this.stage - 1) * 4;

    const bonusShards = Math.round((8 + this.stage * 3) * this.currentDiff.rewardMult * this.player.shardMult);
    this.runShards += bonusShards;
    const heal = Math.round(this.player.maxHp * 0.12);
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    this.recordMissionProgress('stage', this.stage, true);

    document.getElementById('stage-banner-title').textContent = `SƏVİYYƏ ${this.stage}`;
    document.getElementById('stage-banner-sub').textContent = `+${bonusShards} 💎 • +${heal} HP`;
    document.getElementById('stage-banner').classList.remove('hidden');
    this.stageBannerTimer = 2.0;
    SoundFX.playStageClear();

    // Hər 3 səviyyədən bir sonsuz güclənən BOSS
    if (this.stage % 3 === 0 && !this.activeBoss) {
      this.spawnEnemy(true);
    }
  }

  addShake(intensity, duration) {
    if (this.reduceMotion) return;
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  addFloatingText(x, y, text, color = '#fff', size = 14) {
    this.floatingTexts.push({
      x: x + (Math.random() - 0.5) * 16, y: y - 10,
      text, color, size, life: 0.72, maxLife: 0.72
    });
  }

  spawnParticles(x, y, color, count = 12, speed = 180) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        color, size: 2 + Math.random() * 3,
        life: 0.35 + Math.random() * 0.3, maxLife: 0.65
      });
    }
    if (this.particles.length > 420) this.particles.splice(0, this.particles.length - 420);
  }

  getMovementInput() {
    let dx = 0, dy = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) dy -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) dy += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) dx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) dx += 1;
    if (this.touchJoy.active && (Math.abs(this.touchJoy.dx) > 0.08 || Math.abs(this.touchJoy.dy) > 0.08)) {
      dx = this.touchJoy.dx;
      dy = this.touchJoy.dy;
    }
    return { dx, dy };
  }

  triggerDash() {
    const p = this.player;
    if (p.dashTimer > 0) return;

    let { dx, dy } = this.getMovementInput();
    if (Math.hypot(dx, dy) < 0.1) {
      dx = Math.cos(p.hullAngle);
      dy = Math.sin(p.hullAngle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len; dy /= len;
    }

    p.dashDir = { x: dx, y: dy };
    p.hullAngle = Math.atan2(dy, dx);
    p.dashActiveTime = 0.16;
    p.invulnTime = 0.3;
    p.dashTimer = p.dashCooldown;

    SoundFX.playDash();
    this.spawnParticles(p.x, p.y, p.shipSpec.color, 18, 240);

    if (p.dashNova > 0) {
      const novaRadius = 165 + p.dashNova * 35;
      this.shockwaves.push({ x: p.x, y: p.y, r: 10, maxR: novaRadius, life: 0.3 });
      this.addShake(7, 0.18);
      this.enemies.forEach((en) => {
        if (Math.hypot(en.x - p.x, en.y - p.y) < novaRadius) {
          this.damageEnemy(en, p.damage * (1.8 + p.dashNova * 0.7), false);
          const pushAng = Math.atan2(en.y - p.y, en.x - p.x);
          en.x += Math.cos(pushAng) * 50;
          en.y += Math.sin(pushAng) * 50;
        }
      });
    }
    if (p.singularityDash) {
      this.shockwaves.push({ x: p.x, y: p.y, r: 16, maxR: 240, life: 0.3 });
      this.enemies.forEach((enemy) => {
        const dx = p.x - enemy.x;
        const dy = p.y - enemy.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 240) {
          const pull = Math.min(100, (240 - distance) * 0.55);
          enemy.x += (dx / distance) * pull;
          enemy.y += (dy / distance) * pull;
        }
      });
    }
  }

  activateRift() {
    if (this.state !== 'PLAYING' || this.riftCharge < 100 || this.riftActiveTimer > 0) return;
    const p = this.player;
    this.riftCharge = 0;
    this.riftActiveTimer = 2.8;
    // The echo stays where the pilot opened the Rift and bursts after a warning.
    this.riftEcho = { x: p.x, y: p.y, remaining: 1.35, duration: 1.35, radius: 145 };
    this.shockwaves.push({ x: p.x, y: p.y, r: 18, maxR: Math.max(this.width, this.height) * 0.72, life: 0.55 });
    this.enemyBullets = this.enemyBullets.filter((bullet) => Math.hypot(bullet.x - p.x, bullet.y - p.y) > 260);
    this.enemies.forEach((enemy) => {
      if (enemy.hp > 0 && Math.hypot(enemy.x - p.x, enemy.y - p.y) < 280) {
        this.damageEnemy(enemy, p.damage * 3.2, false);
      }
    });
    if (this.state !== 'PLAYING') return;
    document.getElementById('rift-overlay').classList.add('active');
    this.addShake(12, 0.3);
    this.addFloatingText(p.x, p.y - 28, window.gameText('RIFT PULSE!'), '#00f5ff', 20);
    SoundFX.playRiftActivate();
    this.recordMissionProgress('rift', 1);
    this.updateHUD();
  }

  spawnEnemy(isBoss = false) {
    const side = Math.floor(Math.random() * 4);
    const pad = 40;
    let x, y;
    if (side === 0) { x = Math.random() * this.width; y = -pad; }
    else if (side === 1) { x = this.width + pad; y = Math.random() * this.height; }
    else if (side === 2) { x = Math.random() * this.width; y = this.height + pad; }
    else { x = -pad; y = Math.random() * this.height; }

    const diff = this.currentDiff;
    const stageMult = 1 + (this.stage - 1) * 0.22;
    const diffScale = stageMult * (1 + this.elapsedTime / 70) * diff.hpMult;

    if (isBoss) {
      const bossTier = Math.max(1, Math.floor(this.stage / 3));
      const boss = {
        x, y, type: 'boss', radius: 44,
        hp: 1500 * diffScale, maxHp: 1500 * diffScale,
        speed: (72 + bossTier * 4) * diff.speedMult,
        color: '#ff1e56', xp: 70 + bossTier * 10,
        shards: 22 + bossTier * 8, score: 1600 + bossTier * 400,
        hitFlash: 0, shootTimer: 1.3, spiralAngle: 0
      };
      this.enemies.push(boss);
      this.activeBoss = boss;
      document.getElementById('boss-name').textContent = `OMEGA CORE MK-${bossTier}`;
      document.getElementById('boss-hud').classList.remove('hidden');
      this.addShake(12, 0.4);
      SoundFX.playExplosion(true);
      return;
    }

    const roll = Math.random();
    const spdScale = diff.speedMult * (1 + Math.min(0.8, (this.stage - 1) * 0.03));
    let enemy;

    if (roll < 0.55) {
      enemy = {
        x, y, type: 'chaser', radius: 14,
        hp: 26 * diffScale, maxHp: 26 * diffScale,
        speed: (140 + Math.random() * 35) * spdScale,
        color: '#ff3b6b', xp: 6, shards: 1, score: 50, hitFlash: 0
      };
    } else if (roll < 0.78) {
      enemy = {
        x, y, type: 'tank', radius: 23,
        hp: 95 * diffScale, maxHp: 95 * diffScale,
        speed: 75 * spdScale,
        color: '#b829ff', xp: 16, shards: 3, score: 140, hitFlash: 0
      };
    } else if (roll < 0.90) {
      enemy = {
        x, y, type: 'dasher', radius: 13,
        hp: 34 * diffScale, maxHp: 34 * diffScale,
        speed: 220 * spdScale,
        color: '#ffcc00', xp: 10, shards: 2, score: 95, hitFlash: 0
      };
    } else {
      enemy = {
        x, y, type: 'shooter', radius: 16,
        hp: 45 * diffScale, maxHp: 45 * diffScale,
        speed: 98 * spdScale,
        color: '#ff8800', xp: 12, shards: 2, score: 110, hitFlash: 0,
        shootTimer: 2.0
      };
    }

    this.enemies.push(enemy);
  }

  findNearestEnemy() {
    let nearest = null;
    let bestDist = Infinity;
    for (const en of this.enemies) {
      if (en.hp <= 0) continue;
      const d = Math.hypot(en.x - this.player.x, en.y - this.player.y);
      if (d < bestDist) { bestDist = d; nearest = en; }
    }
    return nearest;
  }

  firePlayerWeapons() {
    const p = this.player;
    const wpId = p.weaponSpec.id;
    const count = p.projectiles;
    const dmg = p.damage * (this.feverActive ? 1.35 : 1);

    if (wpId === 'shotgun') {
      const pellets = 4 + count;
      const totalSpread = 0.55;
      for (let i = 0; i < pellets; i++) {
        const ang = p.aimAngle - totalSpread / 2 + (totalSpread * i) / (pellets - 1);
        this.bullets.push({
          x: p.x + Math.cos(ang) * 18, y: p.y + Math.sin(ang) * 18,
          vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620,
          radius: 4.5, damage: dmg, pierce: p.pierce, bounces: p.bounces,
          knockback: 38, hitIds: new Set(), life: 0.48,
          color: this.feverActive ? '#ffcc00' : '#ff6622'
        });
      }
    } else if (wpId === 'twin') {
      const perp = p.aimAngle + Math.PI / 2;
      for (let i = 0; i < count; i++) {
        const off = (i - (count - 1) / 2) * 0.08;
        const ang = p.aimAngle + off;
        [-7, 7].forEach((side) => {
          this.bullets.push({
            x: p.x + Math.cos(ang) * 16 + Math.cos(perp) * side,
            y: p.y + Math.sin(ang) * 16 + Math.sin(perp) * side,
            vx: Math.cos(ang) * 780, vy: Math.sin(ang) * 780,
            radius: 4, damage: dmg, pierce: p.pierce, bounces: p.bounces,
            hitIds: new Set(), life: 1.4,
            color: this.feverActive ? '#ffcc00' : '#38bdf8'
          });
        });
      }
    } else if (wpId === 'laser' || wpId === 'railgun') {
      const isRail = wpId === 'railgun';
      const spread = isRail ? 0.07 : 0.12;
      const maxLen = isRail ? 1200 : 950;
      for (let i = 0; i < count; i++) {
        const ang = p.aimAngle + (i - (count - 1) / 2) * spread;
        const x1 = p.x + Math.cos(ang) * 20;
        const y1 = p.y + Math.sin(ang) * 20;
        const x2 = x1 + Math.cos(ang) * maxLen;
        const y2 = y1 + Math.sin(ang) * maxLen;

        this.lasers.push({
          x1, y1, x2, y2,
          color: this.feverActive ? '#ffcc00' : (isRail ? '#d8b4fe' : '#00ff88'),
          width: isRail ? 10 : 6,
          life: isRail ? 0.19 : 0.14
        });

        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        for (const en of this.enemies) {
          if (en.hp <= 0) continue;
          const relX = en.x - x1;
          const relY = en.y - y1;
          const proj = relX * dx + relY * dy;
          if (proj > 0 && proj < maxLen && Math.abs(relX * dy - relY * dx) < en.radius + (isRail ? 14 : 10)) {
            this.damageEnemy(en, dmg, true);
          }
        }
      }
      if (isRail) this.addShake(3.5, 0.08);
    } else if (wpId === 'missile') {
      const spread = 0.28;
      for (let i = 0; i < count; i++) {
        const ang = p.aimAngle + (i - (count - 1) / 2) * spread;
        this.bullets.push({
          x: p.x + Math.cos(ang) * 18, y: p.y + Math.sin(ang) * 18,
          vx: Math.cos(ang) * 430, vy: Math.sin(ang) * 430,
          radius: 6.5, damage: dmg, pierce: 0, bounces: p.bounces,
          isMissile: true, aoeRadius: 85 + p.pierce * 20,
          hitIds: new Set(), life: 2.4, color: '#ffcc00'
        });
      }
    } else if (wpId === 'nova') {
      const bolts = 6 + count * 2;
      for (let i = 0; i < bolts; i++) {
        const ang = p.aimAngle + (i * Math.PI * 2) / bolts;
        this.bullets.push({
          x: p.x + Math.cos(ang) * 16, y: p.y + Math.sin(ang) * 16,
          vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
          radius: 5.5, damage: dmg, pierce: p.pierce, bounces: p.bounces,
          hitIds: new Set(), life: 0.72,
          color: this.feverActive ? '#ffcc00' : '#ff2a6d'
        });
      }
      this.shockwaves.push({ x: p.x, y: p.y, r: 8, maxR: 70, life: 0.16 });
    } else if (wpId === 'arc') {
      const maxTargets = 2 + count;
      const visited = new Set();
      let prev = { x: p.x, y: p.y };
      for (let j = 0; j < maxTargets; j++) {
        let best = null;
        let minD = 380;
        for (const en of this.enemies) {
          if (!visited.has(en) && en.hp > 0) {
            const d = Math.hypot(en.x - prev.x, en.y - prev.y);
            if (d < minD) { minD = d; best = en; }
          }
        }
        if (!best) break;
        visited.add(best);
        this.lightnings.push({ x1: prev.x, y1: prev.y, x2: best.x, y2: best.y, life: 0.16 });
        this.damageEnemy(best, dmg * (j === 0 ? 1 : 0.8), false);
        prev = best;
      }
    } else {
      const spread = 0.14;
      for (let i = 0; i < count; i++) {
        const ang = p.aimAngle + (i - (count - 1) / 2) * spread;
        this.bullets.push({
          x: p.x + Math.cos(ang) * 18, y: p.y + Math.sin(ang) * 18,
          vx: Math.cos(ang) * 720, vy: Math.sin(ang) * 720,
          radius: this.feverActive ? 6 : 4.5,
          damage: dmg, pierce: p.pierce, bounces: p.bounces,
          hitIds: new Set(), life: 1.5,
          color: this.feverActive ? '#ffcc00' : '#00f5ff'
        });
      }
    }

    SoundFX.playWeapon(wpId, this.feverActive);
  }

  damageEnemy(enemy, baseDmg, allowChain = true) {
    if (this.state !== 'PLAYING' || enemy.hp <= 0) return;

    const p = this.player;
    const isCrit = Math.random() < p.critChance;
    let finalDmg = baseDmg * (isCrit ? p.critMult : 1);
    if (enemy.type === 'boss') finalDmg *= p.bossDmgMult;
    finalDmg = Math.round(finalDmg);

    enemy.hp -= finalDmg;
    enemy.hitFlash = 0.08;
    SoundFX.playHit(isCrit);
    this.addFloatingText(enemy.x, enemy.y, isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? '#ffcc00' : '#fff', isCrit ? 18 : 13);
    if (enemy.hp <= 0) this.onEnemyKilled(enemy);
    if (this.state !== 'PLAYING') return;

    if (allowChain && p.chainLightning > 0 && Math.random() < 0.45) {
      let jumps = 1 + p.chainLightning;
      let prev = enemy;
      const visited = new Set([enemy]);
      for (let j = 0; j < jumps; j++) {
        let nextTarget = null;
        let minD = 200;
        for (const cand of this.enemies) {
          if (!visited.has(cand) && cand.hp > 0) {
            const d = Math.hypot(cand.x - prev.x, cand.y - prev.y);
            if (d < minD) { minD = d; nextTarget = cand; }
          }
        }
        if (nextTarget) {
          visited.add(nextTarget);
          this.lightnings.push({ x1: prev.x, y1: prev.y, x2: nextTarget.x, y2: nextTarget.y, life: 0.14 });
          this.damageEnemy(nextTarget, baseDmg * 0.65, false);
          prev = nextTarget;
        } else break;
      }
    }

  }

  onEnemyKilled(enemy) {
    const isBoss = enemy.type === 'boss';
    SoundFX.playExplosion(isBoss);
    this.spawnParticles(enemy.x, enemy.y, enemy.color, isBoss ? 45 : 14, isBoss ? 300 : 180);
    this.addShake(isBoss ? 14 : 3.5, isBoss ? 0.35 : 0.08);

    this.kills += 1;
    this.stageKills += 1;
    this.riftCharge = Math.min(100, this.riftCharge + (isBoss ? 22 : 4));
    this.recordMissionProgress('kills', 1);
    if (isBoss) this.recordMissionProgress('boss', 1);
    const feverMult = this.feverActive ? 2 : 1;
    const totalMult = feverMult * this.currentDiff.rewardMult;
    this.score += Math.round(enemy.score * totalMult);

    this.combo += 1;
    this.comboTimer = 3.2;
    if (!this.feverActive) {
      this.feverEnergy = Math.min(100, this.feverEnergy + (isBoss ? 100 : 4.5));
      if (this.feverEnergy >= 100) this.activateFever();
    }

    if (this.player.vampireRank > 0 && this.kills % (this.player.vampireInterval || 12) === 0) {
      const heal = 6 + this.player.vampireRank * 4;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
      this.addFloatingText(this.player.x, this.player.y - 16, `+${heal} HP`, '#00ff88', 15);
    }

    const gemCount = isBoss ? 12 : 1;
    for (let i = 0; i < gemCount; i++) {
      this.gems.push({
        x: enemy.x + (Math.random() - 0.5) * 24,
        y: enemy.y + (Math.random() - 0.5) * 24,
        xp: Math.ceil((enemy.xp * this.player.xpMult) / gemCount),
        shards: i === 0 ? enemy.shards * totalMult * this.player.shardMult : 0,
        magnetized: false
      });
    }

    if (Math.random() < 0.035) {
      this.powerups.push({
        x: enemy.x, y: enemy.y,
        kind: Math.random() < 0.65 ? 'magnet' : 'heal',
        life: 14
      });
    }

    if (isBoss) {
      this.activeBoss = null;
      document.getElementById('boss-hud').classList.add('hidden');
    }
    if (this.runMode === 'expedition' && this.stage === 9 && isBoss) {
      this.gameOver(true);
      return;
    }
    const bossGate = this.runMode === 'expedition' && this.stage % 3 === 0 && this.activeBoss;
    if (this.stageKills >= this.stageGoal && !bossGate &&
        !(this.runMode === 'expedition' && this.stage >= 9)) {
      this.advanceStage();
    }
  }

  activateFever() {
    this.feverActive = true;
    this.feverTimer = 8.0;
    SoundFX.playFever();
    this.addShake(8, 0.25);
    this.addFloatingText(this.player.x, this.player.y - 25, 'OVERDRIVE!', '#ffcc00', 20);
    document.getElementById('combo-box').classList.add('fever-active');
  }

  gainXP(amount) {
    this.xp += amount;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = Math.floor(25 * Math.pow(1.26, Math.min(100, this.level - 1)));
      this.pendingLevels += 1;
    }
  }

  openLevelUpModal() {
    this.state = 'LEVELUP';
    this.keys = {};
    this.resetJoystick();
    SoundFX.playLevelUp();

    const readyEvolutions = EVOLUTIONS.filter((evolution) =>
      !this.evolutionIds.has(evolution.id) && evolution.requires.every((id) => this.runUpgradeIds.has(id))
    );
    const regularCards = [...RUN_UPGRADES].sort(() => Math.random() - 0.5).slice(0, readyEvolutions.length ? 2 : 3);
    const pool = readyEvolutions.length
      ? [readyEvolutions[Math.floor(Math.random() * readyEvolutions.length)], ...regularCards]
      : regularCards;
    const container = document.getElementById('upgrade-cards');
    container.innerHTML = '';

    pool.forEach((upg) => {
      const card = document.createElement('div');
      card.className = `upgrade-card ${upg.rarity || 'evolution'}`;
      card.innerHTML = `
        <div class="card-rarity">${upg.rarityLabel || 'MİFİK'}</div>
        <div class="card-icon">${upg.icon}</div>
        <div>
          <div class="card-title">${upg.title}</div>
          <div class="card-desc">${upg.desc}</div>
        </div>
      `;
      card.addEventListener('click', () => {
        upg.apply(this.player);
        if (upg.requires) {
          this.evolutionIds.add(upg.id);
          this.evolutionsPicked += 1;
        } else {
          this.runUpgradeIds.add(upg.id);
        }
        document.getElementById('levelup-modal').classList.add('hidden');
        this.pendingLevels = Math.max(0, this.pendingLevels - 1);
        if (this.pendingLevels > 0) this.openLevelUpModal();
        else this.state = 'PLAYING';
        this.lastTime = performance.now();
        this.updateHUD();
      });
      container.appendChild(card);
    });

    document.getElementById('levelup-modal').classList.remove('hidden');
  }

  damagePlayer(amount) {
    if (this.state !== 'PLAYING') return;
    const p = this.player;
    if (p.invulnTime > 0) return;

    const stageDmgMult = 1 + (this.stage - 1) * 0.04;
    const scaled = amount * this.currentDiff.dmgMult * stageDmgMult * this.player.damageTakenMult;
    p.hp -= scaled;
    p.invulnTime = 0.55;
    SoundFX.playDamage();
    this.addShake(10, 0.22);
    this.spawnParticles(p.x, p.y, '#ff2a5f', 16, 200);
    this.addFloatingText(p.x, p.y, `-${Math.round(scaled)}`, '#ff2a5f', 17);

    if (p.hp <= 0) {
      p.hp = 0;
      this.gameOver();
    }
  }

  gameOver(victory = false) {
    if (this.state === 'GAMEOVER') return;
    this.state = 'GAMEOVER';
    this.riftEcho = null;
    if (victory) {
      this.score += 2500;
      this.runShards += Math.round(150 * this.currentDiff.rewardMult);
    }
    this.keys = {};
    this.resetJoystick();
    SoundFX.playExplosion(true);

    const isNewRecord = this.score > this.saveData.bestScore;
    this.saveData.shards += this.runShards;
    if (isNewRecord) this.saveData.bestScore = this.score;
    if (this.stage > this.saveData.bestStage) this.saveData.bestStage = this.stage;
    this.saveData.bestGraze = Math.max(this.saveData.bestGraze || 0, this.grazeCount);

    const entryId = Date.now();
    this.lastRunEntryId = entryId;
    SaveSystem.addScoreToLeaderboard(this.saveData, {
      id: entryId,
      player: this.saveData.playerName || 'Pilot',
      ship: this.player.shipSpec.name,
      weapon: this.player.weaponSpec.name,
      diffId: this.currentDiff.id,
      diffName: this.currentDiff.name,
      mode: this.runMode,
      victory,
      stage: this.stage,
      time: this.formatTime(this.elapsedTime),
      kills: this.kills,
      graze: this.grazeCount,
      evos: this.evolutionsPicked,
      score: this.score
    });

    const badge = document.getElementById('go-badge');
    document.getElementById('go-title').textContent = victory ? 'EKSPEDİSİYA TAMAMLANDI' : 'MİSSİYA BİTDİ';
    if (victory) {
      badge.textContent = `🏆 +2500 XAL • +${Math.round(150 * this.currentDiff.rewardMult)} 💎`;
      badge.className = 'badge gold-badge';
    } else if (isNewRecord && this.score > 0) {
      badge.textContent = '🏆 YENİ REKORD!';
      badge.className = 'badge gold-badge';
    } else {
      badge.textContent = 'SİSTEM ÇÖKDÜ';
      badge.className = 'badge danger-badge';
    }


    document.getElementById('go-stage').textContent = `SƏV ${this.stage}`;
    document.getElementById('go-kills-time').textContent = `${this.kills} • ${this.formatTime(this.elapsedTime)}`;
    document.getElementById('go-graze-evo').textContent = `${this.grazeCount} • ${this.evolutionsPicked}`;
    document.getElementById('go-score').textContent = this.score.toLocaleString();
    document.getElementById('go-shards').textContent = `+${this.runShards.toLocaleString()} 💎`;
    document.getElementById('go-name-input').value = this.saveData.playerName || 'Pilot';

    document.getElementById('hud').classList.add('hidden');
    document.getElementById('boss-hud').classList.add('hidden');
    document.getElementById('stage-banner').classList.add('hidden');
    document.getElementById('touch-controls').classList.add('hidden');
    document.getElementById('desktop-rift-bar').classList.add('hidden');
    document.getElementById('rift-overlay').classList.remove('active');
    document.getElementById('gameover-screen').classList.remove('hidden');
  }

  formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  update(dt) {
    this.stars.forEach((st) => {
      st.y += st.speed * dt;
      if (st.y > 1) { st.y = 0; st.x = Math.random(); }
    });

    if (this.state === 'MENU') { this.menuTime += dt; return; }
    if (this.state !== 'PLAYING') return;

    const p = this.player;
    const worldPace = this.riftActiveTimer > 0 ? 0.42 : 1;
    this.elapsedTime += dt;
    if (this.riftEcho) {
      const echo = this.riftEcho;
      echo.remaining -= dt;
      if (echo.remaining <= 0) {
        this.riftEcho = null;
        this.shockwaves.push({ x: echo.x, y: echo.y, r: 12, maxR: echo.radius, life: 0.35 });
        this.spawnParticles(echo.x, echo.y, '#d77bff', 22, 190);
        for (const enemy of this.enemies) {
          if (Math.hypot(enemy.x - echo.x, enemy.y - echo.y) <= echo.radius + enemy.radius) {
            this.damageEnemy(enemy, p.damage * 1.8, false);
          }
        }
        if (this.state !== 'PLAYING') return;
      }
    }
    if (this.riftActiveTimer > 0) {
      this.riftActiveTimer = Math.max(0, this.riftActiveTimer - dt);
      if (this.riftActiveTimer === 0) document.getElementById('rift-overlay').classList.remove('active');
    }

    if (this.stageBannerTimer > 0) {
      this.stageBannerTimer -= dt;
      if (this.stageBannerTimer <= 0) document.getElementById('stage-banner').classList.add('hidden');
    }

    // Passiv HP bərpa (Mağaza Nano Bərpa modulu)
    if (p.hpRegen > 0 && p.hp > 0 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + p.hpRegen * dt);
    }

    if (this.shakeTime > 0) this.shakeTime -= dt;
    if (p.invulnTime > 0) p.invulnTime -= dt;
    if (p.dashTimer > 0) p.dashTimer -= dt;

    if (this.combo > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    if (this.feverActive) {
      this.feverTimer -= dt;
      this.feverEnergy = (this.feverTimer / 8.0) * 100;
      if (this.feverTimer <= 0) {
        this.feverActive = false;
        this.feverEnergy = 0;
        document.getElementById('combo-box').classList.remove('fever-active');
      }
    }

    let { dx, dy } = this.getMovementInput();
    if (p.dashActiveTime > 0) {
      p.dashActiveTime -= dt;
      p.vx = p.dashDir.x * p.speed * 3.1;
      p.vy = p.dashDir.y * p.speed * 3.1;
    } else {
      const targetSpeed = p.speed * (this.feverActive ? 1.2 : 1.0);
      const mag = Math.hypot(dx, dy);
      if (mag > 0.05) {
        const nx = mag > 1 ? dx / mag : dx;
        const ny = mag > 1 ? dy / mag : dy;
        p.hullAngle = lerpAngle(p.hullAngle, Math.atan2(ny, nx), 16 * dt);

        const accel = 3200;
        p.vx += (nx * targetSpeed - p.vx) * Math.min(1, (accel / targetSpeed) * dt);
        p.vy += (ny * targetSpeed - p.vy) * Math.min(1, (accel / targetSpeed) * dt);

        if (Math.random() < 0.7) {
          this.particles.push({
            x: p.x - Math.cos(p.hullAngle) * 16 + (Math.random() - 0.5) * 6,
            y: p.y - Math.sin(p.hullAngle) * 16 + (Math.random() - 0.5) * 6,
            vx: -Math.cos(p.hullAngle) * 120 + (Math.random() - 0.5) * 40,
            vy: -Math.sin(p.hullAngle) * 120 + (Math.random() - 0.5) * 40,
            color: this.feverActive ? '#ffcc00' : p.shipSpec.color,
            size: 3, life: 0.18, maxLife: 0.18
          });
        }
      } else {
        p.vx *= Math.pow(0.001, dt);
        p.vy *= Math.pow(0.001, dt);
      }
    }

    p.x = Math.max(p.radius, Math.min(this.width - p.radius, p.x + p.vx * dt));
    p.y = Math.max(p.radius, Math.min(this.height - p.radius, p.y + p.vy * dt));

    if (this.autoAim) {
      const nearest = this.findNearestEnemy();
      p.aimAngle = nearest ? Math.atan2(nearest.y - p.y, nearest.x - p.x) : p.hullAngle;
    } else {
      p.aimAngle = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
      p.hullAngle = lerpAngle(p.hullAngle, p.aimAngle, 14 * dt);
    }

    p.fireTimer -= dt;
    if (p.fireTimer <= 0) {
      this.firePlayerWeapons();
      if (this.state !== 'PLAYING') return;
      p.fireTimer = this.feverActive ? Math.max(0.05, p.fireCooldown * 0.52) : p.fireCooldown;
    }

    if (p.orbitals > 0) {
      p.orbitalAngle += 4.0 * dt;
      const orbitDist = 70;
      for (let i = 0; i < p.orbitals; i++) {
        const ang = p.orbitalAngle + (i * Math.PI * 2) / p.orbitals;
        const ox = p.x + Math.cos(ang) * orbitDist;
        const oy = p.y + Math.sin(ang) * orbitDist;
        for (const en of this.enemies) {
          if (Math.hypot(en.x - ox, en.y - oy) < en.radius + 12) {
            if (!en.orbitalHitCooldown || en.orbitalHitCooldown <= 0) {
              this.damageEnemy(en, p.damage * 0.9, false);
              if (this.state !== 'PLAYING') return;
              en.orbitalHitCooldown = 0.25;
            }
          }
        }
      }
    }

    this.spawnTimer -= dt;
    const baseInterval = Math.max(0.20, 1.12 - (this.stage - 1) * 0.045 - this.elapsedTime * 0.005);
    const spawnInterval = Math.max(0.15, baseInterval / this.currentDiff.spawnMult);
    if (this.spawnTimer <= 0 && this.enemies.length < 85) {
      this.spawnEnemy(false);
      this.spawnTimer = spawnInterval;
    }

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (b.isMissile) {
        const target = this.findNearestEnemy();
        if (target) {
          const desired = Math.atan2(target.y - b.y, target.x - b.x);
          const nextAng = lerpAngle(Math.atan2(b.vy, b.vx), desired, 6.5 * dt);
          const spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(nextAng) * spd;
          b.vy = Math.sin(nextAng) * spd;
        }
      }

      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.bounces > 0) {
        if (b.x <= 0 || b.x >= this.width) { b.vx *= -1; b.bounces--; }
        if (b.y <= 0 || b.y >= this.height) { b.vy *= -1; b.bounces--; }
      }

      let remove = b.life <= 0;
      for (const en of this.enemies) {
        if (en.hp > 0 && !b.hitIds.has(en) && Math.hypot(en.x - b.x, en.y - b.y) < en.radius + b.radius) {
          b.hitIds.add(en);
          if (b.isMissile) {
            this.shockwaves.push({ x: b.x, y: b.y, r: 8, maxR: b.aoeRadius, life: 0.22 });
            this.spawnParticles(b.x, b.y, '#ffcc00', 14, 180);
            for (const near of this.enemies) {
              if (near.hp > 0 && Math.hypot(near.x - b.x, near.y - b.y) <= b.aoeRadius) {
                this.damageEnemy(near, b.damage, near === en);
              }
            }
            remove = true; break;
          } else {
            this.damageEnemy(en, b.damage, true);
            if (this.state !== 'PLAYING') return;
            if (b.knockback && en.type !== 'boss') {
              const kAng = Math.atan2(en.y - p.y, en.x - p.x);
              en.x += Math.cos(kAng) * b.knockback;
              en.y += Math.sin(kAng) * b.knockback;
            }
            if (b.pierce > 0) b.pierce -= 1;
            else { remove = true; break; }
          }
        }
      }
      if (remove) this.bullets.splice(i, 1);
    }

    if (this.state !== 'PLAYING') return;
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      this.lasers[i].life -= dt;
      if (this.lasers[i].life <= 0) this.lasers.splice(i, 1);
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      if (en.hp <= 0) { this.enemies.splice(i, 1); continue; }
      if (en.hitFlash > 0) en.hitFlash -= dt;
      if (en.orbitalHitCooldown > 0) en.orbitalHitCooldown -= dt;

      const ang = Math.atan2(p.y - en.y, p.x - en.x);
      const dist = Math.hypot(p.x - en.x, p.y - en.y);

      if (en.type === 'shooter') {
        if (dist > 240) {
          en.x += Math.cos(ang) * en.speed * dt * worldPace;
          en.y += Math.sin(ang) * en.speed * dt * worldPace;
        }
        en.shootTimer -= dt * worldPace;
        if (en.shootTimer <= 0) {
          en.shootTimer = 2.2;
          this.enemyBullets.push({
            x: en.x, y: en.y,
            vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260,
            radius: 6, damage: 14
          });
        }
      } else if (en.type === 'boss') {
        en.x += Math.cos(ang) * en.speed * dt * worldPace;
        en.y += Math.sin(ang) * en.speed * dt * worldPace;
        en.shootTimer -= dt * worldPace;
        if (en.shootTimer <= 0) {
          en.shootTimer = Math.max(0.55, 0.9 - this.stage * 0.02);
          en.spiralAngle += 0.45;
          for (let k = 0; k < 6; k++) {
            const a = en.spiralAngle + (k * Math.PI * 2) / 6;
            this.enemyBullets.push({
              x: en.x, y: en.y,
              vx: Math.cos(a) * 230, vy: Math.sin(a) * 230,
              radius: 7, damage: 18
            });
          }
        }
      } else {
        en.x += Math.cos(ang) * en.speed * dt * worldPace;
        en.y += Math.sin(ang) * en.speed * dt * worldPace;
      }

      if (dist < en.radius + p.radius) {
        this.damagePlayer(en.type === 'boss' ? 30 : 15);
        if (this.state !== 'PLAYING') return;
      }
    }

    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.x += eb.vx * dt * worldPace; eb.y += eb.vy * dt * worldPace;
      const distanceToPlayer = Math.hypot(eb.x - p.x, eb.y - p.y);
      if (distanceToPlayer < eb.radius + p.radius) {
        this.damagePlayer(eb.damage);
        this.enemyBullets.splice(i, 1);
        if (this.state !== 'PLAYING') return;
        continue;
      }
      if (!eb.grazed && distanceToPlayer < eb.radius + p.radius + 28) {
        eb.grazed = true;
        this.grazeCount += 1;
        this.riftCharge = Math.min(100, this.riftCharge + 8);
        this.recordMissionProgress('graze', 1);
      }
      if (eb.x < -50 || eb.x > this.width + 50 || eb.y < -50 || eb.y > this.height + 50) {
        this.enemyBullets.splice(i, 1);
      }
    }

    for (let i = this.gems.length - 1; i >= 0; i--) {
      const g = this.gems[i];
      const d = Math.hypot(p.x - g.x, p.y - g.y);
      if (d < p.magnetRadius || g.magnetized) {
        g.magnetized = true;
        const ang = Math.atan2(p.y - g.y, p.x - g.x);
        g.x += Math.cos(ang) * 560 * dt;
        g.y += Math.sin(ang) * 560 * dt;
      }
      if (d < p.radius + 10) {
        SoundFX.playGem();
        this.gainXP(g.xp);
        if (g.shards > 0) {
          this.shardFloat += g.shards;
          const whole = Math.floor(this.shardFloat);
          if (whole > 0) {
            this.runShards += whole;
            this.shardFloat -= whole;
            this.recordMissionProgress('cache', whole);
          }
        }
        this.gems.splice(i, 1);
      }
    }

    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pw = this.powerups[i];
      pw.life -= dt;
      if (Math.hypot(p.x - pw.x, p.y - pw.y) < p.radius + 16) {
        if (pw.kind === 'magnet') {
          this.gems.forEach((g) => { g.magnetized = true; });
          this.addFloatingText(p.x, p.y - 20, 'SUPER MAQNİT!', '#00f5ff', 17);
        } else {
          p.hp = Math.min(p.maxHp, p.hp + 35);
          this.addFloatingText(p.x, p.y - 20, '+35 HP', '#00ff88', 17);
        }
        SoundFX.playLevelUp();
        this.powerups.splice(i, 1);
        continue;
      }
      if (pw.life <= 0) this.powerups.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= 0.94; pt.vy *= 0.94; pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 35 * dt; ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].life -= dt;
      if (this.lightnings[i].life <= 0) this.lightnings.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 12 * dt; sw.life -= dt;
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    if (this.state === 'PLAYING' && this.pendingLevels > 0) this.openLevelUpModal();
    if (this.elapsedTime >= this.nextHudUpdate) {
      this.updateHUD();
      this.nextHudUpdate = this.elapsedTime + 0.1;
    }
  }

  updateHUD() {
    const p = this.player;
    document.getElementById('hp-fill').style.width = `${(p.hp / p.maxHp) * 100}%`;
    document.getElementById('hp-text').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;

    document.getElementById('xp-fill').style.width = `${(this.xp / this.xpToNext) * 100}%`;
    document.getElementById('level-text').textContent = `KART ${this.level}`;
    document.getElementById('xp-text').textContent = `${this.xp}/${this.xpToNext}`;

    document.getElementById('timer-text').textContent = this.formatTime(this.elapsedTime);
    const finalBoss = this.runMode === 'expedition' && this.stage === 9;
    document.getElementById('stage-text').textContent = finalBoss ? 'FINAL' : `SƏV ${this.stage}`;
    const bossGate = this.runMode === 'expedition' && this.activeBoss && this.stageKills >= this.stageGoal;
    document.getElementById('stage-progress-text').textContent = finalBoss || bossGate ? 'BOSS' : `${Math.min(this.stageKills, this.stageGoal)}/${this.stageGoal}`;
    document.getElementById('stage-fill').style.width = finalBoss && this.activeBoss
      ? `${Math.max(0, 1 - this.activeBoss.hp / this.activeBoss.maxHp) * 100}%`
      : `${Math.min(100, (this.stageKills / this.stageGoal) * 100)}%`;

    document.getElementById('score-text').textContent = this.score.toLocaleString();
    document.getElementById('shards-text').textContent = this.runShards.toLocaleString();

    const riftPercent = Math.floor(this.riftCharge);
    const riftReady = riftPercent >= 100;
    document.getElementById('desktop-rift-fill').style.width = `${riftPercent}%`;
    document.getElementById('desktop-rift-btn').classList.toggle('ready', riftReady);
    document.getElementById('desktop-rift-text').textContent = `⚡ ${window.gameText('RİFT')} [Q] — ${riftPercent}%`;
    const riftButton = document.getElementById('btn-touch-rift');
    riftButton.classList.toggle('ready', riftReady);
    riftButton.classList.toggle('cooldown', !riftReady);
    document.getElementById('touch-rift-cd').textContent = riftReady ? window.gameText('HAZIR') : `${riftPercent}%`;

    document.getElementById('combo-count').textContent = this.feverActive ? `🔥 ${this.combo}×` : `${this.combo}×`;
    document.getElementById('fever-fill').style.width = `${this.feverEnergy}%`;

    const dashEl = document.getElementById('dash-status');
    const touchBtn = document.getElementById('btn-touch-dash');
    const touchCd = document.getElementById('touch-dash-cd');
    if (p.dashTimer <= 0) {
      dashEl.textContent = 'HAZIR'; dashEl.className = 'ready';
      touchBtn.classList.remove('cooldown'); touchCd.textContent = 'HAZIR';
    } else {
      const t = `${p.dashTimer.toFixed(1)}s`;
      dashEl.textContent = t; dashEl.className = '';
      touchBtn.classList.add('cooldown'); touchCd.textContent = t;
    }

    if (this.activeBoss) {
      document.getElementById('boss-hp-fill').style.width =
        `${Math.max(0, (this.activeBoss.hp / this.activeBoss.maxHp) * 100)}%`;
    }
  }

  drawStars() {
    const ctx = this.ctx;
    this.stars.forEach((st) => {
      ctx.globalAlpha = st.alpha;
      ctx.fillStyle = '#c8e9ff';
      ctx.fillRect(st.x * this.width, st.y * this.height, st.size, st.size);
    });
    ctx.globalAlpha = 1;
  }

  drawGrid() {
    const ctx = this.ctx;
    const step = 56;
    ctx.strokeStyle = this.feverActive ? 'rgba(255, 204, 0, 0.08)' : 'rgba(0, 245, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < this.width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, this.height); }
    for (let y = 0; y < this.height; y += step) { ctx.moveTo(0, y); ctx.lineTo(this.width, y); }
    ctx.stroke();
  }

  drawMenuShipPreview() {
    const ctx = this.ctx;
    const ship = this.getSelectedShip();
    const wp = this.getSelectedWeapon();
    const cx = this.width / 2;
    const cy = this.height * 0.43 + Math.sin(this.menuTime * 2.4) * 7;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 68 + Math.sin(this.menuTime * 3) * 4, 0, Math.PI * 2);
    ctx.strokeStyle = ship.color;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 92, this.menuTime * 0.8, this.menuTime * 0.8 + Math.PI * 1.15);
    ctx.strokeStyle = wp.color;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    if (ship.startOrbitals > 0) {
      for (let i = 0; i < ship.startOrbitals; i++) {
        const ang = this.menuTime * 2.4 + (i * Math.PI * 2) / ship.startOrbitals;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * 74, cy + Math.sin(ang) * 74, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#b829ff';
        ctx.shadowBlur = 16; ctx.shadowColor = '#b829ff';
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 2 + Math.sin(this.menuTime * 1.5) * 0.14);
    ctx.scale(2.25, 2.25);

    ctx.fillStyle = wp.color;
    ctx.globalAlpha = 0.72 + Math.sin(this.menuTime * 22) * 0.2;
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-22 - Math.sin(this.menuTime * 30) * 4, 0);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 24;
    ctx.shadowColor = ship.color;
    ship.draw(ctx, ship.color);
    ctx.restore();
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#060812';
    ctx.fillRect(0, 0, this.width, this.height);

    this.drawStars();

    ctx.save();
    if (this.shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * this.shakeIntensity, (Math.random() - 0.5) * this.shakeIntensity);
    }

    this.drawGrid();

    if (this.state === 'MENU') {
      this.drawMenuShipPreview();
      ctx.restore();
      return;
    }

    if (this.riftEcho) {
      const echo = this.riftEcho;
      const progress = 1 - echo.remaining / echo.duration;
      ctx.save();
      ctx.fillStyle = 'rgba(185, 65, 255, 0.10)';
      ctx.strokeStyle = '#d78aff';
      ctx.shadowColor = '#b829ff';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(echo.x, echo.y, echo.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.setLineDash([6, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(echo.x, echo.y, 12 + (echo.radius - 12) * progress, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    this.shockwaves.forEach((sw) => {
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 245, 255, ${sw.life * 3})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    });

    this.gems.forEach((g) => {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = g.shards > 0 ? '#df80ff' : '#00f5ff';
      ctx.shadowBlur = 10; ctx.shadowColor = ctx.fillStyle;
      const s = g.shards > 0 ? 7 : 5;
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.restore();
    });

    this.powerups.forEach((pw) => {
      ctx.beginPath();
      ctx.arc(pw.x, pw.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = pw.kind === 'magnet' ? '#00f5ff' : '#00ff88';
      ctx.shadowBlur = 15; ctx.shadowColor = ctx.fillStyle;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    this.lasers.forEach((lz) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(lz.x1, lz.y1); ctx.lineTo(lz.x2, lz.y2);
      ctx.strokeStyle = lz.color;
      ctx.globalAlpha = Math.max(0, lz.life / 0.19);
      ctx.lineWidth = lz.width || 6;
      ctx.shadowBlur = 18; ctx.shadowColor = lz.color;
      ctx.stroke();
      ctx.restore();
    });

    this.bullets.forEach((b) => {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.shadowBlur = 12; ctx.shadowColor = b.color;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    this.enemyBullets.forEach((eb) => {
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ff5500';
      ctx.shadowBlur = 10; ctx.shadowColor = '#ff5500';
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    this.lightnings.forEach((lt) => {
      ctx.beginPath();
      ctx.moveTo(lt.x1, lt.y1);
      ctx.lineTo((lt.x1 + lt.x2) / 2 + (Math.random() - 0.5) * 26, (lt.y1 + lt.y2) / 2 + (Math.random() - 0.5) * 26);
      ctx.lineTo(lt.x2, lt.y2);
      ctx.strokeStyle = '#7df9ff'; ctx.lineWidth = 2.5;
      ctx.shadowBlur = 12; ctx.shadowColor = '#00f5ff';
      ctx.stroke();
      ctx.shadowBlur = 0;
    });

    this.enemies.forEach((en) => {
      ctx.save();
      ctx.translate(en.x, en.y);
      ctx.fillStyle = en.hitFlash > 0 ? '#ffffff' : en.color;
      ctx.shadowBlur = 14; ctx.shadowColor = en.color;
      const sides = en.type === 'chaser' ? 3 : en.type === 'dasher' ? 4 : en.type === 'shooter' ? 5 : 6;
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides;
        const px = Math.cos(a) * en.radius;
        const py = Math.sin(a) * en.radius;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    const p = this.player;
    if (p) {
      if (p.orbitals > 0) {
        const orbitDist = 70;
        for (let i = 0; i < p.orbitals; i++) {
          const ang = p.orbitalAngle + (i * Math.PI * 2) / p.orbitals;
          ctx.beginPath();
          ctx.arc(p.x + Math.cos(ang) * orbitDist, p.y + Math.sin(ang) * orbitDist, 8, 0, Math.PI * 2);
          ctx.fillStyle = '#b829ff';
          ctx.shadowBlur = 14; ctx.shadowColor = '#b829ff';
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + Math.cos(p.aimAngle) * 42, p.y + Math.sin(p.aimAngle) * 42);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.hullAngle);
      if (p.invulnTime > 0 && Math.floor(p.invulnTime * 20) % 2 === 0) ctx.globalAlpha = 0.45;
      const activeColor = this.feverActive ? '#ffcc00' : p.shipSpec.color;
      ctx.shadowBlur = 20; ctx.shadowColor = activeColor;
      p.shipSpec.draw(ctx, activeColor);
      ctx.restore();
    }

    this.particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    });
    ctx.globalAlpha = 1;

    this.floatingTexts.forEach((ft) => {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.font = `900 ${ft.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;

    ctx.restore();

    if (this.touchJoy.active && this.state === 'PLAYING') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.touchJoy.startX, this.touchJoy.startY, 54, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.45)';
      ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = 'rgba(0, 245, 255, 0.08)'; ctx.fill();

      ctx.beginPath();
      ctx.arc(this.touchJoy.curX, this.touchJoy.curY, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 245, 255, 0.55)'; ctx.fill();
      ctx.restore();
    }
  }

  loop(now) {
    const dt = Math.max(0, Math.min((now - this.lastTime) / 1000, 0.05));
    this.lastTime = now;
    if (this.state !== 'ERROR') {
      try {
        this.update(dt);
        this.draw();
      } catch (error) {
        console.error('Game loop stopped:', error);
        this.state = 'ERROR';
        this.keys = {};
        this.resetJoystick();
        document.getElementById('recovery-modal').classList.remove('hidden');
      }
    }
    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new NeonGame();
});
