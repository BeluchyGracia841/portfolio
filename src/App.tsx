import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { choisirCouche } from './couche';
import { couches, meridian, profil, technologies } from './contenu';

const teinte = (c: string) => ({ '--teinte': c }) as CSSProperties;

function Scene() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let arreter: (() => void) | undefined;
    let annule = false;
    // Le texte s'affiche d'abord ; sans WebGL, le site reste complet sans la 3D.
    import('./scene')
      .then(({ demarrer }) => { if (!annule && ref.current) arreter = demarrer(ref.current); })
      .catch(() => ref.current?.remove());
    return () => { annule = true; arreter?.(); };
  }, []);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}

function Couches() {
  const [actif, setActif] = useState(0);
  const [auto, setAuto] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => choisirCouche(actif), [actif]);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setActif(i => (i + 1) % couches.length), 3200);
    return () => clearInterval(id);
  }, [auto]);
  // Dès que la personne choisit une couche, le défilement automatique s'arrête.
  const choisir = (i: number) => { setAuto(false); setActif(i); };
  return (
    <section className="ecran" data-scene="couches">
      <div className="colonne">
        <h2>Ce que je construis</h2>
        <ul className="couches">
          {couches.map((c, i) => (
            <li key={c.nom} style={teinte(c.couleur)}>
              <button type="button" aria-pressed={i === actif} onClick={() => choisir(i)} onFocus={() => choisir(i)} onPointerEnter={e => e.pointerType === 'mouse' && choisir(i)}>
                <strong>{c.nom}</strong>
                <span>{c.texte}</span>
                <em>{c.outils}</em>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Galerie() {
  const [actif, setActif] = useState(0);
  const total = meridian.captures.length;
  const incliner = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`);
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
  };
  const redresser = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };
  return (
    <div className="galerie">
      <div className="plateau" onPointerMove={incliner} onPointerLeave={redresser}>
        <div className="rotation">
          {meridian.captures.map((c, i) => {
            const place = ['devant', 'droite', 'gauche'][(i - actif + total) % total];
            return <img key={c.nom} className={`capture ${place}`} src={c.image} alt={c.alt} aria-hidden={i !== actif} width="1280" height="800" loading="lazy" onClick={() => setActif(i)} />;
          })}
        </div>
      </div>
      <div className="onglets" role="group" aria-label="Captures de Meridian">
        {meridian.captures.map((c, i) => <button key={c.nom} type="button" aria-pressed={i === actif} onClick={() => setActif(i)}>{c.nom}</button>)}
      </div>
      <p className="legende">Captures de la démo, avec des trades inventés.</p>
    </div>
  );
}

function Cube({ t, i }: { t: (typeof technologies)[number]; i: number }) {
  return (
    <li className="techno" style={teinte(t.couleur)}>
      <div className="cube-vue" aria-hidden="true">
        <div className="cube-elan">
          <div className="cube" style={{ animationDelay: `${-i * 1.7}s` }}>
            {['avant', 'droit', 'arriere', 'gauche-c', 'dessus', 'dessous'].map((f, n) => (
              <div key={f} className={`face ${f}`}>
                {n < 4 && <svg viewBox="0 0 24 24">{t.mobile
                  ? <><rect x="5" y="1" width="14" height="22" rx="2.500" fill="none" stroke="currentColor" strokeWidth="1.500" /><path transform="translate(7.200 7.200) scale(.4)" d={t.trace} /></>
                  : <path d={t.trace} />}</svg>}
              </div>
            ))}
          </div>
        </div>
      </div>
      <span>{t.nom}</span>
    </li>
  );
}

export default function App() {
  return (
    <>
      <a className="evitement" href="#contenu">Aller au contenu</a>
      <Scene />
      <header className="barre">
        <a className="marque" href="#accueil">{profil.nom}</a>
        <nav aria-label="Navigation principale">
          <a href="#projet">Projet</a>
          <a href="#technologies">Technologies</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="contenu">
        <section id="accueil" className="ecran" data-scene="accueil">
          <div className="colonne arrivee">
            {profil.photo && <img className="photo" src={profil.photo} alt={`Portrait de ${profil.nom}`} width="104" height="104" />}
            <h1>{profil.nom}</h1>
            <p className="metier">{profil.metier}</p>
            <p className="intro">{profil.intro}</p>
            <div className="actions">
              <a className="bouton plein" href="#projet">Voir mon projet</a>
              <a className="bouton" href={profil.github}>Mon GitHub</a>
            </div>
            <p className="dispo"><i aria-hidden="true" />{profil.disponibilite}</p>
          </div>
        </section>

        <Couches />

        <section id="projet" className="ecran" data-scene="projet">
          <div className="colonne">
            <h2>Meridian</h2>
            <p className="intro">Un journal de trading complet que j'ai conçu et développé.</p>
            <div className="actions">
              <a className="bouton plein" href={meridian.demo}>Essayer Meridian</a>
              <a className="bouton" href={meridian.code}>Voir le code</a>
            </div>
            <p className="outils">{meridian.outils}</p>
          </div>
        </section>

        <section className="large" data-scene="vide" aria-label="Aperçu de Meridian">
          <Galerie />
          <dl className="points">
            {meridian.points.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>
        </section>

        <section id="technologies" className="large" data-scene="vide">
          <h2>Technologies</h2>
          <p className="intro">En ce moment, j'apprends aussi la cybersécurité.</p>
          <ul className="technos">{technologies.map((t, i) => <Cube key={t.nom} t={t} i={i} />)}</ul>
        </section>

        <section id="contact" className="ecran" data-scene="contact">
          <div className="colonne">
            <h2>Un projet, un poste, un stage ?</h2>
            <p className="intro">Je suis disponible pour un emploi, un stage ou une mission freelance. Écris-moi pour en parler.</p>
            <div className="actions">
              {profil.email && <a className="bouton plein" href={`mailto:${profil.email}`}>M'écrire</a>}
              {profil.linkedin && <a className="bouton" href={profil.linkedin}>LinkedIn</a>}
              <a className={`bouton ${profil.email ? '' : 'plein'}`} href={profil.github}>GitHub</a>
            </div>
            {profil.email && <p className="outils">{profil.email}</p>}
          </div>
        </section>
      </main>
      <footer>{profil.nom}, {new Date().getFullYear()}</footer>
    </>
  );
}
