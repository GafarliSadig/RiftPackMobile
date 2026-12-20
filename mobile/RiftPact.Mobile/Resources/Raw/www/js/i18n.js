(() => {
  'use strict';

  const TEXT = {
    en: {
      'Çətinlik': 'Difficulty',
      'Telefonuna əlavə et': 'Add to your phone',
      'Android: Chrome menyusundan “Tətbiqi quraşdır” və ya “Ana ekrana əlavə et” seç.': 'Android: In Chrome, choose Install app or Add to Home screen from the menu.',
      'iPhone: Safari-də Paylaş düyməsini bas, “Ana ekrana əlavə et” seç və təsdiqlə.': 'iPhone: In Safari, tap Share, choose Add to Home Screen, and confirm.',
      'İlk açılış üçün internet lazımdır. Oyun faylları yadda saxlandıqdan sonra internet olmadan oynamaq olar.': 'The first visit needs internet. You can play offline after the game files are saved.',
      'Nizamlamalar': 'Settings',
      'İdarəetmə': 'Controls',
      'Kompüterdə WASD və ya oxlarla hərəkət et. Space — DASH, Q — RİFT, P — fasilə. Telefonda ekranda sürüşdür. Atəş avtomatikdir.': 'Move with WASD or arrow keys. Space for DASH, Q for RIFT, P to pause. Drag on touchscreens. Firing is automatic.',
      'Gəmilər': 'Ships',
      'Gücləndirmələr': 'Upgrades',
      'Ekspedisiya': 'Expedition',
      'RİFT açdığın yerdə gecikmiş partlayış yaradır.': 'Rift leaves a delayed blast where you activate it.',
      'Ekspedisiya · 9 mərhələ': 'Expedition · 9 stages',
      'Sonsuz': 'Endless',
      'Oyun rejimi': 'Game mode',
      'EKSPEDİSİYA TAMAMLANDI': 'EXPEDITION COMPLETE',
      'OYUN DAYANDIRILDI': 'GAME PAUSED',
      'Gözlənilməz xəta baş verdi. Yenidən başla və ya menyuya qayıt.': 'An unexpected error occurred. Restart or return to the menu.',
      'Kompüterdə WASD və ya oxlarla hərəkət et. Telefonda ekranda sürüşdür. Atəş avtomatikdir.': 'Move with WASD or arrow keys on PC. On touchscreens, drag to move. Firing is automatic.',
      'Space — DASH · Q — RİFT · P — fasilə': 'Space — DASH · Q — RIFT · P — pause',
      'Hər seçimin riftin taleyini dəyişir': 'Every choice changes the fate of the Rift',
      'RİFT MÜQAVİLƏSİ': 'RIFT CONTRACT', 'ÜSTÜNLÜK SEÇ, BƏDƏLİNİ QƏBUL ET': 'Choose an edge. Accept its cost.',
      'Rift müqaviləsi': 'Rift contract', 'AEGIS': 'AEGIS', 'CƏLLAD': 'EXECUTIONER', 'XƏZİNƏ OVÇUSU': 'SCAVENGER',
      '+28% CAN • −18% KRİSTAL': '+28% HP • −18% SHARDS', '+22% ZƏRƏR • +18% GƏLƏN ZƏRƏR': '+22% DAMAGE • +18% DAMAGE TAKEN', '+42% KRİSTAL • +10% DÜŞMƏN SÜRƏTİ': '+42% SHARDS • +10% ENEMY SPEED',
      'Daha çox canla başla, amma kristal qazancın azalır.': 'Start with more health, but earn fewer shards.',
      'Düşmənləri sürətlə məhv et; zərbələr daha ağrılı olacaq.': 'Destroy enemies faster; their hits will hurt more.',
      'Daha çox kristal yığ, daha cəld düşmənlərdən yayın.': 'Collect more shards, but dodge faster enemies.',
      'SEÇİMİN QÜVVƏDƏDİR': 'YOUR PACT IS SEALED', 'DAVAM ET': 'CONTINUE',
      'XAL': 'SCORE', 'SƏV': 'STG', 'SƏVİYYƏ': 'STAGE', 'KART': 'LVL', 'HAZIR': 'READY', 'AVTO': 'AUTO', 'SİÇAN': 'MOUSE', 'NİŞAN:': 'AIM:',
      'Fasilə': 'Pause', 'Adını dəyiş': 'Change pilot name', 'Gündəlik Tapşırıqlar': 'Daily missions', 'Günlük Hədiyyə': 'Daily gift', 'Səs': 'Sound',
      'RİFT [Q] — 0%': 'RIFT [Q] — 0%', 'RİFT': 'RIFT', 'DASH': 'DASH', 'BONUS': 'BONUS', 'OFFLINE • SEKTOR ∞': 'OFFLINE • SECTOR ∞',
      'Plazma Topu': 'Plasma Cannon', 'Rekord: Səv 1': 'Best: Stage 1', 'Rekord:': 'Best:',
      'OYNA': 'PLAY', 'Əsas': 'Home', 'Hangar': 'Hangar', 'Mağaza': 'Shop', 'Rekord': 'Records',
      'HANGAR': 'HANGAR', 'HANGAR (50 GƏMİ • 8 SİLAH)': 'HANGAR (50 SHIPS • 8 WEAPONS)', 'MAĞAZA (50 MODUL)': 'UPGRADES (50 MODULES)', 'REKORDLAR': 'LEADERBOARD',
      'GÜNLÜK GİRİŞ HƏDİYYƏSİ': 'DAILY LOGIN GIFT', '7 GÜNLÜK SERİYA': '7-DAY STREAK', 'Ardıcıl gün: 1 / 7': 'Login streak: 1 / 7',
      'HƏDİYYƏNİ AL': 'CLAIM GIFT', 'BAĞLA': 'CLOSE', 'FASİLƏ': 'PAUSED', 'YENİDƏN BAŞLA': 'RESTART', 'ƏSAS MENYU': 'MAIN MENU',
      'KART SƏVİYYƏSİ ARTDI': 'LEVEL UP', 'MODUL SEÇ': 'CHOOSE A MODULE', 'SİSTEM ÇÖKDÜ': 'SYSTEM DOWN', 'MİSSİYA BİTDİ': 'RUN OVER',
      'Çatdığın Səviyyə': 'Stage reached', 'Düşmən • Müddət': 'Kills • Time', 'Yaxın • Təkamül': 'Grazes • Evolutions', 'Qazanılan': 'Earned',
      'Adını yaz...': 'Enter your name...', 'Saxla': 'Save', 'YENİDƏN': 'PLAY AGAIN', 'MENYU': 'MENU',
      'Gəmilər (50)': 'Ships (50)', 'Silahlar': 'Weapons', 'Hamısı': 'All', 'Açıq': 'Owned', 'Can': 'Health', 'Sürət': 'Speed', 'Güc': 'Power', 'Zərər': 'Damage',
      '✓ SEÇİLİB': '✓ EQUIPPED', 'SEÇ': 'EQUIP', 'Açıldı!': 'unlocked!', 'lazımdır': 'more needed', 'Hamısı (50)': 'All (50)',
      'İnternetsiz rejim: bu cihazda oynayanların nəticələri sıra ilə saxlanılır (Top 50).': 'Offline mode: scores on this device are saved locally (Top 50).',
      'Xala görə': 'By score', 'Səviyyəyə görə': 'By stage', 'Hələ nəticə yoxdur. İlk oyunu oyna!': 'No scores yet. Play the first run!',
      'Oyunçu adını yaz...': 'Enter a pilot name...', 'Yadda saxla': 'Save name', 'Maqnit Sahəsi': 'Magnetic Field',
      'Gücləndirmələr': 'Upgrades', 'Hamısı (50)': 'All (50)', 'MAKS': 'MAX', 'NADİR': 'RARE', 'STANDART': 'COMMON', 'EPİK': 'EPIC', 'ƏFSANƏVİ': 'LEGENDARY',
      'AVTO-izləmə': 'Homing', 'Balanslı sürətli atəş': 'Balanced rapid fire', '5-li qəlpə • geri itələmə': 'Five-shot spread • knockback',
      'Qoşa paralel enerji mərmisi': 'Twin parallel energy bolts', 'Hamısını deşən ani şüa': 'Instant beam that pierces all targets',
      'Avto-izləmə • AoE partlayış': 'Homing • area blast', 'Ağır deşici hiper-şüa': 'Heavy piercing hyper-beam',
      '360° dairəvi mərmi dalğası': '360° ring of projectiles', 'Zəmanətli zəncirvari şok': 'Guaranteed chain shock',
      'Mərhəmət': 'Mercy', 'Gündə': 'Day', 'Gün': 'Day', 'Nəticə yoxdur': 'No results',
      'Plazma Gücü': 'Plasma Power', 'Titan Zireh': 'Titan Armor', 'İon Mühərrik': 'Ion Engine', 'Kritik Çip': 'Critical Chip', 'Kvant Fokus': 'Quantum Focus', 'Kristal Hasilatı': 'Shard Yield', 'Neyron Təlim': 'Neural Training',
      'Nano Bərpa I': 'Nano Repair I', 'Kvant Refleks II': 'Quantum Reflex II', 'Boss Ovçusu III': 'Boss Hunter III', 'Vampir Matrisi IV': 'Vampire Matrix IV', 'Mütləq Nüvə V': 'Absolute Core V',
      'Çoxlu Atəş': 'Multishot', 'Overclock': 'Overclock', 'Ağır Nüvə': 'Heavy Core', 'Dəlib-Keçən': 'Piercing Rounds', 'Orbital Bıçaq': 'Orbital Blade', 'Zəncir İldırım': 'Chain Lightning', 'Nanobot Təmiri': 'Nanobot Repair', 'Səkən Mərmi': 'Ricochet', 'Kvant Nova': 'Quantum Nova', 'Ölümcül Hədəf': 'Deadly Aim',
      'HİPER BARAJ': 'HYPER BARRAGE', 'TESLA HƏLQƏSİ': 'TESLA RING', 'QARA DƏLİK DASH': 'BLACK HOLE DASH', 'ÖLÜM FOKUSU': 'DEATH FOCUS', 'QAN PRİZMASI': 'BLOOD PRISM',
      'Düşmən Ovçusu': 'Enemy Hunter', 'Riskli Pilot': 'Risky Pilot', 'Zaman Hakimi': 'Time Keeper', 'Sektor İstilası': 'Sector Invasion', 'Boss Qatili': 'Boss Slayer', 'Xəzinə Axtaran': 'Treasure Hunter',
      'Plazma Gücü': 'Plasma Power', 'Reylqan': 'Railgun', 'Qövs İldırımı': 'Arc Lightning', 'Təqib Raketləri': 'Homing Missiles', 'Nova Partlayışı': 'Nova Blast',
      'SİQNAL AŞKARLANDI': 'SIGNAL DETECTED', 'BİR AZ FƏSİLƏ VER': 'TAKE A BREATHER', 'Kristal çatmır.': 'Not enough shards.'
      ,'ASAN': 'EASY', 'ORTA': 'NORMAL', 'ÇƏTİN': 'HARD', 'EKSTREM': 'EXTREME',
      'BU GÜN ALINIB ✓': 'CLAIMED TODAY ✓', 'SİSTEM ÇÖKDÜ': 'SYSTEM DOWN', 'YENİ REKORD!': 'NEW RECORD!',
      'Yaddaş oxunmadı:': 'Save could not be read:', 'Yaddaş yazılmadı:': 'Save could not be written:',
      'SUPER MAQNİT!': 'SUPER MAGNET!', 'Ad yadda saxlandı:': 'Name saved:', 'Oyunçu adı:': 'Pilot name:',
      'Qısa': 'Short', 'HƏR ŞEY': 'ALL', 'Nəticə yoxdur': 'No results', 'ÜSTÜNLÜK': 'PERK',
      'Sektor İstilası': 'Sector Invasion', 'Seçilmiş': 'Selected', 'Maksimum': 'Maximum',
      'Gözləmə': 'Cooldown', 'Səviyyə': 'Stage', 'Həcm': 'Volume', 'Açıq': 'Owned',
      'İon Pompalısı': 'Ion Shotgun', 'İkili Lülə': 'Twin Barrel', 'Kvant Lazeri': 'Quantum Laser',
      'Gündəlik Tapşırıqlar': 'Daily missions', 'GÜNDƏLİK TAPŞIRIQLAR': 'DAILY MISSIONS',
      'Tapşırıqlar bu cihazda saxlanılır. İstədiyin vaxt oynaya bilərsən.': 'Missions are saved on this device. Play whenever you like.',
      'MÜKAFATI AL': 'CLAIM REWARD', 'ALINDI ✓': 'CLAIMED ✓', 'DAVAM ET': 'CONTINUE', 'MİFİK': 'MYTHIC',
      'Kristal Toplayıcısı': 'Crystal Collector', '50 kristal topla': 'Collect 50 shards',
      '150 düşmən məhv et': 'Destroy 150 enemies', '18 dəfə Yaxın Keçid (Graze) et': 'Graze enemy fire 18 times',
      'RİFT-i 3 dəfə aktivləşdir': 'Activate the Rift 3 times', 'Səviyyə 6-ya çat': 'Reach stage 6',
      '1 Boss məhv et': 'Defeat 1 boss', 'Kristal Toplayıcısı': 'Crystal Collector',
      'RIFT PULSE!': 'RIFT PULSE!', 'MƏRHƏMƏT': 'MERCY', 'Kristal Toplayıcısı': 'Crystal Collector',
      'Yaxın Keçid': 'Near Miss', 'Təkamül': 'Evolution', 'Düşmən': 'Enemy', 'Mükafat': 'Reward',
      'Kristal Toplayıcısı': 'Crystal Collector', 'Kristal topla': 'Collect shards',
      'Məğlub edilən': 'Defeated', 'Mükafatı al': 'Claim reward',
      'Kristal Toplayıcısı': 'Crystal Collector', 'Kristal çatmır.': 'Not enough shards.'
    },
    ru: {
      'Çətinlik': 'Сложность',
      'Telefonuna əlavə et': 'Добавить на телефон',
      'Android: Chrome menyusundan “Tətbiqi quraşdır” və ya “Ana ekrana əlavə et” seç.': 'Android: В меню Chrome выберите установку приложения или добавление на главный экран.',
      'iPhone: Safari-də Paylaş düyməsini bas, “Ana ekrana əlavə et” seç və təsdiqlə.': 'iPhone: В Safari нажмите «Поделиться», затем «На экран Домой» и подтвердите.',
      'İlk açılış üçün internet lazımdır. Oyun faylları yadda saxlandıqdan sonra internet olmadan oynamaq olar.': 'Для первого открытия нужен интернет. После сохранения файлов можно играть без сети.',
      'Nizamlamalar': 'Настройки',
      'İdarəetmə': 'Управление',
      'Kompüterdə WASD və ya oxlarla hərəkət et. Space — DASH, Q — RİFT, P — fasilə. Telefonda ekranda sürüşdür. Atəş avtomatikdir.': 'Двигайтесь клавишами WASD или стрелками. Space — рывок, Q — разлом, P — пауза. На экране проводите пальцем. Стрельба автоматическая.',
      'Gəmilər': 'Корабли',
      'Gücləndirmələr': 'Улучшения',
      'Ekspedisiya': 'Экспедиция',
      'RİFT açdığın yerdə gecikmiş partlayış yaradır.': 'Разлом оставляет отложенный взрыв в месте активации.',
      'Ekspedisiya · 9 mərhələ': 'Экспедиция · 9 этапов',
      'Sonsuz': 'Бесконечный',
      'Oyun rejimi': 'Режим игры',
      'EKSPEDİSİYA TAMAMLANDI': 'ЭКСПЕДИЦИЯ ЗАВЕРШЕНА',
      'OYUN DAYANDIRILDI': 'ИГРА ОСТАНОВЛЕНА',
      'Gözlənilməz xəta baş verdi. Yenidən başla və ya menyuya qayıt.': 'Произошла непредвиденная ошибка. Начните заново или вернитесь в меню.',
      'Kompüterdə WASD və ya oxlarla hərəkət et. Telefonda ekranda sürüşdür. Atəş avtomatikdir.': 'На ПК двигайтесь клавишами WASD или стрелками. На сенсорном экране проводите пальцем. Стрельба автоматическая.',
      'Space — DASH · Q — RİFT · P — fasilə': 'Space — рывок · Q — разлом · P — пауза',
      'Hər seçimin riftin taleyini dəyişir': 'Каждый выбор меняет судьбу Разлома',
      'RİFT MÜQAVİLƏSİ': 'КОНТРАКТ РАЗЛОМА', 'ÜSTÜNLÜK SEÇ, BƏDƏLİNİ QƏBUL ET': 'Выбери преимущество. Прими цену.',
      'Rift müqaviləsi': 'Контракт Разлома', 'AEGIS': 'ЭГИДА', 'CƏLLAD': 'ПАЛАЧ', 'XƏZİNƏ OVÇUSU': 'ОХОТНИК ЗА СОКРОВИЩАМИ',
      '+28% CAN • −18% KRİSTAL': '+28% ЗДОРОВЬЯ • −18% КРИСТАЛЛОВ', '+22% ZƏRƏR • +18% GƏLƏN ZƏRƏR': '+22% УРОНА • +18% ПОЛУЧАЕМОГО УРОНА', '+42% KRİSTAL • +10% DÜŞMƏN SÜRƏTİ': '+42% КРИСТАЛЛОВ • +10% СКОРОСТИ ВРАГОВ',
      'Daha çox canla başla, amma kristal qazancın azalır.': 'Начни с большим запасом здоровья, но получай меньше кристаллов.',
      'Düşmənləri sürətlə məhv et; zərbələr daha ağrılı olacaq.': 'Уничтожай врагов быстрее, но их удары будут больнее.',
      'Daha çox kristal yığ, daha cəld düşmənlərdən yayın.': 'Собирай больше кристаллов, уворачиваясь от быстрых врагов.',
      'SEÇİMİN QÜVVƏDƏDİR': 'ТВОЙ ДОГОВОР ЗАКЛЮЧЁН', 'DAVAM ET': 'ПРОДОЛЖИТЬ',
      'XAL': 'СЧЁТ', 'SƏV': 'ЭТАП', 'SƏVİYYƏ': 'ЭТАП', 'KART': 'УР.', 'HAZIR': 'ГОТОВ', 'AVTO': 'АВТО', 'SİÇAN': 'МЫШЬ', 'NİŞAN:': 'ЦЕЛЬ:',
      'Fasilə': 'Пауза', 'Adını dəyiş': 'Сменить имя пилота', 'Gündəlik Tapşırıqlar': 'Задания дня', 'Günlük Hədiyyə': 'Подарок дня', 'Səs': 'Звук',
      'RİFT [Q] — 0%': 'РАЗЛОМ [Q] — 0%', 'RİFT': 'РАЗЛОМ', 'DASH': 'РЫВОК', 'BONUS': 'БОНУС', 'OFFLINE • SEKTOR ∞': 'ОФЛАЙН • СЕКТОР ∞',
      'Plazma Topu': 'Плазменная пушка', 'Rekord: Səv 1': 'Рекорд: этап 1', 'Rekord:': 'Рекорд:',
      'OYNA': 'ИГРАТЬ', 'Əsas': 'Главная', 'Hangar': 'Ангар', 'Mağaza': 'Магазин', 'Rekord': 'Рекорды',
      'HANGAR': 'АНГАР', 'HANGAR (50 GƏMİ • 8 SİLAH)': 'АНГАР (50 КОРАБЛЕЙ • 8 ОРУДИЙ)', 'MAĞAZA (50 MODUL)': 'УЛУЧШЕНИЯ (50 МОДУЛЕЙ)', 'REKORDLAR': 'ТАБЛИЦА РЕКОРДОВ',
      'GÜNLÜK GİRİŞ HƏDİYYƏSİ': 'ПОДАРОК ЗА ВХОД', '7 GÜNLÜK SERİYA': 'СЕРИЯ 7 ДНЕЙ', 'Ardıcıl gün: 1 / 7': 'Серия входов: 1 / 7',
      'HƏDİYYƏNİ AL': 'ЗАБРАТЬ ПОДАРОК', 'BAĞLA': 'ЗАКРЫТЬ', 'FASİLƏ': 'ПАУЗА', 'YENİDƏN BAŞLA': 'НАЧАТЬ ЗАНОВО', 'ƏSAS MENYU': 'ГЛАВНОЕ МЕНЮ',
      'KART SƏVİYYƏSİ ARTDI': 'НОВЫЙ УРОВЕНЬ', 'MODUL SEÇ': 'ВЫБЕРИ МОДУЛЬ', 'SİSTEM ÇÖKDÜ': 'СИСТЕМА ОТКЛЮЧЕНА', 'MİSSİYA BİTDİ': 'ЗАБЕГ ОКОНЧЕН',
      'Çatdığın Səviyyə': 'Достигнутый этап', 'Düşmən • Müddət': 'Убийства • Время', 'Yaxın • Təkamül': 'Касания • Эволюции', 'Qazanılan': 'Получено',
      'Adını yaz...': 'Введите имя...', 'Saxla': 'Сохранить', 'YENİDƏN': 'ЕЩЁ РАЗ', 'MENYU': 'МЕНЮ',
      'Gəmilər (50)': 'Корабли (50)', 'Silahlar': 'Оружие', 'Hamısı': 'Все', 'Açıq': 'Открытые', 'Can': 'Здоровье', 'Sürət': 'Скорость', 'Güc': 'Мощь', 'Zərər': 'Урон',
      '✓ SEÇİLİB': '✓ ВЫБРАНО', 'SEÇ': 'ВЫБРАТЬ', 'Açıldı!': 'открыт!', 'lazımdır': 'не хватает', 'Hamısı (50)': 'Все (50)',
      'İnternetsiz rejim: bu cihazda oynayanların nəticələri sıra ilə saxlanılır (Top 50).': 'Офлайн-режим: результаты на этом устройстве сохраняются локально (топ-50).',
      'Xala görə': 'По счёту', 'Səviyyəyə görə': 'По этапу', 'Hələ nəticə yoxdur. İlk oyunu oyna!': 'Результатов пока нет. Сыграй первым!',
      'Oyunçu adını yaz...': 'Введите имя пилота...', 'Yadda saxla': 'Сохранить имя', 'Maqnit Sahəsi': 'Магнитное поле',
      'MAKS': 'МАКС.', 'NADİR': 'РЕДКОЕ', 'STANDART': 'ОБЫЧНОЕ', 'EPİK': 'ЭПИЧЕСКОЕ', 'ƏFSANƏVİ': 'ЛЕГЕНДАРНОЕ',
      'Balanslı sürətli atəş': 'Сбалансированный скорострельный огонь', '5-li qəlpə • geri itələmə': 'Залп из пяти снарядов • отбрасывание',
      'Qoşa paralel enerji mərmisi': 'Два параллельных энергетических снаряда', 'Hamısını deşən ani şüa': 'Мгновенный луч пробивает цели',
      'Avto-izləmə • AoE partlayış': 'Самонаведение • взрыв по области', 'Ağır deşici hiper-şüa': 'Тяжёлый пробивающий гиперлуч',
      '360° dairəvi mərmi dalğası': 'Кольцевая волна снарядов на 360°', 'Zəmanətli zəncirvari şok': 'Гарантированный цепной разряд',
      'Plazma Gücü': 'Сила плазмы', 'Titan Zireh': 'Титановая броня', 'İon Mühərrik': 'Ионный двигатель', 'Kritik Çip': 'Критический чип', 'Kvant Fokus': 'Квантовый фокус', 'Kristal Hasilatı': 'Добыча кристаллов', 'Neyron Təlim': 'Тренировка нейронов',
      'Nano Bərpa I': 'Наноремонт I', 'Kvant Refleks II': 'Квантовый рефлекс II', 'Boss Ovçusu III': 'Охотник на боссов III', 'Vampir Matrisi IV': 'Матрица вампира IV', 'Mütləq Nüvə V': 'Абсолютное ядро V',
      'Çoxlu Atəş': 'Мультивыстрел', 'Overclock': 'Разгон', 'Ağır Nüvə': 'Тяжёлое ядро', 'Dəlib-Keçən': 'Сквозной выстрел', 'Orbital Bıçaq': 'Орбитальный клинок', 'Zəncir İldırım': 'Цепная молния', 'Nanobot Təmiri': 'Ремонт наноботами', 'Səkən Mərmi': 'Рикошет', 'Kvant Nova': 'Квантовая нова', 'Ölümcül Hədəf': 'Смертельный прицел',
      'HİPER BARAJ': 'ГИПЕРЗАЛП', 'TESLA HƏLQƏSİ': 'КОЛЬЦО ТЕСЛЫ', 'QARA DƏLİK DASH': 'РЫВОК ЧЁРНОЙ ДЫРЫ', 'ÖLÜM FOKUSU': 'ФОКУС СМЕРТИ', 'QAN PRİZMASI': 'КРОВАВАЯ ПРИЗМА',
      'Düşmən Ovçusu': 'Охотник на врагов', 'Riskli Pilot': 'Рискованный пилот', 'Zaman Hakimi': 'Повелитель времени', 'Sektor İstilası': 'Захват сектора', 'Boss Qatili': 'Убийца босса', 'Xəzinə Axtaran': 'Искатель сокровищ',
      'Reylqan': 'Рельсотрон', 'Qövs İldırımı': 'Дуговая молния', 'Təqib Raketləri': 'Самонаводящиеся ракеты', 'Nova Partlayışı': 'Взрыв новы',
      'SİQNAL AŞKARLANDI': 'СИГНАЛ ОБНАРУЖЕН', 'BİR AZ FƏSİLƏ VER': 'ПЕРЕДОХНИ', 'Kristal çatmır.': 'Недостаточно кристаллов.'
      ,'ASAN': 'ЛЕГКО', 'ORTA': 'НОРМАЛЬНО', 'ÇƏTİN': 'СЛОЖНО', 'EKSTREM': 'ЭКСТРИМ',
      'BU GÜN ALINIB ✓': 'ПОЛУЧЕНО СЕГОДНЯ ✓', 'YENİ REKORD!': 'НОВЫЙ РЕКОРД!',
      'Yaddaş oxunmadı:': 'Не удалось прочитать сохранение:', 'Yaddaş yazılmadı:': 'Не удалось сохранить:',
      'SUPER MAQNİT!': 'СУПЕРМАГНИТ!', 'Ad yadda saxlandı:': 'Имя сохранено:', 'Oyunçu adı:': 'Имя пилота:',
      'Qısa': 'Коротко', 'HƏR ŞEY': 'ВСЁ', 'Nəticə yoxdur': 'Нет результатов', 'ÜSTÜNLÜK': 'ПРЕИМУЩЕСТВО',
      'Seçilmiş': 'Выбрано', 'Maksimum': 'Максимум', 'Gözləmə': 'Перезарядка', 'Səviyyə': 'Этап', 'Həcm': 'Громкость',
      'İon Pompalısı': 'Ионный дробовик', 'İkili Lülə': 'Двойной ствол', 'Kvant Lazeri': 'Квантовый лазер',
      'Gündəlik Tapşırıqlar': 'Задания дня', 'GÜNDƏLİK TAPŞIRIQLAR': 'ЗАДАНИЯ ДНЯ',
      'Tapşırıqlar bu cihazda saxlanılır. İstədiyin vaxt oynaya bilərsən.': 'Задания сохраняются на этом устройстве. Играй, когда тебе удобно.',
      'MÜKAFATI AL': 'ПОЛУЧИТЬ НАГРАДУ', 'ALINDI ✓': 'ПОЛУЧЕНО ✓', 'DAVAM ET': 'ПРОДОЛЖИТЬ', 'MİFİK': 'МИФИЧЕСКОЕ',
      'Kristal Toplayıcısı': 'Сборщик кристаллов', '50 kristal topla': 'Собери 50 кристаллов',
      '150 düşmən məhv et': 'Уничтожь 150 врагов', '18 dəfə Yaxın Keçid (Graze) et': 'Уклоняйся от выстрелов 18 раз',
      'RİFT-i 3 dəfə aktivləşdir': 'Активируй Разлом 3 раза', 'Səviyyə 6-ya çat': 'Достигни 6-го этапа',
      '1 Boss məhv et': 'Победи 1 босса', 'Kristal Toplayıcısı': 'Сборщик кристаллов',
      'RIFT PULSE!': 'ИМПУЛЬС РАЗЛОМА!', 'MƏRHƏMƏT': 'МИЛОСЕРДИЕ',
      'Yaxın Keçid': 'Уклонение', 'Təkamül': 'Эволюции', 'Düşmən': 'Враг', 'Mükafat': 'Награда',
      'Kristal topla': 'Собери кристаллы', 'Məğlub edilən': 'Побеждено', 'Mükafatı al': 'Получить награду'
    }
  };

  Object.assign(TEXT.en, {
    'Dash Nova': 'Dash Nova', '+1 əlavə mərmi / lazer / raket.': '+1 extra bullet, laser, or missile.',
    'Atəş sürəti +22%.': 'Fire rate +22%.', 'Silah zərəri +26%.': 'Weapon damage +26%.',
    '+1 dəlib keçmə / partlayış radiusu.': '+1 pierce and a larger blast radius.',
    'Ətrafda +1 fırlanan plazma kürəsi.': '+1 orbiting plasma orb.',
    'Vuruşda yaxın düşmənlərə ildırım sıçrayır.': 'Hits make lightning jump to nearby enemies.',
    'Hər 12 düşməndə HP bərpası.': 'Restore health every 12 enemies defeated.',
    'Mərmilər kənardan +1 dəfə səkir.': 'Projectiles ricochet one extra time.',
    'Dash zamanı şok dalğası yayır.': 'Dash releases a shockwave.',
    '+10% kritik şans, +0.5× kritik güc.': '+10% critical chance and +0.5× critical damage.',
    'SİNERJİ: +2 lülə, +35% zərər və qızıl enerji mərmiləri.': 'SYNERGY: +2 barrels, +35% damage, and golden energy shots.',
    'SİNERJİ: +1 orbital; kürələr yaxın düşmənləri ildırımla vurur.': 'SYNERGY: +1 orbital; orbs strike nearby enemies with lightning.',
    'SİNERJİ: Dash düşmənləri içinə çəkən qravitasiya burulğanı yaradır.': 'SYNERGY: Dash creates a gravity vortex that pulls enemies inward.',
    'SİNERJİ: Atəş sürəti +35%, +18% kritik şans, +1.0× kritik güc.': 'SYNERGY: +35% fire rate, +18% critical chance, +1.0× critical damage.',
    'SİNERJİ: Hər 6 düşməndə can bərpası + 4 deşici qan qəlpəsi saçır.': 'SYNERGY: Restore health every 6 enemies and release 4 piercing blood shards.',
    'Balanslı sürətli atəş': 'Balanced rapid fire', '5-li qəlpə • geri itələmə': 'Five-shot spread • knockback',
    'Qoşa paralel enerji mərmisi': 'Twin parallel energy bolts', 'Hamısını deşən ani şüa': 'Instant beam that pierces all targets',
    'Avto-izləmə • AoE partlayış': 'Homing • area blast', 'Ağır deşici hiper-şüa': 'Heavy piercing hyper-beam',
    '360° dairəvi mərmi dalğası': '360° ring of projectiles', 'Zəmanətli zəncirvari şok': 'Guaranteed chain shock',
    'İon Pompalısı': 'Ion Shotgun', 'İkili Lülə': 'Twin Barrel', 'Kvant Lazeri': 'Quantum Laser',
    'Kristal Toplayıcısı': 'Crystal Collector', '50 kristal topla': 'Collect 50 shards',
    'Tapşırıqlar bu cihazda saxlanılır. İstədiyin vaxt oynaya bilərsən.': 'Missions are saved on this device. Play whenever you like.',
    'MÜKAFATI AL': 'CLAIM REWARD', 'ALINDI ✓': 'CLAIMED ✓', 'MİFİK': 'MYTHIC', 'RIFT PULSE!': 'RIFT PULSE!'
  });
  Object.assign(TEXT.ru, {
    'Dash Nova': 'Рывок Нова', '+1 əlavə mərmi / lazer / raket.': '+1 снаряд, лазер или ракета.',
    'Atəş sürəti +22%.': 'Скорострельность +22%.', 'Silah zərəri +26%.': 'Урон оружия +26%.',
    '+1 dəlib keçmə / partlayış radiusu.': '+1 пробивание и увеличенный радиус взрыва.',
    'Ətrafda +1 fırlanan plazma kürəsi.': '+1 вращающаяся плазменная сфера.',
    'Vuruşda yaxın düşmənlərə ildırım sıçrayır.': 'Попадания запускают молнию по ближайшим врагам.',
    'Hər 12 düşməndə HP bərpası.': 'Восстанавливает здоровье за каждые 12 врагов.',
    'Mərmilər kənardan +1 dəfə səkir.': 'Снаряды рикошетят ещё один раз.',
    'Dash zamanı şok dalğası yayır.': 'Рывок выпускает ударную волну.',
    '+10% kritik şans, +0.5× kritik güc.': '+10% шанс критического удара и +0,5× критический урон.',
    'SİNERJİ: +2 lülə, +35% zərər və qızıl enerji mərmiləri.': 'СИНЕРГИЯ: +2 ствола, +35% урона и золотые энергетические снаряды.',
    'SİNERJİ: +1 orbital; kürələr yaxın düşmənləri ildırımla vurur.': 'СИНЕРГИЯ: +1 орбиталь; сферы бьют молнией по врагам рядом.',
    'SİNERJİ: Dash düşmənləri içinə çəkən qravitasiya burulğanı yaradır.': 'СИНЕРГИЯ: рывок создаёт гравитационный вихрь, притягивающий врагов.',
    'SİNERJİ: Atəş sürəti +35%, +18% kritik şans, +1.0× kritik güc.': 'СИНЕРГИЯ: +35% скорострельности, +18% шанса крита, +1,0× критического урона.',
    'SİNERJİ: Hər 6 düşməndə can bərpası + 4 deşici qan qəlpəsi saçır.': 'СИНЕРГИЯ: восстановление здоровья за каждых 6 врагов и 4 пронзающих осколка крови.',
    'Balanslı sürətli atəş': 'Сбалансированный скорострельный огонь', '5-li qəlpə • geri itələmə': 'Залп из пяти снарядов • отбрасывание',
    'Qoşa paralel enerji mərmisi': 'Два параллельных энергетических снаряда', 'Hamısını deşən ani şüa': 'Мгновенный луч пробивает цели',
    'Avto-izləmə • AoE partlayış': 'Самонаведение • взрыв по области', 'Ağır deşici hiper-şüa': 'Тяжёлый пробивающий гиперлуч',
    '360° dairəvi mərmi dalğası': 'Кольцевая волна снарядов на 360°', 'Zəmanətli zəncirvari şok': 'Гарантированный цепной разряд',
    'İon Pompalısı': 'Ионный дробовик', 'İkili Lülə': 'Двойной ствол', 'Kvant Lazeri': 'Квантовый лазер',
    'Kristal Toplayıcısı': 'Сборщик кристаллов', '50 kristal topla': 'Собери 50 кристаллов',
    'Tapşırıqlar bu cihazda saxlanılır. İstədiyin vaxt oynaya bilərsən.': 'Задания сохраняются на этом устройстве. Играй, когда тебе удобно.',
    'MÜKAFATI AL': 'ПОЛУЧИТЬ НАГРАДУ', 'ALINDI ✓': 'ПОЛУЧЕНО ✓', 'MİFİK': 'МИФИЧЕСКОЕ', 'RIFT PULSE!': 'ИМПУЛЬС РАЗЛОМА!'
  });

  const META_FAMILIES = {
    'Plazma Gücü': ['Plasma Power', 'Сила плазмы'], 'Titan Zireh': ['Titan Armor', 'Титановая броня'],
    'İon Mühərrik': ['Ion Engine', 'Ионный двигатель'], 'Maqnit Sahəsi': ['Magnetic Field', 'Магнитное поле'],
    'Kritik Çip': ['Critical Chip', 'Критический чип'], 'Overclock': ['Overclock', 'Разгон'],
    'Kvant Fokus': ['Quantum Focus', 'Квантовый фокус'], 'Kristal Hasilatı': ['Shard Yield', 'Добыча кристаллов'],
    'Neyron Təlim': ['Neural Training', 'Тренировка нейронов']
  };
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  for (const [az, values] of Object.entries(META_FAMILIES)) {
    ROMAN.forEach((roman, index) => {
      for (const [langIndex, lang] of ['en', 'ru'].entries()) TEXT[lang][`${az} ${roman}`] = `${values[langIndex]} ${roman}`;
      TEXT.en[`#${index + 1} ${az} ${roman}`] = `#${index + 1} ${values[0]} ${roman}`;
      TEXT.ru[`#${index + 1} ${az} ${roman}`] = `#${index + 1} ${values[1]} ${roman}`;
    });
  }

  const nodeState = new WeakMap();
  const attributeState = new WeakMap();
  let language = 'az';
  const storageKey = 'rift_pact_language_v1';

  function template(text, lang) {
    let match;
    if (text.includes(' • ')) {
      const parts = text.split(' • ');
      const translated = parts.map((part) => translate(part, lang));
      if (translated.some((part, index) => part !== parts[index])) return translated.join(' • ');
    }
    if ((match = text.match(/^Açıq \((\d+)\)$/))) return lang === 'en' ? `Owned (${match[1]})` : `Открыто (${match[1]})`;
    if ((match = text.match(/^(.+) açıldı!$/))) return lang === 'en' ? `${match[1]} unlocked!` : `${match[1]} открыт!`;
    if ((match = text.match(/^Ad yadda saxlandı: (.+)$/))) return lang === 'en' ? `Name saved: ${match[1]}` : `Имя сохранено: ${match[1]}`;
    if ((match = text.match(/^Oyunçu adı: (.+)$/))) return lang === 'en' ? `Pilot name: ${match[1]}` : `Имя пилота: ${match[1]}`;
    if ((match = text.match(/^\+(\d+) Lülə$/))) {
      const n = Number(match[1]);
      return lang === 'en' ? `+${n} barrel${n === 1 ? '' : 's'}` : `+${n} ствол${n === 1 ? '' : n < 5 ? 'а' : 'ов'}`;
    }
    if ((match = text.match(/^\+(\d+) Orbital$/))) {
      const n = Number(match[1]);
      return lang === 'en' ? `+${n} orb${n === 1 ? '' : 's'}` : `+${n} орбитальн${n === 1 ? 'ая сфера' : 'ые сферы'}`;
    }
    if ((match = text.match(/^#(\d+) (.+)$/)) && TEXT[lang]?.[match[2]]) return `#${match[1]} ${TEXT[lang][match[2]]}`;
    if ((match = text.match(/^Rekord: Səv (\d+)$/))) return lang === 'en' ? `Best: Stage ${match[1]}` : `Рекорд: этап ${match[1]}`;
    if ((match = text.match(/^∞ Səv (\d+)$/))) return lang === 'en' ? `∞ Stage ${match[1]}` : `∞ Этап ${match[1]}`;
    if ((match = text.match(/^SƏVİYYƏ (\d+)$/))) return lang === 'en' ? `STAGE ${match[1]}` : `ЭТАП ${match[1]}`;
    if ((match = text.match(/^SƏV (\d+)$/))) return lang === 'en' ? `STG ${match[1]}` : `ЭТАП ${match[1]}`;
    if ((match = text.match(/^KART (\d+)$/))) return lang === 'en' ? `LVL ${match[1]}` : `УР. ${match[1]}`;
    if ((match = text.match(/^GÜN (\d+)$/))) return lang === 'en' ? `DAY ${match[1]}` : `ДЕНЬ ${match[1]}`;
    if ((match = text.match(/^Gün (\d+) hədiyyəsi: \+(\d+) 💎$/))) return lang === 'en' ? `Day ${match[1]} gift: +${match[2]} 💎` : `Подарок за день ${match[1]}: +${match[2]} 💎`;
    if ((match = text.match(/^Ardıcıl giriş günü: (\d+) \/ 7$/))) return lang === 'en' ? `Login streak: ${match[1]} / 7` : `Серия входов: ${match[1]} / 7`;
    if ((match = text.match(/^Bugünkü hədiyyə alındı! Seriya: (\d+) \/ 7$/))) return lang === 'en' ? `Today's gift claimed! Streak: ${match[1]} / 7` : `Подарок за сегодня получен! Серия: ${match[1]} / 7`;
    if ((match = text.match(/^HƏDİYYƏNİ AL \(\+(\d+) 💎\)$/))) return lang === 'en' ? `CLAIM GIFT (+${match[1]} 💎)` : `ЗАБРАТЬ ПОДАРОК (+${match[1]} 💎)`;
    if ((match = text.match(/^\+(\d+) 💎 • \+(\d+) HP$/))) return lang === 'en' ? `+${match[1]} 💎 • +${match[2]} HP` : `+${match[1]} 💎 • +${match[2]} HP`;
    if ((match = text.match(/^Daha ([\d,.]+) 💎 lazımdır$/))) return lang === 'en' ? `${match[1]} more 💎 needed` : `Не хватает ${match[1]} 💎`;
    if ((match = text.match(/^Gün (\d+) hədiyyəsi: \+(\d+) 💎$/))) return lang === 'en' ? `Day ${match[1]} gift: +${match[2]} 💎` : `Подарок за день ${match[1]}: +${match[2]} 💎`;
    if ((match = text.match(/^([+-]?\d+(?:\.\d+)?)(%|×)? (Zərər|Can|Sürət|Maqnit|Kritik|Atəş|Krit\. Güc|Almaz|XP|HP\/s bərpa|Dash gözləmə|Boss zərəri|Vampir qatqısı|Başlanğıc Orbital)(?: \/ səv)?$/))) {
      const units = lang === 'en'
      ? { Zərər: 'Damage', Can: 'Health', Sürət: 'Speed', Maqnit: 'Magnet', Kritik: 'Crit', Atəş: 'Fire rate', 'Krit. Güc': 'Crit power', Almaz: 'Shards', XP: 'XP', 'HP/s bərpa': 'HP/s regen', 'Dash gözləmə': 'Dash cooldown', 'Boss zərəri': 'Boss damage', 'Vampir qatqısı': 'Vampire rank', 'Başlanğıc Orbital': 'Starting orbital' }
        : { Zərər: 'урона', Can: 'здоровья', Sürət: 'скорости', Maqnit: 'магнитного притяжения', Kritik: 'шанса крита', Atəş: 'скорострельности', 'Krit. Güc': 'критического урона', Almaz: 'кристаллов', XP: 'XP', 'HP/s bərpa': 'восстановления HP/с', 'Dash gözləmə': 'перезарядки рывка', 'Boss zərəri': 'урона боссам', 'Vampir qatqısı': 'уровня вампира', 'Başlanğıc Orbital': 'стартового орбиталя' };
      return `${match[1]}${match[2] || ''} ${units[match[3]]}${lang === 'en' && text.endsWith('/ səv') ? ' / level' : lang === 'ru' && text.endsWith('/ səv') ? ' / ур.' : ''}`;
    }
    return null;
  }

  function translate(source, lang = language) {
    if (lang === 'az') return source;
    return TEXT[lang]?.[source] || template(source, lang) || source;
  }

  function translateTextNode(node) {
    const current = node.nodeValue;
    if (!current || !current.trim()) return;
    let state = nodeState.get(node);
    if (!state) state = { source: current.trim(), rendered: current };
    else if (current !== state.rendered) state.source = current.trim();
    const leading = current.match(/^\s*/)?.[0] || '';
    const trailing = current.match(/\s*$/)?.[0] || '';
    const translated = `${leading}${translate(state.source, language)}${trailing}`;
    state.rendered = translated;
    nodeState.set(node, state);
    if (current !== translated) node.nodeValue = translated;
  }

  function translateAttributes(element) {
    let states = attributeState.get(element);
    if (!states) { states = {}; attributeState.set(element, states); }
    for (const attr of ['title', 'placeholder', 'aria-label']) {
      if (!element.hasAttribute(attr)) continue;
      const current = element.getAttribute(attr);
      if (states[attr] === undefined || current !== states[`${attr}Rendered`]) states[attr] = current;
      const translated = translate(states[attr], language);
      states[`${attr}Rendered`] = translated;
      if (current !== translated) element.setAttribute(attr, translated);
    }
  }

  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) translateTextNode(node);
    else if (node.nodeType === Node.ELEMENT_NODE) {
      translateAttributes(node);
      node.childNodes.forEach(visit);
    }
  }

  function setLanguage(next) {
    language = TEXT[next] ? next : 'az';
    document.documentElement.lang = language;
    const selector = document.getElementById('language-select');
    if (selector) selector.value = language;
    document.title = language === 'ru' ? 'RIFT//PACT — Эхо Разлома' : language === 'en' ? 'RIFT//PACT — Echoes of the Fracture' : 'RIFT//PACT — Əks-səda';
    try { localStorage.setItem(storageKey, language); } catch {}
    visit(document.body);
    document.dispatchEvent(new CustomEvent('game-language-change', { detail: language }));
  }

  window.setGameLanguage = setLanguage;
  window.gameText = (value) => translate(String(value));
  document.addEventListener('DOMContentLoaded', () => {
    let saved = 'az';
    try { saved = localStorage.getItem(storageKey) || 'az'; } catch {}
    setLanguage(saved);
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'characterData') translateTextNode(mutation.target);
        else if (mutation.type === 'attributes') translateAttributes(mutation.target);
        else mutation.addedNodes.forEach(visit);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label'] });
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }, { once: true });
})();
