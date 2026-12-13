import type { FormEvent } from 'react';
import { rollClassLoadout } from '../data/loadouts';
import {
  applyClassModifierDelta,
  CLASSES,
  getClassDefaultSkills,
  getClassModifiers,
  getSkillQuotaSummary,
  roll1D10Plus10,
  roll2D10Plus10,
  roll2D10Plus25,
  roll2D10Times10,
  STAT_OPTIONS,
  toggleSkillWithPrerequisites,
} from '../data/mothership';
import type { CharacterClassId, CharacterData, StatKey } from '../types/character';
import { SkillTree } from './SkillTree';

interface CharacterFormScreenProps {
  character: CharacterData;
  onChange: (updater: (prev: CharacterData) => CharacterData) => void;
  onReset: () => void;
  onSubmit: () => void;
}

export function CharacterFormScreen({
  character,
  onChange,
  onReset,
  onSubmit,
}: CharacterFormScreenProps) {
  const handleRollStats = () => {
    onChange((prev) => {
      const mods = getClassModifiers(prev.characterClass, prev.classStatChoice);
      return {
        ...prev,
        stats: {
          force: String(Math.max(0, Number(roll2D10Plus25()) + mods.stats.force)),
          vitesse: String(Math.max(0, Number(roll2D10Plus25()) + mods.stats.vitesse)),
          intellect: String(Math.max(0, Number(roll2D10Plus25()) + mods.stats.intellect)),
          combat: String(Math.max(0, Number(roll2D10Plus25()) + mods.stats.combat)),
        },
      };
    });
  };

  const handleRollSaves = () => {
    onChange((prev) => {
      const mods = getClassModifiers(prev.characterClass, prev.classStatChoice);
      return {
        ...prev,
        saves: {
          santeMentale: String(
            Math.max(0, Number(roll2D10Plus10()) + mods.saves.santeMentale),
          ),
          peur: String(Math.max(0, Number(roll2D10Plus10()) + mods.saves.peur)),
          corps: String(Math.max(0, Number(roll2D10Plus10()) + mods.saves.corps)),
        },
      };
    });
  };

  const handleRollHp = () => {
    const hp = roll1D10Plus10();
    onChange((prev) => ({
      ...prev,
      hpCurrent: hp,
      hpMax: hp,
    }));
  };

  const handleRollCredits = () => {
    onChange((prev) => ({
      ...prev,
      credits: roll2D10Times10(),
    }));
  };

  const handleRollLoadout = () => {
    if (!character.characterClass) return;
    const rolled = rollClassLoadout(character.characterClass);
    onChange((prev) => ({
      ...prev,
      equipment: rolled.items,
      armor: rolled.armor,
    }));
  };

  const handleRollAll = () => {
    const hp = roll1D10Plus10();
    const rolledLoadout = character.characterClass
      ? rollClassLoadout(character.characterClass)
      : null;

    onChange((prev) => {
      const mods = getClassModifiers(prev.characterClass, prev.classStatChoice);
      return {
        ...prev,
        stats: {
          force: String(Math.max(0, Number(roll2D10Plus25()) + mods.stats.force)),
          vitesse: String(Math.max(0, Number(roll2D10Plus25()) + mods.stats.vitesse)),
          intellect: String(Math.max(0, Number(roll2D10Plus25()) + mods.stats.intellect)),
          combat: String(Math.max(0, Number(roll2D10Plus25()) + mods.stats.combat)),
        },
        saves: {
          santeMentale: String(
            Math.max(0, Number(roll2D10Plus10()) + mods.saves.santeMentale),
          ),
          peur: String(Math.max(0, Number(roll2D10Plus10()) + mods.saves.peur)),
          corps: String(Math.max(0, Number(roll2D10Plus10()) + mods.saves.corps)),
        },
        hpCurrent: hp,
        hpMax: hp,
        credits: roll2D10Times10(),
        ...(rolledLoadout
          ? { equipment: rolledLoadout.items, armor: rolledLoadout.armor }
          : {}),
      };
    });
  };

  const handleSelectClass = (classId: CharacterClassId) => {
    onChange((prev) => {
      const nextChoiceStat: StatKey | '' = '';
      const adjusted = applyClassModifierDelta(prev, classId, nextChoiceStat);
      return {
        ...prev,
        ...adjusted,
        characterClass: classId,
        classStatChoice: nextChoiceStat,
        selectedSkills: getClassDefaultSkills(classId),
        // Clear previously rolled class loadout when switching to another class
        ...(prev.characterClass && prev.characterClass !== classId
          ? { equipment: '', armor: '' }
          : {}),
      };
    });
  };

  const handleSelectClassStatChoice = (choiceStat: StatKey | '') => {
    onChange((prev) => {
      const adjusted = applyClassModifierDelta(prev, prev.characterClass, choiceStat);
      return {
        ...prev,
        ...adjusted,
        classStatChoice: choiceStat,
      };
    });
  };

  const handleToggleSkill = (skillId: string) => {
    onChange((prev) => ({
      ...prev,
      selectedSkills: toggleSkillWithPrerequisites(
        skillId,
        prev.selectedSkills,
        prev.characterClass,
      ),
    }));
  };

  const skillQuota = getSkillQuotaSummary(
    character.characterClass,
    character.selectedSkills,
  );

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface flex flex-col">
      {/* Top DOS Terminal Status Bar */}
      <header className="w-full bg-surface-container-lowest border-b border-outline px-page-margin py-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-md">
          <span className="font-label text-label-md text-primary uppercase phosphor-glow">
            C:\MOTHERSHIP&gt; FICHE_PERSO.EXE
          </span>
          <span className="font-label text-label-sm text-on-surface-variant hidden sm:inline">
            [MONITEUR P31 // VERT PHOSPHORE]
          </span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            id="btn-roll-all"
            type="button"
            onClick={handleRollAll}
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container border border-outline font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              casino
            </span>
            <span>TIRAGE AUTO</span>
          </button>
          <button
            id="btn-reset"
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center px-gutter-sm py-gutter-xs bg-surface-container-low text-primary border border-outline font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span>[ RÉINITIALISER ]</span>
          </button>
        </div>
      </header>

      {/* Main Character Sheet Form */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto p-page-margin">
        <form
          id="mothership-form"
          onSubmit={handleFormSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"
        >
          {/* ==================== LEFT COLUMN (6 cols) ==================== */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            {/* Masthead: MOTHERSHIP + Nom du Joueur */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-end border-b border-outline pb-gutter-sm">
              <div className="sm:col-span-7 flex items-baseline gap-gutter-sm">
                <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-primary uppercase phosphor-glow leading-none">
                  MOTHERSHIP
                </h1>
              </div>
              <div className="sm:col-span-5">
                <label className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center bg-surface-container-lowest border border-outline px-gutter-sm py-gutter-xs gap-gutter-xs focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
                    <span aria-hidden="true" className="font-label text-label-md text-primary">
                      &gt;
                    </span>
                    <input
                      id="player-name"
                      type="text"
                      value={character.playerName}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, playerName: e.target.value }))
                      }
                      placeholder="NOM DU JOUEUR_"
                      className="w-full bg-transparent text-on-surface placeholder:text-on-surface-variant border-0 p-0 font-body text-body-md focus:outline-none focus:ring-0"
                    />
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant text-right">
                    Nom du Joueur
                  </span>
                </label>
              </div>
            </div>

            {/* Top Grid: DETAILS PERSONNELS (Left) + 1. STATS & 2. SAUVEGARDES (Right) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-stretch">
              {/* DETAILS PERSONNELS */}
              <section className="md:col-span-5 bg-surface-container-low border border-outline flex flex-col">
                <header className="bg-primary text-on-primary px-gutter-sm py-gutter-xs flex items-center justify-between">
                  <h2 className="font-title text-title-md uppercase">DÉTAILS PERSONNELS</h2>
                  <span className="font-label text-label-sm">▼</span>
                </header>
                <div className="p-gutter-sm flex-1 flex flex-col gap-gutter-sm">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-primary">Nom</span>
                    <input
                      id="char-name"
                      type="text"
                      value={character.name}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="EX: KANE, A."
                      className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline px-gutter-sm py-gutter-xs font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-primary">Rang / Titre</span>
                    <input
                      id="char-rank"
                      type="text"
                      value={character.rank}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, rank: e.target.value }))
                      }
                      placeholder="EX: OFFICIER MÉDICAL"
                      className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline px-gutter-sm py-gutter-xs font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs flex-1">
                    <span className="font-label text-label-md text-primary">Notes</span>
                    <textarea
                      id="char-notes"
                      rows={5}
                      value={character.notes}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder="HISTORIQUE / SIGNES PARTICULIERS..."
                      className="w-full flex-1 min-h-[110px] bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline px-gutter-sm py-gutter-xs font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                    />
                  </label>
                </div>
              </section>

              {/* 1. STATS & 2. SAUVEGARDES */}
              <div className="md:col-span-7 flex flex-col gap-gutter-md justify-between">
                {/* 1. LANCE 2D10+25 PAR STAT */}
                <section className="bg-surface-container-low border border-outline p-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-xs mb-gutter-sm border-b border-outline-variant pb-gutter-xs">
                    <h2 className="font-headline text-headline-md text-primary uppercase">
                      → 1. LANCE 2D10+25 PAR STAT
                    </h2>
                    <button
                      id="btn-roll-stats"
                      type="button"
                      onClick={handleRollStats}
                      aria-label="Lancer 2D10+25 pour les stats"
                      className="px-gutter-xs py-gutter-xs bg-surface-container text-primary border border-outline font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
                    >
                      [2D10+25]
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-gutter-sm">
                    <label className="flex flex-col items-center gap-gutter-xs">
                      <input
                        id="stat-force"
                        type="number"
                        min={0}
                        max={99}
                        value={character.stats.force}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            stats: { ...prev.stats, force: e.target.value },
                          }))
                        }
                        placeholder="--"
                        className="w-14 h-14 rounded-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline text-center font-headline text-headline-lg tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary p-0"
                      />
                      <span className="font-label text-label-sm text-primary uppercase text-center">
                        FORCE
                      </span>
                    </label>
                    <label className="flex flex-col items-center gap-gutter-xs">
                      <input
                        id="stat-vitesse"
                        type="number"
                        min={0}
                        max={99}
                        value={character.stats.vitesse}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            stats: { ...prev.stats, vitesse: e.target.value },
                          }))
                        }
                        placeholder="--"
                        className="w-14 h-14 rounded-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline text-center font-headline text-headline-lg tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary p-0"
                      />
                      <span className="font-label text-label-sm text-primary uppercase text-center">
                        VITESSE
                      </span>
                    </label>
                    <label className="flex flex-col items-center gap-gutter-xs">
                      <input
                        id="stat-intellect"
                        type="number"
                        min={0}
                        max={99}
                        value={character.stats.intellect}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            stats: { ...prev.stats, intellect: e.target.value },
                          }))
                        }
                        placeholder="--"
                        className="w-14 h-14 rounded-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline text-center font-headline text-headline-lg tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary p-0"
                      />
                      <span className="font-label text-label-sm text-primary uppercase text-center">
                        INTELLECT
                      </span>
                    </label>
                    <label className="flex flex-col items-center gap-gutter-xs">
                      <input
                        id="stat-combat"
                        type="number"
                        min={0}
                        max={99}
                        value={character.stats.combat}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            stats: { ...prev.stats, combat: e.target.value },
                          }))
                        }
                        placeholder="--"
                        className="w-14 h-14 rounded-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline text-center font-headline text-headline-lg tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary p-0"
                      />
                      <span className="font-label text-label-sm text-primary uppercase text-center">
                        COMBAT
                      </span>
                    </label>
                  </div>
                </section>

                {/* 2. ET 2D10+10 PAR SAUVEGARDE */}
                <section className="bg-surface-container-low border border-outline p-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-xs mb-gutter-sm border-b border-outline-variant pb-gutter-xs">
                    <h2 className="font-headline text-headline-md text-primary uppercase">
                      → 2. ET 2D10+10 PAR SAUVEGARDE
                    </h2>
                    <button
                      id="btn-roll-saves"
                      type="button"
                      onClick={handleRollSaves}
                      aria-label="Lancer 2D10+10 pour les sauvegardes"
                      className="px-gutter-xs py-gutter-xs bg-surface-container text-primary border border-outline font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
                    >
                      [2D10+10]
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-gutter-sm">
                    <label className="flex flex-col items-center gap-gutter-xs">
                      <input
                        id="save-sm"
                        type="number"
                        min={0}
                        max={99}
                        value={character.saves.santeMentale}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            saves: { ...prev.saves, santeMentale: e.target.value },
                          }))
                        }
                        placeholder="--"
                        className="w-14 h-14 rounded-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline text-center font-headline text-headline-lg tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary p-0"
                      />
                      <span className="font-label text-label-sm text-primary uppercase text-center leading-tight">
                        SANTE
                        <br />
                        MENTALE
                      </span>
                    </label>
                    <label className="flex flex-col items-center gap-gutter-xs">
                      <input
                        id="save-peur"
                        type="number"
                        min={0}
                        max={99}
                        value={character.saves.peur}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            saves: { ...prev.saves, peur: e.target.value },
                          }))
                        }
                        placeholder="--"
                        className="w-14 h-14 rounded-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline text-center font-headline text-headline-lg tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary p-0"
                      />
                      <span className="font-label text-label-sm text-primary uppercase text-center">
                        PEUR
                      </span>
                    </label>
                    <label className="flex flex-col items-center gap-gutter-xs">
                      <input
                        id="save-corps"
                        type="number"
                        min={0}
                        max={99}
                        value={character.saves.corps}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            saves: { ...prev.saves, corps: e.target.value },
                          }))
                        }
                        placeholder="--"
                        className="w-14 h-14 rounded-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline text-center font-headline text-headline-lg tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary p-0"
                      />
                      <span className="font-label text-label-sm text-primary uppercase text-center">
                        CORPS
                      </span>
                    </label>
                  </div>
                </section>
              </div>
            </div>

            {/* 3. CHOIX DE CLASSE */}
            <section className="bg-surface-container-low border border-outline p-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary uppercase mb-gutter-sm border-b border-outline-variant pb-gutter-xs">
                3. CHOIX DE CLASSE.{' '}
                <span className="text-on-surface">Ajuste tes STATS &amp; SAUVEGARDES.</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                {CLASSES.map((cls) => {
                  const isSelected = character.characterClass === cls.id;
                  return (
                    <label
                      key={cls.id}
                      data-class={cls.id}
                      className={`class-card cursor-pointer flex flex-col border bg-surface-container-lowest hover:border-primary transition-colors duration-state-change ${
                        isSelected ? 'border-primary ring-1 ring-primary' : 'border-outline'
                      }`}
                    >
                      <input
                        type="radio"
                        name="char_class"
                        value={cls.id}
                        checked={isSelected}
                        onChange={() => handleSelectClass(cls.id)}
                        className="sr-only"
                      />
                      <div
                        className={`class-header px-gutter-xs py-gutter-xs flex items-center justify-between border-b border-outline ${
                          isSelected
                            ? 'bg-primary text-on-primary'
                            : 'bg-primary-container text-on-primary-container'
                        }`}
                      >
                        <span className="font-label text-label-md uppercase">{cls.label}</span>
                        <span className="class-indicator font-label text-label-sm">
                          {isSelected ? '[X]' : '[ ]'}
                        </span>
                      </div>
                      <ul className="p-gutter-xs flex flex-col gap-gutter-xs font-label text-label-sm text-on-surface">
                        {cls.modifiers.map((mod) => (
                          <li
                            key={mod}
                            className="bg-surface-container px-gutter-xs py-gutter-xs border border-outline-variant"
                          >
                            {mod}
                          </li>
                        ))}
                      </ul>
                    </label>
                  );
                })}
              </div>

              {(character.characterClass === 'androide' ||
                character.characterClass === 'scientifique') && (
                <div className="mt-gutter-sm pt-gutter-sm border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                  <label
                    htmlFor="class-stat-choice"
                    className="font-label text-label-sm text-primary uppercase"
                  >
                    {character.characterClass === 'androide'
                      ? '→ MODIFICATEUR ANDROIDE (-10 SUR 1 STAT) :'
                      : '→ MODIFICATEUR SCIENTIFIQUE (+5 À 1 STAT) :'}
                  </label>
                  <select
                    id="class-stat-choice"
                    value={character.classStatChoice}
                    onChange={(e) =>
                      handleSelectClassStatChoice(e.target.value as StatKey | '')
                    }
                    className="bg-surface-container-lowest text-primary border border-primary px-gutter-sm py-gutter-xs font-label text-label-sm uppercase focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                  >
                    <option value="">-- CHOISIR UNE STAT --</option>
                    {STAT_OPTIONS.map((stat) => (
                      <option key={stat.key} value={stat.key}>
                        {stat.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </section>

            {/* 4. SANTE PHYSIQUE & 5. STRESS */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
              {/* 4. SANTE PHYSIQUE */}
              <section className="md:col-span-8 bg-surface-container-low border border-outline p-gutter-sm flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
                  <h2 className="font-headline text-headline-md text-primary uppercase">
                    4. 1D10+10 POUR SANTE PHYSIQUE
                  </h2>
                  <button
                    id="btn-roll-hp"
                    type="button"
                    onClick={handleRollHp}
                    aria-label="Lancer 1D10+10 pour la santé"
                    className="px-gutter-xs py-gutter-xs bg-surface-container text-primary border border-outline font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
                  >
                    [1D10+10]
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm items-center">
                  <div className="sm:col-span-8 grid grid-cols-2 gap-gutter-md">
                    {/* SANTE */}
                    <div className="flex flex-col items-center gap-gutter-xs">
                      <span className="font-label text-label-md text-primary uppercase">SANTE</span>
                      <div className="flex items-center border-2 border-outline bg-surface-container-lowest w-full">
                        <input
                          id="hp-current"
                          type="number"
                          value={character.hpCurrent}
                          onChange={(e) =>
                            onChange((prev) => ({ ...prev, hpCurrent: e.target.value }))
                          }
                          placeholder="--"
                          aria-label="Santé actuelle"
                          className="w-1/2 bg-transparent text-primary placeholder:text-on-surface-variant text-center font-headline text-headline-md tabular-nums border-0 py-gutter-xs focus:outline-none focus:ring-0"
                        />
                        <span className="text-outline font-headline text-headline-md">/</span>
                        <input
                          id="hp-max"
                          type="number"
                          value={character.hpMax}
                          onChange={(e) =>
                            onChange((prev) => ({ ...prev, hpMax: e.target.value }))
                          }
                          placeholder="--"
                          aria-label="Santé maximum"
                          className="w-1/2 bg-transparent text-primary placeholder:text-on-surface-variant text-center font-headline text-headline-md tabular-nums border-0 py-gutter-xs focus:outline-none focus:ring-0"
                        />
                      </div>
                      <div className="flex justify-between gap-gutter-xs w-full font-label text-label-sm text-on-surface-variant">
                        <span>Actuelle</span>
                        <span>Maximum</span>
                      </div>
                    </div>
                    {/* BLESSURES */}
                    <div className="flex flex-col items-center gap-gutter-xs">
                      <span className="font-label text-label-md text-primary uppercase">
                        BLESSURES
                      </span>
                      <div className="flex items-center border-2 border-outline bg-surface-container-lowest w-full">
                        <input
                          id="wounds-current"
                          type="number"
                          value={character.woundsCurrent}
                          onChange={(e) =>
                            onChange((prev) => ({ ...prev, woundsCurrent: e.target.value }))
                          }
                          aria-label="Blessures actuelles"
                          className="w-1/2 bg-transparent text-primary text-center font-headline text-headline-md tabular-nums border-0 py-gutter-xs focus:outline-none focus:ring-0"
                        />
                        <span className="text-outline font-headline text-headline-md">/</span>
                        <input
                          id="wounds-max"
                          type="number"
                          value={character.woundsMax}
                          onChange={(e) =>
                            onChange((prev) => ({ ...prev, woundsMax: e.target.value }))
                          }
                          aria-label="Blessures maximum"
                          className="w-1/2 bg-transparent text-primary text-center font-headline text-headline-md tabular-nums border-0 py-gutter-xs focus:outline-none focus:ring-0"
                        />
                      </div>
                      <div className="flex justify-between gap-gutter-xs w-full font-label text-label-sm text-on-surface-variant">
                        <span>Actuelles</span>
                        <span>Maximum</span>
                      </div>
                    </div>
                  </div>
                  <p className="sm:col-span-4 font-body text-body-sm text-on-surface-variant leading-snug">
                    Débuter à santé maximale sans blessure. Lorsque votre santé tombe sous zéro,
                    vous souffrez d&apos;une blessure. Remettez votre santé à son maximum, en
                    reportant les dégâts additionnels.
                  </p>
                </div>
              </section>

              {/* 5. STRESS */}
              <section className="md:col-span-4 bg-surface-container-low border border-outline p-gutter-sm flex flex-col justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-primary uppercase border-b border-outline-variant pb-gutter-xs">
                  → 5. STRESS
                </h2>
                <div className="flex flex-col items-center gap-gutter-xs">
                  <span className="font-label text-label-md text-primary uppercase">STRESS</span>
                  <div className="flex items-center border-2 border-outline bg-surface-container-lowest w-full">
                    <input
                      id="stress-current"
                      type="number"
                      value={character.stressCurrent}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, stressCurrent: e.target.value }))
                      }
                      aria-label="Stress actuel"
                      className="w-1/2 bg-transparent text-primary text-center font-headline text-headline-md tabular-nums border-0 py-gutter-xs focus:outline-none focus:ring-0"
                    />
                    <span className="text-outline font-headline text-headline-md">/</span>
                    <input
                      id="stress-min"
                      type="number"
                      value={character.stressMin}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, stressMin: e.target.value }))
                      }
                      aria-label="Stress minimum"
                      className="w-1/2 bg-transparent text-primary text-center font-headline text-headline-md tabular-nums border-0 py-gutter-xs focus:outline-none focus:ring-0"
                    />
                  </div>
                  <div className="flex justify-between w-full font-label text-label-sm text-on-surface-variant px-gutter-xs">
                    <span>Actuel</span>
                    <span>Minimum</span>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Débute à 2
                  </span>
                </div>
              </section>
            </div>

            {/* 6. TA REPONSE DE CLASSE FACE AU TRAUMA */}
            <section className="bg-surface-container-low border border-outline p-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary uppercase mb-gutter-sm border-b border-outline-variant pb-gutter-xs">
                6. TA REPONSE DE CLASSE FACE AU TRAUMA
              </h2>
              <div className="flex flex-col gap-gutter-xs">
                {CLASSES.map((cls) => {
                  const isMatch = character.characterClass === cls.id;
                  return (
                    <div
                      key={cls.id}
                      data-trauma={cls.id}
                      className={`trauma-row flex items-center gap-gutter-sm border px-gutter-sm py-gutter-xs ${
                        isMatch
                          ? 'border-primary bg-surface-container-high'
                          : 'border-outline-variant bg-surface-container-lowest'
                      }`}
                    >
                      <span className="trauma-badge font-label text-label-sm text-primary w-24 shrink-0 uppercase">
                        {isMatch ? '[X]' : '[ ]'} {cls.traumaBadgeLabel}
                      </span>
                      <span className="font-body text-body-sm text-on-surface">
                        {cls.traumaResponse}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 8. DETERMINE TON EQUIPEMENT, BRELOQUE & PATCH */}
            <section className="bg-surface-container-low border border-outline p-gutter-sm flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
                <h2 className="font-headline text-headline-md text-primary uppercase">
                  → 8. DETERMINE TON EQUIPEMENT, BRELOQUE &amp; PATCH.
                </h2>
                <button
                  id="btn-roll-loadout"
                  type="button"
                  disabled={!character.characterClass}
                  onClick={handleRollLoadout}
                  title={
                    character.characterClass
                      ? 'Tirer un équipement de départ (1D10 selon la classe)'
                      : 'Sélectionnez une classe en section 3 pour tirer votre équipement'
                  }
                  className="inline-flex items-center gap-gutter-xs px-gutter-xs py-gutter-xs bg-primary-container text-on-primary-container border border-outline font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                    casino
                  </span>
                  <span>[1D10 ÉQUIPEMENT]</span>
                </button>
              </div>
              <div
                id="equipment-notes"
                aria-label="Équipement tiré au sort"
                className="w-full min-h-[84px] bg-surface-container-lowest border border-outline px-gutter-sm py-gutter-xs font-body text-body-sm flex items-center"
              >
                {character.equipment ? (
                  <p className="text-on-surface leading-relaxed">{character.equipment}</p>
                ) : (
                  <p className="text-on-surface-variant">
                    {character.characterClass
                      ? 'CLIQUEZ SUR [1D10 ÉQUIPEMENT] POUR TIRER VOTRE DOTATION DE CLASSE...'
                      : 'SÉLECTIONNEZ D\u2019ABORD UNE CLASSE (SECTION 3) POUR TIRER VOTRE ÉQUIPEMENT...'}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-end justify-between gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs w-44">
                  <span className="font-label text-label-md text-primary uppercase">ARMURE</span>
                  <input
                    id="char-armor"
                    type="text"
                    readOnly
                    value={character.armor}
                    placeholder="--"
                    className="w-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline px-gutter-sm py-gutter-xs font-headline text-headline-md text-center focus:outline-none cursor-default"
                  />
                </label>
                <div className="flex items-end gap-gutter-xs">
                  <label className="flex flex-col gap-gutter-xs w-44">
                    <span className="font-label text-label-sm text-primary uppercase">
                      CREDITS (2D10x10)
                    </span>
                    <input
                      id="char-credits"
                      type="number"
                      value={character.credits}
                      onChange={(e) =>
                        onChange((prev) => ({ ...prev, credits: e.target.value }))
                      }
                      placeholder="0"
                      className="w-full bg-surface-container-lowest text-primary placeholder:text-on-surface-variant border-2 border-outline px-gutter-sm py-gutter-xs font-headline text-headline-md text-center tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </label>
                  <button
                    id="btn-roll-credits"
                    type="button"
                    onClick={handleRollCredits}
                    aria-label="Lancer 2D10x10 pour les crédits"
                    className="px-gutter-sm py-gutter-sm bg-primary-container text-on-primary-container border border-outline font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
                  >
                    [2D10x10]
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* ==================== RIGHT COLUMN (6 cols) ==================== */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            {/* 7. CHOISIS TES CAPACITES DE CLASSE ET BONUS */}
            <section className="bg-surface-container-low border border-outline p-gutter-sm flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-xs border-b border-outline-variant pb-gutter-xs">
                <h2 className="font-headline text-headline-md text-primary uppercase">
                  → 7. CHOISIS TES CAPACITES DE CLASSE ET BONUS
                </h2>
                <span
                  id="skill-quota-badge"
                  className={`px-gutter-xs py-gutter-xs border font-label text-label-sm uppercase tabular-nums ${
                    skillQuota.isComplete
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container text-primary border-outline'
                  }`}
                >
                  {skillQuota.label}
                </span>
              </div>

              {/* Class Skill Bonuses Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs">
                {CLASSES.map((cls) => {
                  const isMatch = character.characterClass === cls.id;
                  return (
                    <div
                      key={cls.id}
                      data-skill-class={cls.id}
                      className={`skill-class-box border bg-surface-container-lowest p-gutter-xs ${
                        isMatch ? 'border-primary ring-1 ring-primary' : 'border-outline'
                      }`}
                    >
                      <div className="bg-primary-container text-on-primary-container px-gutter-xs py-gutter-xs font-label text-label-sm uppercase mb-gutter-xs">
                        {cls.label}
                      </div>
                      <p className="font-body text-body-sm text-on-surface leading-tight">
                        {cls.startingSkillsText}
                        <br />
                        <strong className="text-primary">{cls.bonusSkillsText}</strong>
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Skill Tree Column Headers */}
              <div className="grid grid-cols-3 gap-gutter-sm border-b border-outline pb-gutter-xs">
                <div>
                  <div className="font-title text-title-md text-primary uppercase">APPRIS</div>
                  <div className="font-label text-label-sm text-on-surface-variant">
                    (+10 BONUS)
                  </div>
                </div>
                <div>
                  <div className="font-title text-title-md text-primary uppercase">EXPERT</div>
                  <div className="font-label text-label-sm text-on-surface-variant">
                    (+15 BONUS)
                  </div>
                </div>
                <div>
                  <div className="font-title text-title-md text-primary uppercase">MAITRE</div>
                  <div className="font-label text-label-sm text-on-surface-variant">
                    (+20 BONUS)
                  </div>
                </div>
              </div>

              {/* Interactive Skill Tree Grid + SVG Connectors */}
              <SkillTree
                characterClass={character.characterClass}
                selectedSkills={character.selectedSkills}
                onToggleSkill={handleToggleSkill}
              />
            </section>

            {/* ENTRAINEMENT & AFFLICTIONS */}
            <section className="bg-surface-container-low border border-outline p-gutter-sm flex flex-col gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-primary uppercase">
                  ENTRAINEMENT
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <input
                    id="training-1"
                    type="text"
                    value={character.trainingSkill}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, trainingSkill: e.target.value }))
                    }
                    placeholder="COMPÉTENCE EN COURS..."
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline px-gutter-sm py-gutter-xs font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  <input
                    id="training-2"
                    type="text"
                    value={character.trainingProgress}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, trainingProgress: e.target.value }))
                    }
                    placeholder="PROGRESSION / DURÉE..."
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline px-gutter-sm py-gutter-xs font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-primary uppercase">AFFLICTIONS</span>
                <textarea
                  id="afflictions"
                  rows={2}
                  value={character.afflictions}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, afflictions: e.target.value }))
                  }
                  placeholder="AUCUNE AFFLICTION ENREGISTRÉE..."
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant border border-outline px-gutter-sm py-gutter-xs font-body text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </section>

            {/* Submission Action Bar */}
            <section className="bg-surface-container-low border border-outline p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface-variant">
                C:\MOTHERSHIP&gt; PRÊT POUR ENREGISTREMENT_
              </span>
              <button
                id="btn-submit-sheet"
                type="submit"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_box
                </span>
                <span>[ VALIDER LA FICHE ]</span>
              </button>
            </section>
          </div>
        </form>
      </main>
    </div>
  );
}
