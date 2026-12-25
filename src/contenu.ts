import traces from './traces.json';

// Tout le texte personnel du site se modifie ici.
export const profil = {
  nom: 'Beluchy Gracia',
  metier: 'Développeur full stack',
  intro: "Je crée des applications web et mobiles, de l'interface à la base de données.",
  disponibilite: 'Disponible pour emploi, stage et freelance',
  github: 'https://github.com/BeluchyGracia841',
  // Remplis ces champs pour afficher les liens dans la section Contact.
  linkedin: '',
  email: 'beluchygracia64@gmail.com',
};

export const couches = [
  { nom: 'Interface', couleur: '#5ccfe6', outils: 'React, React Native, TypeScript', texte: "Ce que l'on voit et touche. Je construis les écrans du web avec React et ceux du mobile avec React Native." },
  { nom: 'API', couleur: '#ffb454', outils: 'Node.js, Express', texte: "Ce qui relie tout. Je développe avec Node.js et Express les services qui répondent aux écrans." },
  { nom: 'Données', couleur: '#a6e08a', outils: 'MongoDB', texte: "Ce qui reste. J'organise les informations de l'application et je les enregistre avec MongoDB." },
];

export const meridian = {
  demo: 'https://meridian-trading-journal-rosy.vercel.app',
  code: 'https://github.com/BeluchyGracia841/Meridian-Trading-Journal',
  outils: 'React, TypeScript, Vite, Three.js, Dexie',
  points: [
    ['Privé', "Les données restent dans le navigateur de l'utilisateur."],
    ['Hors ligne', "L'application continue de fonctionner sans connexion."],
    ['Quatre langues', 'Français, anglais, créole haïtien et espagnol.'],
  ],
  captures: [
    { nom: 'Tableau de bord', image: '/meridian/tableau-de-bord.jpg', alt: 'Tableau de bord de Meridian avec les comptes et le résultat du jour' },
    { nom: 'Calendrier', image: '/meridian/calendrier.jpg', alt: 'Calendrier de performance de Meridian, avec les jours gagnants et perdants' },
    { nom: 'Analyses', image: '/meridian/analyses.jpg', alt: 'Page Analyses de Meridian avec les statistiques de trading' },
  ],
};

export const technologies = [
  { nom: 'React', trace: traces.react, couleur: '#61dafb' },
  { nom: 'React Native', trace: traces.react, couleur: '#9aa8ff', mobile: true },
  { nom: 'TypeScript', trace: traces.typescript, couleur: '#4f9cf0' },
  { nom: 'JavaScript', trace: traces.javascript, couleur: '#f7df1e' },
  { nom: 'Node.js', trace: traces.nodedotjs, couleur: '#7cc566' },
  { nom: 'Express', trace: traces.express, couleur: '#dce6f2' },
  { nom: 'MongoDB', trace: traces.mongodb, couleur: '#4fc26a' },
  { nom: 'Git', trace: traces.git, couleur: '#ff6a4d' },
];
