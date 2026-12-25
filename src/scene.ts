import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { choix } from './couche';
import traces from './traces.json';

const CYAN = 0x5ccfe6, OR = 0xffb454, VERT = 0xa6e08a, ROUGE = 0xff7b72;

// Position de la scène pour chaque section. `couches` : intensité de chaque plaque.
type Etat = { ecart: number; couches: [number, number, number]; pile: number; projet: number; tour: number };
const ETATS: Record<string, Etat> = {
  accueil: { ecart: 1.25, couches: [1, 1, 1], pile: 1, projet: 0, tour: 0 },
  couches: { ecart: 1.6, couches: [1, 1, 1], pile: 1, projet: 0, tour: 1.1 },
  projet: { ecart: 0.6, couches: [0.3, 0.3, 0.3], pile: 0, projet: 1, tour: 2.4 },
  vide: { ecart: 0.6, couches: [1, 1, 1], pile: 0, projet: 0, tour: 4 },
  contact: { ecart: 0.85, couches: [1, 1, 1], pile: 1, projet: 0, tour: 6.28 },
};

export function demarrer(canvas: HTMLCanvasElement) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  rendu.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 7.2, 13.2);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x0a1020, 1.3));
  const cle = new THREE.DirectionalLight(0xffe2b8, 2.6);
  cle.position.set(-5, 9, 6);
  const contre = new THREE.DirectionalLight(CYAN, 1.8);
  contre.position.set(6, 2, -5);
  scene.add(cle, contre);

  const boite = (l: number, h: number, p: number, r = 0.05) => new RoundedBoxGeometry(l, h, p, 3, r);

  // Une plaque : son socle, ses arêtes et ce qu'elle porte.
  type Plaque = { groupe: THREE.Group; mats: { m: THREE.MeshStandardMaterial; base: number }[]; arete: THREE.LineBasicMaterial };
  const pile = new THREE.Group();
  function plaque(couleur: number, remplir: (ajouter: (g: THREE.BufferGeometry, x: number, y: number, z: number, c?: number, lueur?: number) => THREE.Mesh) => void): Plaque {
    const groupe = new THREE.Group();
    const mats: Plaque['mats'] = [];
    const ajouter = (g: THREE.BufferGeometry, x: number, y: number, z: number, c = couleur, lueur = 0.35) => {
      const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: lueur, roughness: 0.45, metalness: 0.1 });
      mats.push({ m, base: lueur });
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(x, y, z);
      groupe.add(mesh);
      return mesh;
    };
    ajouter(boite(3, 0.26, 3, 0.03), 0, 0, 0, 0x1c2d4d, 0.1);
    const arete = new THREE.LineBasicMaterial({ color: couleur, transparent: true });
    const contour = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.005, 0.265, 3.005)), arete);
    groupe.add(contour);
    remplir(ajouter);
    pile.add(groupe);
    return { groupe, mats, arete };
  }

  const sol = 0.13;
  const interfaceP = plaque(CYAN, a => {
    a(boite(2.6, 0.1, 0.28), 0, sol + 0.05, -1.14, 0x35557d, 0.15);
    a(new THREE.SphereGeometry(0.06, 16, 12), -1.12, sol + 0.13, -1.14, OR);
    a(new THREE.SphereGeometry(0.06, 16, 12), -0.94, sol + 0.13, -1.14, CYAN);
    a(boite(0.6, 0.12, 2), -1, sol + 0.06, 0.2, 0x2c6d8a, 0.2);
    a(boite(1.8, 0.24, 0.85), 0.4, sol + 0.12, -0.37, OR, 0.25);
    a(boite(0.82, 0.18, 0.92), -0.09, sol + 0.09, 0.74);
    a(boite(0.82, 0.18, 0.92), 0.89, sol + 0.09, 0.74);
  });
  const orbites: THREE.Mesh[] = [];
  const apiP = plaque(OR, a => {
    a(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 6), 0, sol + 0.17, 0);
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * Math.PI * 2, x = Math.cos(t) * 1.08, z = Math.sin(t) * 1.08;
      a(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 6), x, sol + 0.1, z, i % 2 ? CYAN : VERT);
      const lien = a(boite(0.6, 0.04, 0.04, 0.01), x * 0.6, sol + 0.05, z * 0.6, OR, 0.5);
      lien.rotation.y = -t;
      orbites.push(a(new THREE.SphereGeometry(0.055, 12, 10), 0, sol + 0.14, 0, 0xffffff, 0.8));
    }
  });
  const donneesP = plaque(VERT, a => {
    [[-0.7, -0.7, 3], [0.7, -0.7, 2], [-0.7, 0.7, 1], [0.7, 0.7, 3]].forEach(([x, z, n]) => {
      for (let i = 0; i < n; i++) a(new THREE.CylinderGeometry(0.46, 0.46, 0.15, 40), x, sol + 0.09 + i * 0.2, z, i === n - 1 ? VERT : 0x3f7d5a, i === n - 1 ? 0.3 : 0.15);
    });
  });
  const plaques = [interfaceP, apiP, donneesP];
  scene.add(pile);

  // Paquets de données qui circulent entre les plaques.
  const paquets = Array.from({ length: 14 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: [CYAN, OR, VERT][i % 3], transparent: true }));
    m.position.set(Math.cos(i * 2.4) * 1.3, 0, Math.sin(i * 2.4) * 1.3);
    pile.add(m);
    return { m, phase: i / 14, sens: i % 2 ? 1 : -1 };
  });

  // Meridian : l'emblème en relief devant des bougies de trading.
  const projet = new THREE.Group();
  const emblem = new THREE.Group();
  const dessins = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${traces.meridianContour}"/><path d="${traces.meridianM}"/></svg>`);
  dessins.paths.forEach((p, i) => {
    const m = new THREE.MeshStandardMaterial({ color: i ? 0xe2a63b : 0x9a7433, emissive: 0xe2a63b, emissiveIntensity: i ? 0.38 : 0.14, roughness: 0.3, metalness: 0.45 });
    SVGLoader.createShapes(p).forEach(s => {
      const g = new THREE.ExtrudeGeometry(s, { depth: i ? 9 : 6, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.6, bevelSegments: 3, curveSegments: 16 });
      g.translate(-32, -32.5, i ? -4.5 : -3);
      emblem.add(new THREE.Mesh(g, m));
    });
  });
  emblem.scale.set(0.05, -0.05, 0.05);
  emblem.traverse(o => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).side = THREE.DoubleSide; });
  emblem.position.set(0, 0.5, 0.9);
  projet.add(emblem);
  const bougies = [0.9, 1.3, 0.7, 1.1, 0.8, 1.5, 1, 1.6, 1.2].map((h, i) => {
    const g = new THREE.Group();
    const c = i === 1 || i === 4 || i === 6 ? ROUGE : 0x4fc28a;
    const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.12, roughness: 0.55 });
    g.add(new THREE.Mesh(boite(0.3, h, 0.3, 0.04), m), new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.7, 0.05), m));
    g.position.set((i - 4) * 0.56, -1 + i * 0.27 + Math.sin(i * 2) * 0.2, -1.1);
    projet.add(g);
    return g;
  });
  scene.add(projet);

  // --- Position dans la page ---
  let reperes: { milieu: number; etat: Etat }[] = [];
  let demiLargeur = 6, etroit = false;
  const mesurer = () => {
    const l = innerWidth, h = innerHeight;
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
    demiLargeur = Math.tan(THREE.MathUtils.degToRad(15)) * camera.position.length() * camera.aspect;
    etroit = l < 860;
    reperes = [...document.querySelectorAll<HTMLElement>('[data-scene]')].map(e => {
      const r = e.getBoundingClientRect();
      return { milieu: r.top + scrollY + r.height / 2, etat: ETATS[e.dataset.scene!] };
    });
  };
  const mixer = (a: Etat, b: Etat, t: number): Etat => {
    const m = THREE.MathUtils.lerp;
    return { ecart: m(a.ecart, b.ecart, t), couches: [0, 1, 2].map(i => m(a.couches[i], b.couches[i], t)) as Etat['couches'], pile: m(a.pile, b.pile, t), projet: m(a.projet, b.projet, t), tour: m(a.tour, b.tour, t) };
  };
  const viser = (): Etat => {
    ETATS.couches.couches = [0, 1, 2].map(i => (i === choix.couche ? 1 : 0.12)) as Etat['couches'];
    ETATS.couches.tour = 0.7 + choix.couche * 0.5;
    ETATS.couches.ecart = etroit ? 0.9 : 1.6;
    ETATS.accueil.ecart = etroit ? 0.85 : 1.25;
    const y = scrollY + innerHeight / 2;
    const i = reperes.findIndex(r => r.milieu > y);
    if (i === 0) return reperes[0].etat;
    if (i < 0) return reperes[reperes.length - 1].etat;
    const a = reperes[i - 1], b = reperes[i];
    return mixer(a.etat, b.etat, THREE.MathUtils.smoothstep((y - a.milieu) / (b.milieu - a.milieu), 0.25, 0.75));
  };

  const souris = { x: 0, y: 0 }, suivi = { x: 0, y: 0 };
  const bouger = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    souris.x = (e.clientX / innerWidth) * 2 - 1;
    souris.y = (e.clientY / innerHeight) * 2 - 1;
  };

  mesurer();
  let e = viser(), image = 0, avant = performance.now();
  const debut = avant;
  const dessiner = (maintenant: number) => {
    const dt = Math.min((maintenant - avant) / 1000, 0.05);
    avant = maintenant;
    const t = calme ? 2 : (maintenant - debut) / 1000;
    e = calme ? viser() : mixer(e, viser(), 1 - Math.exp(-dt * 5));
    const k = 1 - Math.exp(-dt * 4);
    suivi.x += (souris.x - suivi.x) * k;
    suivi.y += (souris.y - suivi.y) * k;

    const x = etroit ? 0 : demiLargeur * 0.5, y = etroit ? 1.75 : 0;
    const taille = etroit ? Math.min(0.72, demiLargeur / 2.6) : Math.min(1.05, demiLargeur / 5.4);
    const entree = calme ? 1 : 1 - Math.pow(1 - Math.min(t / 1.4, 1), 3);

    pile.visible = e.pile > 0.01;
    pile.position.set(x, y + (etroit ? Math.max(0, 1.25 - e.ecart) * 1.2 : 0) + Math.sin(t * 0.8) * 0.08, 0);
    pile.scale.setScalar(Math.max(e.pile, 0.001) * taille);
    pile.rotation.set(suivi.y * 0.14, 0.62 + e.tour + Math.sin(t * 0.3) * 0.16 + suivi.x * 0.35, 0);
    const ecart = e.ecart * entree;
    plaques.forEach((p, i) => {
      const f = e.couches[i];
      p.groupe.position.y = (1 - i) * ecart + Math.sin(t * 1.1 + i * 1.4) * 0.05;
      p.mats.forEach(({ m, base }) => { m.emissiveIntensity = base * (0.15 + f * 0.95); m.color.setHex(m.userData.c ??= m.color.getHex()).multiplyScalar(0.3 + f * 0.7); });
      p.arete.opacity = 0.2 + f * 0.8;
    });
    orbites.forEach((o, i) => {
      const a = (i / 6) * Math.PI * 2, r = 0.35 + ((t * 0.45 + i * 0.37) % 1) * 0.7;
      o.position.x = Math.cos(a) * r;
      o.position.z = Math.sin(a) * r;
    });
    paquets.forEach(({ m, phase, sens }) => {
      const p = (t * 0.16 + phase) % 1;
      m.position.y = sens * (p * 2 - 1) * ecart;
      m.material.opacity = Math.sin(p * Math.PI) * Math.min(1, ecart);
    });

    projet.visible = e.projet > 0.01;
    projet.position.set(x, y, 0);
    projet.scale.setScalar(Math.max(e.projet, 0.001) * taille * (etroit ? 0.8 : 1));
    projet.rotation.set(suivi.y * 0.12, -0.35 + (1 - e.projet) * 1.6 + Math.sin(t * 0.45) * 0.22 + suivi.x * 0.35, 0);
    emblem.position.y = 0.4 + Math.sin(t * 1.1) * 0.1;
    bougies.forEach((b, i) => { b.scale.y = 1 + Math.sin(t * 1.3 + i * 0.9) * 0.14; });

    rendu.render(scene, camera);
    if (!calme) image = requestAnimationFrame(dessiner);
  };
  const redessiner = () => { if (calme) dessiner(performance.now()); };
  const observer = new ResizeObserver(() => { mesurer(); redessiner(); });
  observer.observe(document.body);
  addEventListener('resize', mesurer);
  addEventListener('scroll', redessiner, { passive: true });
  addEventListener('couche', redessiner);
  addEventListener('pointermove', bouger, { passive: true });
  dessiner(performance.now());
  canvas.classList.add('prete');

  return () => {
    cancelAnimationFrame(image);
    observer.disconnect();
    removeEventListener('resize', mesurer);
    removeEventListener('scroll', redessiner);
    removeEventListener('couche', redessiner);
    removeEventListener('pointermove', bouger);
    scene.traverse(o => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
    });
    rendu.dispose();
  };
}
