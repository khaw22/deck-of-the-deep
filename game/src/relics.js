// relics.js — salvage gear: passive kit found in caches and after elites.
export const RELICS = {
  brass_regulator: {
    name: 'Brass Regulator', art: 'regulator',
    text: 'Oxygen drain is 2 less each turn.',
  },
  spare_tank: {
    name: 'Spare Tank', art: 'tank',
    text: 'Start each combat with +15 Oxygen.',
  },
  lead_boots: {
    name: 'Lead Boots', art: 'boots',
    text: 'Start each combat with 6 Plating.',
  },
  sonar_array: {
    name: 'Sonar Array', art: 'sonar',
    text: 'Draw 1 extra card on the first turn of each combat.',
  },
  copper_coil: {
    name: 'Copper Coil', art: 'coil',
    text: 'Your first attack each combat deals +4 damage.',
  },
  pearl_compass: {
    name: 'Pearl Compass', art: 'compass',
    text: 'Draft choices after fights: pick from 4 cards instead of 3.',
  },
  barnacle_scraper: {
    name: 'Barnacle Scraper', art: 'scraper',
    text: 'Barnacled enemies take +2 damage from your attacks.',
  },
  tide_charm: {
    name: 'Tide Charm', art: 'charm',
    text: 'Repair 4 Hull after every fight.',
  },
};

export function relicDef(id) {
  return RELICS[id];
}

export function relicChoices(rng, owned, count) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return rng.shuffle(pool).slice(0, count);
}
