import React, { useState } from "react";

const ADMIN_KEY = "ch99727";
const ADMIN_PIN = "4829";

const RATES = [
  { id: "apple", name: "Apple / iTunes", rate: 1180, color: "#14532d" },
  { id: "amazon", name: "Amazon", rate: 1090, color: "#166534" },
  { id: "steam", name: "Steam", rate: 1120, color: "#15803d" },
  { id: "razer", name: "Razer Gold", rate: 1150, color: "#16a34a" },
  { id: "google", name: "Google Play", rate: 1040, color: "#065f46" },
  { id: "sephora", name: "Sephora", rate: 1110, color: "#047857" },
];

const INITIAL_TRADES = [
  {
    id: "CH-1042",
    card: "Apple / iTunes",
    amount: 100,
    rate: 1180,
    payout: 118000,
    code: "X9F4-2KLP-88QW",
    status: "Approved",
    date: "Dec 27, 2026",
  },
  {
    id: "CH-1043",
    card: "Steam",
    amount: 50,
    rate: 1120,
    payout: 56000,
    code: "STM-7721-PLQX",
    status: "Pending",
    date: "Dec 27, 2026",
  },
];

export default function App() {
  const showAdminEntry =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("admin") === ADMIN_KEY;

  const [tab, setTab] = useState("trade"); // trade | wallet | admin
  const [trades, setTrades] = useState(INITIAL_TRADES);
  const [balance, setBalance] = useState(118000);

  // Admin gate state
  const [pinInput, setPinInput] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  // Trade form state
  const [selectedCard, setSelectedCard] = useState(RATES[0].id);
  const [amount, setAmount] = useState("100");
  const [cardCode, setCardCode] = useState("");
  const [notice, setNotice] = useState("");

  // Withdraw state
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");

  const activeRate = RATES.find((r) => r.id === selectedCard) || RATES[0];
  const numericAmount = Math.max(0, Number(amount) || 0);
  const estimatedPayout = numericAmount * activeRate.rate;

  const formatNaira = (val) =>
    "₦" + Number(val || 0).toLocaleString("en-NG");

  const handleSubmitTrade = (e) => {
    e.preventDefault();
    if (!numericAmount || !cardCode.trim()) {
      setNotice("Enter a card amount and code first.");
      return;
    }
    const newTrade = {
      id: `CH-${Math.floor(1044 + Math.random() * 900)}`,
      card: activeRate.name,
      amount: numericAmount,
      rate: activeRate.rate,
      payout: estimatedPayout,
      code: cardCode.trim().toUpperCase(),
      status: "Pending",
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
    setTrades([newTrade, ...trades]);
    setCardCode("");
    setNotice(`Trade ${newTrade.id} submitted for verification.`);
  };

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setAdminUnlocked(true);
      setPinInput("");
      setNotice("Admin controls unlocked.");
    } else {
      setNotice("Invalid admin PIN.");
    }
  };

  const handleAdminAction = (id, nextStatus) => {
    setTrades((prev) =>
      prev.map((t) => {
        if (t.id !== id || t.status !== "Pending") return t;
        if (nextStatus === "Approved") {
          setBalance((b) => b + t.payout);
        }
        return { ...t, status: nextStatus };
      })
    );
  };

  const handleWithdraw = (e) => {
    e.preventDefault();
    const amt = Number(withdrawAmount) || 0;
    if (!bankName.trim() || !accountNumber.trim() || amt <= 0) {
      setNotice("Fill in your bank, account number, and amount.");
      return;
    }
    if (amt > balance) {
      setNotice("Insufficient wallet balance.");
      return;
    }
    setBalance((b) => b - amt);
    setWithdrawAmount("");
    setNotice(`Withdrawal of ${formatNaira(amt)} to ${bankName} initiated.`);
  };

  const pendingCount = trades.filter((t) => t.status === "Pending").length;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <header style={styles.header}>
          <div>
            <h1 style={styles.brand}>Card Hub</h1>
            <p style={styles.subtitle}>Fast gift card trading & instant payouts</p>
          </div>
          <div style={styles.balancePill}>
            <span style={styles.balanceLabel}>Wallet</span>
            <strong style={styles.balanceValue}>{formatNaira(balance)}</strong>
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav
          style={{
            ...styles.tabs,
            gridTemplateColumns: showAdminEntry ? "1fr 1fr 1fr" : "1fr 1fr",
          }}
        >
          <button
            onClick={() => {
              setTab("trade");
              setNotice("");
            }}
            style={tab === "trade" ? styles.tabActive : styles.tab}
          >
            Trade Card
          </button>
          <button
            onClick={() => {
              setTab("wallet");
              setNotice("");
            }}
            style={tab === "wallet" ? styles.tabActive : styles.tab}
          >
            Wallet
          </button>
          {showAdminEntry && (
            <button
              onClick={() => {
                setTab("admin");
                setNotice("");
              }}
              style={tab === "admin" ? styles.tabActive : styles.tab}
            >
              Admin {pendingCount > 0 ? `(${pendingCount})` : ""}
            </button>
          )}
        </nav>

        {notice && <div style={styles.notice}>{notice}</div>}

        {/* TRADE TAB */}
        {tab === "trade" && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Sell a Gift Card</h2>
            <form onSubmit={handleSubmitTrade} style={styles.form}>
              <label style={styles.label}>Select Card Brand</label>
              <select
                value={selectedCard}
                onChange={(e) => setSelectedCard(e.target.value)}
                style={styles.input}
              >
                {RATES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {formatNaira(r.rate)}/$
                  </option>
                ))}
              </select>

              <label style={styles.label}>Card Value (USD)</label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 100"
                style={styles.input}
              />

              <label style={styles.label}>Gift Card Code / E-Code</label>
              <input
                type="text"
                value={cardCode}
                onChange={(e) => setCardCode(e.target.value)}
                placeholder="Enter card code"
                style={styles.input}
              />

              <div style={styles.payoutBox}>
                <span>You Receive</span>
                <strong style={styles.payoutAmount}>
                  {formatNaira(estimatedPayout)}
                </strong>
              </div>

              <button type="submit" style={styles.primaryBtn}>
                Submit Trade
              </button>
            </form>

            <h3 style={styles.sectionHeading}>Live Rates</h3>
            <div style={styles.rateGrid}>
              {RATES.map((r) => (
                <div key={r.id} style={styles.rateItem}>
                  <span style={styles.rateName}>{r.name}</span>
                  <strong style={styles.rateVal}>{formatNaira(r.rate)}/$</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WALLET TAB */}
        {tab === "wallet" && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Wallet & Withdrawal</h2>
            <div style={styles.walletHero}>
              <span style={{ fontSize: 13, opacity: 0.85 }}>
                Available Balance
              </span>
              <div style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>
                {formatNaira(balance)}
              </div>
            </div>

            <form onSubmit={handleWithdraw} style={styles.form}>
              <label style={styles.label}>Bank Name</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g. GTBank, OPay, Access"
                style={styles.input}
              />

              <label style={styles.label}>Account Number</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="10-digit account number"
                style={styles.input}
              />

              <label style={styles.label}>Amount to Withdraw (₦)</label>
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="e.g. 50000"
                style={styles.input}
              />

              <button type="submit" style={styles.primaryBtn}>
                Withdraw Funds
              </button>
            </form>

            <h3 style={styles.sectionHeading}>Your Trade History</h3>
            <div style={styles.list}>
              {trades.map((t) => (
                <div key={t.id} style={styles.tradeRow}>
                  <div>
                    <strong>{t.card}</strong>
                    <div style={styles.meta}>
                      {t.id} • ${t.amount} • {t.date}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700 }}>
                      {formatNaira(t.payout)}
                    </div>
                    <span style={badgeStyle(t.status)}>{t.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ADMIN TAB (only reachable with ?admin=ch99727) */}
        {tab === "admin" && showAdminEntry && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Admin Verification</h2>
            {!adminUnlocked ? (
              <form onSubmit={handleUnlockAdmin} style={styles.form}>
                <label style={styles.label}>Enter Admin PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="4-digit PIN"
                  style={styles.input}
                />
                <button type="submit" style={styles.primaryBtn}>
                  Unlock Admin
                </button>
              </form>
            ) : (
              <>
                <p style={{ color: "#4b5563", fontSize: 13, marginTop: -8 }}>
                  Approve trades to credit the user wallet, or reject invalid codes.
                </p>
                <div style={styles.list}>
                  {trades.map((t) => (
                    <div key={t.id} style={styles.adminRow}>
                      <div style={{ marginBottom: 8 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <strong>
                            {t.id} — {t.card} (${t.amount})
                          </strong>
                          <span style={badgeStyle(t.status)}>{t.status}</span>
                        </div>
                        <div style={styles.meta}>
                          Code: <code>{t.code}</code> • Payout:{" "}
                          <strong>{formatNaira(t.payout)}</strong>
                        </div>
                      </div>
                      {t.status === "Pending" && (
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            onClick={() => handleAdminAction(t.id, "Approved")}
                            style={styles.approveBtn}
                          >
                            Approve & Credit
                          </button>
                          <button
                            onClick={() => handleAdminAction(t.id, "Rejected")}
                            style={styles.rejectBtn}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const badgeStyle = (status) => ({
  display: "inline-block",
  marginTop: 4,
  padding: "2px 8px",
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 600,
  background:
    status === "Approved"
      ? "#dcfce7"
      : status === "Rejected"
      ? "#fee2e2"
      : "#fef3c7",
  color:
    status === "Approved"
      ? "#166534"
      : status === "Rejected"
      ? "#991b1b"
      : "#92400e",
});

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f0fdf4",
    color: "#052e16",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: "16px 12px 48px",
  },
  container: {
    maxWidth: 520,
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#14532d",
    color: "#ffffff",
    padding: "16px 18px",
    borderRadius: 16,
    marginBottom: 14,
  },
  brand: {
    margin: 0,
    fontSize: 22,
    fontWeight: 800,
    letterSpacing: -0.5,
  },
  subtitle: {
    margin: "2px 0 0",
    fontSize: 12,
    opacity: 0.85,
  },
  balancePill: {
    textAlign: "right",
    background: "rgba(255,255,255,0.14)",
    padding: "8px 12px",
    borderRadius: 12,
  },
  balanceLabel: {
    display: "block",
    fontSize: 10,
    textTransform: "uppercase",
    opacity: 0.8,
  },
  balanceValue: {
    fontSize: 15,
  },
  tabs: {
    display: "grid",
    gap: 8,
    marginBottom: 14,
  },
  tab: {
    padding: "10px 8px",
    borderRadius: 10,
    border: "1px solid #bbf7d0",
    background: "#ffffff",
    color: "#14532d",
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
  },
  tabActive: {
    padding: "10px 8px",
    borderRadius: 10,
    border: "1px solid #14532d",
    background: "#14532d",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
  },
  notice: {
    background: "#dcfce7",
    border: "1px solid #86efac",
    color: "#14532d",
    padding: "10px 12px",
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 12,
  },
  card: {
    background: "#ffffff",
    borderRadius: 16,
    padding: 18,
    border: "1px solid #dcfce7",
    boxShadow: "0 4px 16px rgba(20, 83, 45, 0.06)",
  },
  cardTitle: {
    margin: "0 0 14px",
    fontSize: 18,
    color: "#14532d",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: "#166534",
    marginTop: 4,
  },
  input: {
    padding: "11px 12px",
    borderRadius: 10,
    border: "1px solid #bbf7d0",
    fontSize: 15,
    outline: "none",
    background: "#f9fefb",
  },
  payoutBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#f0fdf4",
    border: "1px dashed #22c55e",
    padding: "12px 14px",
    borderRadius: 10,
    marginTop: 6,
  },
  payoutAmount: {
    fontSize: 20,
    color: "#14532d",
  },
  primaryBtn: {
    marginTop: 6,
    padding: "13px",
    borderRadius: 12,
    border: "none",
    background: "#15803d",
    color: "#ffffff",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },
  sectionHeading: {
    margin: "20px 0 10px",
    fontSize: 14,
    color: "#166534",
  },
  rateGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 8,
  },
  rateItem: {
    background: "#f0fdf4",
    padding: "10px 12px",
    borderRadius: 10,
    display: "flex",
    flexDirection: "column",
  },
  rateName: {
    fontSize: 12,
    color: "#374151",
  },
  rateVal: {
    fontSize: 14,
    color: "#14532d",
    marginTop: 2,
  },
  walletHero: {
    background: "linear-gradient(135deg, #14532d 0%, #166534 100%)",
    color: "#ffffff",
    borderRadius: 14,
    padding: "20px 18px",
    marginBottom: 14,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  tradeRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px",
    borderRadius: 10,
    background: "#f9fefb",
    border: "1px solid #dcfce7",
  },
  adminRow: {
    padding: "12px",
    borderRadius: 10,
    background: "#f9fefb",
    border: "1px solid #dcfce7",
  },
  meta: {
    fontSize: 12,
    color: "#4b5563",
    marginTop: 3,
  },
  approveBtn: {
    flex: 1,
    padding: "9px",
    borderRadius: 8,
    border: "none",
    background: "#15803d",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
  },
  rejectBtn: {
    flex: 1,
    padding: "9px",
    borderRadius: 8,
    border: "1px solid #fca5a5",
    background: "#fef2f2",
    color: "#991b1b",
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
  },
};
