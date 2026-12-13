import type { CharacterClassId } from '../types/character';

export interface LoadoutEntry {
  roll: number;
  armor: string;
  items: string;
}

export const CLASS_LOADOUTS: Record<CharacterClassId, LoadoutEntry[]> = {
  marine: [
    {
      roll: 0,
      armor: 'PA 1',
      items:
        'Débardeur et pantalon treillis (PA 1), Couteau de combat (dégâts Scalpel [+]), Stimpak (x5)',
    },
    {
      roll: 1,
      armor: 'PA 10',
      items:
        "Armure de combat avancée (PA 10), Lance-flammes (4 charges), Hache d'abordage",
    },
    {
      roll: 2,
      armor: 'PA 7',
      items:
        'Armure de combat standard (PA 7), Fusil à pompe de combat (4 cartouches), Sac à dos, Matériel de camping',
    },
    {
      roll: 3,
      armor: 'PA 7',
      items:
        'Armure de combat standard (PA 7), Fusil à impulsion (3 chargeurs), Lunettes infrarouges',
    },
    {
      roll: 4,
      armor: 'PA 7',
      items:
        'Armure de combat standard (PA 7), Fusil intelligent (3 chargeurs), Jumelles, Balise personnelle',
    },
    {
      roll: 5,
      armor: 'PA 7',
      items:
        'Armure de combat standard (PA 7), Pistolet-mitrailleur (3 chargeurs), Rations MRE (x7)',
    },
    {
      roll: 6,
      armor: 'PA 2',
      items:
        'Treillis militaire (PA 2), Fusil à pompe de combat (2 cartouches), Chien (animal), Laisse, Balle de tennis',
    },
    {
      roll: 7,
      armor: 'PA 2',
      items:
        'Treillis militaire (PA 2), Revolver (12 balles), Grenade à fragmentation',
    },
    {
      roll: 8,
      armor: 'PA 1',
      items:
        'Uniforme de cérémonie (PA 1), Revolver (1 balle), Pièce commémorative',
    },
    {
      roll: 9,
      armor: 'PA 10',
      items:
        'Armure de combat avancée (PA 10), Mitrailleuse polyvalente (1 caisse de munitions), Visière HUD',
    },
  ],
  scientifique: [
    {
      roll: 0,
      armor: 'PA 5',
      items:
        "Combinaison Hazmat (PA 5), Pistolet tranquillisant (3 fléchettes), Bioscanner, Kit de prélèvement d'échantillons",
    },
    {
      roll: 1,
      armor: 'PA 5',
      items:
        'Combinaison Hazmat (PA 5), Lance-flammes (1 charge), Stimpak, Trousse à outils électroniques',
    },
    {
      roll: 2,
      armor: 'PA 3',
      items:
        "Combinaison spatiale (PA 3), Pistolet-harpon, Kit de prélèvement d'échantillons, Lampe torche, Rat de laboratoire (animal)",
    },
    {
      roll: 3,
      armor: 'PA 3',
      items:
        'Combinaison spatiale (PA 3), Pistolet à mousse (2 charges), Civière pliable, Trousse de premiers secours, Pilules antiradiations (x5)',
    },
    {
      roll: 4,
      armor: 'PA 1',
      items:
        'Blouse de laboratoire (PA 1), Tournevis (Outils assortis), Médscanner, Vaccin (1 dose)',
    },
    {
      roll: 5,
      armor: 'PA 1',
      items:
        'Blouse de laboratoire (PA 1), Scanner de diagnostic cybernétique, Terminal informatique portable',
    },
    {
      roll: 6,
      armor: 'PA 1',
      items:
        "Tenue médicale (PA 1), Scalpel, Automed (x5), Bouteille d'oxygène avec masque filtrant",
    },
    {
      roll: 7,
      armor: 'PA 1',
      items:
        "Tenue médicale (PA 1), Fiole d'acide, Couverture de survie Mylar, Trousse de premiers secours",
    },
    {
      roll: 8,
      armor: 'PA 1',
      items:
        "Tenue d'équipage standard (PA 1), Cutter (comme Scalpel), Scanner de diagnostic cybernétique, Ruban adhésif toilé",
    },
    {
      roll: 9,
      armor: 'PA 1',
      items:
        "Vêtements civils (PA 1), Mallette, Carnet d'ordonnances, Stylo-plume (injecteur de poison)",
    },
  ],
  androide: [
    {
      roll: 0,
      armor: 'PA 3',
      items:
        'Combinaison spatiale (PA 3), Fusil intelligent (2 chargeurs), Lunettes infrarouges, Couverture de survie Mylar',
    },
    {
      roll: 1,
      armor: 'PA 3',
      items:
        'Combinaison spatiale (PA 3), Revolver (12 balles), Radio longue portée, Sacoche',
    },
    {
      roll: 2,
      armor: 'PA 5',
      items:
        'Combinaison Hazmat (PA 5), Revolver (6 balles), Défibrillateur, Trousse de premiers secours, Lampe torche',
    },
    {
      roll: 3,
      armor: 'PA 5',
      items:
        "Combinaison Hazmat (PA 5), Pistolet à mousse (2 charges), Kit de prélèvement d'échantillons, Tournevis (Outils assortis)",
    },
    {
      roll: 4,
      armor: 'PA 7',
      items:
        'Armure de combat standard (PA 7), Pistolet tranquillisant (3 fléchettes), Paracorde (100m)',
    },
    {
      roll: 5,
      armor: 'PA 1',
      items:
        "Tenue d'équipage standard (PA 1), Matraque paralysante, Petit animal de compagnie (organique)",
    },
    {
      roll: 6,
      armor: 'PA 1',
      items: "Tenue d'équipage standard (PA 1), Scalpel, Bioscanner",
    },
    {
      roll: 7,
      armor: 'PA 1',
      items:
        "Tenue d'équipage standard (PA 1), Grenade à fragmentation, Canif",
    },
    {
      roll: 8,
      armor: 'PA 1',
      items:
        'Tenue fournie par le fabricant (PA 1), Billet Saut-9 (destination vierge)',
    },
    {
      roll: 9,
      armor: 'PA 1',
      items:
        "Tenue corporatiste (PA 1), Carte d'accès corporatiste VIP",
    },
  ],
  equipier: [
    {
      roll: 0,
      armor: 'PA 3',
      items:
        'Combinaison spatiale (PA 3), Découpeur laser (1 batterie supp.), Kit de réparation (x3), Ceinture à outils assortis',
    },
    {
      roll: 1,
      armor: 'PA 3',
      items:
        'Combinaison spatiale (PA 3), Revolver (6 balles), Pied-de-biche, Lampe torche',
    },
    {
      roll: 2,
      armor: 'PA 3',
      items:
        'Combinaison spatiale (PA 3), Pistolet-harpon (1 tir), Pelle, Drone de récupération',
    },
    {
      roll: 3,
      armor: 'PA 5',
      items:
        'Combinaison Hazmat (PA 5), Vibromachette, Clé à molette, Matériel de camping, Filtre à eau',
    },
    {
      roll: 4,
      armor: 'PA 2',
      items:
        'Vêtements de travail renforcés (PA 2), Explosifs et détonateur, Cigarettes',
    },
    {
      roll: 5,
      armor: 'PA 2',
      items:
        'Vêtements de travail renforcés (PA 2), Perceuse (Outils assortis), Paracorde (100m), Drone de récupération',
    },
    {
      roll: 6,
      armor: 'PA 1',
      items:
        "Tenue d'équipage standard (PA 1), Fusil à pompe de combat (4 cartouches), Rallonge électrique (20m), Chat (animal)",
    },
    {
      roll: 7,
      armor: 'PA 1',
      items:
        "Tenue d'équipage standard (PA 1), Cloueuse (32 clous), Lampe frontale, Ceinture à outils assortis, Boîte à repas",
    },
    {
      roll: 8,
      armor: 'PA 1',
      items:
        "Tenue d'équipage standard (PA 1), Pistolet de détresse (2 fusées), Filtre à eau, Balise personnelle, Scanner souterrain",
    },
    {
      roll: 9,
      armor: 'PA 1',
      items:
        'Vêtements de détente (PA 1), Pied-de-biche, Stimpak, Pack de 6 bières',
    },
  ],
};

export function rollClassLoadout(classId: CharacterClassId): LoadoutEntry {
  const table = CLASS_LOADOUTS[classId];
  const index = Math.floor(Math.random() * table.length);
  return table[index];
}
