import { useState, useMemo, useEffect, useRef } from "react";

const C = {
  bg:      "#0A0A0A",
  surface: "#141414",
  surface2:"#1C1C1C",
  border:  "#2A2A2A",
  text:    "#F5F5F5",
  muted:   "#6B6B6B",
  green:   "#22C55E",
  red:     "#EF4444",
  orange:  "#F97316",
  amber:   "#FBBF24",
};

const CATEGORIES = {
  alimentacao: { label: "Alimentação", icon: "🍽️", color: "#F97316" },
  transporte:  { label: "Transporte",  icon: "🚗", color: "#FBBF24" },
  moradia:     { label: "Moradia",     icon: "🏠", color: "#A78BFA" },
  saude:       { label: "Saúde",       icon: "💊", color: "#EF4444" },
  lazer:       { label: "Lazer",       icon: "🎬", color: "#EC4899" },
  educacao:    { label: "Educação",    icon: "📚", color: "#22C55E" },
  outros:      { label: "Outros",      icon: "📦", color: "#6B6B6B" },
};

const DEFAULT_SUBSCRIPTIONS = [
  { id: 1, name: "Netflix",  value: 39.9,  day: 15, icon: "🎬" },
  { id: 2, name: "Spotify",  value: 21.9,  day: 10, icon: "🎵" },
  { id: 3, name: "Academia", value: 90.0,  day: 5,  icon: "💪" },
  { id: 4, name: "Internet", value: 109.9, day: 20, icon: "📡" },
];

const DEFAULT_BILLS = [
  { id: 1, name: "IPVA",            value: 1200, date: "2026-07-15", icon: "🚗" },
  { id: 2, name: "IPTU",            value: 850,  date: "2026-08-10", icon: "🏠" },
  { id: 3, name: "Seguro do carro", value: 320,  date: "2026-07-28", icon: "🛡️" },
];

const DEFAULT_GOALS = [
  { id: 1, category: "alimentacao", limit: 500 },
  { id: 2, category: "transporte",  limit: 300 },
  { id: 3, category: "lazer",       limit: 200 },
];

function fmt(v) {
  return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function today() { return new Date().toISOString().split("T")[0]; }
function useLS(key, def) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : def; }
    catch { return def; }
  });
  function set(v) {
    setVal(v);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
  }
  return [val, set];
}

const inp = {
  width: "100%", background: C.bg, border: 1px solid ${C.border},
  borderRadius: 10, padding: "12px 14px", color: C.text, fontSize: 14,
  marginBottom: 10, boxSizing: "border-box", outline: "none",
};

// ─── Tela de PIN ────────────────────────────────────────────────
function PinScreen({ savedPin, onSuccess }) {
  const [digits, setDigits]     = useState([]);
  const [isCreate, setIsCreate] = useState(!savedPin);
  const [confirm, setConfirm]   = useState(false);
  const [tempPin, setTempPin]   = useState("");
  const [error, setError]       = useState("");
  const [shake, setShake]       = useState(false);

  function doShake() {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  }

  function press(d) {
    if (digits.length >= 4) return;
    const next = [...digits, d];
    setDigits(next);
    setError("");

    if (next.length === 4) {
      const code = next.join("");
      setTimeout(() => {
        if (isCreate) {
          if (!confirm) {
            setTempPin(code);
            setConfirm(true);
            setDigits([]);
          } else {
            if (code === tempPin) {
              try { localStorage.setItem("fmd_pin", code); } catch {}
              onSuccess();
            } else {
              setError("PINs diferentes. Tente novamente.");
              setTempPin("");
              setConfirm(false);
              setDigits([]);
              doShake();
            }
          }
        } else {
          if (code === savedPin) {
            onSuccess();
          } else {
            setError("PIN incorreto.");
            setDigits([]);
            doShake();
          }
        }
      }, 150);
    }
  }

  function del() { setDigits(d => d.slice(0, -1)); setError(""); }

  const title   = isCreate ? (confirm ? "Confirme seu PIN" : "Crie seu PIN") : "Digite seu PIN";
  const subtitle = isCreate
    ? (confirm ? "Digite novamente para confirmar" : "Escolha 4 dígitos para proteger o app")
    : "Finanças MD";

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: C.orange, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 20, color: "#000", marginBottom: 24 }}>MD</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 36, textAlign: "center" }}>{subtitle}</div>

      {/* Bolinhas */}
      <div style={{ display: "flex", gap: 16, marginBottom: 12, transform: shake ? "translateX(-8px)" : "none", transition: "transform 0.1s" }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", background: digits.length > i ? C.orange : C.border, border: 2px solid ${digits.length > i ? C.orange : C.muted}, transition: "background .15s" }} />
        ))}
      </div>

      {error && <div style={{ fontSize: 12, color: C.red, marginBottom: 16 }}>{error}</div>}
      {!error && <div style={{ height: 28 }} />}

      {/* Teclado */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 72px)", gap: 12 }}>
        {[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map((k, i) => (
          <button key={i} onClick={() => k === "⌫" ? del() : k !== "" ? press(String(k)) : null}
            style={{ height: 72, borderRadius: 16, border: "none", fontSize: k === "⌫" ? 22 : 24, fontWeight: 600,
              background: k === "" ? "transparent" : C.surface,
              color: k === "⌫" ? C.muted : C.text, cursor: k === "" ? "default" : "pointer",
              boxShadow: k !== "" && k !== "" ? 0 2px 8px #0005 : "none" }}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  // ── PIN ──
  const [savedPin]    = useState(() => { try { return localStorage.getItem("fmd_pin") || ""; } catch { return ""; } });
  const [unlocked, setUnlocked] = useState(false);

  const [tab, setTab] = useState("dashboard");
  const [transactions,   setTransactions]   = useLS("fmd_tx",   []);
  const [subscriptions,  setSubscriptions]  = useLS("fmd_subs", DEFAULT_SUBSCRIPTIONS);
  const [bills,          setBills]          = useLS("fmd_bills", DEFAULT_BILLS);
  const [goals,          setGoals]          = useLS("fmd_goals", DEFAULT_GOALS);

  const now = new Date();
  const [selYear,  setSelYear]  = useState(now.getFullYear());
  const [selMonth, setSelMonth] = useState(now.getMonth() + 1);
  const monthKey = ${selYear}-${String(selMonth).padStart(2, "0")};

  const [showAddTx,     setShowAddTx]     = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [showAddSub,    setShowAddSub]    = useState(false);
  const [showAddBill,   setShowAddBill]   = useState(false);
  const [showAddGoal,   setShowAddGoal]   = useState(false);

  const [newTx,   setNewTx]   = useState({ type: "saida", desc: "", value: "", category: "alimentacao", date: today() });
  const [newSub,  setNewSub]  = useState({ name: "", value: "", day: "", icon: "📦" });
  const [newBill, setNewBill] = useState({ name: "", value: "", date: "", icon: "📦" });
  const [newGoal, setNewGoal] = useState({ category: "alimentacao", limit: "" });

  const [waMsgs,    setWaMsgs]    = useState([{ from: "bot", text: "Olá! 👋 Fale ou escreva um gasto e eu registro.\n\nEx: Gastei R$ 80 no mercado hoje" }]);
  const [waInput,   setWaInput]   = useState("");
  const [waLoading, setWaLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // ── Voice ──
  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Seu navegador não suporta voz. Use o Safari."); return; }
    const r = new SR();
    r.lang = "pt-BR";
    r.interimResults = false;
    r.onresult = e => {
      const text = e.results[0][0].transcript;
      setWaInput(text);
      setIsListening(false);
    };
    r.onerror = () => setIsListening(false);
    r.onend   = () => setIsListening(false);
    recognitionRef.current = r;
    r.start();
    setIsListening(true);
  }

  function stopVoice() {
    recognitionRef.current?.stop();
    setIsListening(false);
  }

  const monthTx = useMemo(() =>
    transactions.filter(t => t.date.startsWith(monthKey)), [transactions, monthKey]);

  const totalEntradas = useMemo(() =>
    monthTx.filter(t => t.type === "entrada").reduce((s, t) => s + t.value, 0), [monthTx]);
  const totalSaidas = useMemo(() =>
    monthTx.filter(t => t.type === "saida").reduce((s, t) => s + t.value, 0), [monthTx]);
  const saldo = totalEntradas - totalSaidas;

  const spendByCategory = useMemo(() => {
    const map = {};
    monthTx.filter(t => t.type === "saida").forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.value;
    });
    return map;
  }, [monthTx]);

  const heatmapData = useMemo(() => {
    const days = {};
    monthTx.filter(t => t.type === "saida").forEach(t => {
      const d = parseInt(t.date.split("-")[2]);
      days[d] = (days[d] || 0) + t.value;
    });
    return days;
  }, [monthTx]);

  const maxHeat    = useMemo(() => Math.max(...Object.values(heatmapData), 1), [heatmapData]);
  const daysInMonth = new Date(selYear, selMonth, 0).getDate();
  const MONTH_NAMES = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

  function prevMonth() {
    if (selMonth === 1) { setSelMonth(12); setSelYear(y => y - 1); }
    else setSelMonth(m => m - 1);
  }
  function nextMonth() {
    if (selMonth === 12) { setSelMonth(1); setSelYear(y => y + 1); }
    else setSelMonth(m => m + 1);
  }

  function addTransaction() {
    if (!newTx.desc || !newTx.value) return;
    setTransactions(prev => [...prev, { ...newTx, id: Date.now(), value: parseFloat(newTx.value) }]);
    setNewTx({ type: "saida", desc: "", value: "", category: "alimentacao", date: today() });
    setShowAddTx(false);
  }
  function delTransaction(id) { setTransactions(prev => prev.filter(t => t.id !== id)); }
  function addSubscription() {
    if (!newSub.name || !newSub.value || !newSub.day) return;
    setSubscriptions(prev => [...prev, { ...newSub, id: Date.now(), value: parseFloat(newSub.value), day: parseInt(newSub.day) }]);
    setNewSub({ name: "", value: "", day: "", icon: "📦" });
    setShowAddSub(false);
  }
  function delSubscription(id) { setSubscriptions(prev => prev.filter(s => s.id !== id)); }
  function addBill() {
    if (!newBill.name || !newBill.value || !newBill.date) return;
    setBills(prev => [...prev, { ...newBill, id: Date.now(), value: parseFloat(newBill.value) }]);
    setNewBill({ name: "", value: "", date: "", icon: "📦" });
    setShowAddBill(false);
  }
  function delBill(id) { setBills(prev => prev.filter(b => b.id !== id)); }
  function addGoal() {
    if (!newGoal.limit) return;
    setGoals(prev => {
      const existing = prev.findIndex(g => g.category === newGoal.category);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], limit: parseFloat(newGoal.limit) };
        return updated;
      }
      return [...prev, { ...newGoal, id: Date.now(), limit: parseFloat(newGoal.limit) }];
    });
    setNewGoal({ category: "alimentacao", limit: "" });
    setShowAddGoal(false);
  }
  function delGoal(id) { setGoals(prev => prev.filter(g => g.id !== id)); }

  async function sendWaMessage() {
    if (!waInput.trim() || waLoading) return;
    const userMsg = waInput.trim();
    setWaInput("");
    setWaMsgs(prev => [...prev, { from: "user", text: userMsg }]);
    setWaLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Você é um assistente financeiro. O usuário enviou: "${userMsg}".
Extraia as informações de gasto ou receita e responda SOMENTE em JSON sem markdown:
{"type":"saida","desc":"descrição curta","value":0.0,"category":"alimentacao|transporte|moradia|saude|lazer|educacao|outros","date":"YYYY-MM-DD","reply":"mensagem curta confirmando"}
Se for receita use type:"entrada". Se não for financeiro: {"type":null,"reply":"orientação"}
Data hoje: ${today()}.`
          }]
        })
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "{}";
      let parsed;
      try { parsed = JSON.parse(text.replace(/json|/g, "").trim()); } catch { parsed = {}; }
      if (parsed.type) {
        setTransactions(prev => [...prev, {
          id: Date.now(), type: parsed.type, desc: parsed.desc,
          value: parsed.value, category: parsed.category || "outros",
          date: parsed.date || today(),
        }]);
      }
      setWaMsgs(prev => [...prev, { from: "bot", text: parsed.reply || "Não entendi. Tente novamente." }]);
    } catch {
      setWaMsgs(prev => [...prev, { from: "bot", text: "Erro ao processar. Tente novamente." }]);
    }
    setWaLoading(false);
  }

  const tabs = [
    { id: "dashboard",     label: "Início",    icon: "◈" },
    { id: "transactions",  label: "Transações",icon: "↕️" },
    { id: "subscriptions", label: "Contas",    icon: "📋" },
    { id: "goals",         label: "Metas",     icon: "◎" },
  ];

  // ── PIN guard ──
  if (!unlocked) {
    return <PinScreen savedPin={savedPin} onSuccess={() => setUnlocked(true)} />;
  }

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", background: C.bg, minHeight: "100vh", color: C.text, paddingBottom: 20 }}>

      {/* ── Header com safe area ── */}
      <div style={{ background: C.surface, borderBottom: 1px solid ${C.border}, paddingTop: "max(20px, env(safe-area-inset-top))", paddingBottom: 14, paddingLeft: 18, paddingRight: 18, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: C.orange, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 13, color: "#000" }}>MD</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: -0.3 }}>Finanças MD</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button onClick={prevMonth} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 14, padding: 0 }}>‹</button>
              <span style={{ fontSize: 10, color: C.muted, letterSpacing: 1, textTransform: "uppercase" }}>{MONTH_NAMES[selMonth - 1]} {selYear}</span>
              <button onClick={nextMonth} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 14, padding: 0 }}>›</button>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setShowAssistant(true)}
            style={{ background: "#1a2e1a", border: 1px solid ${C.green}40, borderRadius: 10, padding: "8px 12px", color: C.green, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
            💬
          </button>
          <button onClick={() => setShowAddTx(true)}
            style={{ background: C.orange, border: "none", borderRadius: 10, padding: "8px 16px", color: "#000", fontWeight: 900, fontSize: 20, cursor: "pointer", lineHeight: 1 }}>
            +
          </button>
        </div>
      </div>

      {/* ── Nav ── */}
      <div style={{ display: "flex", background: C.surface, borderBottom: 1px solid ${C.border}, position: "sticky", top: 63, zIndex: 49 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ flex: 1, padding: "11px 4px", border: "none", background: "none",
              color: tab === t.id ? C.orange : C.muted,
              fontWeight: tab === t.id ? 700 : 400, fontSize: 10, cursor: "pointer",
              borderBottom: tab === t.id ? 2px solid ${C.orange} : "2px solid transparent",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <span style={{ fontSize: 15 }}>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "16px", maxWidth: 480, margin: "0 auto" }}>

        {/* ════ DASHBOARD ════ */}
        {tab === "dashboard" && (<>
          <div style={{ background: C.surface, borderRadius: 16, padding: "20px 18px", marginBottom: 12, border: 1px solid ${C.border} }}>
            <div style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 6 }}>Saldo — {MONTH_NAMES[selMonth-1]}</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: saldo >= 0 ? C.green : C.red, letterSpacing: -1 }}>{fmt(saldo)}</div>
            <div style={{ display: "flex", gap: 20, marginTop: 14 }}>
              <div>
                <div style={{ fontSize: 10, color: C.muted, marginBottom: 2 }}>↑ ENTRADAS</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.green }}>{fmt(totalEntradas)}</div>
              </div>
              <div style={{ width: 1, background: C.border }} />
              <div>
                <div style={{ fontSize: 10, color: C.muted, marginBottom: 2 }}>↓ SAÍDAS</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.red }}>{fmt(totalSaidas)}</div>
              </div>
            </div>
          </div>

          <div style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12, border: 1px solid ${C.border} }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1.2 }}>Gastos por dia</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                const val = heatmapData[day] || 0;
                const intensity = val / maxHeat;
                let bg = C.surface2;
                if (val > 0) {
                  if (intensity < 0.33)      bg = rgba(251,191,36,${0.2 + intensity * 1.5});
                  else if (intensity < 0.66) bg = rgba(249,115,22,${0.3 + intensity});
                  else                       bg = rgba(239,68,68,${0.5 + intensity * 0.5});
                }
                return (
                  <div key={day} title={Dia ${day}: ${fmt(val)}}
                    style={{ aspectRatio: "1", borderRadius: 5, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: intensity > 0.5 ? "#fff" : C.muted, border: 1px solid ${C.border} }}>
                    {day}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 10, fontSize: 10, color: C.muted }}>
              <span>Baixo</span>
              {["#FBBF2440","#F9731680","#EF4444"].map((c, i) =>
                <div key={i} style={{ width: 16, height: 7, borderRadius: 2, background: c }} />)}
              <span>Alto</span>
            </div>
          </div>

          {Object.keys(spendByCategory).length > 0 && (
            <div style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12, border: 1px solid ${C.border} }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 14, textTransform: "uppercase", letterSpacing: 1.2 }}>Por categoria</div>
              {Object.entries(spendByCategory).sort((a, b) => b[1] - a[1]).map(([cat, val]) => {
                const pct = (val / totalSaidas) * 100;
                const cc  = CATEGORIES[cat];
                return (
                  <div key={cat} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: 13 }}>{cc.icon} {cc.label}</span>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{fmt(val)}</span>
                    </div>
                    <div style={{ background: C.bg, borderRadius: 4, height: 5, overflow: "hidden" }}>
                      <div style={{ width: ${pct}%, height: "100%", background: cc.color, borderRadius: 4 }} />
                    </div>
                    <div style={{ fontSize: 10, color: C.muted, marginTop: 3 }}>{pct.toFixed(1)}%</div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ background: C.surface, borderRadius: 14, padding: 16, border: 1px solid ${C.border} }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 14, textTransform: "uppercase", letterSpacing: 1.2 }}>Últimas transações</div>
            {monthTx.length === 0
              ? <div style={{ textAlign: "center", color: C.muted, padding: 20, fontSize: 13 }}>Nenhuma transação neste mês.<br/>Toque em + para adicionar.</div>
              : [...monthTx].reverse().slice(0, 5).map(t => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: 1px solid ${C.border} }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: CATEGORIES[t.category]?.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                      {CATEGORIES[t.category]?.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{t.desc}</div>
                      <div style={{ fontSize: 11, color: C.muted }}>{new Date(t.date + "T12:00:00").toLocaleDateString("pt-BR")}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: t.type === "entrada" ? C.green : C.red }}>
                    {t.type === "entrada" ? "+" : "-"}{fmt(t.value)}
                  </div>
                </div>
              ))}
          </div>
        </>)}

        {/* ════ TRANSAÇÕES ════ */}
        {tab === "transactions" && (<>
          <div style={{ marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Transações — {MONTH_NAMES[selMonth-1]}</div>
            <span style={{ fontSize: 12, color: C.muted }}>{monthTx.length} registros</span>
          </div>
          {monthTx.length === 0
            ? <div style={{ textAlign: "center", color: C.muted, padding: 40, fontSize: 13 }}>Nenhuma transação neste mês.</div>
            : [...monthTx].reverse().map(t => (
              <div key={t.id} style={{ background: C.surface, borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", border: 1px solid ${C.border} }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: CATEGORIES[t.category]?.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                    {CATEGORIES[t.category]?.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{t.desc}</div>
                    <div style={{ fontSize: 11, color: C.muted }}>{CATEGORIES[t.category]?.label} · {new Date(t.date + "T12:00:00").toLocaleDateString("pt-BR")}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: t.type === "entrada" ? C.green : C.red }}>
                    {t.type === "entrada" ? "+" : "-"}{fmt(t.value)}
                  </div>
                  <button onClick={() => delTransaction(t.id)} style={{ background: C.red + "20", border: "none", borderRadius: 8, width: 30, height: 30, cursor: "pointer", color: C.red, fontSize: 14 }}>✕</button>
                </div>
              </div>
            ))}
        </>)}

        {/* ════ CONTAS ════ */}
        {tab === "subscriptions" && (<>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Assinaturas fixas</div>
            <button onClick={() => setShowAddSub(true)} style={{ background: C.orange, border: "none", borderRadius: 8, padding: "6px 12px", color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>+ Adicionar</button>
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 16 }}>Total mensal: <strong style={{ color: C.red }}>{fmt(subscriptions.reduce((s, i) => s + i.value, 0))}</strong></div>
          {subscriptions.map(s => (
            <div key={s.id} style={{ background: C.surface, borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", border: 1px solid ${C.border} }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: C.orange + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{s.icon}</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: C.muted }}>Vence todo dia {s.day}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.red }}>{fmt(s.value)}</div>
                <button onClick={() => delSubscription(s.id)} style={{ background: C.red + "20", border: "none", borderRadius: 8, width: 28, height: 28, cursor: "pointer", color: C.red, fontSize: 13 }}>✕</button>
              </div>
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22, marginBottom: 4 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Contas avulsas</div>
            <button onClick={() => setShowAddBill(true)} style={{ background: C.orange, border: "none", borderRadius: 8, padding: "6px 12px", color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>+ Adicionar</button>
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 16 }}>Próximos vencimentos</div>
          {[...bills].sort((a, b) => new Date(a.date) - new Date(b.date)).map(b => {
            const days = Math.ceil((new Date(b.date) - new Date()) / 86400000);
            const urgent = days <= 14 && days >= 0;
            const past   = days < 0;
            return (
              <div key={b.id} style={{ background: C.surface, borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", border: 1px solid ${urgent ? C.orange : past ? C.red + "60" : C.border} }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: C.orange + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{b.icon}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{b.name}</div>
                    <div style={{ fontSize: 11, color: past ? C.red : urgent ? C.orange : C.muted }}>
                      {new Date(b.date + "T12:00:00").toLocaleDateString("pt-BR")} · {past ? "vencida" : em ${days} dias}{urgent && " ⚠️"}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.orange }}>{fmt(b.value)}</div>
                  <button onClick={() => delBill(b.id)} style={{ background: C.red + "20", border: "none", borderRadius: 8, width: 28, height: 28, cursor: "pointer", color: C.red, fontSize: 13 }}>✕</button>
                </div>
              </div>
            );
          })}
        </>)}

        {/* ════ METAS ════ */}
        {tab === "goals" && (<>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Metas de gastos</div>
            <button onClick={() => setShowAddGoal(true)} style={{ background: C.orange, border: "none", borderRadius: 8, padding: "6px 12px", color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>+ Meta</button>
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 16 }}>Limites mensais por categoria</div>
          {goals.map(g => {
            const spent = spendByCategory[g.category] || 0;
            const pct   = Math.min((spent / g.limit) * 100, 100);
            const over  = spent > g.limit;
            const warn  = !over && pct > 80;
            const cc    = CATEGORIES[g.category];
            const barColor = over ? C.red : warn ? C.orange : C.green;
            return (
              <div key={g.id} style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12, border: 1px solid ${over ? C.red : warn ? C.orange + "60" : C.border} }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 20 }}>{cc.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{cc.label}</span>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {over && <span style={{ fontSize: 10, background: C.red+"20", color: C.red, borderRadius: 6, padding: "2px 7px", fontWeight: 700 }}>⚠️ ESTOUROU</span>}
                    {warn && !over && <span style={{ fontSize: 10, background: C.orange+"20", color: C.orange, borderRadius: 6, padding: "2px 7px", fontWeight: 700 }}>ATENÇÃO</span>}
                    <button onClick={() => delGoal(g.id)} style={{ background: C.red+"20", border: "none", borderRadius: 6, width: 24, height: 24, cursor: "pointer", color: C.red, fontSize: 12 }}>✕</button>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.muted, marginBottom: 8 }}>
                  <span>Gasto: <strong style={{ color: barColor }}>{fmt(spent)}</strong></span>
                  <span>Limite: <strong style={{ color: C.text }}>{fmt(g.limit)}</strong></span>
                </div>
                <div style={{ background: C.bg, borderRadius: 6, height: 8, overflow: "hidden" }}>
                  <div style={{ width: ${pct}%, height: "100%", background: barColor, borderRadius: 6, transition: "width .5s" }} />
                </div>
                <div style={{ fontSize: 11, color: barColor, marginTop: 5 }}>
                  {over ? Excedeu em ${fmt(spent - g.limit)} : Restam ${fmt(g.limit - spent)} (${(100-pct).toFixed(0)}%)}
                </div>
              </div>
            );
          })}
        </>)}
      </div>

      {/* ════ MODAL — Nova Transação ════ */}
      {showAddTx && (
        <div style={{ position: "fixed", inset: 0, background: "#000b", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={() => setShowAddTx(false)}>
          <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nova transação</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              {["saida","entrada"].map(tp => (
                <button key={tp} onClick={() => setNewTx(p => ({ ...p, type: tp }))}
                  style={{ flex: 1, padding: 10, borderRadius: 10, border: "none", background: newTx.type === tp ? (tp === "entrada" ? C.green : C.red) : C.border, color: newTx.type === tp ? "#000" : C.muted, fontWeight: 700, cursor: "pointer", fontSize: 13 }}>
                  {tp === "entrada" ? "➕ Receita" : "➖ Gasto"}
                </button>
              ))}
            </div>
            <input value={newTx.desc} onChange={e => setNewTx(p => ({ ...p, desc: e.target.value }))} placeholder="Descrição" style={inp} />
            <input type="number" value={newTx.value} onChange={e => setNewTx(p => ({ ...p, value: e.target.value }))} placeholder="Valor (R$)" style={inp} />
            <select value={newTx.category} onChange={e => setNewTx(p => ({ ...p, category: e.target.value }))} style={{ ...inp, appearance: "none" }}>
              {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
            </select>
            <input type="date" value={newTx.date} onChange={e => setNewTx(p => ({ ...p, date: e.target.value }))} style={{ ...inp, marginBottom: 16 }} />
            <button onClick={addTransaction} style={{ width: "100%", background: C.orange, border: "none", borderRadius: 12, padding: 14, color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>Registrar</button>
          </div>
        </div>
      )}

      {/* ════ MODAL — Assinatura ════ */}
      {showAddSub && (
        <div style={{ position: "fixed", inset: 0, background: "#000b", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={() => setShowAddSub(false)}>
          <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nova assinatura</div>
            <input value={newSub.name} onChange={e => setNewSub(p => ({ ...p, name: e.target.value }))} placeholder="Nome (ex: Netflix)" style={inp} />
            <input value={newSub.icon} onChange={e => setNewSub(p => ({ ...p, icon: e.target.value }))} placeholder="Emoji (ex: 🎬)" style={inp} />
            <input type="number" value={newSub.value} onChange={e => setNewSub(p => ({ ...p, value: e.target.value }))} placeholder="Valor mensal (R$)" style={inp} />
            <input type="number" value={newSub.day} onChange={e => setNewSub(p => ({ ...p, day: e.target.value }))} placeholder="Dia de vencimento (ex: 15)" style={{ ...inp, marginBottom: 16 }} />
            <button onClick={addSubscription} style={{ width: "100%", background: C.orange, border: "none", borderRadius: 12, padding: 14, color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>Adicionar</button>
          </div>
        </div>
      )}

      {/* ════ MODAL — Conta avulsa ════ */}
      {showAddBill && (
        <div style={{ position: "fixed", inset: 0, background: "#000b", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={() => setShowAddBill(false)}>
          <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nova conta avulsa</div>
            <input value={newBill.name} onChange={e => setNewBill(p => ({ ...p, name: e.target.value }))} placeholder="Nome (ex: IPVA)" style={inp} />
            <input value={newBill.icon} onChange={e => setNewBill(p => ({ ...p, icon: e.target.value }))} placeholder="Emoji (ex: 🚗)" style={inp} />
            <input type="number" value={newBill.value} onChange={e => setNewBill(p => ({ ...p, value: e.target.value }))} placeholder="Valor (R$)" style={inp} />
            <input type="date" value={newBill.date} onChange={e => setNewBill(p => ({ ...p, date: e.target.value }))} style={{ ...inp, marginBottom: 16 }} />
            <button onClick={addBill} style={{ width: "100%", background: C.orange, border: "none", borderRadius: 12, padding: 14, color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>Adicionar</button>
          </div>
        </div>
      )}

      {/* ════ MODAL — Meta ════ */}
      {showAddGoal && (
        <div style={{ position: "fixed", inset: 0, background: "#000b", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={() => setShowAddGoal(false)}>
          <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nova meta</div>
            <select value={newGoal.category} onChange={e => setNewGoal(p => ({ ...p, category: e.target.value }))} style={{ ...inp, appearance: "none" }}>
              {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
            </select>
            <input type="number" value={newGoal.limit} onChange={e => setNewGoal(p => ({ ...p, limit: e.target.value }))} placeholder="Limite mensal (R$)" style={{ ...inp, marginBottom: 16 }} />
            <button onClick={addGoal} style={{ width: "100%", background: C.orange, border: "none", borderRadius: 12, padding: 14, color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>Salvar meta</button>
          </div>
        </div>
      )}

      {/* ════ MODAL — Assistente com VOZ ════ */}
      {showAssistant && (
        <div style={{ position: "fixed", inset: 0, background: "#000b", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={() => setShowAssistant(false)}>
          <div style={{ background: "#0D1117", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, margin: "0 auto", height: "70vh", display: "flex", flexDirection: "column" }} onClick={e => e.stopPropagation()}>
            <div style={{ background: "#0f2319", padding: "14px 16px", borderRadius: "20px 20px 0 0", display: "flex", alignItems: "center", gap: 10, borderBottom: 1px solid ${C.green}30 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: C.green+"30", border: 2px solid ${C.green}, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🤖</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>Assistente MD</div>
                <div style={{ fontSize: 11, color: C.green }}>● online</div>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              {waMsgs.map((m, i) => (
                <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
                  <div style={{ maxWidth: "80%", background: m.from === "user" ? "#1a3a1a" : C.surface2, border: 1px solid ${m.from === "user" ? C.green+"40" : C.border}, borderRadius: m.from === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px", padding: "10px 14px", fontSize: 13, color: C.text, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
                    {m.text}
                  </div>
                </div>
              ))}
              {waLoading && (
                <div style={{ display: "flex" }}>
                  <div style={{ background: C.surface2, borderRadius: "12px 12px 12px 2px", padding: "10px 14px", fontSize: 13, color: C.muted }}>digitando...</div>
                </div>
              )}
            </div>
            {/* Input com microfone */}
            <div style={{ padding: "10px 12px", background: C.surface2, display: "flex", gap: 8, alignItems: "center", borderTop: 1px solid ${C.border} }}>
              {/* Botão microfone */}
              <button
                onClick={isListening ? stopVoice : startVoice}
                style={{ width: 40, height: 40, borderRadius: "50%", border: "none", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  background: isListening ? C.red : C.surface,
                  boxShadow: isListening ? 0 0 0 4px ${C.red}40 : "none",
                  transition: "all .2s" }}>
                {isListening ? "⏹️" : "🎙️"}
              </button>
              <input
                value={waInput}
                onChange={e => setWaInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendWaMessage()}
                placeholder={isListening ? "Ouvindo..." : "Fale ou escreva um gasto..."}
                style={{ flex: 1, background: C.bg, border: 1px solid ${isListening ? C.red : C.border}, borderRadius: 20, padding: "10px 16px", color: C.text, fontSize: 14, outline: "none", transition: "border .2s" }}
              />
              <button onClick={sendWaMessage} disabled={waLoading}
                style={{ width: 40, height: 40, borderRadius: "50%", background: C.green, border: "none", cursor: "pointer", fontSize: 16, color: "#000", fontWeight: 700, flexShrink: 0 }}>➤</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
