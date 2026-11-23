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
    { id: 'legendary', en: 'Legendary', fr: 'Légendaire', color: '#FFB347', mult: 2.45, rolls: 3, weight: .5, iron: 80 }
  ];

  D.SLOTS = ['helm', 'chest', 'gauntlets', 'greaves', 'sword', 'shield', 'cloak', 'amulet'];
  D.SLOT = {
    helm: { main: 'hp', mainMult: 1.4, en: 'Helm', fr: 'Heaume', nouns: [['Helm', 'Heaume'], ['Visor', 'Visière'], ['Greathelm', 'Grand heaume'], ['Crown', 'Couronne']] },
    chest: { main: 'armor', mainMult: 1.5, en: 'Breastplate', fr: 'Plastron', nouns: [['Breastplate', 'Plastron'], ['Cuirass', 'Cuirasse'], ['Hauberk', 'Haubert'], ['Plate', 'Armure']] },
    gauntlets: { main: 'atkSpd', mainMult: 1.1, en: 'Gauntlets', fr: 'Gantelets', nouns: [['Gauntlets', 'Gantelets'], ['Grips', 'Poignes'], ['Fists', 'Poings'], ['Vambraces', 'Brassards']] },
    greaves: { main: 'move', mainMult: 1.2, en: 'Greaves', fr: 'Jambières', nouns: [['Greaves', 'Jambières'], ['Sabatons', 'Solerets'], ['Boots', 'Bottes'], ['Striders', 'Foulées']] },
    sword: { main: 'dmg', mainMult: 1.6, en: 'Sword', fr: 'Épée', nouns: [['Sword', 'Épée'], ['Blade', 'Lame'], ['Longsword', 'Épée longue'], ['Edge', 'Tranchant']] },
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

  D.xpToNext = lvl => Math.floor(6 + lvl * 5 + Math.pow(lvl, 2.05) * .9);
})(typeof window !== 'undefined' ? window : globalThis);
