import { useState, useEffect, useRef, useCallback } from "react";

// ─── شات الفريق — مساعد وميض داخل السيستم ────────────────────────────────────
const TC_FN = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/team-chat";
const TC_KEY = "sb_publishable_DkwiFcNG0im57wftL-lATw_l4Z1TCvs";
const C = {
  bg: "#070E1F", bgCard: "#0D1526", border: "rgba(255,255,255,0.07)",
  text: "#F1F5FF", textS: "rgba(255,255,255,0.5)", textM: "rgba(255,255,255,0.25)",
  pink: "#E879A0", purple: "#7B6FE0", green: "#34D399", blue: "#60A5FA",
  orange: "#F59E0B", red: "#F87171",
};

async function tcToken() {
  for (let i = 0; i < 80 && !window.__SB; i++) await new Promise(r => setTimeout(r, 100));
  const s = window.__SB ? await window.__SB.auth.getSession() : null;
  return s?.data?.session?.access_token || "";
}

async function tcCall(action, payload = {}) {
  const t = await tcToken();
  const r = await fetch(TC_FN, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}`, apikey: TC_KEY },
    body: JSON.stringify({ action, ...payload }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "تعذر الاتصال بالمساعد");
  return j;
}

const tcTime = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  } catch (e) { return ""; }
};
const tcDay = (iso) => {
  try {
    return new Date(iso).toLocaleDateString("ar-EG", { day: "numeric", month: "long" });
  } catch (e) { return ""; }
};

function Bubble({ m }) {
  const mine = m.role === "user";
  const isAdminMsg = m.role === "admin";
  const accent = mine ? C.pink : isAdminMsg ? C.green : C.purple;
  return (
    <div style={{ display: "flex", flexDirection: mine ? "row-reverse" : "row", gap: 9, marginBottom: 14 }}>
      <div style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, background: `${accent}22`, border: `1px solid ${accent}44` }}>
        {mine ? "👤" : isAdminMsg ? "🧑‍💼" : "🤖"}
      </div>
      <div style={{ maxWidth: "78%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, justifyContent: mine ? "flex-start" : "flex-start" }}>
          <span style={{ fontSize: 10.5, fontWeight: 700, color: accent }}>{mine ? "أنت" : isAdminMsg ? (m.author_name || "أحمد علي") : "مساعد وميض"}</span>
          <span style={{ fontSize: 9.5, color: C.textM }}>{tcTime(m.created_at)}</span>
        </div>
        <div style={{
          background: mine ? "rgba(232,121,160,0.10)" : isAdminMsg ? "rgba(52,211,153,0.09)" : "rgba(123,111,224,0.10)",
          border: `1px solid ${mine ? "rgba(232,121,160,0.22)" : isAdminMsg ? "rgba(52,211,153,0.22)" : "rgba(123,111,224,0.22)"}`,
          borderRadius: mine ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
          padding: "11px 15px", fontSize: 13, color: C.text, lineHeight: 1.75, whiteSpace: "pre-wrap", wordBreak: "break-word",
        }}>
          {m.body}
          {m.needs_human && !m.answered && (
            <div style={{ marginTop: 8, fontSize: 10.5, color: C.orange, fontWeight: 700 }}>⏳ محتاج أحمد — اتحول له وهيرد هنا</div>
          )}
          {m.needs_human && m.answered && (
            <div style={{ marginTop: 8, fontSize: 10.5, color: C.green, fontWeight: 700 }}>✓ اترد عليه</div>
          )}
        </div>
      </div>
    </div>
  );
}

function Composer({ onSend, busy, placeholder }) {
  const [v, setV] = useState("");
  const send = () => { const t = v.trim(); if (!t || busy) return; setV(""); onSend(t); };
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
      <textarea
        value={v}
        onChange={e => setV(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
        placeholder={placeholder || "اكتب سؤالك… (Enter يبعت، Shift+Enter سطر جديد)"}
        rows={1}
        style={{ flex: 1, minHeight: 46, maxHeight: 140, resize: "none", padding: "12px 15px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 13, color: C.text, fontSize: 13, fontFamily: "Cairo", outline: "none", lineHeight: 1.6 }}
      />
      <button onClick={send} disabled={busy || !v.trim()} style={{
        padding: "12px 22px", borderRadius: 13, border: "none", fontFamily: "Cairo", fontSize: 13, fontWeight: 700, cursor: busy || !v.trim() ? "not-allowed" : "pointer",
        background: busy || !v.trim() ? "rgba(255,255,255,0.08)" : "linear-gradient(135deg,#E879A0 0%,#7B6FE0 100%)", color: "#fff",
      }}>{busy ? "…" : "إرسال"}</button>
    </div>
  );
}

export default function TeamChat({ currentUser }) {
  const isAdmin = currentUser?.role === "admin" || currentUser?.role === "head_account";
  const [tab, setTab] = useState("chat");           // chat | inbox (admin only)
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [threads, setThreads] = useState([]);
  const [openThread, setOpenThread] = useState(null);   // {threadId, user}
  const [openMsgs, setOpenMsgs] = useState([]);
  const endRef = useRef(null);

  const scrollDown = () => { setTimeout(() => { try { endRef.current?.scrollIntoView({ behavior: "smooth" }); } catch (e) {} }, 60); };

  const loadMine = useCallback(async () => {
    try {
      const j = await tcCall("open");
      setMessages(j.messages || []);
      setErr("");
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, []);

  const loadInbox = useCallback(async () => {
    if (!isAdmin) return;
    try { const j = await tcCall("adminList"); setThreads(j.threads || []); } catch (e) { setErr(e.message); }
  }, [isAdmin]);

  useEffect(() => { loadMine(); }, [loadMine]);
  useEffect(() => {
    if (!isAdmin) return;
    if (tab === "inbox") loadInbox();
  }, [tab, isAdmin, loadInbox]);
  useEffect(() => {
    const t = setInterval(() => { if (tab === "chat") loadMine(); else if (isAdmin) loadInbox(); }, 15000);
    return () => clearInterval(t);
  }, [tab, isAdmin, loadMine, loadInbox]);
  useEffect(() => { scrollDown(); }, [messages.length, openMsgs.length]);

  const send = async (text) => {
    setBusy(true);
    setMessages(p => [...p, { id: "tmp" + Date.now(), role: "user", body: text, created_at: new Date().toISOString() }]);
    scrollDown();
    try {
      const j = await tcCall("send", { text });
      setMessages(j.messages || []);
      setErr("");
    } catch (e) {
      setErr(e.message);
      setMessages(p => p.filter(m => !String(m.id).startsWith("tmp")));
    }
    setBusy(false);
  };

  const openAdminThread = async (t) => {
    try {
      const j = await tcCall("adminThread", { threadId: t.threadId });
      setOpenThread({ threadId: t.threadId, user: j.user || t.user });
      setOpenMsgs(j.messages || []);
      scrollDown();
    } catch (e) { setErr(e.message); }
  };

  const answerAdminThread = async (text) => {
    if (!openThread) return;
    setBusy(true);
    try {
      const j = await tcCall("adminAnswer", { threadId: openThread.threadId, text });
      setOpenMsgs(j.messages || []);
      loadInbox();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const openEscalations = threads.reduce((s, t) => s + (t.openEscalations || 0), 0);
  const SUGGESTIONS = ["كام عميل نشط عندنا؟", "مين عملائي وحالتهم؟", "إيه المهام المتأخرة؟", "فاضل كام يوم في تجديد أي عميل؟"];

  return (
    <div>
      {/* Header */}
      <div style={{ padding: "22px 32px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ color: C.text, fontSize: 20, fontWeight: 800 }}>شات الفريق 💬</div>
            <div style={{ color: C.textS, fontSize: 12.5, marginTop: 4 }}>اسأل أي حاجة في السيستم — مساعد وميض بيرد من بيانات وميض نفسها، وأي حاجة مش عارفها بتتحول لأحمد.</div>
          </div>
          {isAdmin && (
            <div style={{ display: "flex", gap: 8 }}>
              {[["chat", "محادثتي"], ["inbox", `صندوق الفريق${openEscalations ? ` (${openEscalations})` : ""}`]].map(([id, label]) => (
                <button key={id} onClick={() => setTab(id)} style={{
                  padding: "8px 16px", borderRadius: 11, fontFamily: "Cairo", fontSize: 12.5, fontWeight: 700, cursor: "pointer",
                  background: tab === id ? "rgba(232,121,160,0.14)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${tab === id ? "rgba(232,121,160,0.4)" : C.border}`, color: tab === id ? C.pink : C.textS,
                }}>{label}</button>
              ))}
            </div>
          )}
        </div>
        {err && <div style={{ marginTop: 12, background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.25)", color: "#FCA5A5", fontSize: 12, padding: "9px 14px", borderRadius: 10 }}>⚠️ {err}</div>}
      </div>

      {/* My chat */}
      {tab === "chat" && (
        <div style={{ padding: "18px 32px 32px", display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
          <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 16, padding: 18, minHeight: 380, maxHeight: "58vh", overflowY: "auto" }}>
            {loading && <div style={{ color: C.textM, fontSize: 12.5, textAlign: "center", padding: 30 }}>بيفتح المحادثة…</div>}
            {!loading && messages.length === 0 && (
              <div style={{ textAlign: "center", padding: "46px 20px" }}>
                <div style={{ fontSize: 46, marginBottom: 12 }}>🤖</div>
                <div style={{ color: C.text, fontSize: 15, fontWeight: 700, marginBottom: 6 }}>مساعد وميض جاهز</div>
                <div style={{ color: C.textS, fontSize: 12.5, marginBottom: 20 }}>اسأل عن العملاء، المهام، التجديدات، أو أي حاجة في السيستم.</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                  {SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => send(s)} style={{ padding: "8px 14px", borderRadius: 20, background: "rgba(123,111,224,0.10)", border: "1px solid rgba(123,111,224,0.28)", color: "#C7D2FE", fontSize: 12, fontFamily: "Cairo", cursor: "pointer" }}>{s}</button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => <Bubble key={m.id || i} m={m} />)}
            {busy && <div style={{ color: C.purple, fontSize: 12, padding: "6px 0 0 40px" }}>مساعد وميض بيكتب…</div>}
            <div ref={endRef} />
          </div>
          <Composer onSend={send} busy={busy} />
          <div style={{ color: C.textM, fontSize: 10.5, textAlign: "center" }}>الرد باسم السيستم — أي حاجة المساعد مش متأكد منها بتتحول لأحمد، ومش بيخترع أرقام.</div>
        </div>
      )}

      {/* Admin inbox */}
      {tab === "inbox" && isAdmin && (
        <div style={{ padding: "18px 32px 32px", display: "grid", gridTemplateColumns: openThread ? "320px 1fr" : "1fr", gap: 16 }}>
          <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 16, padding: 12, maxHeight: "64vh", overflowY: "auto" }}>
            <div style={{ color: C.textS, fontSize: 11.5, fontWeight: 700, padding: "4px 8px 10px" }}>محادثات الفريق ({threads.length})</div>
            {threads.length === 0 && <div style={{ color: C.textM, fontSize: 12, padding: 12 }}>مفيش محادثات لسه.</div>}
            {threads.map(t => (
              <button key={t.threadId} onClick={() => openAdminThread(t)} style={{
                width: "100%", textAlign: "right", display: "block", padding: "10px 12px", marginBottom: 6, borderRadius: 11, cursor: "pointer", fontFamily: "Cairo",
                background: openThread?.threadId === t.threadId ? "rgba(232,121,160,0.10)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${openThread?.threadId === t.threadId ? "rgba(232,121,160,0.35)" : C.border}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ color: C.text, fontSize: 12.5, fontWeight: 700 }}>{t.user?.name}</span>
                  {t.openEscalations > 0 && <span style={{ background: C.orange, color: "#1a1206", fontSize: 9.5, fontWeight: 800, borderRadius: 9, padding: "2px 7px" }}>{t.openEscalations}</span>}
                </div>
                <div style={{ color: C.textM, fontSize: 10.5, marginTop: 2 }}>{t.user?.role}</div>
                <div style={{ color: C.textS, fontSize: 11, marginTop: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.last || "—"}</div>
              </button>
            ))}
          </div>

          {openThread && (
            <div>
              <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 16, padding: 18, minHeight: 360, maxHeight: "54vh", overflowY: "auto" }}>
                <div style={{ color: C.text, fontSize: 13.5, fontWeight: 800, marginBottom: 14 }}>محادثة {openThread.user?.name} <span style={{ color: C.textM, fontSize: 11, fontWeight: 500 }}>· {openThread.user?.role}</span></div>
                {openMsgs.map((m, i) => <Bubble key={m.id || i} m={m} />)}
                <div ref={endRef} />
              </div>
              <div style={{ marginTop: 12 }}>
                <Composer onSend={answerAdminThread} busy={busy} placeholder="اكتب ردك هنا — هيظهر له في المحادثة باسمك" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
