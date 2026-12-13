import { useState } from 'react';
import { CLASSES, getSkillById } from '../data/mothership';
import type { CharacterData } from '../types/character';
import { downloadCharacterSheetPdf } from '../utils/pdf';

interface ConfirmationScreenProps {
  character: CharacterData;
  dossierId: string;
  onEdit: () => void;
  onNewSheet: () => void;
}

function formatNum(value: string): string {
  const trimmed = value.trim();
  return trimmed ? trimmed : '--';
}

export function ConfirmationScreen({
  character,
  dossierId,
  onEdit,
  onNewSheet,
}: ConfirmationScreenProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const selectedClass = CLASSES.find((cls) => cls.id === character.characterClass);

  const nameAndRank = [character.name.trim(), character.rank.trim()]
    .filter(Boolean)
    .join(' — ');

  const classLabel = selectedClass ? selectedClass.label : 'CLASSE NON DÉFINIE';
  const playerLabel = character.playerName.trim()
    ? `${classLabel} (OPÉRATEUR: ${character.playerName.trim()})`
    : classLabel;

  const selectedSkillsSummary = character.selectedSkills
    .map((id) => getSkillById(id))
    .filter((skill): skill is NonNullable<typeof skill> => Boolean(skill))
    .map((skill) => `${skill.label} (+${skill.bonus})`)
    .join(', ');

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    setDownloadError(null);
    try {
      await downloadCharacterSheetPdf(character);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'Erreur lors de la génération du PDF.',
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface flex flex-col">
      {/* Top DOS Terminal Status Bar */}
      <header className="w-full bg-surface-container-lowest border-b border-outline px-page-margin py-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-md">
          <span className="font-label text-label-md text-primary uppercase phosphor-glow">
            C:\MOTHERSHIP&gt; ENREGISTREMENT_OK.EXE
          </span>
          <span className="font-label text-label-sm text-on-surface-variant hidden sm:inline">
            [MONITEUR P31 // VERT PHOSPHORE]
          </span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-primary uppercase">
            STATUT: [200 OK]
          </span>
        </div>
      </header>

      {/* Centered DOS Confirmation Dialog */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto p-page-margin flex items-center justify-center">
        <article className="w-full max-w-2xl bg-surface-container-low border-2 border-primary">
          {/* Header */}
          <header className="bg-primary text-on-primary px-gutter-md py-gutter-sm flex items-center justify-between">
            <h2 className="font-title text-title-md uppercase">
              MOTHERSHIP // CONFIRMATION D&apos;ENREGISTREMENT
            </h2>
            <span className="font-label text-label-sm">[SYS.OK]</span>
          </header>

          {/* Body */}
          <div className="p-gutter-xl flex flex-col gap-gutter-lg">
            {/* Status Banner */}
            <div className="flex items-start gap-gutter-md border border-outline bg-surface-container-lowest p-gutter-md">
              <div className="w-12 h-12 shrink-0 bg-primary text-on-primary flex items-center justify-center border border-primary">
                <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                  check_box
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-display text-display-lg-mobile text-primary uppercase phosphor-glow leading-none">
                  FICHE D&apos;ÉQUIPAGE VALIDÉE
                </h1>
                <p className="font-body text-body-md text-on-surface text-pretty">
                  Le dossier du membre d&apos;équipage a été compilé et archivé dans la mémoire
                  centrale du vaisseau.
                </p>
              </div>
            </div>

            {/* Character Summary Readout */}
            <section className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
                <h3 className="font-headline text-headline-md text-primary uppercase">
                  &gt; RÉSUMÉ DU DOSSIER ARCHIVÉ
                </h3>
                <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                  ID: {dossierId}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm bg-surface-container-lowest border border-outline p-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    NOM / RANG
                  </span>
                  <span className="font-title text-title-md text-primary uppercase">
                    {nameAndRank || 'NON RENSEIGNÉ'}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    CLASSE &amp; JOUEUR
                  </span>
                  <span className="font-title text-title-md text-primary uppercase">
                    {playerLabel}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    STATS PRINCIPALES
                  </span>
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    FOR {formatNum(character.stats.force)} | VIT{' '}
                    {formatNum(character.stats.vitesse)} | INT{' '}
                    {formatNum(character.stats.intellect)} | CMB{' '}
                    {formatNum(character.stats.combat)}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    SAUVEGARDES
                  </span>
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    S.M. {formatNum(character.saves.santeMentale)} | PEUR{' '}
                    {formatNum(character.saves.peur)} | CORPS{' '}
                    {formatNum(character.saves.corps)}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    ÉTAT PHYSIQUE &amp; STRESS
                  </span>
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    SANTÉ {formatNum(character.hpCurrent)}/{formatNum(character.hpMax)} | BLESSURES{' '}
                    {formatNum(character.woundsCurrent)}/{formatNum(character.woundsMax)} | STRESS{' '}
                    {formatNum(character.stressCurrent)}/{formatNum(character.stressMin)}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    DOTATION
                  </span>
                  <span className="font-body text-body-md text-on-surface tabular-nums">
                    ARMURE {character.armor.trim() || '--'} | CRÉDITS{' '}
                    {formatNum(character.credits)}
                  </span>
                </div>
                <div className="sm:col-span-2 flex flex-col gap-gutter-xs border-t border-outline-variant pt-gutter-sm">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">
                    CAPACITÉS SÉLECTIONNÉES
                  </span>
                  <span className="font-body text-body-sm text-on-surface">
                    {selectedSkillsSummary || 'AUCUNE CAPACITÉ SÉLECTIONNÉE'}
                  </span>
                </div>
              </div>
            </section>

            {/* Primary PDF Download Action */}
            <div className="flex flex-col gap-gutter-xs">
              <button
                id="btn-download-pdf"
                type="button"
                disabled={isDownloading}
                onClick={handleDownloadPdf}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60 disabled:cursor-wait transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  download
                </span>
                <span>
                  {isDownloading
                    ? '[ GÉNÉRATION DU PDF EN COURS... ]'
                    : '[ TÉLÉCHARGER LA FICHE PDF ]'}
                </span>
              </button>
              {downloadError && (
                <p role="alert" className="font-body text-body-sm text-error">
                  ERREUR: {downloadError}
                </p>
              )}
            </div>

            {/* Terminal Prompt & Secondary Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-md">
              <span className="font-body text-body-sm text-on-surface-variant">
                C:\MOTHERSHIP&gt; EN ATTENTE DE COMMANDE_
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button
                  id="btn-edit-sheet"
                  type="button"
                  onClick={onEdit}
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-surface-container-low text-primary border border-outline font-label text-label-md uppercase tracking-wider hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span>[ MODIFIER LA FICHE ]</span>
                </button>
                <button
                  id="btn-new-sheet"
                  type="button"
                  onClick={onNewSheet}
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-primary-container text-on-primary-container border border-outline font-label text-label-md uppercase tracking-wider hover:bg-primary hover:text-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span>[ NOUVELLE FICHE ]</span>
                </button>
              </div>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
