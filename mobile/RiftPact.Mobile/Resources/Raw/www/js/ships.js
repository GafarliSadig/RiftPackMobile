// 4 ÇƏTİNLİK SƏVİYYƏSİ
const DIFFICULTIES = [
  {
    id: 'easy', name: 'ASAN', color: '#00ff88',
    hpMult: 0.75, speedMult: 0.85, dmgMult: 0.7, spawnMult: 0.8,
    rewardMult: 0.8
  },
  {
    id: 'normal', name: 'ORTA', color: '#00f5ff',
    hpMult: 1.0, speedMult: 1.0, dmgMult: 1.0, spawnMult: 1.0,
    rewardMult: 1.0
  },
  {
    id: 'hard', name: 'ÇƏTİN', color: '#ff9900',
    hpMult: 1.45, speedMult: 1.15, dmgMult: 1.35, spawnMult: 1.25,
    rewardMult: 1.6
  },
  {
    id: 'extreme', name: 'EKSTREM', color: '#ff2a6d',
    hpMult: 2.1, speedMult: 1.3, dmgMult: 1.75, spawnMult: 1.55,
    rewardMult: 2.5
  }
];

// 4 DİNAMİK SEKTOR BİOMU (Hər 3 səviyyədən bir dəyişir)
const SECTORS = [
  {
    id: 'abyss',
    name: 'NEON ABYSS',
    bg: '#050814',
    grid: 'rgba(0, 245, 255, 0.055)',
    nebula1: 'rgba(0, 210, 255, 0.13)',
    nebula2: 'rgba(184, 41, 255, 0.10)',
    starColor: '#c8e9ff'
  },
  {
    id: 'solar',
    name: 'SOLAR FLARE',
    bg: '#120608',
    grid: 'rgba(255, 140, 40, 0.065)',
    nebula1: 'rgba(255, 75, 30, 0.15)',
    nebula2: 'rgba(255, 204, 0, 0.10)',
    starColor: '#ffe1c2'
  },
  {
    id: 'amethyst',
    name: 'VOID AMETHYST',
    bg: '#0b0518',
    grid: 'rgba(217, 70, 239, 0.065)',
    nebula1: 'rgba(168, 85, 247, 0.15)',
    nebula2: 'rgba(255, 42, 109, 0.11)',
    starColor: '#f5d0fe'
  },
  {
    id: 'cryo',
    name: 'CRYO MATRIX',
    bg: '#041212',
    grid: 'rgba(0, 255, 160, 0.055)',
    nebula1: 'rgba(0, 255, 136, 0.12)',
    nebula2: 'rgba(56, 189, 248, 0.11)',
    starColor: '#cffafe'
  }
];

// 8 fərqli detallı gövdə dizaynı (parlaq kokpit + qanad zolağı)
function drawShipHull(ctx, style, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (style === 0) {
    ctx.moveTo(22, 0); ctx.lineTo(-15, -14); ctx.lineTo(-9, 0); ctx.lineTo(-15, 14);
  } else if (style === 1) {
    ctx.moveTo(20, 0); ctx.lineTo(6, -16); ctx.lineTo(-16, -18);
    ctx.lineTo(-12, 0); ctx.lineTo(-16, 18); ctx.lineTo(6, 16);
  } else if (style === 2) {
    ctx.moveTo(24, 0); ctx.lineTo(-8, -19); ctx.lineTo(-4, -5);
    ctx.lineTo(-18, 0); ctx.lineTo(-4, 5); ctx.lineTo(-8, 19);
  } else if (style === 3) {
    ctx.moveTo(24, 0); ctx.lineTo(4, -9); ctx.lineTo(-14, -20);
    ctx.lineTo(-10, -6); ctx.lineTo(-18, 0); ctx.lineTo(-10, 6);
    ctx.lineTo(-14, 20); ctx.lineTo(4, 9);
  } else if (style === 4) {
    ctx.moveTo(22, -4); ctx.lineTo(22, 4); ctx.lineTo(6, 18);
    ctx.lineTo(-16, 14); ctx.lineTo(-11, 0); ctx.lineTo(-16, -14); ctx.lineTo(6, -18);
  } else if (style === 5) {
    ctx.moveTo(25, 0); ctx.lineTo(10, -7); ctx.lineTo(-2, -20);
    ctx.lineTo(-17, -11); ctx.lineTo(-12, 0); ctx.lineTo(-17, 11);
    ctx.lineTo(-2, 20); ctx.lineTo(10, 7);
  } else if (style === 6) {
    ctx.moveTo(24, 0); ctx.lineTo(0, -14); ctx.lineTo(-18, -21);
    ctx.lineTo(-8, -7); ctx.lineTo(-19, 0); ctx.lineTo(-8, 7);
    ctx.lineTo(-18, 21); ctx.lineTo(0, 14);
  } else {
    ctx.moveTo(26, 0); ctx.lineTo(8, -11); ctx.lineTo(-4, -22);
    ctx.lineTo(-14, -14); ctx.lineTo(-18, 0); ctx.lineTo(-14, 14);
    ctx.lineTo(-4, 22); ctx.lineTo(8, 11);
  }
  ctx.closePath();
  ctx.fill();

  // Kokpit və daxili enerji zolağı
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(5, 0, 5.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-4, -8); ctx.lineTo(-10, -11);
  ctx.moveTo(-4, 8); ctx.lineTo(-10, 11);
  ctx.stroke();
  ctx.restore();
}

// 50 Kosmik Gəmi Adı
const SHIP_NAMES = [
  'VIPER MK-I', 'DART-02', 'SCOUT-03', 'FALCON-04', 'SWIFT-05',
  'LYNX-06', 'SPARK-07', 'KESTREL-08', 'PULSE-09', 'COMET-10',
  'TITAN X-9', 'STRIKER-12', 'RAVEN-13', 'SABER-14', 'HORNET-15',
  'WASP-16', 'COBRA-17', 'TALON-18', 'SHARK-19', 'STORM-20',
  'BASTION-21', 'IRONCLAD-22', 'WARDEN-23', 'AEGIS-24', 'GOLIATH-25',
  'MAMMOTH-26', 'JUGGER-27', 'FORTRESS-28', 'COLOSSUS-29', 'VALKYRIE-30',
  'SPECTRE ZERO', 'PHANTOM-32', 'WRAITH-33', 'ECLIPSE-34', 'VOID-35',
  'PRISM-36', 'NOVA-37', 'QUASAR-38', 'NEBULA-39', 'VECTOR-40',
  'CHRONOS-41', 'HYPERION-42', 'APEX-43', 'ZENITH-44', 'ORION-45',
  'SOLARIS-46', 'CELESTIA-47', 'MONOLITH-48', 'SOVEREIGN-49', 'RIFT//PACT PRIME'
];

const TIER_COLORS = [
  ['#00f5ff', '#38bdf8', '#22d3ee', '#2dd4bf', '#00ff88'],
  ['#ff9900', '#fb923c', '#f59e0b', '#facc15', '#fb7185'],
  ['#a78bfa', '#818cf8', '#c084fc', '#60a5fa', '#e879f9'],
  ['#d946ef', '#f472b6', '#ff2a6d', '#00ffaa', '#38ef7d'],
  ['#ffcc00', '#ffd700', '#ff6b00', '#ff007f', '#00ffff']
];

const TIER_ICONS = ['🚀', '🛸', '🛡️', '⚡', '👑'];

// 50 Kosmik Gəmi (Get-gedə bahalaşan və güclənən)
const SHIP_CLASSES = SHIP_NAMES.map((name, i) => {
  const tier = Math.floor(i / 10) + 1;
  const id = i === 0 ? 'viper' : i === 10 ? 'titan' : i === 30 ? 'spectre' : `ship_${String(i + 1).padStart(2, '0')}`;
  const cost = i === 0 ? 0 : Math.round((40 * i * (1 + i * 0.14)) / 10) * 10;
  const color = TIER_COLORS[tier - 1][i % 5];
  const icon = TIER_ICONS[tier - 1];
  const hullStyle = i === 0 ? 0 : i === 10 ? 1 : i === 30 ? 2 : (i % 8);

  const baseHp = Math.round(105 + i * 8 + tier * 10);
  const baseSpeed = Math.round(375 + i * 2.4 + (i % 3) * 10);
  const dashCooldown = Number(Math.max(0.75, 1.95 - i * 0.022).toFixed(2));
  const bonusCrit = Number(Math.min(0.45, 0.08 + i * 0.0065).toFixed(2));
  const bonusDamageMult = Number((1 + i * 0.045).toFixed(2));
  const bonusFireRateMult = Number((1 + i * 0.018).toFixed(2));

  const startOrbitals = i >= 44 ? 3 : i >= 30 ? 2 : i >= 18 ? 1 : 0;
  const startDashNova = i >= 36 ? 2 : i >= 10 ? 1 : 0;
  const startProjectiles = i >= 47 ? 3 : i >= 35 ? 2 : 1;

  const perks = [];
  if (startProjectiles > 1) perks.push(`+${startProjectiles - 1} Lülə`);
  if (startOrbitals > 0) perks.push(`+${startOrbitals} Orbital`);
  if (startDashNova > 0) perks.push('Dash Nova');
  perks.push(`+${Math.round((bonusDamageMult - 1) * 100)}% Zərər`);

  return {
    id, num: i + 1, tier, name, icon, color, cost,
    perk: perks.slice(0, 2).join(' • '),
    bars: {
      hp: Math.min(100, Math.round((baseHp / 560) * 100)),
      spd: Math.min(100, Math.round(((baseSpeed - 300) / 220) * 100)),
      dmg: Math.min(100, Math.round(((bonusDamageMult - 0.8) / 2.5) * 100))
    },
    baseHp, baseSpeed, dashCooldown, bonusCrit, bonusDamageMult, bonusFireRateMult,
    startOrbitals, startDashNova, startProjectiles, hullStyle,
    draw(ctx, activeColor) {
      drawShipHull(ctx, hullStyle, activeColor);
    }
  };
});

// 8 REAL SİLAH NÖVÜ
const WEAPON_TYPES = [
  {
    id: 'plasma', name: 'Plazma Topu', icon: '🔵', color: '#00f5ff', cost: 0,
    perk: 'Balanslı sürətli atəş', bars: { dmg: 52, rate: 84 },
    cooldown: 0.22, damageMult: 1.0
  },
  {
    id: 'shotgun', name: 'İon Pompalısı', icon: '💥', color: '#ff6622', cost: 80,
    perk: '5-li qəlpə • geri itələmə', bars: { dmg: 76, rate: 48 },
    cooldown: 0.46, damageMult: 0.72
  },
  {
    id: 'twin', name: 'İkili Lülə', icon: '⚔️', color: '#38bdf8', cost: 180,
    perk: 'Qoşa paralel enerji mərmisi', bars: { dmg: 68, rate: 90 },
    cooldown: 0.19, damageMult: 0.82
  },
  {
    id: 'laser', name: 'Kvant Lazeri', icon: '⚡', color: '#00ff88', cost: 320,
    perk: 'Hamısını deşən ani şüa', bars: { dmg: 82, rate: 62 },
    cooldown: 0.35, damageMult: 1.3
  },
  {
    id: 'missile', name: 'Təqib Raketləri', icon: '🚀', color: '#ffcc00', cost: 520,
    perk: 'Avto-izləmə • AoE partlayış', bars: { dmg: 90, rate: 56 },
    cooldown: 0.40, damageMult: 1.2
  },
  {
    id: 'railgun', name: 'Reylqan', icon: '🧲', color: '#a855f7', cost: 850,
    perk: 'Ağır deşici hiper-şüa', bars: { dmg: 98, rate: 42 },
    cooldown: 0.56, damageMult: 2.35
  },
  {
    id: 'nova', name: 'Nova Partlayışı', icon: '✴️', color: '#ff2a6d', cost: 1400,
    perk: '360° dairəvi mərmi dalğası', bars: { dmg: 84, rate: 58 },
    cooldown: 0.44, damageMult: 1.05
  },
  {
    id: 'arc', name: 'Qövs İldırımı', icon: '🌩️', color: '#7df9ff', cost: 2400,
    perk: 'Zəmanətli zəncirvari şok', bars: { dmg: 95, rate: 72 },
    cooldown: 0.30, damageMult: 1.48
  }
];

window.DIFFICULTIES = DIFFICULTIES;
window.SECTORS = SECTORS;
window.SHIP_CLASSES = SHIP_CLASSES;
window.WEAPON_TYPES = WEAPON_TYPES;
