import type {
  CharacterClassId,
  CharacterData,
  SkillTier,
  StatKey,
} from '../types/character';

export const STAT_OPTIONS: Array<{ key: StatKey; label: string }> = [
  { key: 'force', label: 'FORCE' },
  { key: 'vitesse', label: 'VITESSE' },
  { key: 'intellect', label: 'INTELLECT' },
  { key: 'combat', label: 'COMBAT' },
];

export interface ClassStatModifiers {
  stats: Record<StatKey, number>;
  saves: {
    santeMentale: number;
    peur: number;
    corps: number;
  };
  woundsMax: number;
}

export function getClassModifiers(
  classId: CharacterClassId | '',
  choiceStat: StatKey | '',
): ClassStatModifiers {
  const mods: ClassStatModifiers = {
    stats: { force: 0, vitesse: 0, intellect: 0, combat: 0 },
    saves: { santeMentale: 0, peur: 0, corps: 0 },
    woundsMax: 0,
  };

  if (classId === 'marine') {
    mods.stats.combat += 10;
    mods.saves.corps += 10;
    mods.saves.peur += 20;
    mods.woundsMax += 1;
  } else if (classId === 'androide') {
    mods.stats.intellect += 20;
    if (choiceStat) {
      mods.stats[choiceStat] -= 10;
    }
    mods.saves.peur += 60;
    mods.woundsMax += 1;
  } else if (classId === 'scientifique') {
    mods.stats.intellect += 10;
    if (choiceStat) {
      mods.stats[choiceStat] += 5;
    }
    mods.saves.santeMentale += 30;
  } else if (classId === 'equipier') {
    mods.stats.force += 5;
    mods.stats.vitesse += 5;
    mods.stats.intellect += 5;
    mods.stats.combat += 5;
    mods.saves.santeMentale += 10;
    mods.saves.peur += 10;
    mods.saves.corps += 10;
  }

  return mods;
}

function adjustNumericField(value: string, delta: number): string {
  const trimmed = value.trim();
  if (!trimmed || delta === 0) return value;
  const parsed = Number(trimmed);
  if (Number.isNaN(parsed)) return value;
  return String(Math.max(0, parsed + delta));
}

export function applyClassModifierDelta(
  prev: CharacterData,
  nextClass: CharacterClassId | '',
  nextChoiceStat: StatKey | '',
): Pick<CharacterData, 'stats' | 'saves' | 'woundsMax'> {
  const prevMods = getClassModifiers(prev.characterClass, prev.classStatChoice);
  const nextMods = getClassModifiers(nextClass, nextChoiceStat);

  return {
    stats: {
      force: adjustNumericField(
        prev.stats.force,
        nextMods.stats.force - prevMods.stats.force,
      ),
      vitesse: adjustNumericField(
        prev.stats.vitesse,
        nextMods.stats.vitesse - prevMods.stats.vitesse,
      ),
      intellect: adjustNumericField(
        prev.stats.intellect,
        nextMods.stats.intellect - prevMods.stats.intellect,
      ),
      combat: adjustNumericField(
        prev.stats.combat,
        nextMods.stats.combat - prevMods.stats.combat,
      ),
    },
    saves: {
      santeMentale: adjustNumericField(
        prev.saves.santeMentale,
        nextMods.saves.santeMentale - prevMods.saves.santeMentale,
      ),
      peur: adjustNumericField(
        prev.saves.peur,
        nextMods.saves.peur - prevMods.saves.peur,
      ),
      corps: adjustNumericField(
        prev.saves.corps,
        nextMods.saves.corps - prevMods.saves.corps,
      ),
    },
    woundsMax: adjustNumericField(
      prev.woundsMax,
      nextMods.woundsMax - prevMods.woundsMax,
    ),
  };
}

export interface ClassDefinition {
  id: CharacterClassId;
  label: string;
  traumaBadgeLabel: string;
  modifiers: string[];
  traumaResponse: string;
  startingSkillsText: string;
  bonusSkillsText: string;
  defaultSkills: string[];
}

export const CLASSES: ClassDefinition[] = [
  {
    id: 'marine',
    label: 'MARINE',
    traumaBadgeLabel: 'MARINE',
    modifiers: ['+10 COMBAT', '+10 SVG CORPS', '+20 SVG PEUR', '+1 BLESSURE MAX'],
    traumaResponse:
      'EN CAS DE PANIQUE, TOUS LES JOUEURS PROCHES EFFECTUENT UNE SVG DE PEUR',
    startingSkillsText: 'Entrainement militaire, Athletisme',
    bonusSkillsText: 'Bonus: 1 Expert OU 2 Appris',
    defaultSkills: ['entrainement_militaire', 'athletisme'],
  },
  {
    id: 'androide',
    label: 'ANDROIDE',
    traumaBadgeLabel: 'ANDROIDE',
    modifiers: ['+20 INTELLECT', '-10 SUR 1 STAT', '+60 SVG PEUR', '+1 BLESSURE MAX'],
    traumaResponse:
      'LES SVG DE PEUR EFFECTUES PAR VOS ALLIES PROCHES SE FONT EN DESAVANTAGE',
    startingSkillsText: 'Linguistique, Informatique, Mathematique',
    bonusSkillsText: 'Bonus: 1 Expert OU 2 Appris',
    defaultSkills: ['linguistique', 'informatique', 'mathematique'],
  },
  {
    id: 'scientifique',
    label: 'SCIENTIFIQUE',
    traumaBadgeLabel: 'SCIENTIF.',
    modifiers: ['+10 INTELLECT', '+5 A 1 STAT', '+30 SVG S.M.'],
    traumaResponse:
      'LORSQUE VOUS ECHOUEZ UNE SVG DE S.M, TOUS VOS ALLIES GAGNENT 1 STRESS',
    startingSkillsText: 'Appris > Expert > Maitre',
    bonusSkillsText: 'Bonus: 1 Appris',
    defaultSkills: [],
  },
  {
    id: 'equipier',
    label: 'EQUIPIER',
    traumaBadgeLabel: 'EQUIPIER',
    modifiers: ['+5 TOUTES STAT', '+10 TOUTES SVG'],
    traumaResponse:
      'UNE FOIS PAR SESSION, VOUS LANCEZ VOTRE JET DE PANIQUE EN AVANTAGE',
    startingSkillsText: 'Equipement Industriel, Zero-G',
    bonusSkillsText: 'Bonus: 1 Appris et 1 Expert',
    defaultSkills: ['equipement_industriel', 'zero_g'],
  },
];

export function getClassDefaultSkills(classId: CharacterClassId | ''): string[] {
  const cls = CLASSES.find((c) => c.id === classId);
  return cls ? [...cls.defaultSkills] : [];
}

export interface SkillDefinition {
  id: string;
  col: 0 | 1 | 2;
  row: number;
  tier: SkillTier;
  bonus: 10 | 15 | 20;
  label: string;
  to: string[];
}

export const SKILL_TREE_ROWS = 17;

export const SKILLS: SkillDefinition[] = [
  // Row 0
  { id: 'linguistique', col: 0, row: 0, tier: 'appris', bonus: 10, label: 'LINGUISTIQUE', to: ['psychologie'] },
  { id: 'psychologie', col: 1, row: 0, tier: 'expert', bonus: 15, label: 'PSYCHOLOGIE', to: ['sophontologie'] },
  { id: 'sophontologie', col: 2, row: 0, tier: 'maitre', bonus: 20, label: 'SOPHONTOLOGIE', to: [] },
  // Row 1
  { id: 'zoologie', col: 0, row: 1, tier: 'appris', bonus: 10, label: 'ZOOLOGIE', to: ['pathologie', 'medecine_terrain', 'ecologie'] },
  { id: 'pathologie', col: 1, row: 1, tier: 'expert', bonus: 15, label: 'PATHOLOGIE', to: ['exobiologie', 'chirurgie'] },
  { id: 'exobiologie', col: 2, row: 1, tier: 'maitre', bonus: 20, label: 'EXOBIOLOGIE', to: [] },
  // Row 2
  { id: 'medecine_terrain', col: 1, row: 2, tier: 'expert', bonus: 15, label: 'MEDECINE DE TERRAIN', to: ['chirurgie'] },
  { id: 'chirurgie', col: 2, row: 2, tier: 'maitre', bonus: 20, label: 'CHIRURGIE', to: [] },
  // Row 3
  { id: 'botanique', col: 0, row: 3, tier: 'appris', bonus: 10, label: 'BOTANIQUE', to: ['pathologie', 'medecine_terrain', 'ecologie', 'survie'] },
  { id: 'ecologie', col: 1, row: 3, tier: 'expert', bonus: 15, label: 'ECOLOGIE', to: ['planetologie'] },
  { id: 'planetologie', col: 2, row: 3, tier: 'maitre', bonus: 20, label: 'PLANETOLOGIE', to: [] },
  // Row 4
  { id: 'geologie', col: 0, row: 4, tier: 'appris', bonus: 10, label: 'GEOLOGIE', to: ['ecologie', 'minage_spatial'] },
  { id: 'minage_spatial', col: 1, row: 4, tier: 'expert', bonus: 15, label: 'MINAGE SPATIAL', to: ['planetologie'] },
  { id: 'robotique', col: 2, row: 4, tier: 'maitre', bonus: 20, label: 'ROBOTIQUE', to: [] },
  // Row 5
  { id: 'equipement_industriel', col: 0, row: 5, tier: 'appris', bonus: 10, label: 'EQUIPEMENT INDUSTRIEL', to: ['minage_spatial', 'reparation_mecanique'] },
  { id: 'reparation_mecanique', col: 1, row: 5, tier: 'expert', bonus: 15, label: 'REPARATION MECANIQUE', to: ['robotique', 'ingenierie', 'cybernetique'] },
  { id: 'ingenierie', col: 2, row: 5, tier: 'maitre', bonus: 20, label: 'INGENIERIE', to: [] },
  // Row 6
  { id: 'reparations_fortune', col: 0, row: 6, tier: 'appris', bonus: 10, label: 'REPARATIONS DE FORTUNE', to: ['reparation_mecanique', 'explosifs'] },
  { id: 'explosifs', col: 1, row: 6, tier: 'expert', bonus: 15, label: 'EXPLOSIFS', to: ['ingenierie'] },
  { id: 'cybernetique', col: 2, row: 6, tier: 'maitre', bonus: 20, label: 'CYBERNETIQUE', to: [] },
  // Row 7
  { id: 'chimie', col: 0, row: 7, tier: 'appris', bonus: 10, label: 'CHIMIE', to: ['explosifs', 'pharmacologie'] },
  { id: 'pharmacologie', col: 1, row: 7, tier: 'expert', bonus: 15, label: 'PHARMACOLOGIE', to: [] },
  // Row 8
  { id: 'informatique', col: 0, row: 8, tier: 'appris', bonus: 10, label: 'INFORMATIQUE', to: ['hacking'] },
  { id: 'hacking', col: 1, row: 8, tier: 'expert', bonus: 15, label: 'HACKING', to: ['cybernetique', 'ia'] },
  { id: 'ia', col: 2, row: 8, tier: 'maitre', bonus: 20, label: 'INTELLIGENCE ARTIFICIELLE', to: [] },
  // Row 9
  { id: 'zero_g', col: 0, row: 9, tier: 'appris', bonus: 10, label: 'ZERO-G', to: ['pilotage'] },
  { id: 'pilotage', col: 1, row: 9, tier: 'expert', bonus: 15, label: 'PILOTAGE', to: ['hyperspace'] },
  // Row 10
  { id: 'mathematique', col: 0, row: 10, tier: 'appris', bonus: 10, label: 'MATHEMATIQUE', to: ['physique'] },
  { id: 'physique', col: 1, row: 10, tier: 'expert', bonus: 15, label: 'PHYSIQUE', to: ['hyperspace'] },
  { id: 'hyperspace', col: 2, row: 10, tier: 'maitre', bonus: 20, label: 'HYPERSPACE', to: [] },
  // Row 11
  { id: 'art', col: 0, row: 11, tier: 'appris', bonus: 10, label: 'ART', to: ['mysticisme'] },
  { id: 'mysticisme', col: 1, row: 11, tier: 'expert', bonus: 15, label: 'MYSTICISME', to: ['xenoesotericisme'] },
  { id: 'xenoesotericisme', col: 2, row: 11, tier: 'maitre', bonus: 20, label: 'XENOESOTERICISME', to: [] },
  // Row 12
  { id: 'archeologie', col: 0, row: 12, tier: 'appris', bonus: 10, label: 'ARCHEOLOGIE', to: ['mysticisme'] },
  // Row 13
  { id: 'theologie', col: 0, row: 13, tier: 'appris', bonus: 10, label: 'THEOLOGIE', to: ['mysticisme'] },
  { id: 'survie', col: 1, row: 13, tier: 'expert', bonus: 15, label: 'SURVIE EN MILIEU SAUVAGE', to: [] },
  // Row 14
  { id: 'entrainement_militaire', col: 0, row: 14, tier: 'appris', bonus: 10, label: 'ENTRAINEMENT MILITAIRE', to: ['explosifs', 'survie', 'armes_feu', 'combat_mains_nues'] },
  { id: 'armes_feu', col: 1, row: 14, tier: 'expert', bonus: 15, label: 'ARMES A FEU', to: ['commandement'] },
  { id: 'commandement', col: 2, row: 14, tier: 'maitre', bonus: 20, label: 'COMMANDEMENT', to: [] },
  // Row 15
  { id: 'culture_bordure', col: 0, row: 15, tier: 'appris', bonus: 10, label: 'CULTURE DE BORDURE', to: ['armes_feu', 'combat_mains_nues'] },
  { id: 'combat_mains_nues', col: 1, row: 15, tier: 'expert', bonus: 15, label: 'COMBAT A MAINS NUES', to: [] },
  // Row 16
  { id: 'athletisme', col: 0, row: 16, tier: 'appris', bonus: 10, label: 'ATHLETISME', to: ['combat_mains_nues'] },
];

const SKILL_BY_ID = new Map<string, SkillDefinition>(
  SKILLS.map((skill) => [skill.id, skill]),
);

const SKILL_PREREQUISITES = new Map<string, string[]>();
for (const skill of SKILLS) {
  if (!SKILL_PREREQUISITES.has(skill.id)) {
    SKILL_PREREQUISITES.set(skill.id, []);
  }
  for (const targetId of skill.to) {
    const existing = SKILL_PREREQUISITES.get(targetId) ?? [];
    existing.push(skill.id);
    SKILL_PREREQUISITES.set(targetId, existing);
  }
}

export function getSkillById(skillId: string): SkillDefinition | undefined {
  return SKILL_BY_ID.get(skillId);
}

export function getSkillPrerequisites(skillId: string): string[] {
  return SKILL_PREREQUISITES.get(skillId) ?? [];
}

export function isSkillUnlocked(skillId: string, selectedSkills: readonly string[]): boolean {
  const skill = SKILL_BY_ID.get(skillId);
  if (!skill) return false;
  if (skill.tier === 'appris') return true;

  const prereqs = getSkillPrerequisites(skillId);
  if (prereqs.length === 0) return true;

  return prereqs.some((prereqId) => selectedSkills.includes(prereqId));
}

export interface SkillQuotaSummary {
  label: string;
  isComplete: boolean;
}

export interface SkillNodeState {
  isSelected: boolean;
  isDefault: boolean;
  isDisabled: boolean;
  reason?: string;
}

function getBonusSkillCounts(
  characterClass: CharacterClassId,
  selectedSkills: readonly string[],
) {
  const defaultSet = new Set(getClassDefaultSkills(characterClass));
  let bonusTrained = 0;
  let bonusExpert = 0;
  let bonusMaster = 0;

  for (const id of selectedSkills) {
    if (defaultSet.has(id)) continue;
    const skill = SKILL_BY_ID.get(id);
    if (!skill) continue;
    if (skill.tier === 'appris') bonusTrained++;
    else if (skill.tier === 'expert') bonusExpert++;
    else if (skill.tier === 'maitre') bonusMaster++;
  }

  return { bonusTrained, bonusExpert, bonusMaster };
}

export function getSkillQuotaSummary(
  characterClass: CharacterClassId | '',
  selectedSkills: readonly string[],
): SkillQuotaSummary {
  if (!characterClass) {
    return {
      label: '[ CHOISIR UNE CLASSE ]',
      isComplete: false,
    };
  }

  const { bonusTrained, bonusExpert, bonusMaster } = getBonusSkillCounts(
    characterClass,
    selectedSkills,
  );

  if (characterClass === 'marine' || characterClass === 'androide') {
    if (bonusExpert > 0) {
      return {
        label: `BONUS: ${bonusExpert}/1 EXPERT`,
        isComplete: bonusExpert >= 1,
      };
    }
    if (bonusTrained > 0) {
      return {
        label: `BONUS: ${bonusTrained}/2 APPRIS`,
        isComplete: bonusTrained >= 2,
      };
    }
    return {
      label: 'BONUS: 0/1 EXPERT OU 0/2 APPRIS',
      isComplete: false,
    };
  }

  if (characterClass === 'equipier') {
    return {
      label: `BONUS: ${bonusTrained}/1 APPRIS · ${bonusExpert}/1 EXPERT`,
      isComplete: bonusTrained >= 1 && bonusExpert >= 1,
    };
  }

  // Scientifique: 1 Appris -> 1 Expert -> 1 Maitre + 1 Appris bonus
  return {
    label: `APPRIS ${bonusTrained}/2 · EXPERT ${bonusExpert}/1 · MAITRE ${bonusMaster}/1`,
    isComplete: bonusTrained >= 2 && bonusExpert >= 1 && bonusMaster >= 1,
  };
}

function canAddSkillForClass(
  skill: SkillDefinition,
  characterClass: CharacterClassId,
  selectedSkills: readonly string[],
): { allowed: boolean; reason?: string } {
  const { bonusTrained, bonusExpert, bonusMaster } = getBonusSkillCounts(
    characterClass,
    selectedSkills,
  );

  if (characterClass === 'marine' || characterClass === 'androide') {
    if (skill.tier === 'maitre') {
      return {
        allowed: false,
        reason: 'Cette classe ne peut pas sélectionner de capacité Maître à la création',
      };
    }
    if (skill.tier === 'expert') {
      if (bonusTrained > 0) {
        return {
          allowed: false,
          reason: 'Bonus déjà utilisé en Appris (1 Expert OU 2 Appris)',
        };
      }
      if (bonusExpert >= 1) {
        return { allowed: false, reason: 'Limite atteinte : 1 Expert maximum' };
      }
      return { allowed: true };
    }
    // appris
    if (bonusExpert > 0) {
      return {
        allowed: false,
        reason: 'Bonus déjà utilisé en Expert (1 Expert OU 2 Appris)',
      };
    }
    if (bonusTrained >= 2) {
      return { allowed: false, reason: 'Limite atteinte : 2 Appris bonus maximum' };
    }
    return { allowed: true };
  }

  if (characterClass === 'equipier') {
    if (skill.tier === 'maitre') {
      return {
        allowed: false,
        reason: 'Cette classe ne peut pas sélectionner de capacité Maître à la création',
      };
    }
    if (skill.tier === 'expert') {
      return bonusExpert < 1
        ? { allowed: true }
        : { allowed: false, reason: 'Limite atteinte : 1 Expert bonus maximum' };
    }
    return bonusTrained < 1
      ? { allowed: true }
      : { allowed: false, reason: 'Limite atteinte : 1 Appris bonus maximum' };
  }

  // Scientifique
  if (skill.tier === 'maitre') {
    return bonusMaster < 1
      ? { allowed: true }
      : { allowed: false, reason: 'Limite atteinte : 1 Maître maximum' };
  }
  if (skill.tier === 'expert') {
    return bonusExpert < 1
      ? { allowed: true }
      : { allowed: false, reason: 'Limite atteinte : 1 Expert maximum' };
  }
  return bonusTrained < 2
    ? { allowed: true }
    : { allowed: false, reason: 'Limite atteinte : 2 Appris maximum' };
}

export function getSkillNodeState(
  skillId: string,
  characterClass: CharacterClassId | '',
  selectedSkills: readonly string[],
): SkillNodeState {
  const skill = SKILL_BY_ID.get(skillId);
  if (!skill) {
    return { isSelected: false, isDefault: false, isDisabled: true };
  }

  const isSelected = selectedSkills.includes(skillId);
  const isDefault =
    characterClass !== '' && getClassDefaultSkills(characterClass).includes(skillId);

  if (isDefault) {
    return {
      isSelected: true,
      isDefault: true,
      isDisabled: true,
      reason: 'Capacité de départ incluse avec votre classe',
    };
  }

  if (isSelected) {
    return { isSelected: true, isDefault: false, isDisabled: false };
  }

  if (!characterClass) {
    return {
      isSelected: false,
      isDefault: false,
      isDisabled: true,
      reason: 'Sélectionnez d’abord une classe (section 3)',
    };
  }

  if (!isSkillUnlocked(skillId, selectedSkills)) {
    const prereqLabels = getSkillPrerequisites(skillId)
      .map((id) => SKILL_BY_ID.get(id)?.label)
      .filter((label): label is string => Boolean(label));
    return {
      isSelected: false,
      isDefault: false,
      isDisabled: true,
      reason:
        prereqLabels.length > 0
          ? `Prérequis requis : ${prereqLabels.join(' ou ')}`
          : 'Prérequis requis',
    };
  }

  const quotaCheck = canAddSkillForClass(skill, characterClass, selectedSkills);
  if (!quotaCheck.allowed) {
    return {
      isSelected: false,
      isDefault: false,
      isDisabled: true,
      reason: quotaCheck.reason,
    };
  }

  return { isSelected: false, isDefault: false, isDisabled: false };
}

export function toggleSkillWithPrerequisites(
  skillId: string,
  selectedSkills: readonly string[],
  characterClass: CharacterClassId | '',
): string[] {
  const state = getSkillNodeState(skillId, characterClass, selectedSkills);
  if (state.isDisabled) {
    return [...selectedSkills];
  }

  if (!state.isSelected) {
    return [...selectedSkills, skillId];
  }

  // Remove the skill, then prune any dependent skills whose prerequisites are no longer met.
  let next = selectedSkills.filter((id) => id !== skillId);
  let changed = true;
  while (changed) {
    changed = false;
    const filtered = next.filter((id) => isSkillUnlocked(id, next));
    if (filtered.length !== next.length) {
      next = filtered;
      changed = true;
    }
  }
  return next;
}

export function rollD10(): number {
  return Math.floor(Math.random() * 10) + 1;
}

export function roll2D10Plus25(): string {
  return String(rollD10() + rollD10() + 25);
}

export function roll2D10Plus10(): string {
  return String(rollD10() + rollD10() + 10);
}

export function roll1D10Plus10(): string {
  return String(rollD10() + 10);
}

export function roll2D10Times10(): string {
  return String((rollD10() + rollD10()) * 10);
}
