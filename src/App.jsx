import React, { useState, useEffect } from "react";

const ADMIN_KEY = "ch99727";
const ADMIN_PIN = "4829";

const CardLogo = ({ id }) => {
  const box = { width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 };
  if (id === "apple") return <div style={{ ...box, background: "#fef9c3", fontWeight: 900 }}>A</div>;
  if (id === "steam") return <div style={{ ...box, background: "#1d4ed8", color: "#fff", fontWeight: 900 }}>S</div>;
  if (id === "razer") return <div style={{ ...box, background: "#0b0f19", color: "#facc15", fontWeight: 900 }}>Z</div>;
  if (id === "green-razer") return <div style={{ ...box, background: "#052e16", color: "#22c55e", fontWeight: 900 }}>R</div>;
  if (id === "amazon") return <div style={{ ...box, background: "#111827", color: "#f59e0b", fontWeight: 900 }}>a</div>;
  return <div style={{ ...box, background: "#d1fae5", color: "#065f46", fontWeight: 900 }}>G</div>;
};

const RATES = [
  { id: "apple", name: "Apple", rate: 1324.34, change: "+1.6%" },
  { id: "steam", name: "Steam", rate: 1233.9, change: "+0.9%" },
  { id: "razer", name: "Razer Gold", rate: 1218.82, change: "+0.2%" },
  { id: "green-razer", name: "Green Razer", rate: 1208.06, change: "+0.2%" },
  { id: "amazon", name: "Amazon", rate: 1120.5, change: "+0.5%" },
  { id: "google", name: "Google Play", rate: 1095.0, change: "+0.4%" },
];

const INITIAL_TRADES = [
  { id: "CH-1042", card: "Apple", amount: 100, rate: 1324.34, payout: 132434, code: "X9F4-2KLP-88QW", status: "Approved", date: "Dec 27, 2026" },
  { id: "CH-1043", card: "Steam", amount: 50, rate: 1233.9, payout: 61695, code: "STM-7721-PLQX", status: "Pending", date: "Dec 27, 2026" },
];

export default function App() {
  const showAdminEntry = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("admin") === ADMIN_KEY;
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ch_user") || "null"); } catch { return null; }
  });
  const [authMode, setAuthMode] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState("home");
  const [trades, setTrades] = useState(INITIAL_TRADES);
  const [balance, setBalance] = useState(0);
  const [points, setPoints] = useState(10);
  const [checkedIn, setCheckedIn] = useState(false);
  const [notice, setNotice] = useState("");
  const [selectedCard, setSelectedCard] = useState(RATES[0].id);
  const [amount, setAmount] = useState("100");
  const [cardCode, setCardCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const fmt = (v) => "₦" + Number(v || 0).toLocaleString("en-NG", { maximumFractionDigits: 2 });

  const handleAuth = (e) => {
    e.preventDefault();
    setAuthError("");
    if (!authEmail.trim() || !authPass.trim()) return setAuthError("Enter email and password.");
    if (authMode === "signup" && !authName.trim()) return setAuthError("Enter your username.");
    const nextUser = { name: authMode === "signup" ? authName.trim() : authEmail.split("@")[0] || "Trader", email: authEmail.trim().toLowerCase(), invite: "CH" + Math.floor(100000 + Math.random() * 899999) };
    localStorage.setItem("ch_user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const handleLogout = () => { localStorage.removeItem("ch_user"); setUser(null); setTab("home"); setAdminUnlocked(false); };

  const activeRate = RATES.find((r) => r.id === selectedCard) || RATES[0];
  const numericAmount = Math.max(0, Number(amount) || 0);
  const estimatedPayout = numericAmount * activeRate.rate;

  const handleSubmitTrade = (e) => {
    e.preventDefault();
    if (!numericAmount || !cardCode.trim()) return setNotice("Enter card amount and code.");
    const t = { id: "CH-" + Math.floor(1044 + Math.random() * 900), card: activeRate.name, amount: numericAmount, rate: activeRate.rate, payout: estimatedPayout, code: cardCode.trim().toUpperCase(), status: "Pending", date: "Dec 27, 2026" };
    setTrades([t, ...trades]);
    setCardCode("");
    setTab("orders");
    setNotice("Trade " + t.id + " submitted.");
  };

  const handleWithdraw = (e) => {
    e.preventDefault();
    const amt = Number(withdrawAmount) || 0;
    if (!bankName.trim() || !accountNumber.trim() || amt <= 0) return setNotice("Fill all bank fields.");
    if (amt > balance) return setNotice("Insufficient balance.");
    setBalance((b) => b - amt);
    setWithdrawAmount("");
    setTab("home");
    setNotice("Withdrawal of " + fmt(amt) + " started.");
  };

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) { setAdminUnlocked(true); setPinInput(""); setNotice("Admin unlocked."); }
    else setNotice("Invalid PIN.");
  };

  const handleAdminAction = (id, nextStatus) => {
    setTrades((prev) => prev.map((t) => {
      if (t.id !== id || t.status !== "Pending") return t;
      if (nextStatus === "Approved") setBalance((b) => b + t.payout);
      return { ...t, status: nextStatus };
    }));
  };

  const pendingCount = trades.filter((t) => t.status === "Pending").length;

  if (!user) {
    return (
      <div style={styles.authPage}>
        <div style={styles.authCard}>
          <h1 style={{ margin: "0 0 4px", color: "#064e3b" }}>Card Hub</h1>
          <div style={styles.authSwitch}>
            <button onClick={() => setAuthMode("login")} style={authMode === "login" ? styles.authSwitchActive : styles.authSwitchBtn}>Sign In</button>
            <button onClick={() => setAuthMode("signup")} style={authMode === "signup" ? styles.authSwitchActive : styles.authSwitchBtn}>Sign Up</button>
          </div>
          {authError && <div style={styles.errorBox}>{authError}</div>}
          <form onSubmit={handleAuth} style={styles.form}>
            {authMode === "signup" && <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Username" style={styles.input} />}
            <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="Email" style={styles.input} />
            <input type="password" value={authPass} onChange={(e) => setAuthPass(e.target.value)} placeholder="Password" style={styles.input} />
            <button type="submit" style={styles.primaryBtn}>{authMode === "login" ? "Sign In" : "Create Account"}</button>
          </form>
        </div>
      </div>
    );
  }
  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {notice && <div style={styles.toast}>{notice}</div>}
        {tab === "home" && (
          <>
            <div style={styles.heroBg}>
              <div style={styles.topRow}>
                <div><div style={{ fontWeight: 800, fontSize: 17, color: "#fff" }}>{user.name} <span style={styles.vipPill}>VIP0</span></div><div style={{ fontSize: 11, color: "#d1fae5" }}>Invite: {user.invite}</div></div>
                <div style={styles.ngPill}>NGA</div>
              </div>
              <div style={styles.walletCard}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><div><div style={{ fontSize: 12, color: "#4b5563" }}>NGN wallet</div><div style={{ fontSize: 30, fontWeight: 800, color: "#052e16" }}>{fmt(balance)}</div></div><span style={styles.verifiedPill}>Verified</span></div>
                <div style={styles.walletStats}><div><div style={styles.statLabel}>Country Rate</div><div style={styles.statValue}>₦1,324</div></div><div><div style={styles.statLabel}>Payout</div><div style={styles.statValue}>5–10 min</div></div><div><div style={styles.statLabel}>Bank</div><div style={styles.statValue}>NGN</div></div></div>
              </div>
            </div>
            <div style={styles.bodyPad}>
              <div style={styles.actionRow}><button onClick={() => setTab("sell")} style={styles.sellActionBtn}>Sell Card</button><button onClick={() => setTab("withdraw")} style={styles.withdrawActionBtn}>Withdraw Bank</button></div>
              <div style={styles.bannerCard} onClick={() => { if (!checkedIn) { setCheckedIn(true); setPoints((p) => p + 5); setNotice("+5 daily points!"); } }}><div><div style={{ fontWeight: 800, color: "#fff" }}>Check points</div><div style={{ fontSize: 12, color: "#dcfce7" }}>{checkedIn ? "Collected • " + points + " pts" : "Check in daily"}</div></div><div style={styles.bannerBtn}>{checkedIn ? "Done" : "Check in"}</div></div>
              <h2 style={styles.sectionTitle}>Popular gift cards</h2>
              <div style={styles.cardList}>{RATES.map((r) => (<button key={r.id} onClick={() => { setSelectedCard(r.id); setTab("sell"); }} style={styles.rateCard}><div style={{ display: "flex", alignItems: "center", gap: 12 }}><CardLogo id={r.id} /><span style={{ fontWeight: 700 }}>{r.name}</span></div><div style={{ textAlign: "right" }}><div style={{ fontWeight: 800 }}>{fmt(r.rate)}</div><div style={{ fontSize: 11, color: "#16a34a" }}>{r.change}</div></div></button>))}</div>
            </div>
          </>
        )}
        {tab === "sell" && <div style={styles.innerPage}><h2 style={styles.pageHeading}>Sell a Gift Card</h2><form onSubmit={handleSubmitTrade} style={{ ...styles.whiteCard, ...styles.form }}><select value={selectedCard} onChange={(e) => setSelectedCard(e.target.value)} style={styles.input}>{RATES.map((r) => <option key={r.id} value={r.id}>{r.name} — {fmt(r.rate)}/$</option>)}</select><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} style={styles.input} /><input type="text" value={cardCode} onChange={(e) => setCardCode(e.target.value)} placeholder="Gift card code" style={styles.input} /><div style={styles.payoutBox}><span>You Receive</span><strong>{fmt(estimatedPayout)}</strong></div><button type="submit" style={styles.primaryBtn}>Submit Trade</button></form></div>}
        {tab === "withdraw" && <div style={styles.innerPage}><h2 style={styles.pageHeading}>Withdraw Bank</h2><form onSubmit={handleWithdraw} style={{ ...styles.whiteCard, ...styles.form }}><input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Bank Name" style={styles.input} /><input type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="Account Number" style={styles.input} /><input type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} placeholder="Amount (₦)" style={styles.input} /><button type="submit" style={styles.primaryBtn}>Withdraw Now</button></form></div>}
        {tab === "orders" && <div style={styles.innerPage}><h2 style={styles.pageHeading}>Orders</h2><div style={styles.cardList}>{trades.map((t) => <div key={t.id} style={styles.orderRow}><div><strong>{t.card}</strong><div style={{ fontSize: 12, color: "#6b7280" }}>{t.id} • ${t.amount}</div></div><div style={{ textAlign: "right" }}><strong>{fmt(t.payout)}</strong><div><span style={badgeStyle(t.status)}>{t.status}</span></div></div></div>)}</div></div>}
        {tab === "support" && <div style={styles.innerPage}><h2 style={styles.pageHeading}>Support</h2><div style={styles.whiteCard}><p style={{ marginTop: 0 }}>Payouts take 5–10 minutes after approval.</p><button onClick={() => setNotice("Support chat opened.")} style={styles.primaryBtn}>Start Live Chat</button></div></div>}
        {tab === "me" && <div style={styles.innerPage}><h2 style={styles.pageHeading}>Me</h2><div style={styles.whiteCard}><div style={{ fontWeight: 800, fontSize: 18 }}>{user.name}</div><div style={{ fontSize: 13, color: "#6b7280" }}>{user.email}</div>{showAdminEntry && <button onClick={() => setTab("admin")} style={{ ...styles.primaryBtn, marginTop: 14 }}>Open Admin ({pendingCount})</button>}<button onClick={handleLogout} style={styles.logoutBtn}>Sign Out</button></div></div>}
        {tab === "admin" && showAdminEntry && <div style={styles.innerPage}><h2 style={styles.pageHeading}>Admin Panel</h2><div style={styles.whiteCard}>{!adminUnlocked ? <form onSubmit={handleUnlockAdmin} style={styles.form}><input type="password" value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="4-digit PIN" style={styles.input} /><button type="submit" style={styles.primaryBtn}>Unlock Admin</button></form> : <div style={styles.cardList}>{trades.map((t) => <div key={t.id} style={styles.adminRow}><strong>{t.id} — {t.card} (${t.amount})</strong><div style={{ fontSize: 12, margin: "4px 0 8px" }}>Code: {t.code} • {fmt(t.payout)}</div>{t.status === "Pending" && <div style={{ display: "flex", gap: 8 }}><button onClick={() => handleAdminAction(t.id, "Approved")} style={styles.approveBtn}>Approve</button><button onClick={() => handleAdminAction(t.id, "Rejected")} style={styles.rejectBtn}>Reject</button></div>}</div>)}</div>}</div></div>}
        <nav style={styles.bottomNav}><div style={styles.bottomNavInner}><button onClick={() => setTab("home")} style={tab === "home" ? styles.navBtnActive : styles.navBtn}>Home</button><button onClick={() => setTab("support")} style={tab === "support" ? styles.navBtnActive : styles.navBtn}>Support</button><button onClick={() => setTab("sell")} style={styles.sellFab}>Sell</button><button onClick={() => setTab("orders")} style={tab === "orders" ? styles.navBtnActive : styles.navBtn}>Orders</button><button onClick={() => setTab("me")} style={tab === "me" || tab === "admin" ? styles.navBtnActive : styles.navBtn}>Me</button></div></nav>
      </div>
    </div>
  );
}
const badgeStyle = (s) => ({ padding: "2px 8px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: s === "Approved" ? "#dcfce7" : s === "Rejected" ? "#fee2e2" : "#fef3c7", color: s === "Approved" ? "#166534" : s === "Rejected" ? "#991b1b" : "#92400e" });
const styles = {
  page: { minHeight: "100vh", background: "#f2faf5", color: "#052e16", fontFamily: "sans-serif", paddingBottom: 96 },
  container: { maxWidth: 480, margin: "0 auto", position: "relative" },
  toast: { position: "fixed", top: 14, left: "50%", transform: "translateX(-50%)", background: "#064e3b", color: "#fff", padding: "9px 16px", borderRadius: 999, fontSize: 13, zIndex: 50 },
  heroBg: { background: "linear-gradient(180deg,#064e3b 0%,#065f46 78%,#f2faf5 78%)", padding: "18px 16px 8px" },
  topRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  vipPill: { fontSize: 10, color: "#fde68a", background: "rgba(255,255,255,0.16)", padding: "2px 7px", borderRadius: 999 },
  ngPill: { fontSize: 12, fontWeight: 800, color: "#fff", background: "rgba(255,255,255,0.18)", padding: "6px 12px", borderRadius: 999 },
  walletCard: { borderRadius: 20, padding: 18, background: "linear-gradient(135deg,#fff 0%,#fef9e7 55%,#fde68a 100%)" },
  verifiedPill: { fontSize: 11, fontWeight: 700, color: "#065f46", background: "#dcfce7", padding: "4px 10px", borderRadius: 999, height: "fit-content" },
  walletStats: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", marginTop: 16, paddingTop: 10, borderTop: "1px solid rgba(0,0,0,0.06)" },
  statLabel: { fontSize: 11, color: "#6b7280" }, statValue: { fontSize: 14, fontWeight: 800 },
  bodyPad: { padding: "12px 16px" }, actionRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 },
  sellActionBtn: { padding: 13, borderRadius: 14, border: "none", background: "#064e3b", color: "#fff", fontWeight: 700 },
  withdrawActionBtn: { padding: 13, borderRadius: 14, border: "1px solid #d1fae5", background: "#fff", color: "#064e3b", fontWeight: 700 },
  bannerCard: { background: "linear-gradient(135deg,#064e3b 0%,#15803d 100%)", borderRadius: 16, padding: "16px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  bannerBtn: { background: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700, fontSize: 12, padding: "7px 12px", borderRadius: 999 },
  sectionTitle: { fontSize: 17, fontWeight: 800, margin: "0 0 10px" }, cardList: { display: "flex", flexDirection: "column", gap: 10 },
  rateCard: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", border: "1px solid #e5f5ec", borderRadius: 16, padding: "12px 14px", textAlign: "left" },
  innerPage: { padding: "20px 16px" }, pageHeading: { margin: "0 0 14px", fontSize: 22, color: "#064e3b" },
  whiteCard: { background: "#fff", borderRadius: 18, padding: 18, border: "1px solid #e5f5ec" },
  form: { display: "flex", flexDirection: "column", gap: 10 },
  input: { padding: 12, borderRadius: 12, border: "1px solid #d1fae5", fontSize: 15, background: "#f9fefb" },
  payoutBox: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f0fdf4", border: "1px dashed #22c55e", padding: 12, borderRadius: 12 },
  primaryBtn: { width: "100%", padding: 13, borderRadius: 12, border: "none", background: "#064e3b", color: "#fff", fontSize: 15, fontWeight: 700 },
  logoutBtn: { width: "100%", padding: 12, borderRadius: 12, border: "1px solid #fca5a5", background: "#fef2f2", color: "#991b1b", fontWeight: 700, marginTop: 10 },
  orderRow: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", borderRadius: 14, padding: "13px 14px", border: "1px solid #e5f5ec" },
  adminRow: { background: "#f9fefb", borderRadius: 12, padding: 12, border: "1px solid #d1fae5" },
  approveBtn: { flex: 1, padding: 9, borderRadius: 8, border: "none", background: "#15803d", color: "#fff", fontWeight: 700 },
  rejectBtn: { flex: 1, padding: 9, borderRadius: 8, border: "1px solid #fca5a5", background: "#fef2f2", color: "#991b1b", fontWeight: 700 },
  bottomNav: { position: "fixed", bottom: 0, left: 0, right: 0, display: "flex", justifyContent: "center", padding: "0 12px 12px", pointerEvents: "none" },
  bottomNavInner: { pointerEvents: "auto", width: "100%", maxWidth: 456, background: "#fff", borderRadius: 24, padding: "8px 10px", display: "grid", gridTemplateColumns: "1fr 1fr 1.1fr 1fr 1fr", alignItems: "center", boxShadow: "0 8px 28px rgba(6,78,59,0.16)" },
  navBtn: { border: "none", background: "transparent", color: "#6b7280", fontSize: 12, fontWeight: 600, padding: "8px 4px" },
  navBtnActive: { border: "none", background: "#ecfdf5", color: "#064e3b", fontSize: 12, fontWeight: 800, padding: "8px 4px", borderRadius: 12 },
  sellFab: { border: "none", background: "#064e3b", color: "#fff", fontSize: 13, fontWeight: 800, padding: "13px 0", borderRadius: 999, marginTop: -22 },
  authPage: { minHeight: "100vh", background: "#f2faf5", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, fontFamily: "sans-serif" },
  authCard: { width: "100%", maxWidth: 400, background: "#fff", borderRadius: 22, padding: 22 },
  authSwitch: { display: "grid", gridTemplateColumns: "1fr 1fr", background: "#f2faf5", borderRadius: 12, padding: 4, marginBottom: 14 },
  authSwitchBtn: { border: "none", background: "transparent", padding: 9, borderRadius: 9, fontWeight: 700, color: "#6b7280" },
  authSwitchActive: { border: "none", background: "#fff", padding: 9, borderRadius: 9, fontWeight: 800, color: "#064e3b" },
  errorBox: { background: "#fee2e2", color: "#991b1b", padding: "8px 12px", borderRadius: 10, fontSize: 12, marginBottom: 10 },
};
