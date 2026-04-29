import { useState, useEffect } from "react";
import emailjs from "@emailjs/browser";

const EMAILJS_SERVICE_ID = "service_a21ygk1";
const EMAILJS_TEMPLATE_ID = "template_l3o08la";
const EMAILJS_PUBLIC_KEY = "8hlCc9DUloyd51MWp";
const ADMIN_EMAIL = "science2114@hanmail.net";
const ADMIN_PASSWORD = "admin1234";

const UNITS = ["ea", "박스", "세트", "묶음", "L", "mL", "kg", "g"];

const STATUS_LIST = [
  { key: "submitted",  label: "접수 완료",    icon: "📋", color: "#64748B", bg: "#F8FAFC" },
  { key: "checked",    label: "확인 완료",    icon: "👀", color: "#0369A1", bg: "#E0F2FE" },
  { key: "processing", label: "견적 작성 중", icon: "⚙️", color: "#D97706", bg: "#FEF3C7" },
  { key: "quoted",     label: "견적 발송",    icon: "📨", color: "#7C3AED", bg: "#EDE9FE" },
  { key: "done",       label: "처리 완료",    icon: "✅", color: "#16A34A", bg: "#F0FDF4" },
];

const statusOf = (key) => STATUS_LIST.find(s => s.key === key) || STATUS_LIST[0];

const labelStyle = { fontSize: 12, color: "#64748B", fontWeight: 600, display: "block", marginBottom: 4 };
const inputStyle = {
  width: "100%", padding: "10px 12px", borderRadius: 9, border: "1.5px solid #CBD5E1",
  fontSize: 14, color: "#1E293B", background: "#fff", boxSizing: "border-box",
  outline: "none", fontFamily: "inherit",
};

let userDB = {};

// ══════════════════════════════════════
// STORAGE HELPERS
// ══════════════════════════════════════
async function loadSharedQuotes() {
  try {
    const r = await window.storage.get("shared_quotes", true);
    return r ? JSON.parse(r.value) : [];
  } catch { return []; }
}
async function saveSharedQuotes(quotes) {
  try { await window.storage.set("shared_quotes", JSON.stringify(quotes), true); } catch {}
}

// ══════════════════════════════════════
// AUTH SCREEN
// ══════════════════════════════════════
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", phone: "", email: "", company: "", password: "" });
  const [error, setError] = useState("");
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    setError("");
    if (form.email === ADMIN_EMAIL) {
      if (form.password === ADMIN_PASSWORD) { onAuth({ name: "관리자", email: ADMIN_EMAIL, isAdmin: true }); return; }
      setError("관리자 비밀번호가 올바르지 않습니다."); return;
    }
    if (mode === "signup") {
      if (!form.name || !form.phone || !form.email || !form.password) { setError("모든 필수 항목을 입력해 주세요."); return; }
      if (userDB[form.email]) { setError("이미 가입된 이메일입니다."); return; }
      userDB[form.email] = { ...form };
      onAuth({ name: form.name, phone: form.phone, email: form.email, company: form.company, isAdmin: false });
    } else {
      if (!form.email || !form.password) { setError("이메일과 비밀번호를 입력해 주세요."); return; }
      const u = userDB[form.email];
      if (!u || u.password !== form.password) { setError("이메일 또는 비밀번호가 올바르지 않습니다."); return; }
      onAuth({ name: u.name, phone: u.phone, email: u.email, company: u.company, isAdmin: false });
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#E0F2FE 0%,#F8FAFC 60%,#EFF6FF 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Apple SD Gothic Neo','Noto Sans KR',sans-serif", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 420, background: "#fff", borderRadius: 24, boxShadow: "0 8px 40px rgba(14,165,233,0.13)", overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(135deg,#0369A1 0%,#0EA5E9 100%)", padding: "24px 28px 20px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🔬</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 20 }}>맑음과학</div>
              <div style={{ color: "#BAE6FD", fontSize: 12 }}>실험 장비 견적 요청</div>
            </div>
          </div>
        </div>
        <div style={{ padding: "28px 28px 24px" }}>
          <div style={{ display: "flex", background: "#F0F9FF", borderRadius: 12, padding: 4, marginBottom: 24 }}>
            {[["login","로그인"],["signup","회원가입"]].map(([m,label]) => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} style={{ flex: 1, padding: "10px 0", borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14, background: mode === m ? "#fff" : "transparent", color: mode === m ? "#0369A1" : "#94A3B8", boxShadow: mode === m ? "0 2px 8px rgba(14,165,233,0.15)" : "none", transition: "all 0.2s" }}>{label}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {mode === "signup" && <>
              <div><label style={labelStyle}>이름 *</label><input style={inputStyle} value={form.name} onChange={e => set("name", e.target.value)} placeholder="홍길동" /></div>
              <div><label style={labelStyle}>연락처 *</label><input style={inputStyle} value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="010-0000-0000" type="tel" /></div>
              <div><label style={labelStyle}>소속 기관/업체</label><input style={inputStyle} value={form.company} onChange={e => set("company", e.target.value)} placeholder="기관명 작성" /></div>
            </>}
            <div><label style={labelStyle}>이메일 *</label><input style={inputStyle} value={form.email} onChange={e => set("email", e.target.value)} placeholder="example@email.com" type="email" /></div>
            <div><label style={labelStyle}>비밀번호 *</label><input style={inputStyle} value={form.password} onChange={e => set("password", e.target.value)} placeholder="비밀번호 입력" type="password" /></div>
          </div>
          {error && <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 10, background: "#FEF2F2", border: "1px solid #FECACA", color: "#DC2626", fontSize: 13, textAlign: "center" }}>⚠️ {error}</div>}
          <button onClick={handleSubmit} style={{ width: "100%", marginTop: 20, padding: "13px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#0369A1,#0EA5E9)", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", boxShadow: "0 4px 14px rgba(14,165,233,0.35)" }}>
            {mode === "login" ? "🔑 로그인" : "✅ 회원가입"}
          </button>
          {mode === "login" && <div style={{ textAlign: "center", marginTop: 14, fontSize: 13, color: "#94A3B8" }}>아직 계정이 없으신가요?{" "}<span onClick={() => setMode("signup")} style={{ color: "#0369A1", fontWeight: 700, cursor: "pointer" }}>회원가입</span></div>}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════
// ADMIN PANEL
// ══════════════════════════════════════
function AdminPanel({ onLogout }) {
  const [quotes, setQuotes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSharedQuotes().then(q => { setQuotes(q.sort((a,b) => b.createdAt - a.createdAt)); setLoading(false); });
  }, []);

  const updateStatus = async (id, newStatus) => {
    const updated = quotes.map(q => q.id === id ? { ...q, status: newStatus, updatedAt: Date.now() } : q);
    setQuotes(updated);
    await saveSharedQuotes(updated);
    if (selected?.id === id) setSelected(updated.find(q => q.id === id));
  };

  const handleSelect = (q) => {
    setSelected(q);
    if (q.status === "submitted") updateStatus(q.id, "checked");
  };

  const unread = quotes.filter(q => q.status === "submitted").length;

  return (
    <div style={{ minHeight: "100vh", background: "#F0F9FF", fontFamily: "'Apple SD Gothic Neo','Noto Sans KR',sans-serif" }}>
      <div style={{ background: "linear-gradient(135deg,#0369A1,#0EA5E9)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🔬</span>
          <div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 16 }}>맑음과학 관리자</div>
            <div style={{ color: "#BAE6FD", fontSize: 11 }}>견적 요청 관리 패널</div>
          </div>
          {unread > 0 && <div style={{ background: "#EF4444", color: "#fff", borderRadius: 99, padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>NEW {unread}</div>}
        </div>
        <button onClick={onLogout} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 8, color: "#fff", padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>로그아웃</button>
      </div>
      <div style={{ display: "flex", height: "calc(100vh - 64px)" }}>
        <div style={{ width: 320, borderRight: "1px solid #E0F2FE", overflowY: "auto", background: "#fff" }}>
          {loading ? <div style={{ padding: 24, color: "#94A3B8", textAlign: "center" }}>불러오는 중...</div> :
            quotes.length === 0 ? <div style={{ padding: 24, color: "#94A3B8", textAlign: "center" }}>접수된 견적이 없습니다.</div> :
            quotes.map(q => {
              const st = statusOf(q.status);
              return (
                <div key={q.id} onClick={() => handleSelect(q)} style={{ padding: "14px 16px", borderBottom: "1px solid #F0F9FF", cursor: "pointer", background: selected?.id === q.id ? "#E0F2FE" : "#fff", transition: "background 0.15s" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "#1E293B" }}>{q.name}</div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: st.color, background: st.bg, padding: "2px 8px", borderRadius: 99 }}>{st.icon} {st.label}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#64748B", marginTop: 3 }}>{q.company || "소속 없음"}</div>
                  <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 4 }}>{new Date(q.createdAt).toLocaleString("ko-KR")}</div>
                  <div style={{ fontSize: 12, color: "#0369A1", marginTop: 4, fontWeight: 600 }}>{q.products?.slice(0,30)}{q.products?.length > 30 ? "..." : ""}</div>
                </div>
              );
            })
          }
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {!selected ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#94A3B8" }}>
              <div style={{ fontSize: 48 }}>📋</div>
              <div style={{ marginTop: 12, fontSize: 15 }}>목록에서 견적을 선택하세요</div>
            </div>
          ) : (
            <div style={{ maxWidth: 560 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0369A1" }}>견적 상세 정보</div>
                <div style={{ fontSize: 12, color: "#94A3B8" }}>{new Date(selected.createdAt).toLocaleString("ko-KR")}</div>
              </div>
              <div style={{ background: "#fff", borderRadius: 14, padding: "16px 20px", border: "1px solid #E0F2FE", marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#0369A1", marginBottom: 12 }}>📊 진행 상태 변경</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {STATUS_LIST.map(st => (
                    <button key={st.key} onClick={() => updateStatus(selected.id, st.key)} style={{ padding: "7px 14px", borderRadius: 99, border: `2px solid ${selected.status === st.key ? st.color : "#E2E8F0"}`, background: selected.status === st.key ? st.bg : "#fff", color: selected.status === st.key ? st.color : "#64748B", fontWeight: selected.status === st.key ? 700 : 500, fontSize: 13, cursor: "pointer" }}>{st.icon} {st.label}</button>
                  ))}
                </div>
              </div>
              <InfoBox title="👤 고객 정보" rows={[["이름", selected.name], ["연락처", selected.phone], ["이메일", selected.email], ["소속", selected.company || "미기재"]]} />
              <InfoBox title="🧪 요청 제품" rows={[["제품 목록", selected.products], ["긴급도", selected.urgency], ["희망 납기일", selected.deadline || "미정"]]} />
              {selected.casNo && selected.casNo !== "없음" && <InfoBox title="🔬 CAS No." rows={[["CAS No.", selected.casNo]]} />}
              {selected.notes && selected.notes !== "없음" && <InfoBox title="📝 추가 요청사항" rows={[["내용", selected.notes]]} />}
              {selected.fileCount && selected.fileCount !== "없음" && <InfoBox title="📎 첨부파일" rows={[["파일 수", selected.fileCount]]} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoBox({ title, rows }) {
  return (
    <div style={{ background: "#fff", borderRadius: 14, padding: "16px 20px", border: "1px solid #E0F2FE", marginBottom: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#0369A1", marginBottom: 10 }}>{title}</div>
      {rows.map(([label, value]) => value ? (
        <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #F0F9FF", fontSize: 13 }}>
          <span style={{ color: "#64748B" }}>{label}</span>
          <span style={{ color: "#1E293B", fontWeight: 600, maxWidth: "65%", textAlign: "right" }}>{value}</span>
        </div>
      ) : null)}
    </div>
  );
}

// ══════════════════════════════════════
// MY QUOTES
// ══════════════════════════════════════
function MyQuotes({ userEmail, onBack }) {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    loadSharedQuotes().then(all => {
      setQuotes(all.filter(q => q.email === userEmail).sort((a,b) => b.createdAt - a.createdAt));
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [userEmail]);

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#E0F2FE 0%,#F8FAFC 60%,#EFF6FF 100%)", fontFamily: "'Apple SD Gothic Neo','Noto Sans KR',sans-serif", padding: 24 }}>
      <div style={{ maxWidth: 540, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <button onClick={onBack} style={{ background: "#fff", border: "1.5px solid #CBD5E1", borderRadius: 10, padding: "8px 14px", cursor: "pointer", fontSize: 13, color: "#64748B", fontWeight: 600 }}>← 뒤로</button>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#0369A1" }}>📋 내 견적 현황</div>
          <button onClick={load} style={{ marginLeft: "auto", background: "#E0F2FE", border: "none", borderRadius: 10, padding: "8px 14px", cursor: "pointer", fontSize: 13, color: "#0369A1", fontWeight: 600 }}>🔄 새로고침</button>
        </div>
        {loading ? <div style={{ textAlign: "center", color: "#94A3B8", padding: 40 }}>불러오는 중...</div> :
          quotes.length === 0 ? (
            <div style={{ textAlign: "center", color: "#94A3B8", padding: 40, background: "#fff", borderRadius: 20 }}>
              <div style={{ fontSize: 40 }}>📭</div>
              <div style={{ marginTop: 12 }}>접수된 견적이 없습니다.</div>
            </div>
          ) : quotes.map(q => {
            const st = statusOf(q.status);
            const stepIdx = STATUS_LIST.findIndex(s => s.key === q.status);
            return (
              <div key={q.id} style={{ background: "#fff", borderRadius: 20, boxShadow: "0 4px 20px rgba(14,165,233,0.10)", marginBottom: 16, overflow: "hidden" }}>
                <div style={{ background: st.bg, padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${st.color}22` }}>
                  <div>
                    <div style={{ fontSize: 13, color: "#64748B" }}>{new Date(q.createdAt).toLocaleDateString("ko-KR")} 접수</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#1E293B", marginTop: 2 }}>{q.products?.slice(0,28)}{q.products?.length > 28 ? "..." : ""}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 22 }}>{st.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: st.color, marginTop: 2 }}>{st.label}</div>
                  </div>
                </div>
                <div style={{ padding: "16px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
                    {STATUS_LIST.map((s, i) => (
                      <div key={s.key} style={{ display: "flex", alignItems: "center", flex: i < STATUS_LIST.length - 1 ? 1 : 0 }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                          <div style={{ width: 28, height: 28, borderRadius: "50%", background: i <= stepIdx ? st.color : "#E2E8F0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: i <= stepIdx ? 13 : 11, color: i <= stepIdx ? "#fff" : "#94A3B8", fontWeight: 700, flexShrink: 0, boxShadow: i === stepIdx ? `0 0 0 3px ${st.color}44` : "none" }}>{i <= stepIdx ? "✓" : i + 1}</div>
                          <span style={{ fontSize: 9, color: i === stepIdx ? st.color : "#94A3B8", fontWeight: i === stepIdx ? 700 : 400, whiteSpace: "nowrap" }}>{s.label}</span>
                        </div>
                        {i < STATUS_LIST.length - 1 && <div style={{ flex: 1, height: 2, background: i < stepIdx ? st.color : "#E2E8F0", margin: "0 4px", marginBottom: 18 }} />}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <Detail label="긴급도" value={q.urgency} />
                    <Detail label="희망 납기일" value={q.deadline || "미정"} />
                    {q.casNo && q.casNo !== "없음" && <Detail label="CAS No." value={q.casNo} />}
                    <Detail label="업데이트" value={new Date(q.updatedAt || q.createdAt).toLocaleDateString("ko-KR")} />
                  </div>
                </div>
              </div>
            );
          })
        }
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div style={{ background: "#F8FAFC", borderRadius: 8, padding: "8px 12px" }}>
      <div style={{ fontSize: 10, color: "#94A3B8", fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 13, color: "#1E293B", fontWeight: 600, marginTop: 2 }}>{value}</div>
    </div>
  );
}

// ══════════════════════════════════════
// QUOTE FORM
// ══════════════════════════════════════
const steps = ["기본정보", "제품정보", "파일첨부", "완료"];
const initialForm = { name: "", phone: "", email: "", company: "", products: [{ name: "", quantity: "", unit: "ea" }], deadline: "", urgency: "보통", notes: "", casNo: "", files: [] };

function StepIndicator({ current }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: 32 }}>
      {steps.map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: i < current ? "#0EA5E9" : i === current ? "#0369A1" : "#E0F2FE", color: i <= current ? "#fff" : "#7DD3FC", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, border: i === current ? "2.5px solid #0369A1" : "2px solid transparent", boxShadow: i === current ? "0 0 0 4px #BAE6FD" : "none", transition: "all 0.3s" }}>
              {i < current ? "✓" : i + 1}
            </div>
            <span style={{ fontSize: 11, color: i === current ? "#0369A1" : "#94A3B8", fontWeight: i === current ? 700 : 400 }}>{s}</span>
          </div>
          {i < steps.length - 1 && <div style={{ width: 48, height: 2, background: i < current ? "#0EA5E9" : "#E0F2FE", margin: "0 4px", marginBottom: 20 }} />}
        </div>
      ))}
    </div>
  );
}

function Step1({ form, setForm }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle icon="👤" title="고객 정보" />
      <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 10, padding: "10px 14px", fontSize: 12, color: "#15803D" }}>✅ 가입 정보가 자동으로 입력되었습니다. 수정이 필요하면 변경하세요.</div>
      <Row><Field label="이름 *" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder="홍길동" /><Field label="연락처 *" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} placeholder="010-0000-0000" type="tel" /></Row>
      <Row><Field label="이메일 *" value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} placeholder="example@email.com" type="email" /><Field label="소속 기관/업체" value={form.company} onChange={v => setForm(f => ({ ...f, company: v }))} placeholder="기관명 작성" /></Row>
    </div>
  );
}

function Step2({ form, setForm }) {
  const addProduct = () => setForm(f => ({ ...f, products: [...f.products, { name: "", quantity: "", unit: "ea" }] }));
  const removeProduct = (i) => setForm(f => ({ ...f, products: f.products.filter((_, idx) => idx !== i) }));
  const updateProduct = (i, key, val) => setForm(f => ({ ...f, products: f.products.map((p, idx) => idx === i ? { ...p, [key]: val } : p) }));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle icon="🧪" title="실험 장비 / 제품 정보" />
      {form.products.map((p, i) => (
        <div key={i} style={{ background: "#F0F9FF", borderRadius: 12, padding: "14px 16px", border: "1px solid #BAE6FD" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <div style={{ flex: 3 }}><label style={labelStyle}>제품명 *</label><input style={inputStyle} value={p.name} onChange={e => updateProduct(i, "name", e.target.value)} placeholder="예: 비커 500mL, 피펫..." /></div>
            <div style={{ flex: 1 }}><label style={labelStyle}>수량 *</label><input style={inputStyle} value={p.quantity} onChange={e => updateProduct(i, "quantity", e.target.value)} placeholder="0" type="number" min="0" /></div>
            <div style={{ flex: 1 }}><label style={labelStyle}>단위</label><select style={{ ...inputStyle, cursor: "pointer" }} value={p.unit} onChange={e => updateProduct(i, "unit", e.target.value)}>{UNITS.map(u => <option key={u}>{u}</option>)}</select></div>
            {form.products.length > 1 && <button onClick={() => removeProduct(i)} style={{ background: "#FEE2E2", border: "none", borderRadius: 8, color: "#EF4444", width: 34, height: 40, cursor: "pointer", fontSize: 16, flexShrink: 0 }}>✕</button>}
          </div>
        </div>
      ))}
      <button onClick={addProduct} style={{ background: "#E0F2FE", border: "1.5px dashed #7DD3FC", borderRadius: 10, color: "#0369A1", padding: "10px", cursor: "pointer", fontSize: 14, fontWeight: 600 }}>+ 제품 추가</button>
      <SectionTitle icon="📅" title="납기 정보" />
      <Row>
        <Field label="희망 납기일" value={form.deadline} onChange={v => setForm(f => ({ ...f, deadline: v }))} type="date" />
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>긴급도</label>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            {["낮음","보통","긴급"].map(u => (
              <button key={u} onClick={() => setForm(f => ({ ...f, urgency: u }))} style={{ flex: 1, padding: "10px 0", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, border: form.urgency === u ? "2px solid #0369A1" : "1.5px solid #CBD5E1", background: form.urgency === u ? (u === "긴급" ? "#FEF2F2" : u === "낮음" ? "#F0FDF4" : "#F0F9FF") : "#fff", color: form.urgency === u ? (u === "긴급" ? "#DC2626" : u === "낮음" ? "#16A34A" : "#0369A1") : "#64748B" }}>{u === "낮음" ? "🟢 낮음" : u === "보통" ? "🟡 보통" : "🔴 긴급"}</button>
            ))}
          </div>
        </div>
      </Row>
      <div><label style={labelStyle}>CAS No.</label><input style={inputStyle} value={form.casNo} onChange={e => setForm(f => ({ ...f, casNo: e.target.value }))} placeholder="예: 7732-18-5 (여러 개면 쉼표로 구분)" /></div>
      <div><label style={labelStyle}>추가 요청사항</label><textarea style={{ ...inputStyle, height: 80, resize: "vertical" }} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="특이사항, 규격, 제조사 요청 등을 자유롭게 적어주세요..." /></div>
    </div>
  );
}

function Step3({ form, setForm }) {
  const handleFile = (e) => { const f2 = Array.from(e.target.files); setForm(f => ({ ...f, files: [...f.files, ...f2] })); };
  const removeFile = (i) => setForm(f => ({ ...f, files: f.files.filter((_, idx) => idx !== i) }));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle icon="📎" title="관련 파일 첨부 (선택)" />
      <label style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "2px dashed #7DD3FC", borderRadius: 14, padding: "32px 16px", background: "#F0F9FF", cursor: "pointer", gap: 8 }}>
        <span style={{ fontSize: 36 }}>📂</span>
        <span style={{ color: "#0369A1", fontWeight: 600, fontSize: 15 }}>파일을 선택하거나 드래그하세요</span>
        <span style={{ color: "#94A3B8", fontSize: 12 }}>이미지, PDF, Excel 등 (최대 10MB)</span>
        <input type="file" multiple accept="image/*,.pdf,.xlsx,.xls,.doc,.docx" onChange={handleFile} style={{ display: "none" }} />
      </label>
      {form.files.map((file, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F8FAFC", borderRadius: 10, padding: "10px 14px", border: "1px solid #E2E8F0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>{file.type.includes("image") ? "🖼️" : file.type.includes("pdf") ? "📄" : "📊"}</span>
            <div><div style={{ fontSize: 13, fontWeight: 600, color: "#1E293B" }}>{file.name}</div><div style={{ fontSize: 11, color: "#94A3B8" }}>{(file.size / 1024).toFixed(1)} KB</div></div>
          </div>
          <button onClick={() => removeFile(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#EF4444", fontSize: 18 }}>✕</button>
        </div>
      ))}
    </div>
  );
}

function Step4({ form }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, padding: "16px 0" }}>
      <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg,#0EA5E9,#0369A1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, boxShadow: "0 8px 24px #BAE6FD" }}>✓</div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#0369A1" }}>견적 요청 완료!</div>
        <div style={{ fontSize: 14, color: "#64748B", marginTop: 6 }}><b>{form.name}</b>님의 견적 요청이 접수되었습니다.</div>
        <div style={{ fontSize: 13, color: "#94A3B8", marginTop: 4 }}>📧 <b>science2114@hanmail.net</b>으로 전송되었습니다.</div>
      </div>
      <div style={{ background: "#F0F9FF", borderRadius: 14, padding: "16px 20px", border: "1px solid #BAE6FD", width: "100%", boxSizing: "border-box" }}>
        <div style={{ fontSize: 13, color: "#0369A1", fontWeight: 700, marginBottom: 10 }}>📋 접수 요약</div>
        {[["고객명",form.name],["연락처",form.phone],["이메일",form.email],["요청 제품",form.products.map(p=>`${p.name} ${p.quantity}${p.unit}`).join(", ")],["긴급도",form.urgency],["희망 납기일",form.deadline],["CAS No.",form.casNo],["첨부파일",form.files.length>0?`${form.files.length}개`:""]].map(([label,value]) =>
          value ? <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #E0F2FE", fontSize: 13 }}><span style={{ color: "#64748B" }}>{label}</span><span style={{ color: "#1E293B", fontWeight: 600, maxWidth: "60%", textAlign: "right" }}>{value}</span></div> : null
        )}
      </div>
      <div style={{ fontSize: 12, color: "#94A3B8", textAlign: "center" }}>영업일 기준 1~2일 내 담당자가 연락드립니다.</div>
    </div>
  );
}

function SectionTitle({ icon, title }) {
  return <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}><span style={{ fontSize: 18 }}>{icon}</span><span style={{ fontSize: 15, fontWeight: 700, color: "#0369A1" }}>{title}</span></div>;
}
function Row({ children }) { return <div style={{ display: "flex", gap: 12 }}>{children}</div>; }
function Field({ label, value, onChange, placeholder, type = "text" }) {
  return <div style={{ flex: 1 }}><label style={labelStyle}>{label}</label><input style={inputStyle} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} type={type} /></div>;
}

// ══════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("form");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const handleAuth = (userData) => {
    setUser(userData);
    if (!userData.isAdmin) {
      setForm(f => ({ ...f, name: userData.name || "", phone: userData.phone || "", email: userData.email || "", company: userData.company || "" }));
    }
  };

  const handleLogout = () => { setUser(null); setStep(0); setForm(initialForm); setSubmitted(false); setView("form"); };

  const isValid = () => {
    if (step === 0) return form.name && form.phone && form.email;
    if (step === 1) return form.products.some(p => p.name && p.quantity);
    return true;
  };

  const sendEmail = async () => {
    setSending(true); setSendError("");
    try {
      const productList = form.products.filter(p => p.name && p.quantity).map(p => `${p.name} ${p.quantity}${p.unit}`).join(", ");
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        to_email: ADMIN_EMAIL, from_name: form.name, from_email: form.email,
        phone: form.phone, company: form.company || "미기재", products: productList,
        urgency: form.urgency, deadline: form.deadline || "미정",
        cas_no: form.casNo || "없음", notes: form.notes || "없음",
        file_count: form.files.length > 0 ? `${form.files.length}개` : "없음",
      }, EMAILJS_PUBLIC_KEY);

      const newQuote = {
        id: Date.now().toString(),
        name: form.name, phone: form.phone, email: form.email, company: form.company || "",
        products: productList, urgency: form.urgency, deadline: form.deadline || "미정",
        casNo: form.casNo || "없음", notes: form.notes || "없음",
        fileCount: form.files.length > 0 ? `${form.files.length}개` : "없음",
        status: "submitted", createdAt: Date.now(), updatedAt: Date.now(),
      };
      const existing = await loadSharedQuotes();
      await saveSharedQuotes([...existing, newQuote]);
      setStep(3); setSubmitted(true);
    } catch (err) {
      console.error(err);
      setSendError("메일 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally { setSending(false); }
  };

  if (!user) return <AuthScreen onAuth={handleAuth} />;
  if (user.isAdmin) return <AdminPanel onLogout={handleLogout} />;
  if (view === "myquotes") return <MyQuotes userEmail={user.email} onBack={() => setView("form")} />;

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#E0F2FE 0%,#F8FAFC 60%,#EFF6FF 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Apple SD Gothic Neo','Noto Sans KR',sans-serif", padding: "24px 0" }}>
      <div style={{ width: "100%", maxWidth: 480, background: "#fff", borderRadius: 24, boxShadow: "0 8px 40px rgba(14,165,233,0.13)", overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(135deg,#0369A1 0%,#0EA5E9 100%)", padding: "24px 28px 20px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🔬</div>
              <div><div style={{ color: "#fff", fontWeight: 800, fontSize: 20 }}>맑음과학</div><div style={{ color: "#BAE6FD", fontSize: 12 }}>실험 장비 견적 요청</div></div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>👤 {user.name}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 4, justifyContent: "flex-end" }}>
                <button onClick={() => setView("myquotes")} style={{ background: "rgba(255,255,255,0.25)", border: "none", borderRadius: 6, color: "#fff", fontSize: 11, padding: "3px 8px", cursor: "pointer" }}>📋 내 견적</button>
                <button onClick={handleLogout} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 6, color: "#fff", fontSize: 11, padding: "3px 8px", cursor: "pointer" }}>로그아웃</button>
              </div>
            </div>
          </div>
        </div>
        <div style={{ padding: "28px 28px 24px" }}>
          {!submitted && <StepIndicator current={step} />}
          <div style={{ minHeight: 320 }}>
            {step === 0 && <Step1 form={form} setForm={setForm} />}
            {step === 1 && <Step2 form={form} setForm={setForm} />}
            {step === 2 && <Step3 form={form} setForm={setForm} />}
            {step === 3 && <Step4 form={form} />}
          </div>
          {sendError && <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 10, background: "#FEF2F2", border: "1px solid #FECACA", color: "#DC2626", fontSize: 13, textAlign: "center" }}>⚠️ {sendError}</div>}
          {!submitted && (
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              {step > 0 && <button onClick={() => setStep(s => s - 1)} disabled={sending} style={{ flex: 1, padding: "13px", borderRadius: 12, border: "1.5px solid #CBD5E1", background: "#fff", color: "#64748B", fontWeight: 600, fontSize: 15, cursor: "pointer" }}>← 이전</button>}
              <button onClick={() => step < 2 ? setStep(s => s + 1) : sendEmail()} disabled={!isValid() || sending} style={{ flex: 2, padding: "13px", borderRadius: 12, border: "none", background: isValid() && !sending ? "linear-gradient(135deg,#0369A1,#0EA5E9)" : "#E2E8F0", color: isValid() && !sending ? "#fff" : "#94A3B8", fontWeight: 700, fontSize: 15, cursor: isValid() && !sending ? "pointer" : "not-allowed", boxShadow: isValid() && !sending ? "0 4px 14px rgba(14,165,233,0.35)" : "none", transition: "all 0.2s" }}>
                {sending ? "⏳ 전송 중..." : step === 2 ? "📨 견적 요청 전송" : "다음 →"}
              </button>
            </div>
          )}
          {submitted && (
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button onClick={() => setView("myquotes")} style={{ flex: 1, padding: "13px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#0369A1,#0EA5E9)", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>📋 진행 현황 보기</button>
              <button onClick={() => { setStep(0); setForm({ ...initialForm, name: user.name, phone: user.phone, email: user.email, company: user.company }); setSubmitted(false); setSendError(""); }} style={{ flex: 1, padding: "13px", borderRadius: 12, border: "1.5px solid #0EA5E9", background: "#fff", color: "#0369A1", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>새 견적 요청</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
