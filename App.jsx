import { useState, useEffect } from "react";

const PROFILE_DEFAULT = { weight: 55, height: 159, age: 29, goal: 3, weeks: 4, startDate: "2026-04-30" };

const MEALS_RUNNING = [
  { id: "breakfast", label: "Petit-déjeuner", time: "7h30", emoji: "☀️", kcal: 420,
    items: [
      { name: "Flocons d'avoine", qty: "60g", kcal: 220 },
      { name: "Lait demi-écrémé", qty: "150ml", kcal: 70 },
      { name: "Banane", qty: "1 moyenne", kcal: 90 },
      { name: "Cannelle", qty: "1 pincée", kcal: 0 },
    ]},
  { id: "pre", label: "Avant course", time: "30 min avant", emoji: "⚡", kcal: 150,
    items: [
      { name: "Pain complet", qty: "1 tranche", kcal: 80 },
      { name: "Miel", qty: "1 c. à café", kcal: 30 },
    ]},
  { id: "lunch", label: "Déjeuner", time: "12h30", emoji: "🍽️", kcal: 500,
    items: [
      { name: "Filet de saumon", qty: "150g", kcal: 220 },
      { name: "Riz basmati cuit", qty: "150g", kcal: 175 },
      { name: "Courgettes + huile d'olive", qty: "200g + 1 c.c.", kcal: 80 },
    ]},
  { id: "post", label: "Post-course", time: "30 min après", emoji: "🔄", kcal: 250,
    items: [
      { name: "Yaourt grec 0%", qty: "200g", kcal: 120 },
      { name: "Myrtilles", qty: "80g", kcal: 45 },
      { name: "Amandes", qty: "15g", kcal: 85 },
    ]},
  { id: "dinner", label: "Dîner", time: "19h30", emoji: "🌙", kcal: 480,
    items: [
      { name: "Blanc de poulet", qty: "150g", kcal: 165 },
      { name: "Patate douce rôtie", qty: "200g", kcal: 180 },
      { name: "Salade + tomates", qty: "150g", kcal: 35 },
      { name: "Huile d'olive + balsamique", qty: "1 c.s. + 1 c.c.", kcal: 100 },
    ]},
];

const MEALS_REST = [
  { id: "breakfast", label: "Petit-déjeuner", time: "7h30", emoji: "☀️", kcal: 380,
    items: [
      { name: "Oeufs brouillés", qty: "2 oeufs", kcal: 140 },
      { name: "Pain complet grillé", qty: "1 tranche", kcal: 80 },
      { name: "Avocat", qty: "½", kcal: 120 },
      { name: "Tomates cerises", qty: "5-6", kcal: 20 },
    ]},
  { id: "lunch", label: "Déjeuner", time: "12h30", emoji: "🍽️", kcal: 450,
    items: [
      { name: "Thon au naturel", qty: "130g", kcal: 130 },
      { name: "Lentilles corail cuites", qty: "120g", kcal: 150 },
      { name: "Epinards sautés à l'ail", qty: "150g", kcal: 60 },
      { name: "Huile d'olive", qty: "½ c.s.", kcal: 60 },
    ]},
  { id: "snack", label: "Collation", time: "16h00", emoji: "🍎", kcal: 150,
    items: [
      { name: "Fromage blanc 0%", qty: "150g", kcal: 90 },
      { name: "Pomme", qty: "1 petite", kcal: 60 },
    ]},
  { id: "dinner", label: "Dîner", time: "19h30", emoji: "🌙", kcal: 470,
    items: [
      { name: "Cabillaud vapeur", qty: "180g", kcal: 150 },
      { name: "Quinoa cuit", qty: "120g", kcal: 170 },
      { name: "Brocolis rôtis", qty: "200g", kcal: 70 },
      { name: "Huile d'olive + herbes", qty: "1 c.c.", kcal: 40 },
    ]},
];

const WATER_SCHEDULE = [
  { moment: "Au réveil", qty: "300 ml" },
  { moment: "Matin", qty: "500 ml" },
  { moment: "1h avant course", qty: "500 ml" },
  { moment: "Pendant (×20 min)", qty: "200 ml" },
  { moment: "Après course", qty: "500 ml" },
  { moment: "Soirée", qty: "400 ml" },
];

const TIPS = [
  "💧 Bois 200ml toutes les 20 min pendant ta course !",
  "⚡ Ne saute jamais la collation post-course — fenêtre de récupération clé.",
  "🌡️ Par chaleur, cours avant 9h ou après 19h.",
  "🥑 Les bons gras (avocat, olive) rassasient et aident la récupération.",
  "😴 Le sommeil brûle des graisses et réduit la faim. Vise 8h !",
  "🍌 Banane au petit-dej = potassium = zéro crampes.",
  "🧂 Sel + citron dans ton eau = électrolytes naturels par grosse chaleur.",
];

function getMB(p) {
  return Math.round(10 * p.weight + 6.25 * p.height - 5 * p.age - 161);
}
function getWeeksPassed(startDate, weeks) {
  const diff = (new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24 * 7);
  return Math.min(Math.max(0, diff), weeks);
}
function todayKey() {
  return new Date().toISOString().split("T")[0];
}

// localStorage helpers (synchrones, pas besoin d'async)
function lsGet(key, fallback = null) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}
function lsSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export default function App() {
  const today = todayKey();

  const [tab, setTab] = useState("today");
  const [isRunDay, setIsRunDay] = useState(() => lsGet(`rf:runday:${today}`, true));
  const [checkedMeals, setCheckedMeals] = useState(() => lsGet(`rf:meals:${today}`, {}));
  const [checkedWater, setCheckedWater] = useState(() => lsGet(`rf:water:${today}`, {}));
  const [weightLogs, setWeightLogs] = useState(() => lsGet("rf:weightLogs", [{ date: PROFILE_DEFAULT.startDate, weight: PROFILE_DEFAULT.weight }]));
  const [newWeight, setNewWeight] = useState("");
  const [tip, setTip] = useState(0);
  const [animIn, setAnimIn] = useState(true);
  const [toast, setToast] = useState("");
  const [profile, setProfile] = useState(() => lsGet("rf:profile", PROFILE_DEFAULT));
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(() => lsGet("rf:profile", PROFILE_DEFAULT));

  useEffect(() => {
    const iv = setInterval(() => {
      setAnimIn(false);
      setTimeout(() => { setTip(t => (t + 1) % TIPS.length); setAnimIn(true); }, 350);
    }, 6000);
    return () => clearInterval(iv);
  }, []);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }

  function toggleMeal(id) {
    const next = { ...checkedMeals, [id]: !checkedMeals[id] };
    setCheckedMeals(next);
    lsSet(`rf:meals:${today}`, next);
    flash("✓ Repas enregistré");
  }

  function toggleWater(idx) {
    const next = { ...checkedWater, [idx]: !checkedWater[idx] };
    setCheckedWater(next);
    lsSet(`rf:water:${today}`, next);
  }

  function setRunDay(val) {
    setIsRunDay(val);
    const reset = {};
    setCheckedMeals(reset);
    lsSet(`rf:runday:${today}`, val);
    lsSet(`rf:meals:${today}`, reset);
  }

  function addWeight() {
    const w = parseFloat(newWeight);
    if (!w || w < 40 || w > 80) return;
    const next = [...weightLogs.filter(l => l.date !== today), { date: today, weight: w }]
      .sort((a, b) => a.date.localeCompare(b.date));
    setWeightLogs(next);
    lsSet("rf:weightLogs", next);
    setNewWeight("");
    flash("✓ Pesée sauvegardée !");
  }

  function saveProfile() {
    setProfile(profileDraft);
    lsSet("rf:profile", profileDraft);
    setEditingProfile(false);
    flash("✓ Profil mis à jour !");
  }

  const meals = isRunDay ? MEALS_RUNNING : MEALS_REST;
  const totalKcal = isRunDay ? 1800 : 1450;
  const consumedKcal = meals.reduce((sum, m) => checkedMeals[m.id] ? sum + m.kcal : sum, 0);
  const pct = Math.min(100, Math.round((consumedKcal / totalKcal) * 100));
  const waterDone = Object.values(checkedWater).filter(Boolean).length;
  const weeksPassed = getWeeksPassed(profile.startDate, profile.weeks);
  const weightLost = weightLogs.length > 1 ? Math.max(0, profile.weight - weightLogs[weightLogs.length - 1].weight) : 0;
  const remaining = Math.max(0, profile.goal - weightLost).toFixed(1);

  const TABS = [
    { id: "today", label: "Aujourd'hui", emoji: "📋" },
    { id: "progress", label: "Progrès", emoji: "📈" },
    { id: "tips", label: "Conseils", emoji: "💡" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#0d1b12 0%,#132318 50%,#0d1b12 100%)", fontFamily: "'DM Sans','Segoe UI',sans-serif", color: "#e8f5e9", paddingBottom: 40 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;700&family=Fraunces:wght@700;900&display=swap');
        *{box-sizing:border-box;margin:0;}
        body{background:#0d1b12;}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-thumb{background:#2d6a4f;border-radius:2px;}
        .mc{background:rgba(255,255,255,.04);border:1px solid rgba(64,145,108,.15);border-radius:16px;padding:16px;margin-bottom:12px;transition:all .25s;cursor:pointer;}
        .mc:hover{background:rgba(64,145,108,.08);border-color:rgba(64,145,108,.4);}
        .mc.ck{background:rgba(45,106,79,.2);border-color:#2d6a4f;}
        .wb{width:42px;height:42px;border-radius:50%;border:2px solid rgba(56,189,248,.25);background:rgba(56,189,248,.04);color:#7dd3fc;font-size:17px;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;}
        .wb.dn{background:rgba(56,189,248,.22);border-color:#38bdf8;}
        .wb:hover{transform:scale(1.12);}
        .tb{flex:1;padding:10px 4px;background:transparent;border:none;color:rgba(232,245,233,.38);font-family:'DM Sans',sans-serif;font-size:11.5px;font-weight:500;cursor:pointer;border-radius:12px;transition:all .2s;display:flex;flex-direction:column;align-items:center;gap:3px;}
        .tb.ac{background:rgba(45,106,79,.35);color:#86efac;}
        .ring{transform:rotate(-90deg);}
        .tp{opacity:0;transform:translateY(7px);transition:all .35s ease;}
        .tp.in{opacity:1;transform:translateY(0);}
        .pill{display:flex;background:rgba(255,255,255,.05);border-radius:50px;padding:4px;gap:4px;}
        .po{flex:1;padding:8px 10px;border:none;border-radius:50px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;cursor:pointer;transition:all .22s;background:transparent;color:rgba(232,245,233,.45);}
        .po.ac{background:#2d6a4f;color:#d8f3dc;box-shadow:0 2px 12px rgba(45,106,79,.45);}
        .fi{background:rgba(255,255,255,.05);border:1px solid rgba(64,145,108,.3);border-radius:10px;color:#e8f5e9;font-family:'DM Sans',sans-serif;font-size:15px;padding:9px 13px;width:100%;outline:none;}
        .fi:focus{border-color:#40916c;}
        .bg{background:#2d6a4f;border:none;border-radius:11px;color:#d8f3dc;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;padding:10px 16px;cursor:pointer;transition:all .18s;}
        .bg:hover{background:#40916c;transform:translateY(-1px);}
        .gh{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:11px;color:rgba(232,245,233,.6);font-family:'DM Sans',sans-serif;font-size:13px;padding:10px 16px;cursor:pointer;transition:all .18s;}
        .gh:hover{background:rgba(255,255,255,.09);}
        .toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:#2d6a4f;color:#d8f3dc;padding:10px 22px;border-radius:50px;font-size:13px;font-weight:600;box-shadow:0 4px 20px rgba(0,0,0,.4);pointer-events:none;z-index:999;white-space:nowrap;}
        .ir{display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12px;}
        .ir:last-child{border-bottom:none;}
        .sc{background:rgba(255,255,255,.04);border:1px solid rgba(64,145,108,.13);border-radius:15px;padding:14px;text-align:center;}
      `}</style>

      {toast && <div className="toast">{toast}</div>}

      {/* HEADER */}
      <div style={{ background: "linear-gradient(180deg,#132318 0%,transparent 100%)", padding: "26px 20px 16px", position: "sticky", top: 0, zIndex: 10, backdropFilter: "blur(18px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <p style={{ fontSize: 10.5, color: "#4ade80", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 3 }}>RunFuel 🏃‍♀️</p>
            <h1 style={{ fontFamily: "'Fraunces',Georgia,serif", fontSize: 24, fontWeight: 900, color: "#f0fdf4" }}>Mon Programme</h1>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: 9.5, color: "rgba(232,245,233,.38)", marginBottom: 1 }}>Objectif</p>
            <p style={{ fontSize: 22, fontWeight: 800, color: "#4ade80", fontFamily: "'Fraunces',serif" }}>−{profile.goal} kg</p>
            <button onClick={() => { setProfileDraft(profile); setEditingProfile(true); }} style={{ fontSize: 10, color: "rgba(232,245,233,.35)", background: "none", border: "none", cursor: "pointer", marginTop: 2, textDecoration: "underline" }}>modifier profil</button>
          </div>
        </div>
        <div style={{ marginTop: 12, background: "rgba(45,106,79,.14)", border: "1px solid rgba(45,106,79,.22)", borderRadius: 12, padding: "10px 13px", minHeight: 38, display: "flex", alignItems: "center" }}>
          <p className={`tp ${animIn ? "in" : ""}`} style={{ fontSize: 11.5, color: "#86efac", lineHeight: 1.45 }}>{TIPS[tip]}</p>
        </div>
      </div>

      {/* TABS */}
      <div style={{ display: "flex", gap: 6, padding: "0 20px 14px", position: "sticky", top: 144, zIndex: 9 }}>
        {TABS.map(t => (
          <button key={t.id} className={`tb ${tab === t.id ? "ac" : ""}`} onClick={() => setTab(t.id)}>
            <span style={{ fontSize: 17 }}>{t.emoji}</span>{t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "0 20px" }}>

        {/* MODAL PROFIL */}
        {editingProfile && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", zIndex: 50, display: "flex", alignItems: "flex-end" }} onClick={() => setEditingProfile(false)}>
            <div style={{ background: "#132318", borderRadius: "20px 20px 0 0", padding: "24px 20px 36px", width: "100%", border: "1px solid rgba(64,145,108,.25)" }} onClick={e => e.stopPropagation()}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
                <p style={{ fontFamily: "'Fraunces',serif", fontSize: 20, fontWeight: 800, color: "#f0fdf4" }}>Mon profil</p>
                <button className="gh" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => setEditingProfile(false)}>✕</button>
              </div>
              {[
                { label: "Poids de départ (kg)", key: "weight", step: "0.1" },
                { label: "Taille (cm)", key: "height", step: "1" },
                { label: "Âge", key: "age", step: "1" },
                { label: "Objectif perte (kg)", key: "goal", step: "0.5" },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 12 }}>
                  <p style={{ fontSize: 10.5, color: "rgba(232,245,233,.42)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>{f.label}</p>
                  <input className="fi" type="number" step={f.step} value={profileDraft[f.key]}
                    onChange={e => setProfileDraft(d => ({ ...d, [f.key]: parseFloat(e.target.value) || d[f.key] }))} />
                </div>
              ))}
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 10.5, color: "rgba(232,245,233,.42)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Date de départ</p>
                <input className="fi" type="date" value={profileDraft.startDate}
                  onChange={e => setProfileDraft(d => ({ ...d, startDate: e.target.value }))} />
              </div>
              <button className="bg" style={{ width: "100%", padding: 13, fontSize: 15 }} onClick={saveProfile}>💾 Enregistrer</button>
            </div>
          </div>
        )}

        {/* TAB AUJOURD'HUI */}
        {tab === "today" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <svg width={108} height={108} className="ring">
                  <circle cx={54} cy={54} r={45} fill="none" stroke="rgba(45,106,79,.18)" strokeWidth={8} />
                  <circle cx={54} cy={54} r={45} fill="none" stroke={pct >= 100 ? "#f97316" : "#4ade80"}
                    strokeWidth={8} strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - pct / 100)}`}
                    style={{ transition: "stroke-dashoffset .55s ease" }} />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <p style={{ fontSize: 20, fontWeight: 800, color: "#f0fdf4", lineHeight: 1 }}>{consumedKcal}</p>
                  <p style={{ fontSize: 9.5, color: "rgba(232,245,233,.45)" }}>/ {totalKcal} kcal</p>
                  <p style={{ fontSize: 10, color: pct >= 100 ? "#f97316" : "#4ade80", fontWeight: 700, marginTop: 2 }}>{pct}%</p>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 11, color: "rgba(232,245,233,.45)", marginBottom: 7 }}>Journée</p>
                <div className="pill">
                  <button className={`po ${isRunDay ? "ac" : ""}`} onClick={() => setRunDay(true)}>🏃 Course</button>
                  <button className={`po ${!isRunDay ? "ac" : ""}`} onClick={() => setRunDay(false)}>😴 Repos</button>
                </div>
                <div style={{ display: "flex", gap: 7, marginTop: 9 }}>
                  {[
                    { label: "Restant", value: `${totalKcal - consumedKcal} kcal`, color: "#fbbf24" },
                    { label: "Repas", value: `${Object.values(checkedMeals).filter(Boolean).length}/${meals.length}`, color: "#4ade80" },
                  ].map(s => (
                    <div key={s.label} style={{ flex: 1, background: "rgba(255,255,255,.04)", borderRadius: 10, padding: "7px 9px" }}>
                      <p style={{ fontSize: 8.5, color: "rgba(232,245,233,.38)", textTransform: "uppercase", letterSpacing: .8 }}>{s.label}</p>
                      <p style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p style={{ fontSize: 10.5, color: "rgba(232,245,233,.38)", textTransform: "uppercase", letterSpacing: 2, marginBottom: 9, fontWeight: 600 }}>Repas du jour</p>
            {meals.map(m => (
              <div key={m.id} className={`mc ${checkedMeals[m.id] ? "ck" : ""}`} onClick={() => toggleMeal(m.id)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 22 }}>{m.emoji}</span>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 13.5, color: "#f0fdf4" }}>{m.label}</p>
                      <p style={{ fontSize: 10.5, color: "rgba(232,245,233,.38)" }}>{m.time}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: checkedMeals[m.id] ? "#4ade80" : "#fbbf24" }}>{m.kcal} kcal</span>
                    <div style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${checkedMeals[m.id] ? "#4ade80" : "rgba(232,245,233,.18)"}`, background: checkedMeals[m.id] ? "#2d6a4f" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, transition: "all .18s" }}>
                      {checkedMeals[m.id] && "✓"}
                    </div>
                  </div>
                </div>
                {checkedMeals[m.id] && (
                  <div style={{ paddingTop: 10, marginTop: 8, borderTop: "1px solid rgba(64,145,108,.18)" }}>
                    {m.items.map((item, i) => (
                      <div key={i} className="ir">
                        <span style={{ color: "rgba(232,245,233,.65)" }}>{item.name}</span>
                        <div style={{ display: "flex", gap: 10 }}>
                          <span style={{ color: "rgba(232,245,233,.35)" }}>{item.qty}</span>
                          {item.kcal > 0 && <span style={{ color: "#fbbf24", fontWeight: 600 }}>{item.kcal} kcal</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <p style={{ fontSize: 10.5, color: "rgba(232,245,233,.38)", textTransform: "uppercase", letterSpacing: 2, margin: "18px 0 9px", fontWeight: 600 }}>Hydratation 💧 {waterDone}/{WATER_SCHEDULE.length}</p>
            <div style={{ background: "rgba(56,189,248,.04)", border: "1px solid rgba(56,189,248,.14)", borderRadius: 16, padding: 15 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 11 }}>
                {WATER_SCHEDULE.map((w, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                    <button className={`wb ${checkedWater[i] ? "dn" : ""}`} onClick={() => toggleWater(i)}>
                      {checkedWater[i] ? "💧" : "○"}
                    </button>
                    <p style={{ fontSize: 8, color: "rgba(232,245,233,.28)", textAlign: "center", maxWidth: 44 }}>{w.qty}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ flex: 1, height: 6, background: "rgba(56,189,248,.12)", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(waterDone / WATER_SCHEDULE.length) * 100}%`, background: "linear-gradient(90deg,#38bdf8,#7dd3fc)", borderRadius: 3, transition: "width .4s ease" }} />
                </div>
                <span style={{ fontSize: 12, color: "#7dd3fc", fontWeight: 600 }}>{Math.round((waterDone / WATER_SCHEDULE.length) * 2500)} ml</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB PROGRÈS */}
        {tab === "progress" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 9, marginBottom: 18 }}>
              {[
                { label: "Perdu", value: `${weightLost.toFixed(1)} kg`, color: "#4ade80", emoji: "📉" },
                { label: "Restant", value: `${remaining} kg`, color: "#fbbf24", emoji: "🎯" },
                { label: "Semaines", value: `${weeksPassed.toFixed(1)}/4`, color: "#c084fc", emoji: "📅" },
              ].map(s => (
                <div key={s.label} className="sc">
                  <p style={{ fontSize: 18, marginBottom: 3 }}>{s.emoji}</p>
                  <p style={{ fontSize: 17, fontWeight: 800, color: s.color, fontFamily: "'Fraunces',serif" }}>{s.value}</p>
                  <p style={{ fontSize: 9.5, color: "rgba(232,245,233,.38)", marginTop: 2 }}>{s.label}</p>
                </div>
              ))}
            </div>

            <div style={{ background: "rgba(255,255,255,.04)", borderRadius: 15, padding: 15, marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                <p style={{ fontSize: 12.5, fontWeight: 600, color: "#f0fdf4" }}>Progression vers l'objectif</p>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#4ade80" }}>{Math.round((weightLost / profile.goal) * 100)}%</p>
              </div>
              <div style={{ height: 11, background: "rgba(255,255,255,.07)", borderRadius: 6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (weightLost / profile.goal) * 100)}%`, background: "linear-gradient(90deg,#2d6a4f,#4ade80)", borderRadius: 6, transition: "width .8s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 9.5, color: "rgba(232,245,233,.28)" }}>
                <span>{profile.weight} kg (départ)</span>
                <span>🏁 {(profile.weight - profile.goal).toFixed(1)} kg (objectif)</span>
              </div>
            </div>

            <div style={{ background: "rgba(255,255,255,.04)", borderRadius: 15, padding: 15, marginBottom: 14 }}>
              <p style={{ fontSize: 12.5, fontWeight: 600, color: "#f0fdf4", marginBottom: 14 }}>Courbe de poids</p>
              {weightLogs.length < 2 ? (
                <p style={{ fontSize: 12, color: "rgba(232,245,233,.35)", textAlign: "center", padding: "20px 0" }}>Ajoute ta première pesée 👇</p>
              ) : (
                <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 90 }}>
                  {weightLogs.map((l, i) => {
                    const minW = Math.min(...weightLogs.map(x => x.weight)) - 0.5;
                    const maxW = Math.max(...weightLogs.map(x => x.weight)) + 0.2;
                    const barH = Math.max(10, ((l.weight - minW) / (maxW - minW)) * 90);
                    const isLast = i === weightLogs.length - 1;
                    return (
                      <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                        <p style={{ fontSize: 9, color: isLast ? "#4ade80" : "rgba(232,245,233,.4)", fontWeight: 600 }}>{l.weight}</p>
                        <div style={{ width: "100%", height: barH, background: isLast ? "linear-gradient(180deg,#4ade80,#2d6a4f)" : "rgba(45,106,79,.38)", borderRadius: "5px 5px 0 0" }} />
                        <p style={{ fontSize: 8, color: "rgba(232,245,233,.25)" }}>{l.date.slice(5)}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ background: "rgba(255,255,255,.04)", borderRadius: 15, padding: 15, marginBottom: 14 }}>
              <p style={{ fontSize: 12.5, fontWeight: 600, color: "#f0fdf4", marginBottom: 10 }}>Ajouter une pesée</p>
              <div style={{ display: "flex", gap: 9, alignItems: "center" }}>
                <input className="fi" type="number" step="0.1" placeholder="ex: 53.7" value={newWeight} onChange={e => setNewWeight(e.target.value)} style={{ flex: 1 }} />
                <span style={{ fontSize: 12, color: "rgba(232,245,233,.38)" }}>kg</span>
                <button className="bg" onClick={addWeight}>💾 Sauver</button>
              </div>
              <p style={{ fontSize: 10.5, color: "rgba(232,245,233,.28)", marginTop: 7 }}>Pèse-toi le matin à jeun.</p>
            </div>

            {weightLogs.length > 0 && (
              <div style={{ background: "rgba(255,255,255,.04)", borderRadius: 15, padding: 15 }}>
                <p style={{ fontSize: 12.5, fontWeight: 600, color: "#f0fdf4", marginBottom: 10 }}>Historique</p>
                {[...weightLogs].reverse().map((l, i) => (
                  <div key={i} className="ir">
                    <span style={{ color: i === 0 ? "#4ade80" : "rgba(232,245,233,.55)", fontWeight: i === 0 ? 600 : 400 }}>{i === 0 ? "📍 " : ""}{l.date}</span>
                    <span style={{ color: i === 0 ? "#4ade80" : "rgba(232,245,233,.55)", fontWeight: 700 }}>{l.weight} kg</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB CONSEILS */}
        {tab === "tips" && (
          <div>
            <div style={{ background: "linear-gradient(135deg,rgba(45,106,79,.28),rgba(45,106,79,.09))", border: "1px solid rgba(64,145,108,.28)", borderRadius: 17, padding: 17, marginBottom: 14 }}>
              <p style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 2, color: "#4ade80", fontWeight: 700, marginBottom: 7 }}>Ton métabolisme de base</p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <p style={{ fontSize: 40, fontWeight: 900, fontFamily: "'Fraunces',serif", color: "#f0fdf4" }}>{getMB(profile)}</p>
                <p style={{ fontSize: 15, color: "rgba(232,245,233,.55)" }}>kcal/jour</p>
              </div>
              <p style={{ fontSize: 11.5, color: "rgba(232,245,233,.45)", marginTop: 4 }}>Budget réel : 1 450–1 800 kcal selon la journée.</p>
            </div>
            {[
              { emoji: "🔬", title: "Pourquoi 1 200 kcal est trop peu", color: "#f97316", content: "Avec 1 200 kcal et 45 min de course, ton corps reçoit ~700 kcal nettes. Il entre en mode survie : ralentit le métabolisme et brûle les muscles, pas la graisse." },
              { emoji: "⚡", title: "La fenêtre anabolique", color: "#facc15", content: "Les 30 min après ta course, les muscles absorbent protéines et glucides 2× plus vite. Yaourt grec + myrtilles = combo parfait." },
              { emoji: "🌡️", title: "Running par chaleur", color: "#ef4444", content: "Au-delà de 28°C, ton coeur travaille déjà plus fort. Réduis l'intensité, cours tôt ou tard, bois toutes les 20 min." },
              { emoji: "💧", title: "Hydratation & électrolytes", color: "#38bdf8", content: "Tu peux perdre 1-1,5 L/heure en courant. Sel + citron dans ton eau = électrolytes naturels." },
              { emoji: "😴", title: "Sommeil & perte de poids", color: "#a78bfa", content: "Dormir 7-8h régule ghréline (faim) et leptine (satiété). Mal dormi = +24% de calories le lendemain." },
              { emoji: "🥩", title: "Les protéines, tes alliées", color: "#4ade80", content: "90-100g de protéines/jour préserve les muscles. Elles demandent 30% d'énergie à digérer — elles brûlent en étant mangées !" },
            ].map((c, i) => (
              <div key={i} style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.07)", borderLeft: `3px solid ${c.color}`, borderRadius: 13, padding: "13px 15px", marginBottom: 11 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 7 }}>
                  <span style={{ fontSize: 19 }}>{c.emoji}</span>
                  <p style={{ fontWeight: 700, fontSize: 12.5, color: c.color }}>{c.title}</p>
                </div>
                <p style={{ fontSize: 12, color: "rgba(232,245,233,.6)", lineHeight: 1.6 }}>{c.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
