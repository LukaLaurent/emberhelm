(function (root) {
  const EH = root.EH;
  const D = EH.D = {};

  D.STATS = {
    hp: { pct: false, en: 'Health', fr: 'Vie', base: 22, step: .55 },
    armor: { pct: false, en: 'Armour', fr: 'Armure', base: 6, step: .5 },
    dmg: { pct: false, en: 'Damage', fr: 'Dégâts', base: 4, step: .5 },
    dmgPct: { pct: true, en: 'Damage', fr: 'Dégâts', base: 8, step: .05 },
    atkSpd: { pct: true, en: 'Attack speed', fr: 'Vitesse d\'attaque', base: 6, step: .04 },
    crit: { pct: true, en: 'Critical chance', fr: 'Chance critique', base: 3, step: .03 },
    critDmg: { pct: true, en: 'Critical damage', fr: 'Dégâts critiques', base: 15, step: .04 },
    move: { pct: true, en: 'Move speed', fr: 'Vitesse', base: 5, step: .025 },
    regen: { pct: false, en: 'Regeneration', fr: 'Régénération', base: .6, step: .45, dec: 1, unit: '/s' },
    cdr: { pct: true, en: 'Cooldown reduction', fr: 'Recharge réduite', base: 4, step: .025 },
    skill: { pct: true, en: 'Skill power', fr: 'Puissance des compétences', base: 10, step: .05 },
    luck: { pct: true, en: 'Loot luck', fr: 'Chance de butin', base: 8, step: .04 },
    pickup: { pct: true, en: 'Pickup range', fr: 'Portée de ramassage', base: 12, step: .03 },
    xp: { pct: true, en: 'Experience', fr: 'Expérience', base: 6, step: .04 },
    embers: { pct: true, en: 'Embers found', fr: 'Braises trouvées', base: 8, step: .05 },
    area: { pct: true, en: 'Attack area', fr: 'Zone d\'attaque', base: 6, step: .03 },
    block: { pct: true, en: 'Block chance', fr: 'Chance de blocage', base: 3, step: .025 }
  };
  D.CAPS = { block: 45, cdr: 45, crit: 100, move: 60 };

  D.BASE = { hp: 100, armor: 0, dmg: 10, dmgPct: 0, atkSpd: 0, crit: 5, critDmg: 50, move: 0, regen: .5, cdr: 0, skill: 0, luck: 0, pickup: 0, xp: 0, embers: 0, area: 0, block: 0 };

  D.RARITY = [
    { id: 'common', en: 'Common', fr: 'Commun', color: '#B4BAC6', mult: 1, rolls: 1, weight: 62, iron: 2 },
    { id: 'uncommon', en: 'Uncommon', fr: 'Peu commun', color: '#6FCF7F', mult: 1.25, rolls: 2, weight: 25, iron: 5 },
    { id: 'rare', en: 'Rare', fr: 'Rare', color: '#4FA3F7', mult: 1.55, rolls: 3, weight: 9.5, iron: 12 },
    { id: 'epic', en: 'Epic', fr: 'Épique', color: '#B072F2', mult: 1.95, rolls: 3, weight: 3, iron: 30 },
    { id: 'legendary', en: 'Legendary', fr: 'Légendaire', color: '#FFB347', mult: 2.45, rolls: 3, weight: .5, iron: 80 },
    { id: 'mythic', en: 'Mythic', fr: 'Mythique', color: '#FF4D6D', mult: 3.1, rolls: 4, weight: .05, iron: 220 }
  ];

  D.SLOTS = ['helm', 'chest', 'gauntlets', 'greaves', 'sword', 'shield', 'cloak', 'amulet'];
  D.SLOT = {
    helm: { main: 'hp', mainMult: 1.4, en: 'Helm', fr: 'Heaume', nouns: [['Helm', 'Heaume'], ['Visor', 'Visière'], ['Greathelm', 'Grand heaume'], ['Crown', 'Couronne']] },
    chest: { main: 'armor', mainMult: 1.5, en: 'Breastplate', fr: 'Plastron', nouns: [['Breastplate', 'Plastron'], ['Cuirass', 'Cuirasse'], ['Hauberk', 'Haubert'], ['Plate', 'Armure']] },
    gauntlets: { main: 'atkSpd', mainMult: 1.1, en: 'Gauntlets', fr: 'Gantelets', nouns: [['Gauntlets', 'Gantelets'], ['Grips', 'Poignes'], ['Fists', 'Poings'], ['Vambraces', 'Brassards']] },
    greaves: { main: 'move', mainMult: 1.2, en: 'Greaves', fr: 'Jambières', nouns: [['Greaves', 'Jambières'], ['Sabatons', 'Solerets'], ['Boots', 'Bottes'], ['Striders', 'Foulées']] },
    sword: { main: 'dmg', mainMult: 1.6, en: 'Weapon', fr: 'Arme', nouns: [['Sword', 'Épée'], ['Blade', 'Lame'], ['Longsword', 'Épée longue'], ['Edge', 'Tranchant']] },
    shield: { main: 'block', mainMult: 1.2, en: 'Shield', fr: 'Bouclier', nouns: [['Shield', 'Bouclier'], ['Aegis', 'Égide'], ['Bulwark', 'Rempart'], ['Ward', 'Garde']] },
    cloak: { main: 'regen', mainMult: 1.3, en: 'Cloak', fr: 'Cape', nouns: [['Cloak', 'Cape'], ['Mantle', 'Manteau'], ['Shroud', 'Linceul'], ['Cape', 'Pèlerine']] },
    amulet: { main: 'skill', mainMult: 1.2, en: 'Amulet', fr: 'Amulette', nouns: [['Amulet', 'Amulette'], ['Pendant', 'Pendentif'], ['Talisman', 'Talisman'], ['Charm', 'Charme']] }
  };
  D.SUFFIX = [
    ['of Embers', 'des Braises'], ['of the Vigil', 'de la Veille'], ['of Ash', 'de Cendre'], ['of the Hollow', 'du Creux'],
    ['of Dawn', 'de l\'Aube'], ['of the Last Light', 'de la Dernière Lueur'], ['of Cinders', 'des Cendres'], ['of the Wolf', 'du Loup'],
    ['of Iron', 'de Fer'], ['of the Pyre', 'du Bûcher'], ['of Dusk', 'du Crépuscule'], ['of the Oath', 'du Serment'],
    ['of Kings', 'des Rois'], ['of Thorns', 'des Épines'], ['of the Storm', 'de l\'Orage'], ['of Silence', 'du Silence']
  ];
  D.RANDOM_POOL = ['hp', 'armor', 'dmgPct', 'atkSpd', 'crit', 'critDmg', 'move', 'regen', 'cdr', 'skill', 'luck', 'pickup', 'xp', 'embers', 'area', 'block'];

  D.LEGENDARY = {
    dawnwave: { en: 'Every third swing sends a wave of flame forward.', fr: 'Une frappe sur trois projette une vague de flammes.' },
    cruel: { en: 'Every tenth swing is a guaranteed critical hit for triple damage.', fr: 'Une frappe sur dix est un coup critique garanti aux dégâts triplés.' },
    pyre: { en: 'Enemies you kill explode for 40% of your damage.', fr: 'Les ennemis tués explosent pour 40 % de vos dégâts.' },
    bastion: { en: 'Below 35% health, take 35% less damage.', fr: 'Sous 35 % de vie, les dégâts subis baissent de 35 %.' },
    trail: { en: 'Dashing leaves a trail of fire.', fr: 'La ruée laisse une traînée de feu.' },
    hunter: { en: 'Killing an elite resets your skill cooldowns.', fr: 'Tuer un ennemi d\'élite recharge vos compétences.' },
    warmth: { en: 'Each experience shard heals 1 health.', fr: 'Chaque éclat d\'expérience rend 1 point de vie.' },
    rebirth: { en: 'Once per run, rise again with half your health.', fr: 'Une fois par partie, vous revenez avec la moitié de votre vie.' }
  };
  D.LEGENDARY_BY_SLOT = {
    sword: ['dawnwave', 'cruel', 'pyre'], helm: ['rebirth', 'bastion', 'hunter'], chest: ['bastion', 'rebirth', 'pyre'],
    gauntlets: ['cruel', 'pyre', 'hunter'], greaves: ['trail', 'warmth', 'hunter'], shield: ['bastion', 'warmth', 'rebirth'],
    cloak: ['trail', 'warmth', 'rebirth'], amulet: ['hunter', 'dawnwave', 'warmth']
  };

  D.CAMPAIGN_ITEMS = [
    { slot: 'gauntlets', rarity: 2, name: { en: 'Ashen Gauntlets', fr: 'Gantelets cendrés' } },
    { slot: 'greaves', rarity: 2, name: { en: 'Greaves of the Hollow Woods', fr: 'Jambières des Bois Creux' } },
    { slot: 'chest', rarity: 2, name: { en: 'Drowned Breastplate', fr: 'Plastron noyé' } },
    { slot: 'shield', rarity: 3, name: { en: 'Wailing Aegis', fr: 'Égide gémissante' } },
    { slot: 'cloak', rarity: 3, name: { en: 'Frostbound Mantle', fr: 'Manteau de givre' } },
    { slot: 'amulet', rarity: 3, name: { en: 'Heart of the Mine', fr: 'Cœur de la mine' } },
    { slot: 'sword', rarity: 4, name: { en: 'Dawnblade', fr: 'Lame de l\'Aube' }, legend: 'dawnwave' },
    { slot: 'helm', rarity: 4, name: { en: 'Emberhelm', fr: 'Heaume de Braise' }, legend: 'rebirth' }
  ];

  D.STAGES = [
    { id: 1, diff: .82, en: 'Ashen Fields', fr: 'Champs de cendre', dur: 300, theme: 'ash', pool: ['hollow', 'wolf'], late: ['brute'], boss: 'ravager' },
    { id: 2, diff: 1, en: 'Hollow Woods', fr: 'Bois Creux', dur: 360, theme: 'woods', pool: ['hollow', 'wolf', 'husk'], late: ['brute'], boss: 'stag' },
    { id: 3, diff: 0.9, en: 'Sunken Chapel', fr: 'Chapelle engloutie', dur: 390, theme: 'chapel', pool: ['hollow', 'husk', 'wraith'], late: ['brute', 'wolf'], boss: 'bishop' },
    { id: 4, diff: 1.05, en: 'Wailing Bridge', fr: 'Pont des Lamentations', dur: 420, theme: 'bridge', pool: ['hollow', 'wolf', 'wraith', 'shade'], late: ['brute', 'husk'], boss: 'matron' },
    { id: 5, diff: .95, en: 'Frost Bastion', fr: 'Bastion de givre', dur: 450, theme: 'frost', pool: ['hollow', 'wolf', 'brute', 'wraith'], late: ['shade', 'husk'], boss: 'warden' },
    { id: 6, diff: 0.9, en: 'Cinder Mines', fr: 'Mines de cendre', dur: 480, theme: 'mines', pool: ['husk', 'brute', 'shade', 'hollow'], late: ['wraith', 'wolf'], boss: 'golem' },
    { id: 7, diff: .95, en: 'Shattered Spire', fr: 'Flèche brisée', dur: 510, theme: 'spire', pool: ['shade', 'wraith', 'wolf', 'hollow', 'husk'], late: ['brute'], boss: 'king' },
    { id: 8, diff: .78, en: 'Throne of Night', fr: 'Trône de la Nuit', dur: 540, theme: 'throne', pool: ['hollow', 'wolf', 'brute', 'wraith', 'husk', 'shade'], late: [], boss: 'night' }
  ];
  D.ENDLESS = { id: 9, en: 'Endless Night', fr: 'Nuit sans fin', dur: 0, theme: 'endless', pool: ['hollow', 'wolf', 'brute', 'wraith', 'husk', 'shade'], late: [], boss: null };

  D.THEMES = {
    ash: { ground: '#24252B', alt: '#2C2D33', line: '#1C1D22', accent: '#3A3B42', props: ['rock', 'stump', 'grave', 'bones'], tint: '#151520' },
    woods: { ground: '#1C2620', alt: '#223027', line: '#152019', accent: '#2E3F33', props: ['tree', 'stump', 'rock', 'mushroom'], tint: '#0E1812' },
    chapel: { ground: '#1E2433', alt: '#252C3D', line: '#171C28', accent: '#33405A', props: ['pillar', 'grave', 'puddle', 'candle'], tint: '#0F1424' },
    bridge: { ground: '#2A2219', alt: '#33291E', line: '#1E1812', accent: '#463828', props: ['plank', 'rope', 'rock', 'bones'], tint: '#18120C' },
    frost: { ground: '#26303A', alt: '#2E3945', line: '#1D252E', accent: '#3E4D5C', props: ['ice', 'rock', 'pillar', 'grave'], tint: '#121A24' },
    mines: { ground: '#2A1E1A', alt: '#33241F', line: '#1F1613', accent: '#4A2E22', props: ['crystal', 'rock', 'cart', 'bones'], tint: '#1A0E0A' },
    spire: { ground: '#231D30', alt: '#2B2439', line: '#1A1524', accent: '#3D3352', props: ['pillar', 'crystal', 'rock', 'grave'], tint: '#140F20' },
    throne: { ground: '#18161C', alt: '#201D25', line: '#110F14', accent: '#3A2F22', props: ['pillar', 'candle', 'grave', 'bones'], tint: '#0B0A0E' },
    endless: { ground: '#1A1A24', alt: '#21212D', line: '#13131B', accent: '#2E2E40', props: ['rock', 'pillar', 'grave', 'crystal', 'bones'], tint: '#0C0C14' }
  };

  D.ENEMIES = {
    hollow: { hp: 14, speed: 78, dmg: 8, r: 14, xp: 1, embers: 1, color: '#3D3366', eye: '#C9B2FF' },
    wolf: { hp: 9, speed: 150, dmg: 6, r: 13, xp: 1, embers: 1, color: '#3A2F55', eye: '#E0C2FF', pack: 4 },
    brute: { hp: 75, speed: 52, dmg: 18, r: 26, xp: 6, embers: 4, color: '#2F2752', eye: '#FF9EC8', mass: 4 },
    wraith: { hp: 20, speed: 68, dmg: 10, r: 14, xp: 2, embers: 2, color: '#2A3A5E', eye: '#8FD3FF', ranged: true },
    husk: { hp: 16, speed: 112, dmg: 22, r: 15, xp: 2, embers: 2, color: '#4A2A38', eye: '#FFB37A', explode: true },
    shade: { hp: 32, speed: 88, dmg: 12, r: 15, xp: 3, embers: 3, color: '#1E1A30', eye: '#B48CFF', blink: true }
  };
  D.ENEMY_NAMES = {
    hollow: { en: 'Hollow', fr: 'Creux' }, wolf: { en: 'Ash wolf', fr: 'Loup de cendre' }, brute: { en: 'Brute', fr: 'Brute' },
    wraith: { en: 'Wraith', fr: 'Spectre' }, husk: { en: 'Husk', fr: 'Enveloppe' }, shade: { en: 'Shade', fr: 'Ombre' }
  };

  D.BOSSES = {
    ravager: { en: 'The Ashen Ravager', fr: 'Le Ravageur cendré', hp: 780, r: 46, speed: 70, dmg: 22, color: '#4A3A40', eye: '#FF9E5A', patterns: ['charge', 'slam'] },
    stag: { en: 'The Hollow Stag', fr: 'Le Cerf Creux', hp: 1500, r: 44, speed: 95, dmg: 24, color: '#2F3D35', eye: '#B8FFB0', patterns: ['charge', 'nova', 'summon'] },
    bishop: { en: 'The Drowned Bishop', fr: 'L\'Évêque noyé', hp: 1600, r: 42, speed: 55, dmg: 26, color: '#2A3550', eye: '#8FD3FF', patterns: ['nova', 'summon', 'slam'] },
    matron: { en: 'The Wailing Matron', fr: 'La Matrone gémissante', hp: 2400, r: 44, speed: 70, dmg: 28, color: '#3A2E4A', eye: '#E0C2FF', patterns: ['spiral', 'blink', 'summon'] },
    warden: { en: 'The Frost Warden', fr: 'Le Gardien de givre', hp: 3000, r: 50, speed: 60, dmg: 32, color: '#2E4152', eye: '#BFF0FF', patterns: ['slam', 'nova', 'charge'] },
    golem: { en: 'The Cinder Golem', fr: 'Le Golem de cendre', hp: 2700, r: 56, speed: 50, dmg: 36, color: '#4A2A20', eye: '#FFB347', patterns: ['slam', 'spiral', 'summon'] },
    king: { en: 'The Shattered King', fr: 'Le Roi brisé', hp: 4700, r: 48, speed: 80, dmg: 40, color: '#30284A', eye: '#C9B2FF', patterns: ['blink', 'charge', 'spiral', 'nova'] },
    night: { en: 'The Night Itself', fr: 'La Nuit elle-même', hp: 3400, r: 60, speed: 70, dmg: 46, color: '#120F1E', eye: '#FF5A7A', patterns: ['spiral', 'summon', 'blink', 'slam', 'nova'] }
  };

  D.SKILLS = {
    slam: { type: 'active', cd: 8, weight: 0, en: 'Shield Slam', fr: 'Coup de bouclier', icon: 'slam',
      desc: { en: 'Slam the ground around you, stunning and pushing back enemies.', fr: 'Frappe le sol autour de vous, étourdit et repousse les ennemis.' } },
    wave: { type: 'active', cd: 10, weight: 0, en: 'Fire Wave', fr: 'Vague de feu', icon: 'flame',
      desc: { en: 'A ring of fire spreads from you and burns everything it touches.', fr: 'Un anneau de feu se propage et brûle tout sur son passage.' } },
    meteor: { type: 'active', cd: 12, weight: 10, en: 'Meteor', fr: 'Météore', icon: 'meteor',
      desc: { en: 'Call a burning rock onto the largest group of enemies.', fr: 'Fait tomber un rocher ardent sur le plus grand groupe d\'ennemis.' } },
    spin: { type: 'active', cd: 14, weight: 10, en: 'Blade Storm', fr: 'Tempête de lames', icon: 'spin',
      desc: { en: 'Spin for three seconds, cutting everything around you while moving faster.', fr: 'Tourbillonne trois secondes, tranche tout autour de vous et accélère.' } },
    spear: { type: 'active', cd: 6, weight: 10, en: 'Flame Spear', fr: 'Lance de flammes', icon: 'spear',
      desc: { en: 'Throw a spear of fire that pierces every enemy in a line.', fr: 'Lance une pique de feu qui transperce tous les ennemis en ligne.' } },
    shroud: { type: 'active', cd: 16, weight: 8, en: 'Ash Shroud', fr: 'Voile de cendre', icon: 'shroud',
      desc: { en: 'Wrap yourself in ash that absorbs damage and burns attackers.', fr: 'Un voile de cendre absorbe les dégâts et brûle les attaquants.' } },
    cry: { type: 'active', cd: 18, weight: 8, en: 'War Cry', fr: 'Cri de guerre', icon: 'cry',
      desc: { en: 'Roar to gain damage and attack speed, and scare nearby enemies away.', fr: 'Un rugissement augmente dégâts et vitesse d\'attaque, et effraie les ennemis.' } },
    chains: { type: 'active', cd: 11, weight: 8, en: 'Ember Chains', fr: 'Chaînes de braise', icon: 'chains',
      desc: { en: 'Burning chains root and damage every enemy near you.', fr: 'Des chaînes ardentes immobilisent et blessent les ennemis proches.' } },
    steps: { type: 'passive', weight: 0, en: 'Burning Steps', fr: 'Pas brûlants', icon: 'burn',
      desc: { en: 'You leave burning ground behind you as you move.', fr: 'Vous laissez un sol brûlant derrière vous.' } },
    will: { type: 'passive', weight: 9, en: 'Iron Will', fr: 'Volonté de fer', icon: 'will',
      desc: { en: 'More armour, and double regeneration below half health.', fr: 'Plus d\'armure, et régénération doublée sous la moitié de la vie.' } },
    heart: { type: 'passive', weight: 9, en: 'Ember Heart', fr: 'Cœur de braise', icon: 'heart',
      desc: { en: 'Kills have a chance to heal you.', fr: 'Les éliminations ont une chance de vous soigner.' } },
    thorns: { type: 'passive', weight: 8, en: 'Vengeful Flame', fr: 'Flamme vengeresse', icon: 'thorns',
      desc: { en: 'Enemies that hit you are burned in return.', fr: 'Les ennemis qui vous frappent sont brûlés en retour.' } },
    fury: { type: 'passive', weight: 8, en: 'Kindled Fury', fr: 'Fureur attisée', icon: 'fury',
      desc: { en: 'Attack faster for each enemy close to you.', fr: 'Attaque plus vite pour chaque ennemi proche.' } },
    phoenix: { type: 'passive', weight: 5, en: 'Phoenix Ember', fr: 'Braise du phénix', icon: 'phoenix',
      desc: { en: 'Once per run, rise from death with part of your health.', fr: 'Une fois par partie, revenez de la mort avec une partie de votre vie.' } }
  };
  D.SKILL_COPIES = [0, 1, 2, 3, 4, 5];
  D.SKILL_MAX = 5;

  D.RITES = {
    edge: { kind: 'stat', max: 5, stat: 'dmgPct', val: 15, icon: 'sword', en: 'Sharpened Edge', fr: 'Fil aiguisé' },
    hands: { kind: 'stat', max: 5, stat: 'atkSpd', val: 12, icon: 'gauntlets', en: 'Quick Hands', fr: 'Mains vives' },
    arc: { kind: 'stat', max: 5, stat: 'area', val: 14, icon: 'arc', en: 'Wide Arc', fr: 'Arc large' },
    feet: { kind: 'stat', max: 4, stat: 'move', val: 8, icon: 'greaves', en: 'Swift Feet', fr: 'Pieds légers' },
    hide: { kind: 'stat', max: 5, stat: 'hpPct', val: 15, icon: 'helm', en: 'Thick Hide', fr: 'Peau épaisse' },
    eye: { kind: 'stat', max: 5, stat: 'crit', val: 6, icon: 'eye', en: 'Keen Eye', fr: 'Œil perçant' },
    cruelty: { kind: 'stat', max: 4, stat: 'critDmg', val: 30, icon: 'cruel', en: 'Cruelty', fr: 'Cruauté' },
    magnet: { kind: 'stat', max: 3, stat: 'pickup', val: 35, icon: 'magnet', en: 'Lodestone', fr: 'Aimant' },
    focus: { kind: 'stat', max: 4, stat: 'cdr', val: 8, icon: 'hourglass', en: 'Focus', fr: 'Concentration' },
    soul: { kind: 'stat', max: 5, stat: 'skill', val: 18, icon: 'amulet', en: 'Ember Soul', fr: 'Âme de braise' },
    growth: { kind: 'stat', max: 4, stat: 'regen', val: 1.2, icon: 'cloak', en: 'Regrowth', fr: 'Repousse' },
    fortune: { kind: 'stat', max: 3, stat: 'luck', val: 25, icon: 'bag', en: 'Fortune', fr: 'Fortune' },
    plate: { kind: 'stat', max: 5, stat: 'armorPct', val: 15, icon: 'chest', en: 'Tempered Plate', fr: 'Plaques trempées' },
    orbs: { kind: 'relic', max: 5, icon: 'orbs', en: 'Cinder Orbs', fr: 'Orbes de cendre' },
    bolts: { kind: 'relic', max: 5, icon: 'bolt', en: 'Ember Bolts', fr: 'Traits de braise' },
    nova: { kind: 'relic', max: 5, icon: 'nova', en: 'Flame Nova', fr: 'Nova de flammes' },
    daggers: { kind: 'relic', max: 5, icon: 'dagger', en: 'Ash Daggers', fr: 'Dagues de cendre' },
    brand: { kind: 'relic', max: 5, icon: 'brand', en: 'Searing Brand', fr: 'Marque brûlante' },
    q: { kind: 'skill', max: 3, slot: 0, icon: 'q', en: 'Empower', fr: 'Renforcer' },
    e: { kind: 'skill', max: 3, slot: 1, icon: 'e', en: 'Empower', fr: 'Renforcer' },
    heal: { kind: 'heal', max: 99, icon: 'heart', en: 'Second Wind', fr: 'Second souffle' }
  };
  D.RITE_DESC = {
    edge: { en: '+15% damage', fr: '+15 % de dégâts' }, hands: { en: '+12% attack speed', fr: '+12 % de vitesse d\'attaque' },
    arc: { en: '+14% sword reach and arc', fr: '+14 % de portée et d\'arc d\'épée' }, feet: { en: '+8% move speed', fr: '+8 % de vitesse' },
    hide: { en: '+15% max health', fr: '+15 % de vie max' }, eye: { en: '+6% critical chance', fr: '+6 % de chance critique' },
    cruelty: { en: '+30% critical damage', fr: '+30 % de dégâts critiques' }, magnet: { en: '+35% pickup range', fr: '+35 % de portée de ramassage' },
    focus: { en: '+8% cooldown reduction', fr: '+8 % de recharge réduite' }, soul: { en: '+18% skill power', fr: '+18 % de puissance des compétences' },
    growth: { en: '+1.2 health per second', fr: '+1,2 vie par seconde' }, fortune: { en: '+25% loot luck for this run', fr: '+25 % de chance de butin pour cette partie' },
    plate: { en: '+15% armour', fr: '+15 % d\'armure' },
    orbs: { en: 'Burning orbs circle around you. More orbs each level.', fr: 'Des orbes ardents tournent autour de vous. Plus d\'orbes par niveau.' },
    bolts: { en: 'Fire homing bolts at nearby enemies. More bolts each level.', fr: 'Tire des traits à tête chercheuse. Plus de traits par niveau.' },
    nova: { en: 'A pulse of flame bursts from you every few seconds.', fr: 'Une onde de flammes jaillit de vous régulièrement.' },
    daggers: { en: 'Throw piercing daggers in the direction you move.', fr: 'Lance des dagues perçantes dans votre direction.' },
    brand: { en: 'Your hits mark enemies. Marked enemies explode on death.', fr: 'Vos coups marquent les ennemis, qui explosent à leur mort.' },
    q: { en: '+35% power and 12% faster cooldown for {name}', fr: '+35 % de puissance et recharge 12 % plus rapide pour {name}' },
    e: { en: '+35% power and 12% faster cooldown for {name}', fr: '+35 % de puissance et recharge 12 % plus rapide pour {name}' },
    heal: { en: 'Restore 40% of your health now', fr: 'Rend 40 % de votre vie immédiatement' }
  };

  D.UPGRADES = [
    { id: 'vitality', stat: 'hpPct', per: 5, max: 25, cost: 80, growth: 1.38, icon: 'helm', en: 'Vitality', fr: 'Vitalité' },
    { id: 'might', stat: 'dmgPct', per: 4, max: 25, cost: 90, growth: 1.38, icon: 'sword', en: 'Might', fr: 'Force' },
    { id: 'haste', stat: 'atkSpd', per: 3, max: 15, cost: 120, growth: 1.42, icon: 'gauntlets', en: 'Haste', fr: 'Hâte' },
    { id: 'fortitude', stat: 'armor', per: 3, max: 25, cost: 80, growth: 1.37, icon: 'chest', en: 'Fortitude', fr: 'Robustesse' },
    { id: 'swift', stat: 'move', per: 2, max: 10, cost: 140, growth: 1.45, icon: 'greaves', en: 'Swiftness', fr: 'Célérité' },
    { id: 'precision', stat: 'crit', per: 1.5, max: 15, cost: 120, growth: 1.42, icon: 'eye', en: 'Precision', fr: 'Précision' },
    { id: 'recovery', stat: 'regen', per: .25, max: 15, cost: 100, growth: 1.40, icon: 'cloak', en: 'Recovery', fr: 'Récupération' },
    { id: 'fortune', stat: 'luck', per: 5, max: 20, cost: 160, growth: 1.40, icon: 'bag', en: 'Fortune', fr: 'Fortune' },
    { id: 'greed', stat: 'embers', per: 6, max: 20, cost: 140, growth: 1.40, icon: 'ember', en: 'Greed', fr: 'Avidité' },
    { id: 'wisdom', stat: 'xp', per: 5, max: 15, cost: 120, growth: 1.40, icon: 'book', en: 'Wisdom', fr: 'Sagesse' },
    { id: 'reach', stat: 'pickup', per: 8, max: 10, cost: 80, growth: 1.40, icon: 'magnet', en: 'Reach', fr: 'Allonge' },
    { id: 'focus', stat: 'cdr', per: 2, max: 10, cost: 180, growth: 1.45, icon: 'hourglass', en: 'Focus', fr: 'Concentration' },
    { id: 'power', stat: 'skill', per: 4, max: 20, cost: 120, growth: 1.40, icon: 'amulet', en: 'Inner Fire', fr: 'Feu intérieur' },
    { id: 'tenacity', stat: 'revive', per: 1, max: 1, cost: 5000, growth: 1.00, icon: 'phoenix', en: 'Tenacity', fr: 'Ténacité' }
  ];

  D.FEATS = [
    { id: 'kills1', kind: 'kills', goal: 500, reward: 150, en: 'Slay 500 hollows', fr: 'Tuer 500 creux' },
    { id: 'kills2', kind: 'kills', goal: 5000, reward: 600, en: 'Slay 5,000 hollows', fr: 'Tuer 5 000 creux' },
    { id: 'kills3', kind: 'kills', goal: 50000, reward: 3000, en: 'Slay 50,000 hollows', fr: 'Tuer 50 000 creux' },
    { id: 'elites1', kind: 'elites', goal: 25, reward: 300, en: 'Defeat 25 elites', fr: 'Vaincre 25 élites' },
    { id: 'elites2', kind: 'elites', goal: 250, reward: 1500, en: 'Defeat 250 elites', fr: 'Vaincre 250 élites' },
    { id: 'level1', kind: 'level', goal: 20, reward: 200, en: 'Reach level 20 in one run', fr: 'Atteindre le niveau 20 en une partie' },
    { id: 'level2', kind: 'level', goal: 40, reward: 800, en: 'Reach level 40 in one run', fr: 'Atteindre le niveau 40 en une partie' },
    { id: 'legend1', kind: 'legendary', goal: 1, reward: 500, en: 'Find a legendary item', fr: 'Trouver un objet légendaire' },
    { id: 'shrine1', kind: 'shrines', goal: 10, reward: 250, en: 'Secure your loot at 10 shrines', fr: 'Mettre son butin à l\'abri à 10 autels' },
    { id: 'boss1', kind: 'bosses', goal: 8, reward: 1000, en: 'Defeat 8 bosses', fr: 'Vaincre 8 boss' },
    { id: 'endless1', kind: 'endless', goal: 600, reward: 1000, en: 'Survive 10 minutes in the Endless Night', fr: 'Survivre 10 minutes dans la Nuit sans fin' },
    { id: 'endless2', kind: 'endless', goal: 1800, reward: 4000, en: 'Survive 30 minutes in the Endless Night', fr: 'Survivre 30 minutes dans la Nuit sans fin' },
    { id: 'forge1', kind: 'forged', goal: 10, reward: 300, en: 'Reforge or upgrade 10 items', fr: 'Reforger ou améliorer 10 objets' },
    { id: 'nm1', kind: 'nightmare', goal: 1, reward: 2000, en: 'Win a stage on Nightmare', fr: 'Gagner un niveau en Cauchemar' },
    { id: 'nm8', kind: 'nightmare', goal: 8, reward: 10000, en: 'Win 8 stages on Nightmare', fr: 'Gagner 8 niveaux en Cauchemar' },
    { id: 'nodmg', kind: 'flawless', goal: 1, reward: 800, en: 'Win a stage without dropping below half health', fr: 'Gagner un niveau sans passer sous la moitié de la vie' }
  ];

  D.WEAPONS = {
    sword: { en: 'Sword', fr: 'Épée', icon: 'sword', dmg: 1, int: .85, reach: 92, arc: .72, kb: 60, swing: .2, aoe: 1, w: 3,
      desc: { en: 'Balanced swings in front of you.', fr: 'Des frappes équilibrées devant vous.' },
      nouns: [['Sword', 'Épée'], ['Blade', 'Lame'], ['Longsword', 'Épée longue'], ['Edge', 'Tranchant']] },
    axe: { en: 'Greataxe', fr: 'Grande hache', icon: 'axe', dmg: 1.55, int: 1.22, reach: 104, arc: 1.15, kb: 130, swing: .28, aoe: 1.3, w: 1.6,
      desc: { en: 'Wide, heavy swings that throw enemies back.', fr: 'Des coups larges et lourds qui repoussent les ennemis.' },
      nouns: [['Greataxe', 'Grande hache'], ['Cleaver', 'Couperet'], ['Reaver', 'Fendoir'], ['Headsman', 'Hache du bourreau']] },
    spear: { en: 'Spear', fr: 'Lance', icon: 'pike', dmg: 1.2, int: .8, reach: 158, arc: .2, kb: 90, swing: .18, aoe: 1.15, w: 1.6,
      desc: { en: 'Long thrusts that pierce everything in a line.', fr: 'De longues estocades qui transpercent tout en ligne.' },
      nouns: [['Spear', 'Lance'], ['Pike', 'Pique'], ['Glaive', 'Glaive'], ['Lance', 'Hast']] },
    daggers: { en: 'Twin daggers', fr: 'Dagues jumelles', icon: 'daggers', dmg: .5, int: .4, reach: 74, arc: .62, kb: 15, swing: .12, aoe: 1, crit: 10, w: 1.6,
      desc: { en: 'Very fast strikes. +10% critical chance.', fr: 'Des frappes très rapides. +10 % de chance critique.' },
      nouns: [['Daggers', 'Dagues'], ['Fangs', 'Crocs'], ['Stilettos', 'Stylets'], ['Knives', 'Couteaux']] },
    hammer: { en: 'Warhammer', fr: 'Marteau de guerre', icon: 'warhammer', dmg: 1.9, int: 1.42, reach: 96, arc: .6, kb: 170, swing: .3, aoe: 1.3, shock: true, w: 1.4,
      desc: { en: 'Slow blows that shake the ground and stun.', fr: 'Des coups lents qui font trembler le sol et étourdissent.' },
      nouns: [['Warhammer', 'Marteau de guerre'], ['Maul', 'Maillet'], ['Crusher', 'Broyeur'], ['Mace', 'Masse']] },
    scythe: { en: 'Scythe', fr: 'Faux', icon: 'scythe', dmg: .88, int: 1.05, reach: 116, arc: 2, kb: 50, swing: .3, aoe: 1.45, w: 1.2,
      desc: { en: 'Sweeps all around you.', fr: 'Fauche tout autour de vous.' },
      nouns: [['Scythe', 'Faux'], ['Reaper', 'Moissonneuse'], ['Harvester', 'Faucheuse'], ['Sickle', 'Serpe']] },
    staff: { en: 'Ember staff', fr: 'Bâton de braise', icon: 'staff', dmg: .95, int: .9, reach: 430, arc: 0, kb: 40, swing: .2, aoe: 1.2, ranged: true, w: 1.3,
      desc: { en: 'Throws fireballs that explode on impact. Strikes from afar.', fr: 'Lance des boules de feu qui explosent à l\'impact. Frappe de loin.' },
      nouns: [['Staff', 'Bâton'], ['Rod', 'Verge'], ['Scepter', 'Sceptre'], ['Wand', 'Baguette']] }
  };
  D.WEAPON_KINDS = Object.keys(D.WEAPONS);

  Object.assign(D.LEGENDARY, {
    storm: { en: 'Critical hits call down lightning, at most twice per second.', fr: 'Les coups critiques font tomber la foudre, deux fois par seconde au plus.' },
    frenzy: { en: 'Each kill gives 2% attack speed for 4 seconds, up to 40%.', fr: 'Chaque élimination donne 2 % de vitesse d\'attaque pendant 4 secondes, jusqu\'à 40 %.' },
    aegis: { en: 'Blocking an attack heals 4% of your health.', fr: 'Bloquer une attaque rend 4 % de votre vie.' },
    conflag: { en: 'Burning enemies take 30% more damage.', fr: 'Les ennemis en feu subissent 30 % de dégâts en plus.' }
  });
  D.LEGENDARY_BY_SLOT.sword.push('storm', 'frenzy', 'conflag');
  D.LEGENDARY_BY_SLOT.gauntlets.push('frenzy', 'storm');
  D.LEGENDARY_BY_SLOT.shield.push('aegis');
  D.LEGENDARY_BY_SLOT.chest.push('aegis');
  D.LEGENDARY_BY_SLOT.amulet.push('conflag', 'storm');
  D.LEGENDARY_BY_SLOT.cloak.push('conflag');
  D.LEGENDARY_BY_SLOT.helm.push('aegis');
  D.LEGENDARY_BY_SLOT.greaves.push('frenzy');

  Object.assign(D.SKILLS, {
    step: { type: 'active', cd: 7, weight: 8, en: 'Ember Step', fr: 'Pas de braise', icon: 'step',
      desc: { en: 'Leap forward through the dark. Both ends of the leap explode.', fr: 'Bondit à travers l\'ombre. Les deux bouts du bond explosent.' } },
    totem: { type: 'active', cd: 15, weight: 8, en: 'Pyre Totem', fr: 'Totem du bûcher', icon: 'totem',
      desc: { en: 'Plant a burning totem that shoots at enemies for 8 seconds.', fr: 'Plante un totem ardent qui tire sur les ennemis pendant 8 secondes.' } },
    vortex: { type: 'active', cd: 13, weight: 8, en: 'Cinder Vortex', fr: 'Vortex de cendre', icon: 'vortex',
      desc: { en: 'Open a vortex that pulls enemies in and burns them.', fr: 'Ouvre un vortex qui attire les ennemis et les brûle.' } },
    pillars: { type: 'active', cd: 12, weight: 8, en: 'Dawn Pillars', fr: 'Piliers de l\'aube', icon: 'pillars',
      desc: { en: 'Pillars of light crash down around you.', fr: 'Des piliers de lumière s\'abattent autour de vous.' } },
    thirst: { type: 'passive', weight: 8, en: 'Ashen Thirst', fr: 'Soif de cendre', icon: 'thirst',
      desc: { en: 'Your weapon heals you for part of the damage it deals.', fr: 'Votre arme vous soigne d\'une partie des dégâts infligés.' } },
    echo: { type: 'passive', weight: 8, en: 'Flame Echo', fr: 'Écho de flammes', icon: 'echo',
      desc: { en: 'Each skill you cast releases a burst of flame around you.', fr: 'Chaque compétence lancée libère une onde de flammes autour de vous.' } },
    wrath: { type: 'passive', weight: 8, en: 'Last Stand', fr: 'Dernier rempart', icon: 'wrath',
      desc: { en: 'Deal more damage the lower your health is.', fr: 'Infligez plus de dégâts quand votre vie est basse.' } }
  });

  Object.assign(D.RITES, {
    ward: { kind: 'stat', max: 4, stat: 'block', val: 5, icon: 'shield', en: 'Iron Ward', fr: 'Garde de fer' },
    spark: { kind: 'relic', max: 5, icon: 'spark', en: 'Chain Spark', fr: 'Étincelle en chaîne' },
    halo: { kind: 'relic', max: 5, icon: 'halo', en: 'Sun Halo', fr: 'Halo solaire' },
    blade: { kind: 'relic', max: 5, icon: 'sword', en: 'Spirit Blade', fr: 'Lame spectrale' },
    rain: { kind: 'relic', max: 5, icon: 'meteor', en: 'Cinder Rain', fr: 'Pluie de cendre' }
  });
  Object.assign(D.RITE_DESC, {
    ward: { en: '+5% block chance', fr: '+5 % de chance de blocage' },
    spark: { en: 'Lightning jumps between nearby enemies. More jumps each level.', fr: 'La foudre saute entre les ennemis proches. Plus de sauts par niveau.' },
    halo: { en: 'A ring of sunlight burns enemies close to you.', fr: 'Un anneau de soleil brûle les ennemis proches.' },
    blade: { en: 'A ghostly sword flies out and cuts nearby enemies.', fr: 'Une épée fantôme vole et taille les ennemis proches.' },
    rain: { en: 'Burning cinders fall on enemies around you.', fr: 'Des cendres ardentes tombent sur les ennemis autour de vous.' }
  });

  Object.assign(D.ENEMIES, {
    archer: { hp: 15, speed: 72, dmg: 8, r: 13, xp: 2, embers: 2, color: '#3E3A4A', eye: '#FFE08A', ranged: true, volley: true },
    priest: { hp: 26, speed: 62, dmg: 8, r: 15, xp: 3, embers: 3, color: '#2E4A3A', eye: '#9CFFB0', healer: true },
    knight: { hp: 58, speed: 60, dmg: 20, r: 19, xp: 5, embers: 4, color: '#4A4A5E', eye: '#FF6A3A', mass: 3, charger: true },
    bloat: { hp: 42, speed: 44, dmg: 9, r: 21, xp: 3, embers: 3, color: '#3A4A2A', eye: '#C8FF6A', mass: 2, bile: true }
  });
  Object.assign(D.ENEMY_NAMES, {
    archer: { en: 'Bone archer', fr: 'Archer d\'os' }, priest: { en: 'Hollow priest', fr: 'Prêtre creux' },
    knight: { en: 'Fallen knight', fr: 'Chevalier déchu' }, bloat: { en: 'Plague bloat', fr: 'Bouffi pestilent' }
  });
  D.LORE = {
    hollow: { en: 'What is left when the flame goes out. They still walk the roads they knew.', fr: 'Ce qui reste quand la flamme s\'éteint. Ils marchent encore sur les routes qu\'ils connaissaient.' },
    wolf: { en: 'Ash wolves hunt in packs and never sleep. Nothing does, anymore.', fr: 'Les loups de cendre chassent en meute et ne dorment jamais. Plus rien ne dort.' },
    brute: { en: 'Once a smith, then a giant of soot. Slow, but each blow can break a shield.', fr: 'Autrefois forgeron, désormais géant de suie. Lent, mais chaque coup peut briser un bouclier.' },
    wraith: { en: 'Wraiths keep their distance and throw cold light. Close in fast.', fr: 'Les spectres gardent leurs distances et lancent une lumière froide. Approchez vite.' },
    husk: { en: 'An empty shell full of embers. It runs to you and bursts.', fr: 'Une coque vide pleine de braises. Elle court vers vous et éclate.' },
    shade: { en: 'Shades step through the dark from one shadow to the next.', fr: 'Les ombres passent d\'une ténèbre à l\'autre.' },
    archer: { en: 'Old guards of the bridge. They still loose three arrows at a time.', fr: 'Vieux gardes du pont. Ils tirent encore trois flèches à la fois.' },
    priest: { en: 'They pray to the Night, and the Night mends their flock. Strike them first.', fr: 'Ils prient la Nuit, et la Nuit soigne leur troupeau. Frappez-les en premier.' },
    knight: { en: 'Knights who swore to the dark. They lower their visor, then charge.', fr: 'Des chevaliers qui ont juré fidélité à l\'ombre. Ils baissent la visière, puis chargent.' },
    bloat: { en: 'Swollen with bile. When it bursts, do not stand in what is left.', fr: 'Gonflé de bile. Quand il éclate, ne restez pas dans ce qu\'il laisse.' },
    ravager: { en: 'The first guardian. It burned the fields so nothing would grow toward the sun.', fr: 'Le premier gardien. Il a brûlé les champs pour que rien ne pousse vers le soleil.' },
    stag: { en: 'The king of the woods, hollowed out and crowned with dead branches.', fr: 'Le roi des bois, vidé et couronné de branches mortes.' },
    bishop: { en: 'He drowned his chapel to keep the dawn out. He still sings under the water.', fr: 'Il a noyé sa chapelle pour garder l\'aube dehors. Il chante encore sous l\'eau.' },
    matron: { en: 'Her wails hold the bridge shut. Every lost traveller is one of her children.', fr: 'Ses lamentations tiennent le pont fermé. Chaque voyageur perdu est l\'un de ses enfants.' },
    warden: { en: 'The bastion\'s last commander, frozen at his post for a hundred winters.', fr: 'Le dernier commandant du bastion, gelé à son poste depuis cent hivers.' },
    golem: { en: 'The mines dug too deep and woke a heart of cinder. It walks now.', fr: 'Les mines ont creusé trop loin et réveillé un cœur de cendre. Il marche désormais.' },
    king: { en: 'He broke his own spire so no one could climb above him.', fr: 'Il a brisé sa propre flèche pour que personne ne monte plus haut que lui.' },
    night: { en: 'Not a creature. The dark itself, given a throne and a reason.', fr: 'Pas une créature. L\'obscurité elle-même, dotée d\'un trône et d\'une raison.' }
  };

  D.STAGES[1].late.push('priest');
  D.STAGES[2].pool.push('archer');
  D.STAGES[3].late.push('knight', 'archer');
  D.STAGES[4].pool.push('archer'); D.STAGES[4].late.push('knight');
  D.STAGES[5].pool.push('bloat'); D.STAGES[5].late.push('knight');
  D.STAGES[6].pool.push('archer', 'knight'); D.STAGES[6].late.push('priest');
  D.STAGES[7].pool.push('archer', 'knight', 'priest', 'bloat');
  D.ENDLESS.pool.push('archer', 'knight', 'priest', 'bloat');

  D.UPGRADES.forEach(u => { u.group = ['vitality', 'might', 'haste', 'fortitude', 'swift', 'precision', 'recovery'].includes(u.id) ? 'body' : ['fortune', 'greed'].includes(u.id) ? 'fortune' : 'spirit'; u.req = 0; });
  D.UPGRADES.push(
    { id: 'scav', stat: 'scav', per: 10, max: 10, cost: 150, growth: 1.45, icon: 'iron', group: 'fortune', req: 0, en: 'Scavenger', fr: 'Récupérateur', desc: { en: '+{v}% iron from breaking down', fr: '+{v} % de fer en démontant' } },
    { id: 'ward', stat: 'lossWard', per: 3, max: 5, cost: 300, growth: 1.9, icon: 'shield', group: 'fortune', req: 1, en: 'Ember Ward', fr: 'Garde de braise', desc: { en: '-{v}% chance to lose an item when you fall', fr: '-{v} % de risque de perdre un objet quand vous tombez' } },
    { id: 'keeper', stat: 'keeper', per: 1, max: 4, cost: 260, growth: 1.85, icon: 'flame', group: 'rites', req: 1, en: 'Shrinekeeper', fr: 'Gardien d\'autel', desc: { en: 'Shrines secure 25% faster and heal 10% more per level', fr: 'Les autels protègent 25 % plus vite et soignent 10 % de plus par niveau' } },
    { id: 'rerolls', stat: 'rerolls', per: 1, max: 3, cost: 450, growth: 2.6, icon: 'spin', group: 'rites', req: 1, en: 'Second Thought', fr: 'Seconde pensée', desc: { en: '+{v} free blessing reroll per run', fr: '+{v} relance gratuite de bénédiction par partie' } },
    { id: 'banish', stat: 'banish', per: 1, max: 3, cost: 600, growth: 2.4, icon: 'close', group: 'rites', req: 2, en: 'Banishment', fr: 'Bannissement', desc: { en: '+{v} banish per run: remove a blessing from the night', fr: '+{v} bannissement par partie : retire une bénédiction de la nuit' } },
    { id: 'head', stat: 'headStart', per: 1, max: 3, cost: 900, growth: 2.5, icon: 'sparkle', group: 'rites', req: 3, en: 'Kindled Start', fr: 'Départ embrasé', desc: { en: 'Start each run with {v} extra blessing', fr: 'Commencez chaque partie avec {v} bénédiction en plus' } },
    { id: 'dashes', stat: 'dashes', per: 1, max: 1, cost: 2800, growth: 1, icon: 'dash', group: 'rites', req: 4, en: 'Ash Stride', fr: 'Foulée de cendre', desc: { en: 'Store a second dash', fr: 'Gardez une seconde ruée en réserve' } },
    { id: 'relics', stat: 'relicSlots', per: 1, max: 1, cost: 6500, growth: 1, icon: 'orbs', group: 'rites', req: 5, en: 'Reliquary', fr: 'Reliquaire', desc: { en: 'Carry a fourth relic in each run', fr: 'Portez une quatrième relique à chaque partie' } }
  );
  D.UPGRADE_GROUPS = [['body', 'helm', { en: 'Body', fr: 'Corps' }], ['spirit', 'amulet', { en: 'Spirit', fr: 'Esprit' }], ['fortune', 'bag', { en: 'Fortune', fr: 'Fortune' }], ['rites', 'flame', { en: 'Rites', fr: 'Rites' }]];

  D.OMENS = {
    swarm: { icon: 'skull', emb: 25, luck: 15, en: 'Swarm', fr: 'Essaim', desc: { en: '35% more enemies', fr: '35 % d\'ennemis en plus' } },
    hides: { icon: 'chest', emb: 30, luck: 20, en: 'Iron Hides', fr: 'Peaux de fer', desc: { en: 'Enemies have 50% more health', fr: 'Les ennemis ont 50 % de vie en plus' } },
    blood: { icon: 'drop', emb: 30, luck: 20, en: 'Blood Moon', fr: 'Lune de sang', desc: { en: 'Enemies deal 40% more damage', fr: 'Les ennemis infligent 40 % de dégâts en plus' } },
    haste: { icon: 'greaves', emb: 20, luck: 10, en: 'Restless Dead', fr: 'Morts agités', desc: { en: 'Enemies move 20% faster', fr: 'Les ennemis vont 20 % plus vite' } },
    exile: { icon: 'lock', emb: 25, luck: 25, en: 'No Sanctuary', fr: 'Sans refuge', desc: { en: 'No shrine appears', fr: 'Aucun autel n\'apparaît' } },
    dark: { icon: 'moon', emb: 15, luck: 10, en: 'Deep Dark', fr: 'Ténèbres', desc: { en: 'Your light reaches less far', fr: 'Votre lumière porte moins loin' } }
  };

  D.BOUNTIES = {
    kills: { goal: [300, 500, 800], en: 'Slay {n} enemies', fr: 'Tuer {n} ennemis' },
    elites: { goal: [3, 5, 8], en: 'Defeat {n} elites', fr: 'Vaincre {n} élites' },
    chests: { goal: [2, 3, 5], en: 'Open {n} ember chests', fr: 'Ouvrir {n} coffres de braise' },
    wins: { goal: [1, 2, 3], en: 'Win {n} stages', fr: 'Gagner {n} niveaux' },
    level: { goal: [15, 20, 25], en: 'Reach level {n} in one run', fr: 'Atteindre le niveau {n} en une partie' },
    casts: { goal: [40, 70, 110], en: 'Cast {n} skills', fr: 'Lancer {n} compétences' },
    shrines: { goal: [1, 2, 3], en: 'Secure loot at {n} shrines', fr: 'Protéger son butin à {n} autels' },
    combo: { goal: [60, 120, 200], en: 'Reach a {n} kill streak', fr: 'Atteindre une série de {n} éliminations' },
    pois: { goal: [3, 5, 8], en: 'Use {n} points of interest', fr: 'Utiliser {n} points d\'intérêt' },
    slay: { goal: [80, 150, 250], en: 'Slay {n} {foe}', fr: 'Tuer {n} {foe}' }
  };

  D.CHANGELOG = [
    { v: '1.26129', en: ['A full screen button in the menu bar and next to your embers during a run', 'On a phone, Emberhelm now offers to play in full screen, and on iPhone shows how to add it to your Home Screen', 'If you leave full screen during a run, a small button brings you back'],
      fr: ['Un bouton plein écran dans la barre du menu et à côté de vos braises pendant une partie', 'Sur téléphone, Emberhelm propose de jouer en plein écran, et sur iPhone explique comment l\'ajouter à l\'écran d\'accueil', 'Si vous quittez le plein écran pendant une partie, un petit bouton vous y ramène'] },
    { v: '1.26124', en: ['Seven weapon kinds: sword, greataxe, spear, twin daggers, warhammer, scythe and ember staff, each with its own way to fight', 'Mythic gear, the rarest of all, found in Nightmare and the Endless Night', 'Seven new skills, four new relics and four new legendary powers', 'Four new enemies: bone archers, hollow priests, fallen knights and plague bloats', 'Omens: curse a cleared stage for more embers and better loot', 'Daily bounties with a chest when all three are done', 'The Altar now has rites: free rerolls, banishment, a second dash, a fourth relic and more', 'Ember rifts and blood altars in the dark, and kill streaks that pay embers', 'A Journal with the codex, feats, records and a guide'],
      fr: ['Sept types d\'armes : épée, grande hache, lance, dagues jumelles, marteau de guerre, faux et bâton de braise, chacune avec sa façon de combattre', 'L\'équipement mythique, le plus rare de tous, trouvé en Cauchemar et dans la Nuit sans fin', 'Sept nouvelles compétences, quatre nouvelles reliques et quatre nouveaux pouvoirs légendaires', 'Quatre nouveaux ennemis : archers d\'os, prêtres creux, chevaliers déchus et bouffis pestilents', 'Présages : maudissez un niveau terminé pour plus de braises et un meilleur butin', 'Des primes quotidiennes, avec un coffre quand les trois sont faites', 'L\'Autel propose des rites : relances gratuites, bannissement, seconde ruée, quatrième relique et plus', 'Des failles de braise et des autels de sang dans le noir, et des séries d\'éliminations qui rapportent des braises', 'Un Journal avec le codex, les exploits, les records et un guide'] }
  ];

  D.FEATS.push(
    { id: 'weapons', kind: 'weapons', goal: 7, reward: 2500, en: 'Wield all 7 kinds of weapon', fr: 'Manier les 7 types d\'armes' },
    { id: 'mythic1', kind: 'mythic', goal: 1, reward: 4000, en: 'Find a mythic item', fr: 'Trouver un objet mythique' },
    { id: 'combo1', kind: 'combo', goal: 150, reward: 600, en: 'Reach a 150 kill streak', fr: 'Atteindre une série de 150 éliminations' },
    { id: 'combo2', kind: 'combo', goal: 500, reward: 3000, en: 'Reach a 500 kill streak', fr: 'Atteindre une série de 500 éliminations' },
    { id: 'rift1', kind: 'rifts', goal: 10, reward: 800, en: 'Hold 10 ember rifts', fr: 'Tenir 10 failles de braise' },
    { id: 'bounty1', kind: 'bounties', goal: 10, reward: 1000, en: 'Complete 10 bounties', fr: 'Accomplir 10 primes' },
    { id: 'bounty2', kind: 'bounties', goal: 60, reward: 5000, en: 'Complete 60 bounties', fr: 'Accomplir 60 primes' },
    { id: 'omen1', kind: 'omens', goal: 1, reward: 800, en: 'Win a stage under 3 omens', fr: 'Gagner un niveau sous 3 présages' },
    { id: 'omen2', kind: 'omens', goal: 6, reward: 6000, en: 'Win a stage under all 6 omens', fr: 'Gagner un niveau sous les 6 présages' },
    { id: 'codex', kind: 'codex', goal: 10, reward: 1500, en: 'Meet all 10 kinds of enemy', fr: 'Rencontrer les 10 types d\'ennemis' }
  );

  D.xpToNext = lvl => Math.floor(6 + lvl * 5 + Math.pow(lvl, 2.05) * .9);
})(typeof window !== 'undefined' ? window : globalThis);
