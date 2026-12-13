import { PDFDocument, PDFName, rgb, StandardFonts } from 'pdf-lib';
import sheetPdfUrl from '../../assets/Mothership-Character-Sheet-fr.pdf?url';
import type { CharacterClassId, CharacterData } from '../types/character';

/**
 * Mapping between our internal skill IDs and the AcroForm checkbox names
 * in assets/Mothership-Character-Sheet-fr.pdf.
 */
const SKILL_ID_TO_PDF_FIELD: Record<string, string> = {
  linguistique: 'Linguistics',
  psychologie: 'Psychology',
  sophontologie: 'Sophontology',
  zoologie: 'Zoology',
  pathologie: 'Pathology',
  exobiologie: 'Exobiology',
  medecine_terrain: 'Field Medicine',
  chirurgie: 'Surgery',
  botanique: 'Botany',
  ecologie: 'Ecology',
  planetologie: 'Planetology',
  geologie: 'Geology',
  minage_spatial: 'Asteroid Mining',
  robotique: 'Robotics',
  equipement_industriel: 'Industrial Equipment',
  reparation_mecanique: 'Mechanical Repair',
  ingenierie: 'Engineering',
  reparations_fortune: 'Jury-Rigging',
  explosifs: 'Explosives',
  cybernetique: 'Cybernetics',
  chimie: 'Chemistry',
  pharmacologie: 'Pharmacology',
  informatique: 'Computers',
  hacking: 'Hacking',
  ia: 'Artificial Intelligence',
  zero_g: 'Zero-G',
  pilotage: 'Piloting',
  mathematique: 'Mathematics',
  physique: 'Physics',
  hyperspace: 'Hyperspace',
  art: 'Art',
  mysticisme: 'Mysticism',
  xenoesotericisme: 'Xenoesotericism',
  archeologie: 'Archaeology',
  theologie: 'Theology',
  survie: 'Wilderness Survival',
  entrainement_militaire: 'Military Training',
  armes_feu: 'Firearms',
  commandement: 'Command',
  culture_bordure: 'Rimwise',
  combat_mains_nues: 'Hand-to-Hand Combat',
  athletisme: 'Athletics',
};

/**
 * All three class-linked multi-widget checkbox fields ("Class", "Trauma Response",
 * "Class Skills") in Mothership-Character-Sheet-fr.pdf use the same export values:
 * Marine = /3, Androïde = /2, Scientifique = /1, Équipier = /0.
 */
const CLASS_TO_PDF_EXPORT_VALUE: Record<CharacterClassId, string> = {
  marine: '3',
  androide: '2',
  scientifique: '1',
  equipier: '0',
};

/**
 * Normalizes text so it encodes cleanly in PDF WinAnsi (which natively supports
 * all standard French diacritics like é, è, ê, à, ç, î, ô, ù, œ).
 */
function sanitizeForWinAnsi(value: string): string {
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00A0/g, ' ');
}

function setTextFieldSafe(
  form: ReturnType<PDFDocument['getForm']>,
  fieldName: string,
  value: string,
): void {
  const trimmed = value.trim();
  if (!trimmed) return;
  try {
    const field = form.getTextField(fieldName);
    field.setText(sanitizeForWinAnsi(trimmed));
  } catch {
    // Field not present in template; skip safely
  }
}

function drawCheckedDot(
  page: ReturnType<PDFDocument['getPage']>,
  rect: { x: number; y: number; width: number; height: number },
): void {
  const cx = rect.x + rect.width / 2;
  const cy = rect.y + rect.height / 2;
  const radius = Math.min(rect.width, rect.height) * 0.45;
  page.drawCircle({
    x: cx,
    y: cy,
    size: radius,
    color: rgb(0.08, 0.08, 0.08),
  });
}

function setMultiWidgetClassCheckbox(
  form: ReturnType<PDFDocument['getForm']>,
  page: ReturnType<PDFDocument['getPage']>,
  fieldName: string,
  exportValue: string,
): void {
  try {
    const checkBox = form.getCheckBox(fieldName);
    const targetName = PDFName.of(exportValue);
    const offName = PDFName.of('Off');

    checkBox.acroField.dict.set(PDFName.of('V'), targetName);
    for (const widget of checkBox.acroField.getWidgets()) {
      const onValue = widget.getOnValue();
      const isMatch = onValue === targetName;
      widget.setAppearanceState(isMatch ? targetName : offName);
      if (isMatch) {
        drawCheckedDot(page, widget.getRectangle());
      }
    }
  } catch {
    // Field not present in template; skip safely
  }
}

export async function generateCharacterSheetPdf(
  character: CharacterData,
): Promise<Uint8Array> {
  const response = await fetch(sheetPdfUrl);
  if (!response.ok) {
    throw new Error('Impossible de charger le modèle PDF de la fiche Mothership.');
  }

  const templateBytes = await response.arrayBuffer();
  const pdfDoc = await PDFDocument.load(templateBytes);
  const page = pdfDoc.getPage(0);
  const form = pdfDoc.getForm();
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Header & Personal Details
  setTextFieldSafe(form, 'Player Name', character.playerName);
  setTextFieldSafe(form, 'Character Name', character.name);
  setTextFieldSafe(form, 'Title', character.rank);
  setTextFieldSafe(form, 'Personal Notes', character.notes);

  // 1. Stats
  setTextFieldSafe(form, 'Strength', character.stats.force);
  setTextFieldSafe(form, 'Speed', character.stats.vitesse);
  setTextFieldSafe(form, 'Intellect', character.stats.intellect);
  setTextFieldSafe(form, 'Combat', character.stats.combat);

  // 2. Saves
  setTextFieldSafe(form, 'Sanity', character.saves.santeMentale);
  setTextFieldSafe(form, 'Fear', character.saves.peur);
  setTextFieldSafe(form, 'Body', character.saves.corps);

  // 4. Health & Wounds
  setTextFieldSafe(form, 'Health Current', character.hpCurrent);
  setTextFieldSafe(form, 'Health Maximum', character.hpMax);
  setTextFieldSafe(form, 'Wounds Current', character.woundsCurrent);
  setTextFieldSafe(form, 'Wounds Maximum', character.woundsMax);

  // 5. Stress
  setTextFieldSafe(form, 'Stress Current', character.stressCurrent);
  setTextFieldSafe(form, 'Stress Minimum', character.stressMin);

  // 7. Skill Tree Checkboxes
  for (const skillId of character.selectedSkills) {
    const pdfFieldName = SKILL_ID_TO_PDF_FIELD[skillId];
    if (!pdfFieldName) continue;
    try {
      const checkBox = form.getCheckBox(pdfFieldName);
      checkBox.check();
      for (const widget of checkBox.acroField.getWidgets()) {
        drawCheckedDot(page, widget.getRectangle());
      }
    } catch {
      // Skip if checkbox not found
    }
  }

  // Training & Afflictions
  setTextFieldSafe(form, 'Skill Training', character.trainingSkill);
  setTextFieldSafe(form, 'Skill Training 2', character.trainingProgress);
  setTextFieldSafe(form, 'Conditions', character.afflictions);

  // 8. Equipment, Armor & Credits
  setTextFieldSafe(form, 'Equipment Loadout', character.equipment);
  setTextFieldSafe(form, 'Armor Points', character.armor);
  setTextFieldSafe(form, 'Credits', character.credits);

  // Regenerate text field appearance streams with Helvetica so all French diacritics
  // render reliably across Chrome, Firefox, macOS Preview, and Adobe Reader.
  form.updateFieldAppearances(helvetica);
  // Remove NeedAppearances so PDF viewers respect our pre-generated appearance streams.
  form.acroForm.dict.delete(PDFName.of('NeedAppearances'));

  // 3, 6, 7. Apply class multi-widget checkboxes after updateFieldAppearances so
  // each class's distinct export value (/0..3) and widget appearance state are preserved.
  if (character.characterClass) {
    const exportValue = CLASS_TO_PDF_EXPORT_VALUE[character.characterClass];
    setMultiWidgetClassCheckbox(form, page, 'Class', exportValue);
    setMultiWidgetClassCheckbox(form, page, 'Trauma Response', exportValue);
    setMultiWidgetClassCheckbox(form, page, 'Class Skills', exportValue);
  }

  return pdfDoc.save();
}

export function buildPdfFilename(characterName: string): string {
  const slug = characterName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug ? `mothership-${slug}.pdf` : 'mothership-fiche-perso.pdf';
}

export async function downloadCharacterSheetPdf(
  character: CharacterData,
): Promise<void> {
  const pdfBytes = await generateCharacterSheetPdf(character);
  const blob = new Blob([pdfBytes.slice()], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = buildPdfFilename(character.name);
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
