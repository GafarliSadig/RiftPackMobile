function getLocalDateStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// 7 GÜNLÜK GİRİŞ HƏDİYYƏLƏRİ
const DAILY_REWARDS = [
  { day: 1, shards: 50, icon: '💎' },
  { day: 2, shards: 80, icon: '💎' },
  { day: 3, shards: 120, icon: '🎁' },
  { day: 4, shards: 180, icon: '💎' },
  { day: 5, shards: 260, icon: '⚡' },
  { day: 6, shards: 380, icon: '🏆' },
  { day: 7, shards: 650, icon: '👑' }
];

// GÜNDƏLİK TAPŞIRIQLAR HOVUZU (hər gün 3 dənə seçilir)
const DAILY_MISSIONS_POOL = [
  { id: 'kills', icon: '💀', title: 'Düşmən Ovçusu', desc: '150 düşmən məhv et', target: 150, reward: 95 },
  { id: 'graze', icon: '⚡', title: 'Riskli Pilot', desc: '18 dəfə Yaxın Keçid (Graze) et', target: 18, reward: 115 },
  { id: 'rift', icon: '🌀', title: 'Zaman Hakimi', desc: 'RİFT-i 3 dəfə aktivləşdir', target: 3, reward: 105 },
  { id: 'stage', icon: '∞', title: 'Sektor İstilası', desc: 'Səviyyə 6-ya çat', target: 6, reward: 135 },
  { id: 'boss', icon: '☠️', title: 'Boss Qatili', desc: '1 Boss məhv et', target: 1, reward: 150 },
  { id: 'cache', icon: '🔮', title: 'Kristal Toplayıcısı', desc: '50 kristal topla', target: 50, reward: 100 }
];

// 50 DAİMİ MAĞAZA GÜCLƏNDİRMƏSİ
function buildMetaUpgrades() {
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  const tierBase = [20, 85, 250, 680, 1650];
  const tierMult = [1.0, 1.35, 1.75, 2.25, 2.9];
  const maxLvls = [10, 8, 6, 5, 5];
  const list = [];

  const families = [
    { key: 'dmg', icon: '🔥', name: 'Plazma Gücü', statKey: 'damagePct', baseVal: 0.08, fmt: (v) => `+${Math.round(v * 100)}% Zərər` },
    { key: 'hp', icon: '🛡️', name: 'Titan Zireh', statKey: 'maxHpFlat', baseVal: 20, fmt: (v) => `+${Math.round(v)} Can` },
    { key: 'spd', icon: '💨', name: 'İon Mühərrik', statKey: 'speedPct', baseVal: 0.04, fmt: (v) => `+${Math.round(v * 100)}% Sürət` },
    { key: 'mag', icon: '🧲', name: 'Maqnit Sahəsi', statKey: 'magnetPct', baseVal: 0.18, fmt: (v) => `+${Math.round(v * 100)}% Maqnit` },
    { key: 'crit', icon: '🎯', name: 'Kritik Çip', statKey: 'critChance', baseVal: 0.025, fmt: (v) => `+${(v * 100).toFixed(1)}% Kritik` },
    { key: 'rate', icon: '⚡', name: 'Overclock', statKey: 'fireRatePct', baseVal: 0.045, fmt: (v) => `+${Math.round(v * 100)}% Atəş` },
    { key: 'cmult', icon: '💥', name: 'Kvant Fokus', statKey: 'critMult', baseVal: 0.14, fmt: (v) => `+${v.toFixed(2)}× Krit. Güc` },
    { key: 'shard', icon: '💎', name: 'Kristal Hasilatı', statKey: 'shardPct', baseVal: 0.10, fmt: (v) => `+${Math.round(v * 100)}% Almaz` },
    { key: 'xp', icon: '🧠', name: 'Neyron Təlim', statKey: 'xpPct', baseVal: 0.10, fmt: (v) => `+${Math.round(v * 100)}% XP` }
  ];

  const specials = [
    { id: 'spec_regen', icon: '💚', name: 'Nano Bərpa I', statKey: 'hpRegen', perLevel: 0.8, maxLevel: 8, desc: '+0.8 HP/s bərpa' },
    { id: 'spec_dash', icon: '🌀', name: 'Kvant Refleks II', statKey: 'dashCdPct', perLevel: 0.06, maxLevel: 6, desc: '-6% Dash gözləmə' },
    { id: 'spec_boss', icon: '☠️', name: 'Boss Ovçusu III', statKey: 'bossDmgPct', perLevel: 0.16, maxLevel: 6, desc: '+16% Boss zərəri' },
    { id: 'spec_vamp', icon: '🧬', name: 'Vampir Matrisi IV', statKey: 'startVampire', perLevel: 1, maxLevel: 4, desc: '+1 Vampir qatqısı' },
    { id: 'spec_orb', icon: '🔮', name: 'Mütləq Nüvə V', statKey: 'startOrbital', perLevel: 1, maxLevel: 3, desc: '+1 Başlanğıc Orbital' }
  ];

  let idx = 0;
  for (let t = 0; t < 5; t++) {
    for (let f = 0; f < families.length; f++) {
      const fam = families[f];
      const perLevel = fam.statKey === 'maxHpFlat'
        ? Math.round(fam.baseVal * tierMult[t])
        : Number((fam.baseVal * tierMult[t]).toFixed(3));
      const cost = Math.round((tierBase[t] + f * (tierBase[t] * 0.09)) / 5) * 5;
      list.push({
        id: `${fam.key}_${t + 1}`,
        num: idx + 1,
        tier: t + 1,
        icon: fam.icon,
        name: `${fam.name} ${ROMAN[t]}`,
        statKey: fam.statKey,
        perLevel,
        maxLevel: maxLvls[t],
        baseCost: cost,
        desc: `${fam.fmt(perLevel)} / səv`
      });
      idx++;
    }

    const sp = specials[t];
    const spCost = Math.round((tierBase[t] * 1.9) / 10) * 10;
    list.push({
      id: sp.id,
      num: idx + 1,
      tier: t + 1,
      icon: sp.icon,
      name: sp.name,
      statKey: sp.statKey,
      perLevel: sp.perLevel,
      maxLevel: sp.maxLevel,
      baseCost: t === 4 ? 3200 : spCost,
      desc: `${sp.desc} / səv`
    });
    idx++;
  }
  return list;
}

const META_UPGRADES = buildMetaUpgrades();

// Daimi Yaddaş və Liderlər Lövhəsi (v5/v4/v3-dən avtomatik köçürmə)
const SaveSystem = {
  KEY: 'shardvex_save_v1',
  LEGACY_KEYS: ['neon_protocol_save_v5', 'neon_protocol_save_v4', 'neon_protocol_save_v3'],

  defaultData() {
    return {
      shards: 0,
      bestScore: 0,
      bestStage: 1,
      bestGraze: 0,
      playerName: 'Pilot',
      selectedShip: 'viper',
      selectedWeapon: 'plasma',
      selectedDifficulty: 'normal',
      selectedMode: 'expedition',
      soundMuted: false,
      unlockedShips: ['viper'],
      unlockedWeapons: ['plasma'],
      leaderboard: [],
      meta: {},
      daily: { lastClaimDate: null, streak: 0 },
      missions: { date: null, items: [] }
    };
  },

  normalize(d) {
    const def = this.defaultData();
    d.shards = Number(d.shards) || 0;
    d.bestScore = Number(d.bestScore) || 0;
    d.bestStage = Number(d.bestStage) || 1;
    d.bestGraze = Number(d.bestGraze) || 0;
    d.playerName = (d.playerName || 'Pilot').trim().slice(0, 16) || 'Pilot';
    d.unlockedShips = Array.isArray(d.unlockedShips) && d.unlockedShips.length ? d.unlockedShips : ['viper'];
    d.unlockedWeapons = Array.isArray(d.unlockedWeapons) && d.unlockedWeapons.length ? d.unlockedWeapons : ['plasma'];
    if (!d.unlockedShips.includes(d.selectedShip)) d.selectedShip = 'viper';
    if (!d.unlockedWeapons.includes(d.selectedWeapon)) d.selectedWeapon = 'plasma';
    d.selectedDifficulty = DIFFICULTIES.some((item) => item.id === d.selectedDifficulty) ? d.selectedDifficulty : 'normal';
    d.selectedMode = d.selectedMode === 'endless' ? 'endless' : 'expedition';
    d.soundMuted = d.soundMuted === true;
    d.leaderboard = Array.isArray(d.leaderboard) ? d.leaderboard : [];
    d.meta = d.meta && typeof d.meta === 'object' ? d.meta : {};
    d.daily = d.daily && typeof d.daily === 'object' ? d.daily : { ...def.daily };
    d.missions = d.missions && typeof d.missions === 'object' ? d.missions : { ...def.missions };
    d.missions.date = typeof d.missions.date === 'string' ? d.missions.date : null;
    d.missions.items = Array.isArray(d.missions.items) ? d.missions.items.filter((item) => item && typeof item === 'object') : [];
    return d;
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (raw) return this.normalize(JSON.parse(raw));

      for (const lKey of this.LEGACY_KEYS) {
        const legacyRaw = localStorage.getItem(lKey);
        if (!legacyRaw) continue;
        const old = JSON.parse(legacyRaw);
        const m = this.defaultData();
        m.shards = Number(old.shards) || 0;
        m.bestScore = Number(old.bestScore) || 0;
        m.bestStage = Number(old.bestStage) || 1;
        m.playerName = (old.playerName || 'Pilot').trim().slice(0, 16) || 'Pilot';
        m.selectedDifficulty = old.selectedDifficulty || 'normal';
        m.unlockedShips = Array.isArray(old.unlockedShips) && old.unlockedShips.length ? old.unlockedShips : ['viper'];
        m.unlockedWeapons = Array.isArray(old.unlockedWeapons) && old.unlockedWeapons.length ? old.unlockedWeapons : ['plasma'];
        m.selectedShip = m.unlockedShips.includes(old.selectedShip) ? old.selectedShip : 'viper';
        m.selectedWeapon = m.unlockedWeapons.includes(old.selectedWeapon) ? old.selectedWeapon : 'plasma';
        m.daily = old.daily || m.daily;

        if (lKey === 'neon_protocol_save_v5' && old.meta) {
          m.meta = { ...old.meta };
        } else {
          const om = old.meta || {};
          if (om.damage) m.meta.dmg_1 = Math.min(10, om.damage);
          if (om.maxHp) m.meta.hp_1 = Math.min(10, om.maxHp);
          if (om.speed) m.meta.spd_1 = Math.min(10, om.speed);
          if (om.magnet) m.meta.mag_1 = Math.min(10, om.magnet);
          if (om.crit) m.meta.crit_1 = Math.min(10, om.crit);
        }

        m.leaderboard = (old.leaderboard || []).map((r, i) => ({
          id: r.id || (Date.now() + i),
          player: r.player || 'Pilot',
          ship: r.ship || 'VIPER MK-I',
          weapon: r.weapon || 'Plazma Topu',
          diffId: r.diffId || 'normal',
          diffName: r.diffName || 'ORTA',
          stage: r.stage || 1,
          graze: Number(r.graze) || 0,
          evos: Number(r.evos) || 0,
          time: r.time || '00:00',
          kills: Number(r.kills) || 0,
          score: Number(r.score) || 0
        }));

        this.save(m);
        return m;
      }
    } catch (e) {
      console.warn('Yaddaş oxunmadı:', e);
    }
    return this.defaultData();
  },

  save(data) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Yaddaş yazılmadı:', e);
    }
  },

  addScoreToLeaderboard(data, entry) {
    data.leaderboard = data.leaderboard || [];
    data.leaderboard.push(entry);
    data.leaderboard.sort((a, b) => b.score - a.score);
    data.leaderboard = data.leaderboard.slice(0, 50);
    this.save(data);
  }
};

// Gündəlik Tapşırıq İdarəedici
const MissionSystem = {
  ensureToday(saveData) {
    const today = getLocalDateStr(0);
    if (saveData.missions && saveData.missions.date === today && saveData.missions.items.length === 3) {
      return;
    }
    // Tarixə görə sabit qarışdırma (hər gün fərqli 3 tapşırıq)
    let seed = 0;
    for (let i = 0; i < today.length; i++) seed = (seed * 31 + today.charCodeAt(i)) % 100000;
    const pool = [...DAILY_MISSIONS_POOL];
    const chosen = [];
    for (let i = 0; i < 3; i++) {
      seed = (seed * 73 + 19) % 100000;
      const idx = seed % pool.length;
      const m = pool.splice(idx, 1)[0];
      chosen.push({ id: m.id, progress: 0, claimed: false });
    }
    saveData.missions = { date: today, items: chosen };
    SaveSystem.save(saveData);
  },

  getSpec(id) {
    return DAILY_MISSIONS_POOL.find((m) => m.id === id);
  },

  addProgress(saveData, id, amount, setMax = false) {
    this.ensureToday(saveData);
    const entry = saveData.missions.items.find((it) => it.id === id);
    if (!entry || entry.claimed) return false;
    const spec = this.getSpec(id);
    if (!spec) return false;
    const before = entry.progress;
    entry.progress = setMax
      ? Math.min(spec.target, Math.max(entry.progress, amount))
      : Math.min(spec.target, entry.progress + amount);
    return before < spec.target && entry.progress >= spec.target;
  },

  hasClaimable(saveData) {
    this.ensureToday(saveData);
    return saveData.missions.items.some((it) => {
      const spec = this.getSpec(it.id);
      return spec && !it.claimed && it.progress >= spec.target;
    });
  }
};

// Oyun Daxili Roguelite Kartları
const RUN_UPGRADES = [
  {
    id: 'multishot', title: 'Çoxlu Atəş', rarity: 'epic', rarityLabel: 'EPİK', icon: '🔱',
    desc: '+1 əlavə mərmi / lazer / raket.',
    apply: (p) => { p.projectiles += 1; }
  },
  {
    id: 'firerate', title: 'Overclock', rarity: 'common', rarityLabel: 'STANDART', icon: '⚡',
    desc: 'Atəş sürəti +22%.',
    apply: (p) => { p.fireCooldown = Math.max(0.06, p.fireCooldown * 0.78); }
  },
  {
    id: 'damage', title: 'Ağır Nüvə', rarity: 'common', rarityLabel: 'STANDART', icon: '🔥',
    desc: 'Silah zərəri +26%.',
    apply: (p) => { p.damage *= 1.26; }
  },
  {
    id: 'pierce', title: 'Dəlib-Keçən', rarity: 'rare', rarityLabel: 'NADİR', icon: '🏹',
    desc: '+1 dəlib keçmə / partlayış radiusu.',
    apply: (p) => { p.pierce += 1; }
  },
  {
    id: 'orbitals', title: 'Orbital Bıçaq', rarity: 'epic', rarityLabel: 'EPİK', icon: '🌀',
    desc: 'Ətrafda +1 fırlanan plazma kürəsi.',
    apply: (p) => { p.orbitals += 1; }
  },
  {
    id: 'lightning', title: 'Zəncir İldırım', rarity: 'legendary', rarityLabel: 'ƏFSANƏVİ', icon: '🌩️',
    desc: 'Vuruşda yaxın düşmənlərə ildırım sıçrayır.',
    apply: (p) => { p.chainLightning += 1; }
  },
  {
    id: 'vampire', title: 'Nanobot Təmiri', rarity: 'rare', rarityLabel: 'NADİR', icon: '🧬',
    desc: 'Hər 12 düşməndə HP bərpası.',
    apply: (p) => { p.vampireRank += 1; }
  },
  {
    id: 'ricochet', title: 'Səkən Mərmi', rarity: 'rare', rarityLabel: 'NADİR', icon: '💠',
    desc: 'Mərmilər kənardan +1 dəfə səkir.',
    apply: (p) => { p.bounces += 1; }
  },
  {
    id: 'dashNova', title: 'Kvant Nova', rarity: 'epic', rarityLabel: 'EPİK', icon: '💥',
    desc: 'Dash zamanı şok dalğası yayır.',
    apply: (p) => { p.dashNova += 1; }
  },
  {
    id: 'critBoost', title: 'Ölümcül Hədəf', rarity: 'rare', rarityLabel: 'NADİR', icon: '🎯',
    desc: '+10% kritik şans, +0.5× kritik güc.',
    apply: (p) => {
      p.critChance = Math.min(0.95, p.critChance + 0.10);
      p.critMult += 0.5;
    }
  }
];

// 5 MİFİK TƏKAMÜL (SİNERJİ)
const EVOLUTIONS = [
  {
    id: 'hyper_barrage',
    requires: ['multishot', 'damage'],
    title: 'HİPER BARAJ',
    icon: '⚛️',
    desc: 'SİNERJİ: +2 lülə, +35% zərər və qızıl enerji mərmiləri.',
    apply: (p) => { p.projectiles += 2; p.damage *= 1.35; }
  },
  {
    id: 'tesla_ring',
    requires: ['orbitals', 'lightning'],
    title: 'TESLA HƏLQƏSİ',
    icon: '🌀',
    desc: 'SİNERJİ: +1 orbital; kürələr yaxın düşmənləri ildırımla vurur.',
    apply: (p) => { p.orbitals += 1; p.chainLightning += 1; }
  },
  {
    id: 'singularity_dash',
    requires: ['dashNova', 'ricochet'],
    title: 'QARA DƏLİK DASH',
    icon: '🕳️',
    desc: 'SİNERJİ: Dash düşmənləri içinə çəkən qravitasiya burulğanı yaradır.',
    apply: (p) => { p.dashNova += 1; p.singularityDash = true; }
  },
  {
    id: 'death_focus',
    requires: ['firerate', 'critBoost'],
    title: 'ÖLÜM FOKUSU',
    icon: '☠️',
    desc: 'SİNERJİ: Atəş sürəti +35%, +18% kritik şans, +1.0× kritik güc.',
    apply: (p) => {
      p.fireCooldown = Math.max(0.05, p.fireCooldown * 0.65);
      p.critChance = Math.min(0.98, p.critChance + 0.18);
      p.critMult += 1.0;
    }
  },
  {
    id: 'blood_prism',
    requires: ['vampire', 'pierce'],
    title: 'QAN PRİZMASI',
    icon: '🩸',
    desc: 'SİNERJİ: Hər 6 düşməndə can bərpası + 4 deşici qan qəlpəsi saçır.',
    apply: (p) => { p.pierce += 2; p.vampireRank += 2; p.vampireInterval = 6; }
  }
];

window.getLocalDateStr = getLocalDateStr;
window.escapeHTML = escapeHTML;
window.DAILY_REWARDS = DAILY_REWARDS;
window.DAILY_MISSIONS_POOL = DAILY_MISSIONS_POOL;
window.SaveSystem = SaveSystem;
window.MissionSystem = MissionSystem;
window.META_UPGRADES = META_UPGRADES;
window.RUN_UPGRADES = RUN_UPGRADES;
window.EVOLUTIONS = EVOLUTIONS;
