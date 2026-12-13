export type CharacterClassId = 'marine' | 'androide' | 'scientifique' | 'equipier';

export type StatKey = 'force' | 'vitesse' | 'intellect' | 'combat';

export type SkillTier = 'appris' | 'expert' | 'maitre';

export interface CharacterData {
  playerName: string;
  name: string;
  rank: string;
  notes: string;
  stats: {
    force: string;
    vitesse: string;
    intellect: string;
    combat: string;
  };
  saves: {
    santeMentale: string;
    peur: string;
    corps: string;
  };
  characterClass: CharacterClassId | '';
  classStatChoice: StatKey | '';
  hpCurrent: string;
  hpMax: string;
  woundsCurrent: string;
  woundsMax: string;
  stressCurrent: string;
  stressMin: string;
  selectedSkills: string[];
  trainingSkill: string;
  trainingProgress: string;
  afflictions: string;
  equipment: string;
  armor: string;
  credits: string;
}

export function createInitialCharacterData(): CharacterData {
  return {
    playerName: '',
    name: '',
    rank: '',
    notes: '',
    stats: {
      force: '',
      vitesse: '',
      intellect: '',
      combat: '',
    },
    saves: {
      santeMentale: '',
      peur: '',
      corps: '',
    },
    characterClass: '',
    classStatChoice: '',
    hpCurrent: '',
    hpMax: '',
    woundsCurrent: '0',
    woundsMax: '2',
    stressCurrent: '2',
    stressMin: '2',
    selectedSkills: [],
    trainingSkill: '',
    trainingProgress: '',
    afflictions: '',
    equipment: '',
    armor: '',
    credits: '',
  };
}
