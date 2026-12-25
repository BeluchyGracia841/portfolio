// Plaque mise en avant dans la scène 3D, choisie depuis la liste de la page.
export const choix = { couche: 0 };
export function choisirCouche(i: number) {
  choix.couche = i;
  dispatchEvent(new Event('couche'));
}
