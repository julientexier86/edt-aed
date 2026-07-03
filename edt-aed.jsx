import { useState, useEffect, useRef, useMemo } from "react";
import { Plus, Trash2, Download, Upload, Printer, AlertTriangle, Eraser, Copy, Users, User, CheckCircle2 } from "lucide-react";

// ---------- Constantes ----------
const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"];
const H_DEBUT = 7.5; // 7h30
const H_FIN = 18.5; // 18h30
const NB_CRENEAUX = (H_FIN - H_DEBUT) * 2; // créneaux de 30 min

const COULEURS = [
  { bg: "bg-blue-300", txt: "text-blue-900", dot: "bg-blue-400" },
  { bg: "bg-emerald-300", txt: "text-emerald-900", dot: "bg-emerald-400" },
  { bg: "bg-amber-300", txt: "text-amber-900", dot: "bg-amber-400" },
  { bg: "bg-purple-300", txt: "text-purple-900", dot: "bg-purple-400" },
  { bg: "bg-rose-300", txt: "text-rose-900", dot: "bg-rose-400" },
  { bg: "bg-cyan-300", txt: "text-cyan-900", dot: "bg-cyan-400" },
  { bg: "bg-lime-300", txt: "text-lime-900", dot: "bg-lime-400" },
  { bg: "bg-orange-300", txt: "text-orange-900", dot: "bg-orange-400" },
];

const POSTES_INIT = [
  { id: "p1", nom: "Bureau vie scolaire", couleur: 0 },
  { id: "p2", nom: "Portail / Entrées", couleur: 1 },
  { id: "p3", nom: "Étude / Permanence", couleur: 2 },
  { id: "p4", nom: "Self", couleur: 3 },
  { id: "p5", nom: "Cour / Couloirs", couleur: 4 },
  { id: "p6", nom: "Administratif", couleur: 5 },
];

const AED_INIT = [
  { id: "a1", nom: "AED 1", quotite: 41 },
  { id: "a2", nom: "AED 2", quotite: 41 },
  { id: "a3", nom: "AED 3", quotite: 20.5 },
];

const labelHeure = (i) => {
  const h = H_DEBUT + i * 0.5;
  const hh = Math.floor(h);
  return `${hh}h${h % 1 ? "30" : "00"}`;
};

let compteur = 100;
const genId = (p) => `${p}${++compteur}_${Date.now() % 10000}`;

// ---------- Composant principal ----------
export default function EdtAed() {
  const [aeds, setAeds] = useState(AED_INIT);
  const [postes, setPostes] = useState(POSTES_INIT);
  // planning[aedId][jour][creneau] = posteId
  const [planning, setPlanning] = useState({});
  const [aedActif, setAedActif] = useState(AED_INIT[0].id);
  const [posteActif, setPosteActif] = useState(POSTES_INIT[0].id);
  const [gomme, setGomme] = useState(false);
  const [vue, setVue] = useState("aed"); // "aed" | "equipe"
  const [titre, setTitre] = useState("Emploi du temps AED — Vie scolaire");
  const peinture = useRef(false);
  const fichierRef = useRef(null);

  useEffect(() => {
    const stop = () => (peinture.current = false);
    window.addEventListener("mouseup", stop);
    return () => window.removeEventListener("mouseup", stop);
  }, []);

  // ---------- Peinture des créneaux ----------
  const poser = (aedId, jour, cr) => {
    setPlanning((p) => {
      const copie = { ...p, [aedId]: { ...(p[aedId] || {}) } };
      copie[aedId][jour] = { ...(copie[aedId][jour] || {}) };
      if (gomme) delete copie[aedId][jour][cr];
      else copie[aedId][jour][cr] = posteActif;
      return copie;
    });
  };

  // ---------- Calculs ----------
  const heuresJour = (aedId, jour) =>
    Object.keys(planning[aedId]?.[jour] || {}).length * 0.5;

  const heuresSemaine = (aedId) =>
    JOURS.reduce((t, j) => t + heuresJour(aedId, j), 0);

  const alertes = useMemo(() => {
    const res = {};
    for (const aed of aeds) {
      const liste = [];
      const total = heuresSemaine(aed.id);
      if (total > aed.quotite)
        liste.push(`Dépassement : ${fmt(total)} / ${fmt(aed.quotite)} h`);
      for (const jour of JOURS) {
        // plage continue > 6h sans pause
        let run = 0, maxRun = 0;
        for (let i = 0; i < NB_CRENEAUX; i++) {
          if (planning[aed.id]?.[jour]?.[i]) { run++; maxRun = Math.max(maxRun, run); }
          else run = 0;
        }
        if (maxRun > 12) liste.push(`${jour} : plus de 6h consécutives sans pause`);
        if (heuresJour(aed.id, jour) > 10) liste.push(`${jour} : plus de 10h dans la journée`);
      }
      if (liste.length) res[aed.id] = liste;
    }
    return res;
  }, [planning, aeds]);

  // ---------- Gestion AED / postes ----------
  const ajouterAed = () => {
    const a = { id: genId("a"), nom: `AED ${aeds.length + 1}`, quotite: 41 };
    setAeds([...aeds, a]);
    setAedActif(a.id);
  };
  const supprimerAed = (id) => {
    if (!window.confirm("Supprimer cet AED et son planning ?")) return;
    const reste = aeds.filter((a) => a.id !== id);
    setAeds(reste);
    setPlanning((p) => { const c = { ...p }; delete c[id]; return c; });
    if (aedActif === id && reste.length) setAedActif(reste[0].id);
  };
  const majAed = (id, champ, val) =>
    setAeds(aeds.map((a) => (a.id === id ? { ...a, [champ]: val } : a)));

  const ajouterPoste = () => {
    const p = { id: genId("p"), nom: "Nouveau poste", couleur: postes.length % COULEURS.length };
    setPostes([...postes, p]);
    setPosteActif(p.id);
  };
  const supprimerPoste = (id) => {
    if (!window.confirm("Supprimer ce poste ? Les créneaux associés seront effacés.")) return;
    setPostes(postes.filter((p) => p.id !== id));
    setPlanning((pl) => {
      const c = {};
      for (const [aid, jours] of Object.entries(pl)) {
        c[aid] = {};
        for (const [j, crs] of Object.entries(jours)) {
          c[aid][j] = Object.fromEntries(Object.entries(crs).filter(([, v]) => v !== id));
        }
      }
      return c;
    });
    if (posteActif === id && postes.length > 1)
      setPosteActif(postes.find((p) => p.id !== id).id);
  };
  const majPoste = (id, nom) =>
    setPostes(postes.map((p) => (p.id === id ? { ...p, nom } : p)));

  const copierJour = (aedId, source, cible) => {
    setPlanning((p) => {
      const copie = { ...p, [aedId]: { ...(p[aedId] || {}) } };
      copie[aedId][cible] = { ...(p[aedId]?.[source] || {}) };
      return copie;
    });
  };

  // ---------- Export / import ----------
  const exporter = () => {
    const blob = new Blob(
      [JSON.stringify({ titre, aeds, postes, planning }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "edt-aed.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const importer = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const lecteur = new FileReader();
    lecteur.onload = () => {
      try {
        const d = JSON.parse(lecteur.result);
        if (d.aeds && d.postes && d.planning) {
          setAeds(d.aeds); setPostes(d.postes); setPlanning(d.planning);
          if (d.titre) setTitre(d.titre);
          setAedActif(d.aeds[0]?.id);
          setPosteActif(d.postes[0]?.id);
        } else alert("Fichier invalide.");
      } catch { alert("Fichier illisible."); }
    };
    lecteur.readAsText(f);
    e.target.value = "";
  };

  const posteParId = (id) => postes.find((p) => p.id === id);
  const aed = aeds.find((a) => a.id === aedActif);

  // ---------- Rendu ----------
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 select-none">
      {/* Barre supérieure */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center gap-3 print:hidden">
        <input
          className="text-lg font-semibold bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-400 outline-none flex-1 min-w-64"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
        />
        <div className="flex gap-2">
          <Bouton onClick={exporter} icone={<Download size={16} />}>Sauvegarder</Bouton>
          <Bouton onClick={() => fichierRef.current?.click()} icone={<Upload size={16} />}>Charger</Bouton>
          <input ref={fichierRef} type="file" accept=".json" className="hidden" onChange={importer} />
          <Bouton onClick={() => window.print()} icone={<Printer size={16} />}>Imprimer</Bouton>
        </div>
      </header>

      <div className="hidden print:block text-xl font-bold text-center py-2">{titre}{vue === "aed" && aed ? ` — ${aed.nom}` : ""}</div>

      <div className="flex flex-col lg:flex-row gap-4 p-4">
        {/* Panneau latéral */}
        <aside className="lg:w-72 shrink-0 space-y-4 print:hidden">
          {/* Équipe */}
          <section className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-sm uppercase tracking-wide text-slate-500">Équipe AED</h2>
              <button onClick={ajouterAed} className="text-blue-600 hover:bg-blue-50 rounded p-1"><Plus size={18} /></button>
            </div>
            <div className="space-y-1">
              {aeds.map((a) => {
                const h = heuresSemaine(a.id);
                const pb = Math.min(100, (h / a.quotite) * 100);
                return (
                  <div
                    key={a.id}
                    className={`rounded-lg p-2 cursor-pointer border ${a.id === aedActif && vue === "aed" ? "border-blue-400 bg-blue-50" : "border-transparent hover:bg-slate-50"}`}
                    onClick={() => { setAedActif(a.id); setVue("aed"); }}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        className="font-medium bg-transparent outline-none w-full text-sm"
                        value={a.nom}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => majAed(a.id, "nom", e.target.value)}
                      />
                      <input
                        type="number" step="0.5" min="1" max="48"
                        className="w-14 text-right text-xs bg-slate-100 rounded px-1 py-0.5"
                        value={a.quotite}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => majAed(a.id, "quotite", parseFloat(e.target.value) || 0)}
                        title="Quotité hebdomadaire (h)"
                      />
                      <button onClick={(e) => { e.stopPropagation(); supprimerAed(a.id); }} className="text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${h > a.quotite ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${pb}%` }} />
                      </div>
                      <span className={`text-xs font-medium ${h > a.quotite ? "text-rose-600" : "text-slate-500"}`}>{fmt(h)}/{fmt(a.quotite)}h</span>
                      {alertes[a.id] && <AlertTriangle size={14} className="text-amber-500" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Postes */}
          <section className="bg-white rounded-xl border border-slate-200 p-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-sm uppercase tracking-wide text-slate-500">Postes</h2>
              <button onClick={ajouterPoste} className="text-blue-600 hover:bg-blue-50 rounded p-1"><Plus size={18} /></button>
            </div>
            <div className="space-y-1">
              {postes.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 cursor-pointer border ${p.id === posteActif && !gomme ? "border-blue-400 bg-blue-50" : "border-transparent hover:bg-slate-50"}`}
                  onClick={() => { setPosteActif(p.id); setGomme(false); }}
                >
                  <span className={`w-3 h-3 rounded-full shrink-0 ${COULEURS[p.couleur].dot}`} />
                  <input
                    className="bg-transparent outline-none w-full text-sm"
                    value={p.nom}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => majPoste(p.id, e.target.value)}
                  />
                  <button onClick={(e) => { e.stopPropagation(); supprimerPoste(p.id); }} className="text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
                </div>
              ))}
              <div
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 cursor-pointer border ${gomme ? "border-blue-400 bg-blue-50" : "border-transparent hover:bg-slate-50"}`}
                onClick={() => setGomme(true)}
              >
                <Eraser size={14} className="text-slate-500" />
                <span className="text-sm">Gomme</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2">Sélectionnez un poste puis cliquez-glissez sur la grille.</p>
          </section>

          {/* Alertes */}
          <section className="bg-white rounded-xl border border-slate-200 p-3">
            <h2 className="font-semibold text-sm uppercase tracking-wide text-slate-500 mb-2">Alertes</h2>
            {Object.keys(alertes).length === 0 ? (
              <p className="text-sm text-emerald-600 flex items-center gap-1"><CheckCircle2 size={15} /> Aucun conflit détecté</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {Object.entries(alertes).map(([id, liste]) =>
                  liste.map((msg, i) => (
                    <li key={id + i} className="flex gap-1.5 text-amber-700">
                      <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                      <span><b>{aeds.find((a) => a.id === id)?.nom}</b> — {msg}</span>
                    </li>
                  ))
                )}
              </ul>
            )}
          </section>
        </aside>

        {/* Zone principale */}
        <main className="flex-1 min-w-0">
          <div className="flex gap-2 mb-3 print:hidden">
            <Onglet actif={vue === "aed"} onClick={() => setVue("aed")} icone={<User size={15} />}>Par AED</Onglet>
            <Onglet actif={vue === "equipe"} onClick={() => setVue("equipe")} icone={<Users size={15} />}>Synthèse équipe</Onglet>
          </div>

          {vue === "aed" && aed && (
            <GrilleAed
              aed={aed}
              planning={planning}
              postes={postes}
              posteParId={posteParId}
              poser={poser}
              peinture={peinture}
              gomme={gomme}
              heuresJour={heuresJour}
              heuresSemaine={heuresSemaine}
              copierJour={copierJour}
            />
          )}

          {vue === "equipe" && (
            <SyntheseEquipe aeds={aeds} planning={planning} posteParId={posteParId} heuresJour={heuresJour} heuresSemaine={heuresSemaine} />
          )}
        </main>
      </div>
    </div>
  );
}

// ---------- Grille individuelle ----------
function GrilleAed({ aed, planning, postes, posteParId, poser, peinture, gomme, heuresJour, heuresSemaine, copierJour }) {
  const [src, setSrc] = useState(JOURS[0]);
  const [dst, setDst] = useState(JOURS[1]);
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3 overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 print:hidden">
        <h2 className="font-semibold">{aed.nom} <span className="text-slate-400 font-normal text-sm">— {fmt(heuresSemaine(aed.id))} h / {fmt(aed.quotite)} h</span></h2>
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <Copy size={13} />
          <select value={src} onChange={(e) => setSrc(e.target.value)} className="bg-slate-100 rounded px-1 py-0.5">
            {JOURS.map((j) => <option key={j}>{j}</option>)}
          </select>
          →
          <select value={dst} onChange={(e) => setDst(e.target.value)} className="bg-slate-100 rounded px-1 py-0.5">
            {JOURS.map((j) => <option key={j}>{j}</option>)}
          </select>
          <button
            onClick={() => src !== dst && copierJour(aed.id, src, dst)}
            className="ml-1 px-2 py-0.5 bg-blue-600 text-white rounded hover:bg-blue-700"
          >Copier</button>
        </div>
      </div>

      <table className="border-collapse w-full text-xs">
        <thead>
          <tr>
            <th className="w-14"></th>
            {JOURS.map((j) => (
              <th key={j} className="border border-slate-200 bg-slate-50 px-2 py-1.5 font-semibold">
                {j}
                <div className="font-normal text-slate-400">{fmt(heuresJour(aed.id, j))} h</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: NB_CRENEAUX }, (_, cr) => (
            <tr key={cr}>
              <td className="text-right pr-1 text-slate-400 align-top leading-none pt-0.5">
                {cr % 2 === 0 ? labelHeure(cr) : ""}
              </td>
              {JOURS.map((jour) => {
                const pid = planning[aed.id]?.[jour]?.[cr];
                const poste = pid ? posteParId(pid) : null;
                const precedent = planning[aed.id]?.[jour]?.[cr - 1];
                const debutBloc = pid && precedent !== pid;
                return (
                  <td
                    key={jour}
                    className={`border border-slate-200 h-6 cursor-pointer align-top ${poste ? COULEURS[poste.couleur].bg : "hover:bg-slate-50"}`}
                    onMouseDown={(e) => { e.preventDefault(); peinture.current = true; poser(aed.id, jour, cr); }}
                    onMouseEnter={() => { if (peinture.current) poser(aed.id, jour, cr); }}
                    title={poste ? `${poste.nom} — ${labelHeure(cr)}` : labelHeure(cr)}
                  >
                    {debutBloc && (
                      <span className={`block px-1 truncate font-medium ${COULEURS[poste.couleur].txt}`} style={{ maxWidth: 130 }}>
                        {poste.nom}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Légende */}
      <div className="flex flex-wrap gap-3 mt-3 text-xs">
        {postes.map((p) => (
          <span key={p.id} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded ${COULEURS[p.couleur].bg}`} />{p.nom}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------- Synthèse équipe ----------
function SyntheseEquipe({ aeds, planning, posteParId, heuresJour, heuresSemaine }) {
  return (
    <div className="space-y-4">
      {/* Tableau des heures */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 overflow-x-auto">
        <h2 className="font-semibold mb-2">Heures hebdomadaires</h2>
        <table className="border-collapse w-full text-sm">
          <thead>
            <tr className="bg-slate-50">
              <th className="border border-slate-200 px-2 py-1.5 text-left">AED</th>
              {JOURS.map((j) => <th key={j} className="border border-slate-200 px-2 py-1.5">{j}</th>)}
              <th className="border border-slate-200 px-2 py-1.5">Total</th>
              <th className="border border-slate-200 px-2 py-1.5">Quotité</th>
              <th className="border border-slate-200 px-2 py-1.5">Écart</th>
            </tr>
          </thead>
          <tbody>
            {aeds.map((a) => {
              const total = heuresSemaine(a.id);
              const ecart = total - a.quotite;
              return (
                <tr key={a.id}>
                  <td className="border border-slate-200 px-2 py-1.5 font-medium">{a.nom}</td>
                  {JOURS.map((j) => (
                    <td key={j} className="border border-slate-200 px-2 py-1.5 text-center">{heuresJour(a.id, j) ? fmt(heuresJour(a.id, j)) : "—"}</td>
                  ))}
                  <td className="border border-slate-200 px-2 py-1.5 text-center font-semibold">{fmt(total)}</td>
                  <td className="border border-slate-200 px-2 py-1.5 text-center text-slate-500">{fmt(a.quotite)}</td>
                  <td className={`border border-slate-200 px-2 py-1.5 text-center font-medium ${ecart > 0 ? "text-rose-600" : ecart < 0 ? "text-amber-600" : "text-emerald-600"}`}>
                    {ecart > 0 ? "+" : ""}{fmt(ecart)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Présence par créneau */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 overflow-x-auto">
        <h2 className="font-semibold mb-1">Présence par créneau</h2>
        <p className="text-xs text-slate-400 mb-2">Nombre d'AED en service sur chaque créneau (survolez pour le détail).</p>
        <table className="border-collapse text-xs">
          <thead>
            <tr>
              <th className="w-14"></th>
              {JOURS.map((j) => <th key={j} className="border border-slate-200 bg-slate-50 px-3 py-1 font-semibold">{j}</th>)}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: NB_CRENEAUX }, (_, cr) => (
              <tr key={cr}>
                <td className="text-right pr-1 text-slate-400 leading-none">{cr % 2 === 0 ? labelHeure(cr) : ""}</td>
                {JOURS.map((jour) => {
                  const presents = aeds.filter((a) => planning[a.id]?.[jour]?.[cr]);
                  const n = presents.length;
                  const detail = presents.map((a) => `${a.nom} (${posteParId(planning[a.id][jour][cr])?.nom || "?"})`).join("\n");
                  const teinte = n === 0 ? "bg-slate-50 text-slate-300" : n === 1 ? "bg-blue-100 text-blue-800" : n === 2 ? "bg-blue-300 text-blue-900" : "bg-blue-500 text-white";
                  return (
                    <td key={jour} className={`border border-slate-200 h-5 text-center font-medium ${teinte}`} title={detail || "Personne"}>
                      {n || ""}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------- Petits composants ----------
function Bouton({ children, onClick, icone }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-slate-800 text-white rounded-lg hover:bg-slate-700">
      {icone}{children}
    </button>
  );
}

function Onglet({ children, actif, onClick, icone }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border ${actif ? "bg-blue-600 text-white border-blue-600" : "bg-white border-slate-200 hover:bg-slate-50"}`}>
      {icone}{children}
    </button>
  );
}

function fmt(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
}
