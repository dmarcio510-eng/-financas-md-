import { useState, useMemo, useRef, useEffect } from "react";

var SUPABASE_URL = "https://xicmuycnthykxrjnxfxl.supabase.co";
var SUPABASE_KEY = "sb_publishable_FFUghlxH6gBRv3JKhbn44w_fMmI6Or-";

async function sbGet(table) {
  try {
    var res = await fetch(SUPABASE_URL + "/rest/v1/" + table + "?select=*&order=id.asc", {
      headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
    });
    return await res.json();
  } catch(e) { return []; }
}

async function sbInsert(table, data) {
  try {
    var res = await fetch(SUPABASE_URL + "/rest/v1/" + table, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY, "Content-Type": "application/json", "Prefer": "return=representation" },
      body: JSON.stringify(data)
    });
    var result = await res.json();
    return Array.isArray(result) ? result[0] : result;
  } catch(e) { return null; }
}

async function sbDelete(table, id) {
  try {
    await fetch(SUPABASE_URL + "/rest/v1/" + table + "?id=eq." + id, {
      method: "DELETE",
      headers: { "apikey": SUPABASE_KEY, "Authorization": "Bearer " + SUPABASE_KEY }
    });
  } catch(e) {}
}

var C = {
  bg:      "#0A0A0A",
  surface: "#141414",
  surface2:"#1C1C1C",
  border:  "#2A2A2A",
  text:    "#F5F5F5",
  muted:   "#6B6B6B",
  green:   "#22C55E",
  red:     "#EF4444",
  orange:  "#F97316",
};

var CATEGORIES = {
  alimentacao: { label: "Alimentacao", icon: "🍽️", color: "#F97316" },
  transporte:  { label: "Transporte",  icon: "🚗", color: "#FBBF24" },
  moradia:     { label: "Moradia",     icon: "🏠", color: "#A78BFA" },
  saude:       { label: "Saude",       icon: "💊", color: "#EF4444" },
  lazer:       { label: "Lazer",       icon: "🎬", color: "#EC4899" },
  educacao:    { label: "Educacao",    icon: "📚", color: "#22C55E" },
  outros:      { label: "Outros",      icon: "📦", color: "#6B6B6B" },
};

var DEFAULT_PAYMENTS = [
  { name: "Dinheiro", icon: "💵" },
  { name: "Pix", icon: "📱" },
  { name: "Cartao Nubank", icon: "💳" },
  { name: "Cartao Nubank PJ", icon: "💳" },
  { name: "Debito", icon: "🏦" },
];

var DEFAULT_SUBS = [
  { name: "Netflix", value: 39.9, day: 15, icon: "🎬" },
  { name: "Spotify", value: 21.9, day: 10, icon: "🎵" },
];

function fmt(v) {
  return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function getToday() { return new Date().toISOString().split("T")[0]; }

function useLS(key, def) {
  var init = def;
  try { var s = localStorage.getItem(key); if (s) init = JSON.parse(s); } catch(e) {}
  var pair = useState(init);
  var val = pair[0]; var setVal = pair[1];
  function set(v) { setVal(v); try { localStorage.setItem(key, JSON.stringify(v)); } catch(e) {} }
  return [val, set];
}

var inp = {
  width: "100%", background: "#0A0A0A", border: "1px solid #2A2A2A",
  borderRadius: 10, padding: "12px 14px", color: "#F5F5F5", fontSize: 16,
  marginBottom: 10, boxSizing: "border-box", outline: "none",
};

function PinScreen(props) {
  var savedPin = props.savedPin;
  var onSuccess = props.onSuccess;
  var p1 = useState([]); var digits = p1[0]; var setDigits = p1[1];
  var p2 = useState(!savedPin); var isCreate = p2[0];
  var p3 = useState(false); var confirm = p3[0]; var setConfirm = p3[1];
  var p4 = useState(""); var tempPin = p4[0]; var setTempPin = p4[1];
  var p5 = useState(""); var error = p5[0]; var setError = p5[1];
  var p6 = useState(false); var shake = p6[0]; var setShake = p6[1];

  function doShake() { setShake(true); setTimeout(function() { setShake(false); }, 500); }

  function press(d) {
    if (digits.length >= 4) return;
    var next = digits.concat([d]);
    setDigits(next); setError("");
    if (next.length === 4) {
      var code = next.join("");
      setTimeout(function() {
        if (isCreate) {
          if (!confirm) { setTempPin(code); setConfirm(true); setDigits([]); }
          else {
            if (code === tempPin) { try { localStorage.setItem("fmd_pin", code); } catch(e) {} onSuccess(); }
            else { setError("PINs diferentes."); setTempPin(""); setConfirm(false); setDigits([]); doShake(); }
          }
        } else {
          if (code === savedPin) { onSuccess(); }
          else { setError("PIN incorreto."); setDigits([]); doShake(); }
        }
      }, 150);
    }
  }

  function del() { setDigits(function(d) { return d.slice(0, -1); }); setError(""); }
  var title = isCreate ? (confirm ? "Confirme seu PIN" : "Crie seu PIN") : "Digite seu PIN";
  var keys = [1,2,3,4,5,6,7,8,9,"",0,"X"];

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: "#F97316", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 20, color: "#000", marginBottom: 24 }}>MD</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#F5F5F5", marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13, color: "#6B6B6B", marginBottom: 36 }}>Financas MD</div>
      <div style={{ display: "flex", gap: 16, marginBottom: 12, transform: shake ? "translateX(-8px)" : "none", transition: "transform 0.1s" }}>
        {[0,1,2,3].map(function(i) {
          return <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", background: digits.length > i ? "#F97316" : "#2A2A2A", border: "2px solid " + (digits.length > i ? "#F97316" : "#6B6B6B") }} />;
        })}
      </div>
      {error ? <div style={{ fontSize: 12, color: "#EF4444", marginBottom: 16 }}>{error}</div> : <div style={{ height: 28 }} />}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 72px)", gap: 12 }}>
        {keys.map(function(k, i) {
          return (
            <button key={i} onClick={function() { if (k === "X") del(); else if (k !== "") press(String(k)); }}
              style={{ height: 72, borderRadius: 16, border: "none", fontSize: k === "X" ? 22 : 24, fontWeight: 600, background: k === "" ? "transparent" : "#141414", color: k === "X" ? "#6B6B6B" : "#F5F5F5", cursor: k === "" ? "default" : "pointer" }}>
              {k === "X" ? "⌫" : k}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function VoiceButton(props) {
  var onResult = props.onResult;
  var payments = props.payments;
  var p1 = useState(false); var listening = p1[0]; var setListening = p1[1];
  var p2 = useState(""); var transcript = p2[0]; var setTranscript = p2[1];
  var p3 = useState(false); var processing = p3[0]; var setProcessing = p3[1];
  var p4 = useState(""); var feedback = p4[0]; var setFeedback = p4[1];
  var recRef = useRef(null);

  function start() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Use o Safari para reconhecimento de voz."); return; }
    var r = new SR();
    r.lang = "pt-BR";
    r.interimResults = false;
    r.onresult = function(e) {
      var text = e.results[0][0].transcript;
      setTranscript(text);
      setListening(false);
      processVoice(text);
    };
    r.onerror = function() { setListening(false); };
    r.onend = function() { setListening(false); };
    recRef.current = r;
    r.start();
    setListening(true);
    setTranscript(""); setFeedback("");
  }

  function stop() { if (recRef.current) recRef.current.stop(); setListening(false); }

  async function processVoice(text) {
    setProcessing(true); setFeedback("Processando...");
    try {
      var paymentNames = payments.map(function(p) { return p.name; }).join(", ");
      var prompt = "Assistente financeiro. Usuario falou: \"" + text + "\". Formas de pagamento: " + paymentNames + ". O usuario pode mencionar MULTIPLAS transacoes numa fala. Extraia TODAS e responda SOMENTE JSON: {\"transactions\":[{\"type\":\"saida\",\"descricao\":\"desc\",\"value\":0.0,\"category\":\"alimentacao|transporte|moradia|saude|lazer|educacao|outros\",\"payment\":\"forma ou vazio\",\"isNewPayment\":false,\"newPaymentIcon\":\"emoji\",\"date\":\"YYYY-MM-DD\"}],\"reply\":\"resumo do que foi registrado\"}. Se nao financeiro: {\"transactions\":[],\"reply\":\"orientacao\"}. Se mencionar data especifica use ela, senao use hoje. Data hoje: " + getToday();
      var res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 2000, messages: [{ role: "user", content: prompt }] })
      });
      var data = await res.json();
      var raw = (data.content && data.content[0]) ? data.content[0].text : "{}";
      var parsed = {};
      try { parsed = JSON.parse(raw.replace(/```json|```/g, "").trim()); } catch(e) {}
      onResult(parsed);
      setFeedback(parsed.reply || "Registrado!");
    } catch(e) { setFeedback("Erro. Tente novamente."); }
    setProcessing(false);
    setTimeout(function() { setFeedback(""); setTranscript(""); }, 4000);
  }

  return (
    <div style={{ position: "fixed", bottom: 30, right: 20, zIndex: 80, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
      {(feedback || transcript) && (
        <div style={{ background: "#141414", border: "1px solid #2A2A2A", borderRadius: 12, padding: "10px 14px", maxWidth: 240, fontSize: 12, color: "#F5F5F5", textAlign: "right" }}>
          {transcript && <div style={{ color: "#6B6B6B", marginBottom: 4 }}>"{transcript}"</div>}
          {feedback && <div style={{ color: processing ? "#FBBF24" : "#22C55E" }}>{feedback}</div>}
        </div>
      )}
      <button onClick={listening ? stop : start}
        style={{ width: 60, height: 60, borderRadius: "50%", border: "none", cursor: "pointer", fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center",
          background: listening ? "#EF4444" : "#F97316",
          boxShadow: listening ? "0 0 0 8px rgba(239,68,68,0.3)" : "0 4px 20px rgba(249,115,22,0.4)" }}>
        {processing ? "⏳" : listening ? "⏹" : "🎙️"}
      </button>
    </div>
  );
}

export default function App() {
  var pinVal = "";
  try { pinVal = localStorage.getItem("fmd_pin") || ""; } catch(e) {}
  var pu = useState(false); var unlocked = pu[0]; var setUnlocked = pu[1];
  var pt = useState("dashboard"); var tab = pt[0]; var setTab = pt[1];
  var pLoading = useState(true); var loading = pLoading[0]; var setLoading = pLoading[1];

  var pTx   = useState([]); var transactions   = pTx[0];   var setTransactions   = pTx[1];
  var pSubs = useState([]); var subscriptions  = pSubs[0]; var setSubscriptions  = pSubs[1];
  var pBills= useState([]); var bills          = pBills[0];var setBills          = pBills[1];
  var pGoals= useState([]); var goals          = pGoals[0];var setGoals          = pGoals[1];
  var pPays = useState([]); var payments       = pPays[0]; var setPayments       = pPays[1];

  var now = new Date();
  var pY = useState(now.getFullYear()); var selYear = pY[0]; var setSelYear = pY[1];
  var pM = useState(now.getMonth() + 1); var selMonth = pM[0]; var setSelMonth = pM[1];
  var monthKey = selYear + "-" + String(selMonth).padStart(2, "0");

  var pAddTx   = useState(false); var showAddTx   = pAddTx[0];   var setShowAddTx   = pAddTx[1];
  var pAss     = useState(false); var showAss     = pAss[0];     var setShowAss     = pAss[1];
  var pAddSub  = useState(false); var showAddSub  = pAddSub[0];  var setShowAddSub  = pAddSub[1];
  var pAddBill = useState(false); var showAddBill = pAddBill[0]; var setShowAddBill = pAddBill[1];
  var pAddGoal = useState(false); var showAddGoal = pAddGoal[0]; var setShowAddGoal = pAddGoal[1];
  var pConfirm = useState(null);  var voiceConfirm= pConfirm[0]; var setVoiceConfirm= pConfirm[1];

  var pNewTx   = useState({ type: "saida", descricao: "", value: "", category: "alimentacao", payment: "", date: getToday() });
  var newTx = pNewTx[0]; var setNewTx = pNewTx[1];
  var pNewSub  = useState({ name: "", value: "", day: "", icon: "📦" });
  var newSub = pNewSub[0]; var setNewSub = pNewSub[1];
  var pNewBill = useState({ name: "", value: "", date: "", icon: "📦" });
  var newBill = pNewBill[0]; var setNewBill = pNewBill[1];
  var pNewGoal = useState({ category: "alimentacao", limit_value: "" });
  var newGoal = pNewGoal[0]; var setNewGoal = pNewGoal[1];

  var pSelDay = useState(null); var selectedDay = pSelDay[0]; var setSelectedDay = pSelDay[1];

  var pWaMsgs  = useState([{ from: "bot", text: "Ola! Use o microfone laranja ou escreva aqui.\n\nEx: Gastei R$ 100 no mercado no cartao Nubank" }]);
  var waMsgs = pWaMsgs[0]; var setWaMsgs = pWaMsgs[1];
  var pWaInput = useState(""); var waInput = pWaInput[0]; var setWaInput = pWaInput[1];
  var pWaLoad  = useState(false); var waLoading = pWaLoad[0]; var setWaLoading = pWaLoad[1];
  var pListen  = useState(false); var isListening = pListen[0]; var setIsListening = pListen[1];
  var recRef   = useRef(null);

  // Carrega dados do Supabase
  useEffect(function() {
    if (!unlocked) return;
    setLoading(true);
    Promise.all([
      sbGet("transactions"),
      sbGet("subscriptions"),
      sbGet("bills"),
      sbGet("goals"),
      sbGet("payments"),
    ]).then(function(results) {
      var txs  = results[0]; var subs = results[1]; var bls = results[2];
      var gls  = results[3]; var pays = results[4];
      setTransactions(Array.isArray(txs) ? txs : []);
      setSubscriptions(Array.isArray(subs) && subs.length > 0 ? subs : DEFAULT_SUBS);
      setBills(Array.isArray(bls) ? bls : []);
      setGoals(Array.isArray(gls) ? gls : []);
      if (Array.isArray(pays) && pays.length > 0) {
        setPayments(pays);
      } else {
        // Insere formas de pagamento padrao
        Promise.all(DEFAULT_PAYMENTS.map(function(p) { return sbInsert("payments", p); })).then(function(inserted) {
          setPayments(inserted.filter(Boolean));
        });
      }
      setLoading(false);
    });
  }, [unlocked]);

  var monthTx = useMemo(function() {
    return transactions.filter(function(t) { return t.date && t.date.startsWith(monthKey); });
  }, [transactions, monthKey]);

  var totalEntradas = useMemo(function() {
    return monthTx.filter(function(t) { return t.type === "entrada"; }).reduce(function(s,t) { return s + Number(t.value); }, 0);
  }, [monthTx]);
  var totalSaidas = useMemo(function() {
    return monthTx.filter(function(t) { return t.type === "saida"; }).reduce(function(s,t) { return s + Number(t.value); }, 0);
  }, [monthTx]);
  var saldo = totalEntradas - totalSaidas;

  var spendByCategory = useMemo(function() {
    var map = {};
    monthTx.filter(function(t) { return t.type === "saida"; }).forEach(function(t) {
      map[t.category] = (map[t.category] || 0) + Number(t.value);
    });
    return map;
  }, [monthTx]);

  var heatmapData = useMemo(function() {
    var days = {};
    monthTx.filter(function(t) { return t.type === "saida"; }).forEach(function(t) {
      var d = parseInt(t.date.split("-")[2]);
      days[d] = (days[d] || 0) + Number(t.value);
    });
    return days;
  }, [monthTx]);

  var heatVals = Object.values(heatmapData);
  var maxHeat = heatVals.length > 0 ? Math.max.apply(null, heatVals.concat([1])) : 1;
  var daysInMonth = new Date(selYear, selMonth, 0).getDate();
  var MONTHS = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

  function prevMonth() {
    if (selMonth === 1) { setSelMonth(12); setSelYear(function(y) { return y-1; }); }
    else setSelMonth(function(m) { return m-1; });
  }
  function nextMonth() {
    if (selMonth === 12) { setSelMonth(1); setSelYear(function(y) { return y+1; }); }
    else setSelMonth(function(m) { return m+1; });
  }

  async function addTx() {
    if (!newTx.descricao || !newTx.value) return;
    var data = { type: newTx.type, descricao: newTx.descricao, value: parseFloat(newTx.value), category: newTx.category, payment: newTx.payment, date: newTx.date };
    var inserted = await sbInsert("transactions", data);
    if (inserted) setTransactions(function(prev) { return prev.concat([inserted]); });
    setNewTx({ type: "saida", descricao: "", value: "", category: "alimentacao", payment: "", date: getToday() });
    setShowAddTx(false);
  }

  async function delTx(id) {
    await sbDelete("transactions", id);
    setTransactions(function(prev) { return prev.filter(function(t) { return t.id !== id; }); });
  }

  async function addSub() {
    if (!newSub.name || !newSub.value || !newSub.day) return;
    var data = { name: newSub.name, value: parseFloat(newSub.value), day: parseInt(newSub.day), icon: newSub.icon };
    var inserted = await sbInsert("subscriptions", data);
    if (inserted) setSubscriptions(function(prev) { return prev.concat([inserted]); });
    setNewSub({ name: "", value: "", day: "", icon: "📦" });
    setShowAddSub(false);
  }
  async function delSub(id) {
    await sbDelete("subscriptions", id);
    setSubscriptions(function(prev) { return prev.filter(function(s) { return s.id !== id; }); });
  }

  async function addBillFn() {
    if (!newBill.name || !newBill.value || !newBill.date) return;
    var data = { name: newBill.name, value: parseFloat(newBill.value), date: newBill.date, icon: newBill.icon };
    var inserted = await sbInsert("bills", data);
    if (inserted) setBills(function(prev) { return prev.concat([inserted]); });
    setNewBill({ name: "", value: "", date: "", icon: "📦" });
    setShowAddBill(false);
  }
  async function delBillFn(id) {
    await sbDelete("bills", id);
    setBills(function(prev) { return prev.filter(function(b) { return b.id !== id; }); });
  }

  async function addGoalFn() {
    if (!newGoal.limit_value) return;
    var data = { category: newGoal.category, limit_value: parseFloat(newGoal.limit_value) };
    var inserted = await sbInsert("goals", data);
    if (inserted) setGoals(function(prev) { return prev.concat([inserted]); });
    setNewGoal({ category: "alimentacao", limit_value: "" });
    setShowAddGoal(false);
  }
  async function delGoalFn(id) {
    await sbDelete("goals", id);
    setGoals(function(prev) { return prev.filter(function(g) { return g.id !== id; }); });
  }

  async function commitTransaction(parsed) {
    var data = { type: parsed.type || "saida", descricao: parsed.descricao || parsed.desc || "", value: parsed.value || 0, category: parsed.category || "outros", payment: parsed.payment || "", date: parsed.date || getToday() };
    var inserted = await sbInsert("transactions", data);
    if (inserted) setTransactions(function(prev) { return prev.concat([inserted]); });
  }

  async function handleVoiceResult(parsed) {
    if (!parsed) return;
    // New multi-transaction format
    if (parsed.transactions && Array.isArray(parsed.transactions)) {
      var newPayment = null;
      for (var i = 0; i < parsed.transactions.length; i++) {
        var tx = parsed.transactions[i];
        if (tx.isNewPayment && tx.payment && !newPayment) {
          newPayment = tx;
        } else {
          await commitTransaction(tx);
        }
      }
      if (newPayment) setVoiceConfirm(newPayment);
      return;
    }
    // Legacy single transaction format
    if (parsed.action === "none") return;
    if (parsed.action === "transaction") {
      if (parsed.isNewPayment && parsed.payment) { setVoiceConfirm(parsed); }
      else { await commitTransaction(parsed); }
    }
  }

  async function confirmNewPayment() {
    if (!voiceConfirm) return;
    var newPay = { name: voiceConfirm.payment, icon: voiceConfirm.newPaymentIcon || "💳" };
    var inserted = await sbInsert("payments", newPay);
    if (inserted) setPayments(function(prev) { return prev.concat([inserted]); });
    await commitTransaction(voiceConfirm);
    setVoiceConfirm(null);
  }

  function startAssistantVoice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Use o Safari."); return; }
    var r = new SR();
    r.lang = "pt-BR";
    r.interimResults = false;
    r.onresult = function(e) {
      var text = e.results[0][0].transcript;
      setWaInput(text);
      setIsListening(false);
      setTimeout(function() { sendMsgWithText(text); }, 300);
    };
    r.onerror = function() { setIsListening(false); };
    r.onend = function() { setIsListening(false); };
    recRef.current = r;
    r.start();
    setIsListening(true);
  }

  async function sendMsgWithText(text) {
    setWaMsgs(function(prev) { return prev.concat([{ from: "user", text: text }]); });
    setWaInput("");
    setWaLoading(true);
    try {
      var paymentNames = payments.map(function(p) { return p.name; }).join(", ");
      var res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6", max_tokens: 1000,
          messages: [{ role: "user", content: "Assistente financeiro. Usuario disse: \"" + text + "\". Formas de pagamento: " + paymentNames + ". O usuario pode mencionar MULTIPLAS transacoes numa fala. Extraia TODAS e responda SOMENTE JSON: {\"transactions\":[{\"type\":\"saida\",\"descricao\":\"desc\",\"value\":0.0,\"category\":\"alimentacao|transporte|moradia|saude|lazer|educacao|outros\",\"payment\":\"forma ou vazio\",\"isNewPayment\":false,\"newPaymentIcon\":\"emoji\",\"date\":\"YYYY-MM-DD\"}],\"reply\":\"resumo do que foi registrado\"}. Se nao financeiro: {\"transactions\":[],\"reply\":\"orientacao\"}. Se mencionar data especifica use ela, senao use hoje. Data hoje: " + getToday() }]
        })
      });
      var data = await res.json();
      var raw = (data.content && data.content[0]) ? data.content[0].text : "{}";
      var parsed = {};
      try { parsed = JSON.parse(raw.replace(/```json|```/g, "").trim()); } catch(e) {}
      setWaMsgs(function(prev) { return prev.concat([{ from: "bot", text: parsed.reply || "Nao entendi." }]); });
      if (parsed.transactions && Array.isArray(parsed.transactions)) {
        for (var xi = 0; xi < parsed.transactions.length; xi++) {
          var xt = parsed.transactions[xi];
          if (xt.isNewPayment && xt.payment) { setVoiceConfirm(xt); }
          else { await commitTransaction(xt); }
        }
      } else if (parsed.action === "transaction") {
        if (parsed.isNewPayment && parsed.payment) { setVoiceConfirm(parsed); }
        else { await commitTransaction(parsed); }
      }
    } catch(e) {
      setWaMsgs(function(prev) { return prev.concat([{ from: "bot", text: "Erro. Tente novamente." }]); });
    }
    setWaLoading(false);
  }

  async function sendMsg() {
    if (!waInput.trim() || waLoading) return;
    var msg = waInput.trim();
    setWaInput("");
    await sendMsgWithText(msg);
  }

  var tabs = [
    { id: "dashboard",     label: "Inicio",    icon: "◈" },
    { id: "transactions",  label: "Transacoes",icon: "↕" },
    { id: "subscriptions", label: "Contas",    icon: "📋" },
    { id: "goals",         label: "Metas",     icon: "◎" },
    { id: "settings",      label: "Config",    icon: "⚙️" },
  ];

  // Troca PIN
  var pChangPin = useState(false); var showChangePin = pChangPin[0]; var setShowChangePin = pChangPin[1];
  var pOldPin = useState(""); var oldPin = pOldPin[0]; var setOldPin = pOldPin[1];
  var pNewPin1 = useState(""); var newPin1 = pNewPin1[0]; var setNewPin1 = pNewPin1[1];
  var pNewPin2 = useState(""); var newPin2 = pNewPin2[0]; var setNewPin2 = pNewPin2[1];
  var pPinErr = useState(""); var pinErr = pPinErr[0]; var setPinErr = pPinErr[1];

  function savePinChange() {
    var curPin = ""; try { curPin = localStorage.getItem("fmd_pin") || ""; } catch(e) {}
    if (oldPin !== curPin) { setPinErr("PIN atual incorreto."); return; }
    if (newPin1.length !== 4) { setPinErr("Novo PIN deve ter 4 digitos."); return; }
    if (newPin1 !== newPin2) { setPinErr("PINs nao conferem."); return; }
    try { localStorage.setItem("fmd_pin", newPin1); } catch(e) {}
    setShowChangePin(false); setOldPin(""); setNewPin1(""); setNewPin2(""); setPinErr("");
    alert("PIN alterado!");
  }

  if (!unlocked) return <PinScreen savedPin={pinVal} onSuccess={function() { setUnlocked(true); }} />;

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: C.orange, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 20, color: "#000" }}>MD</div>
        <div style={{ color: C.muted, fontSize: 14 }}>Carregando seus dados...</div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: C.bg, minHeight: "100vh", color: C.text, paddingBottom: 100 }}>

      <div style={{ background: C.surface, borderBottom: "1px solid " + C.border, paddingTop: "max(20px, env(safe-area-inset-top))", paddingBottom: 14, paddingLeft: 18, paddingRight: 18, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: C.orange, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 13, color: "#000" }}>MD</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>Financas MD</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button onClick={prevMonth} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 14, padding: 0 }}>{"<"}</button>
              <span style={{ fontSize: 10, color: C.muted, letterSpacing: 1, textTransform: "uppercase" }}>{MONTHS[selMonth-1]} {selYear}</span>
              <button onClick={nextMonth} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 14, padding: 0 }}>{">"}</button>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={function() { setShowAss(true); }} style={{ background: "#1a2e1a", border: "1px solid #22C55E40", borderRadius: 10, padding: "8px 12px", color: C.green, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>💬</button>
          <button onClick={function() { setShowAddTx(true); }} style={{ background: C.orange, border: "none", borderRadius: 10, padding: "8px 16px", color: "#000", fontWeight: 900, fontSize: 20, cursor: "pointer", lineHeight: 1 }}>+</button>
        </div>
      </div>

      <div style={{ display: "flex", background: C.surface, borderBottom: "1px solid " + C.border, position: "sticky", top: 63, zIndex: 49 }}>
        {tabs.map(function(t) {
          return (
            <button key={t.id} onClick={function() { setTab(t.id); }}
              style={{ flex: 1, padding: "11px 4px", border: "none", background: "none", color: tab === t.id ? C.orange : C.muted, fontWeight: tab === t.id ? 700 : 400, fontSize: 10, cursor: "pointer", borderBottom: tab === t.id ? "2px solid " + C.orange : "2px solid transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <span style={{ fontSize: 15 }}>{t.icon}</span>{t.label}
            </button>
          );
        })}
      </div>

      <div style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>

        {tab === "dashboard" && (
          <div>
            <div style={{ background: C.surface, borderRadius: 16, padding: "20px 18px", marginBottom: 12, border: "1px solid " + C.border }}>
              <div style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 6 }}>Saldo {MONTHS[selMonth-1]}</div>
              <div style={{ fontSize: 34, fontWeight: 800, color: saldo >= 0 ? C.green : C.red }}>{fmt(saldo)}</div>
              <div style={{ display: "flex", gap: 20, marginTop: 14 }}>
                <div><div style={{ fontSize: 10, color: C.muted, marginBottom: 2 }}>ENTRADAS</div><div style={{ fontSize: 15, fontWeight: 700, color: C.green }}>{fmt(totalEntradas)}</div></div>
                <div style={{ width: 1, background: C.border }} />
                <div><div style={{ fontSize: 10, color: C.muted, marginBottom: 2 }}>SAIDAS</div><div style={{ fontSize: 15, fontWeight: 700, color: C.red }}>{fmt(totalSaidas)}</div></div>
              </div>
            </div>

            <div style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12, border: "1px solid " + C.border }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>Gastos por dia</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
                {Array.from({ length: daysInMonth }, function(_, i) { return i+1; }).map(function(day) {
                  var val = heatmapData[day] || 0;
                  var intensity = val / maxHeat;
                  var bg = C.surface2;
                  if (val > 0) {
                    if (intensity < 0.33)      bg = "rgba(251,191,36," + (0.2 + intensity*1.5) + ")";
                    else if (intensity < 0.66) bg = "rgba(249,115,22," + (0.3 + intensity) + ")";
                    else                       bg = "rgba(239,68,68,"  + (0.5 + intensity*0.5) + ")";
                  }
                  var dayKey = monthKey + "-" + String(day).padStart(2, "0");
                  var hasTx = transactions.some(function(t) { return t.date === dayKey; });
                  return (
                    <div key={day} onClick={function() { if (hasTx) setSelectedDay(dayKey); }}
                      style={{ aspectRatio: "1", borderRadius: 5, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: intensity > 0.5 ? "#fff" : C.muted, border: "1px solid " + C.border, cursor: hasTx ? "pointer" : "default" }}>
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>

            {Object.keys(spendByCategory).length > 0 && (
              <div style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12, border: "1px solid " + C.border }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 14, textTransform: "uppercase", letterSpacing: 1 }}>Por categoria</div>
                {Object.entries(spendByCategory).sort(function(a,b) { return b[1]-a[1]; }).map(function(entry) {
                  var cat = entry[0]; var val = entry[1];
                  var pct = (val / totalSaidas) * 100;
                  var cc = CATEGORIES[cat];
                  return (
                    <div key={cat} style={{ marginBottom: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 13 }}>{cc.icon} {cc.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 700 }}>{fmt(val)}</span>
                      </div>
                      <div style={{ background: C.bg, borderRadius: 4, height: 5, overflow: "hidden" }}>
                        <div style={{ width: pct + "%", height: "100%", background: cc.color, borderRadius: 4 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ background: C.surface, borderRadius: 14, padding: 16, border: "1px solid " + C.border }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 14, textTransform: "uppercase", letterSpacing: 1 }}>Ultimas transacoes</div>
              {monthTx.length === 0
                ? <div style={{ textAlign: "center", color: C.muted, padding: 20, fontSize: 13 }}>Nenhuma transacao. Use + ou o microfone 🎙️</div>
                : monthTx.slice().reverse().slice(0,5).map(function(t) {
                  var pay = t.payment ? payments.find(function(p) { return p.name === t.payment; }) : null;
                  return (
                    <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid " + C.border }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: (CATEGORIES[t.category] ? CATEGORIES[t.category].color : "#666") + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                          {CATEGORIES[t.category] ? CATEGORIES[t.category].icon : "📦"}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{t.descricao}</div>
                          <div style={{ fontSize: 11, color: C.muted }}>{new Date(t.date + "T12:00:00").toLocaleDateString("pt-BR")}{pay ? " · " + pay.icon + " " + pay.name : ""}</div>
                        </div>
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: t.type === "entrada" ? C.green : C.red }}>{t.type === "entrada" ? "+" : "-"}{fmt(t.value)}</div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {tab === "transactions" && (
          <div>
            <div style={{ marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>Transacoes {MONTHS[selMonth-1]}</div>
              <span style={{ fontSize: 12, color: C.muted }}>{monthTx.length} registros</span>
            </div>
            {monthTx.length === 0
              ? <div style={{ textAlign: "center", color: C.muted, padding: 40, fontSize: 13 }}>Nenhuma transacao neste mes.</div>
              : monthTx.slice().reverse().map(function(t) {
                var pay = t.payment ? payments.find(function(p) { return p.name === t.payment; }) : null;
                return (
                  <div key={t.id} style={{ background: C.surface, borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", border: "1px solid " + C.border }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 12, background: (CATEGORIES[t.category] ? CATEGORIES[t.category].color : "#666") + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                        {CATEGORIES[t.category] ? CATEGORIES[t.category].icon : "📦"}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{t.descricao}</div>
                        <div style={{ fontSize: 11, color: C.muted }}>{CATEGORIES[t.category] ? CATEGORIES[t.category].label : "Outros"} · {new Date(t.date + "T12:00:00").toLocaleDateString("pt-BR")}{pay ? " · " + pay.icon + " " + pay.name : ""}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: t.type === "entrada" ? C.green : C.red }}>{t.type === "entrada" ? "+" : "-"}{fmt(t.value)}</div>
                      <button onClick={function() { delTx(t.id); }} style={{ background: C.red + "20", border: "none", borderRadius: 8, width: 30, height: 30, cursor: "pointer", color: C.red, fontSize: 14 }}>x</button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {tab === "subscriptions" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>Assinaturas</div>
              <button onClick={function() { setShowAddSub(true); }} style={{ background: C.orange, border: "none", borderRadius: 8, padding: "6px 12px", color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>+ Adicionar</button>
            </div>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 16 }}>Total: <strong style={{ color: C.red }}>{fmt(subscriptions.reduce(function(s,i) { return s + Number(i.value); }, 0))}</strong>/mes</div>
            {subscriptions.map(function(s) {
              return (
                <div key={s.id} style={{ background: C.surface, borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", border: "1px solid " + C.border }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: C.orange + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{s.icon}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: C.muted }}>Vence dia {s.day}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.red }}>{fmt(s.value)}</div>
                    <button onClick={function() { delSub(s.id); }} style={{ background: C.red + "20", border: "none", borderRadius: 8, width: 28, height: 28, cursor: "pointer", color: C.red, fontSize: 13 }}>x</button>
                  </div>
                </div>
              );
            })}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22, marginBottom: 4 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>Contas avulsas</div>
              <button onClick={function() { setShowAddBill(true); }} style={{ background: C.orange, border: "none", borderRadius: 8, padding: "6px 12px", color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>+ Adicionar</button>
            </div>
            {bills.slice().sort(function(a,b) { return new Date(a.date)-new Date(b.date); }).map(function(b) {
              var days = Math.ceil((new Date(b.date) - new Date()) / 86400000);
              var urgent = days <= 14 && days >= 0; var past = days < 0;
              return (
                <div key={b.id} style={{ background: C.surface, borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", border: "1px solid " + (urgent ? C.orange : past ? C.red : C.border) }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: C.orange + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{b.icon}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{b.name}</div>
                      <div style={{ fontSize: 11, color: past ? C.red : urgent ? C.orange : C.muted }}>{new Date(b.date + "T12:00:00").toLocaleDateString("pt-BR")} · {past ? "vencida" : "em " + days + " dias"}{urgent ? " ⚠" : ""}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.orange }}>{fmt(b.value)}</div>
                    <button onClick={function() { delBillFn(b.id); }} style={{ background: C.red + "20", border: "none", borderRadius: 8, width: 28, height: 28, cursor: "pointer", color: C.red, fontSize: 13 }}>x</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "goals" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>Metas</div>
              <button onClick={function() { setShowAddGoal(true); }} style={{ background: C.orange, border: "none", borderRadius: 8, padding: "6px 12px", color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>+ Meta</button>
            </div>
            {goals.map(function(g) {
              var spent = spendByCategory[g.category] || 0;
              var pct = Math.min((spent / g.limit_value) * 100, 100);
              var over = spent > g.limit_value; var warn = !over && pct > 80;
              var cc = CATEGORIES[g.category];
              var barColor = over ? C.red : warn ? C.orange : C.green;
              return (
                <div key={g.id} style={{ background: C.surface, borderRadius: 14, padding: 16, marginBottom: 12, border: "1px solid " + (over ? C.red : warn ? C.orange : C.border) }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 20 }}>{cc.icon}</span><span style={{ fontSize: 14, fontWeight: 600 }}>{cc.label}</span></div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      {over && <span style={{ fontSize: 10, background: C.red + "20", color: C.red, borderRadius: 6, padding: "2px 7px", fontWeight: 700 }}>ESTOUROU</span>}
                      {warn && !over && <span style={{ fontSize: 10, background: C.orange + "20", color: C.orange, borderRadius: 6, padding: "2px 7px", fontWeight: 700 }}>ATENCAO</span>}
                      <button onClick={function() { delGoalFn(g.id); }} style={{ background: C.red + "20", border: "none", borderRadius: 6, width: 24, height: 24, cursor: "pointer", color: C.red, fontSize: 12 }}>x</button>
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.muted, marginBottom: 8 }}>
                    <span>Gasto: <strong style={{ color: barColor }}>{fmt(spent)}</strong></span>
                    <span>Limite: <strong style={{ color: C.text }}>{fmt(g.limit_value)}</strong></span>
                  </div>
                  <div style={{ background: C.bg, borderRadius: 6, height: 8, overflow: "hidden" }}>
                    <div style={{ width: pct + "%", height: "100%", background: barColor, borderRadius: 6 }} />
                  </div>
                  <div style={{ fontSize: 11, color: barColor, marginTop: 5 }}>
                    {over ? "Excedeu em " + fmt(spent - g.limit_value) : "Restam " + fmt(g.limit_value - spent)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "settings" && (
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Configuracoes</div>
            <div style={{ fontSize: 12, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Seguranca</div>
            <div style={{ background: C.surface, borderRadius: 14, overflow: "hidden", marginBottom: 20, border: "1px solid " + C.border }}>
              <button onClick={function() { setShowChangePin(true); }} style={{ width: "100%", padding: "16px 18px", background: "none", border: "none", color: C.text, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textAlign: "left" }}>
                <span style={{ fontSize: 22 }}>🔐</span>
                <div><div style={{ fontWeight: 600 }}>Alterar PIN</div><div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Mudar o codigo de acesso</div></div>
              </button>
            </div>
            <div style={{ fontSize: 12, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Formas de pagamento</div>
            <div style={{ background: C.surface, borderRadius: 14, overflow: "hidden", border: "1px solid " + C.border }}>
              {payments.map(function(p, i) {
                return (
                  <div key={p.id} style={{ padding: "14px 18px", borderBottom: i < payments.length-1 ? "1px solid " + C.border : "none", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 20 }}>{p.icon}</span>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 30, fontSize: 11, color: C.muted, textAlign: "center" }}>Financas MD v3.0 — Dados salvos na nuvem ☁️</div>
          </div>
        )}
      </div>

      {selectedDay && (function() {
        var dayTxs = transactions.filter(function(t) { return t.date === selectedDay; });
        var dayIn  = dayTxs.filter(function(t) { return t.type === "entrada"; }).reduce(function(s,t) { return s + Number(t.value); }, 0);
        var dayOut = dayTxs.filter(function(t) { return t.type === "saida"; }).reduce(function(s,t) { return s + Number(t.value); }, 0);
        var parts  = selectedDay.split("-");
        var label  = parts[2] + "/" + parts[1] + "/" + parts[0];
        return (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, display: "flex", alignItems: "flex-end" }} onClick={function() { setSelectedDay(null); }}>
            <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto", maxHeight: "70vh", overflowY: "auto" }} onClick={function(e) { e.stopPropagation(); }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Dia {label}</div>
                <button onClick={function() { setSelectedDay(null); }} style={{ background: "none", border: "none", color: C.muted, fontSize: 20, cursor: "pointer" }}>x</button>
              </div>
              <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
                {dayIn > 0 && <div style={{ flex: 1, background: C.green + "15", borderRadius: 10, padding: "10px 14px", border: "1px solid " + C.green + "40" }}>
                  <div style={{ fontSize: 10, color: C.green, marginBottom: 4 }}>ENTRADAS</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.green }}>{fmt(dayIn)}</div>
                </div>}
                {dayOut > 0 && <div style={{ flex: 1, background: C.red + "15", borderRadius: 10, padding: "10px 14px", border: "1px solid " + C.red + "40" }}>
                  <div style={{ fontSize: 10, color: C.red, marginBottom: 4 }}>SAIDAS</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.red }}>{fmt(dayOut)}</div>
                </div>}
              </div>
              {dayTxs.map(function(t) {
                var pay = t.payment ? payments.find(function(p) { return p.name === t.payment; }) : null;
                return (
                  <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid " + C.border }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: (CATEGORIES[t.category] ? CATEGORIES[t.category].color : "#666") + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                        {CATEGORIES[t.category] ? CATEGORIES[t.category].icon : "📦"}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{t.descricao}</div>
                        <div style={{ fontSize: 11, color: C.muted }}>{CATEGORIES[t.category] ? CATEGORIES[t.category].label : "Outros"}{pay ? " · " + pay.icon + " " + pay.name : ""}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: t.type === "entrada" ? C.green : C.red }}>{t.type === "entrada" ? "+" : "-"}{fmt(t.value)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      <VoiceButton payments={payments} onResult={handleVoiceResult} />

      {voiceConfirm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: C.surface2, borderRadius: 20, padding: 24, width: "100%", maxWidth: 360 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Nova forma de pagamento</div>
            <div style={{ fontSize: 14, color: C.muted, marginBottom: 20 }}>Detectei: <strong style={{ color: C.orange }}>{voiceConfirm.newPaymentIcon} {voiceConfirm.payment}</strong>. Deseja cadastrar?</div>
            <div style={{ background: C.surface, borderRadius: 12, padding: 14, marginBottom: 20, border: "1px solid " + C.border }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{voiceConfirm.descricao}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>{fmt(voiceConfirm.value || 0)} · {voiceConfirm.payment}</div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={function() { setVoiceConfirm(null); }} style={{ flex: 1, padding: 12, borderRadius: 10, border: "1px solid " + C.border, background: "none", color: C.muted, cursor: "pointer", fontWeight: 600 }}>Cancelar</button>
              <button onClick={confirmNewPayment} style={{ flex: 1, padding: 12, borderRadius: 10, border: "none", background: C.orange, color: "#000", cursor: "pointer", fontWeight: 700 }}>Cadastrar</button>
            </div>
          </div>
        </div>
      )}

      {showAddTx && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={function() { setShowAddTx(false); }}>
          <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }} onClick={function(e) { e.stopPropagation(); }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nova transacao</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              {["saida","entrada"].map(function(tp) {
                return <button key={tp} onClick={function() { setNewTx(function(p) { return Object.assign({},p,{type:tp}); }); }} style={{ flex: 1, padding: 10, borderRadius: 10, border: "none", background: newTx.type===tp?(tp==="entrada"?C.green:C.red):C.border, color: newTx.type===tp?"#000":C.muted, fontWeight: 700, cursor: "pointer", fontSize: 13 }}>{tp==="entrada"?"+ Receita":"- Gasto"}</button>;
              })}
            </div>
            <input value={newTx.descricao} onChange={function(e) { setNewTx(function(p) { return Object.assign({},p,{descricao:e.target.value}); }); }} placeholder="Descricao" style={inp} />
            <input type="number" value={newTx.value} onChange={function(e) { setNewTx(function(p) { return Object.assign({},p,{value:e.target.value}); }); }} placeholder="Valor (R$)" style={inp} />
            <select value={newTx.category} onChange={function(e) { setNewTx(function(p) { return Object.assign({},p,{category:e.target.value}); }); }} style={Object.assign({},inp,{appearance:"none"})}>
              {Object.entries(CATEGORIES).map(function(en) { return <option key={en[0]} value={en[0]}>{en[1].icon} {en[1].label}</option>; })}
            </select>
            <select value={newTx.payment} onChange={function(e) { setNewTx(function(p) { return Object.assign({},p,{payment:e.target.value}); }); }} style={Object.assign({},inp,{appearance:"none"})}>
              <option value="">Forma de pagamento (opcional)</option>
              {payments.map(function(p) { return <option key={p.id} value={p.name}>{p.icon} {p.name}</option>; })}
            </select>
            <input type="date" value={newTx.date} onChange={function(e) { setNewTx(function(p) { return Object.assign({},p,{date:e.target.value}); }); }} style={Object.assign({},inp,{marginBottom:16})} />
            <button onClick={addTx} style={{ width: "100%", background: C.orange, border: "none", borderRadius: 12, padding: 14, color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>Registrar</button>
          </div>
        </div>
      )}

      {showAddSub && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={function() { setShowAddSub(false); }}>
          <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }} onClick={function(e) { e.stopPropagation(); }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nova assinatura</div>
            <input value={newSub.name} onChange={function(e) { setNewSub(function(p) { return Object.assign({},p,{name:e.target.value}); }); }} placeholder="Nome" style={inp} />
            <input value={newSub.icon} onChange={function(e) { setNewSub(function(p) { return Object.assign({},p,{icon:e.target.value}); }); }} placeholder="Emoji" style={inp} />
            <input type="number" value={newSub.value} onChange={function(e) { setNewSub(function(p) { return Object.assign({},p,{value:e.target.value}); }); }} placeholder="Valor mensal (R$)" style={inp} />
            <input type="number" value={newSub.day} onChange={function(e) { setNewSub(function(p) { return Object.assign({},p,{day:e.target.value}); }); }} placeholder="Dia de vencimento" style={Object.assign({},inp,{marginBottom:16})} />
            <button onClick={addSub} style={{ width: "100%", background: C.orange, border: "none", borderRadius: 12, padding: 14, color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>Adicionar</button>
          </div>
        </div>
      )}

      {showAddBill && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={function() { setShowAddBill(false); }}>
          <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }} onClick={function(e) { e.stopPropagation(); }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nova conta avulsa</div>
            <input value={newBill.name} onChange={function(e) { setNewBill(function(p) { return Object.assign({},p,{name:e.target.value}); }); }} placeholder="Nome" style={inp} />
            <input value={newBill.icon} onChange={function(e) { setNewBill(function(p) { return Object.assign({},p,{icon:e.target.value}); }); }} placeholder="Emoji" style={inp} />
            <input type="number" value={newBill.value} onChange={function(e) { setNewBill(function(p) { return Object.assign({},p,{value:e.target.value}); }); }} placeholder="Valor (R$)" style={inp} />
            <input type="date" value={newBill.date} onChange={function(e) { setNewBill(function(p) { return Object.assign({},p,{date:e.target.value}); }); }} style={Object.assign({},inp,{marginBottom:16})} />
            <button onClick={addBillFn} style={{ width: "100%", background: C.orange, border: "none", borderRadius: 12, padding: 14, color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>Adicionar</button>
          </div>
        </div>
      )}

      {showAddGoal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={function() { setShowAddGoal(false); }}>
          <div style={{ background: C.surface2, borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }} onClick={function(e) { e.stopPropagation(); }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Nova meta</div>
            <select value={newGoal.category} onChange={function(e) { setNewGoal(function(p) { return Object.assign({},p,{category:e.target.value}); }); }} style={Object.assign({},inp,{appearance:"none"})}>
              {Object.entries(CATEGORIES).map(function(en) { return <option key={en[0]} value={en[0]}>{en[1].icon} {en[1].label}</option>; })}
            </select>
            <input type="number" value={newGoal.limit_value} onChange={function(e) { setNewGoal(function(p) { return Object.assign({},p,{limit_value:e.target.value}); }); }} placeholder="Limite mensal (R$)" style={Object.assign({},inp,{marginBottom:16})} />
            <button onClick={addGoalFn} style={{ width: "100%", background: C.orange, border: "none", borderRadius: 12, padding: 14, color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer" }}>Salvar meta</button>
          </div>
        </div>
      )}

      {showChangePin && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: C.surface2, borderRadius: 20, padding: 24, width: "100%", maxWidth: 360 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Alterar PIN</div>
            <input type="password" value={oldPin} onChange={function(e) { setOldPin(e.target.value); }} placeholder="PIN atual" maxLength={4} style={inp} />
            <input type="password" value={newPin1} onChange={function(e) { setNewPin1(e.target.value); }} placeholder="Novo PIN (4 digitos)" maxLength={4} style={inp} />
            <input type="password" value={newPin2} onChange={function(e) { setNewPin2(e.target.value); }} placeholder="Confirme o novo PIN" maxLength={4} style={Object.assign({},inp,{marginBottom:8})} />
            {pinErr && <div style={{ fontSize: 12, color: C.red, marginBottom: 12 }}>{pinErr}</div>}
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button onClick={function() { setShowChangePin(false); setPinErr(""); }} style={{ flex: 1, padding: 12, borderRadius: 10, border: "1px solid " + C.border, background: "none", color: C.muted, cursor: "pointer", fontWeight: 600 }}>Cancelar</button>
              <button onClick={savePinChange} style={{ flex: 1, padding: 12, borderRadius: 10, border: "none", background: C.orange, color: "#000", cursor: "pointer", fontWeight: 700 }}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      {showAss && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={function() { setShowAss(false); }}>
          <div style={{ background: "#0D1117", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, margin: "0 auto", height: "70vh", display: "flex", flexDirection: "column" }} onClick={function(e) { e.stopPropagation(); }}>
            <div style={{ background: "#0f2319", padding: "14px 16px", borderRadius: "20px 20px 0 0", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #22C55E30" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#22C55E30", border: "2px solid #22C55E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🤖</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>Assistente MD</div>
                <div style={{ fontSize: 11, color: C.green }}>online</div>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              {waMsgs.map(function(m, i) {
                return (
                  <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start" }}>
                    <div style={{ maxWidth: "80%", background: m.from === "user" ? "#1a3a1a" : C.surface2, border: "1px solid " + (m.from === "user" ? "#22C55E40" : C.border), borderRadius: m.from === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px", padding: "10px 14px", fontSize: 13, color: C.text, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{m.text}</div>
                  </div>
                );
              })}
              {waLoading && <div style={{ display: "flex" }}><div style={{ background: C.surface2, borderRadius: "12px 12px 12px 2px", padding: "10px 14px", fontSize: 13, color: C.muted }}>digitando...</div></div>}
            </div>
            <div style={{ padding: "10px 12px", background: C.surface2, display: "flex", gap: 8, alignItems: "center", borderTop: "1px solid " + C.border }}>
              <button onClick={isListening ? function() { if(recRef.current) recRef.current.stop(); setIsListening(false); } : startAssistantVoice}
                style={{ width: 40, height: 40, borderRadius: "50%", border: "none", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: isListening ? C.red : C.surface }}>
                {isListening ? "⏹" : "🎙️"}
              </button>
              <input value={waInput} onChange={function(e) { setWaInput(e.target.value); }} onKeyDown={function(e) { if(e.key==="Enter") sendMsg(); }} placeholder={isListening ? "Ouvindo..." : "Fale ou escreva um gasto..."} style={{ flex: 1, background: C.bg, border: "1px solid " + (isListening ? C.red : C.border), borderRadius: 20, padding: "10px 16px", color: C.text, fontSize: 16, outline: "none" }} />
              <button onClick={sendMsg} disabled={waLoading} style={{ width: 40, height: 40, borderRadius: "50%", background: C.green, border: "none", cursor: "pointer", fontSize: 16, color: "#000", fontWeight: 700, flexShrink: 0 }}>{">"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
