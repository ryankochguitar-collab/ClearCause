import { useState } from "react";

// ─── Industry presets ────────────────────────────────────────────────────────
const INDUSTRIES = [
  { id: "general", label: "General", icon: "📄" },
  { id: "employment", label: "Employment", icon: "💼" },
  { id: "freelance", label: "Freelance / Creative", icon: "🎨" },
  { id: "real_estate", label: "Real Estate", icon: "🏠" },
  { id: "software", label: "Software / SaaS", icon: "💻" },
  { id: "healthcare", label: "Healthcare", icon: "🏥" },
  { id: "music", label: "Music / Entertainment", icon: "🎵" },
  { id: "small_business", label: "Small Business", icon: "🏪" },
];

const MUST_ASK = {
  employment: [
    "Ask for a clear definition of 'cause' before signing any termination clause.",
    "Request a severance clause if one is missing — 2–4 weeks per year of service is standard.",
    "Push back on non-competes longer than 6 months or broader than your specific role.",
    "Ask to narrow IP assignment to only work done during working hours using company resources.",
    "Request clarity on bonus structure — vague language ('at discretion') means you may never see it.",
  ],
  freelance: [
    "Always negotiate for a kill fee (20–50%) if the project is cancelled after work begins.",
    "Ask for copyright to remain yours until final payment is made.",
    "Request a revision limit (e.g. 2 rounds) — unlimited revisions is a trap.",
    "Ask for net-15 or net-30 payment terms, not net-60 or net-90.",
    "Include a clause that late payment incurs a 1.5% monthly fee.",
  ],
  real_estate: [
    "Ask for a home inspection contingency with at least 10 days to inspect.",
    "Request a financing contingency that lets you exit if your loan falls through.",
    "Clarify what fixtures and appliances are included in the sale.",
    "Ask who pays closing costs — this is often negotiable.",
    "Request a clear definition of what constitutes 'material damage' before closing.",
  ],
  software: [
    "Ask for an SLA (Service Level Agreement) with uptime guarantees and penalty clauses.",
    "Request data portability — you should be able to export your data at any time.",
    "Push for a 30-day cure period before they can terminate your account.",
    "Ask what happens to your data after contract termination.",
    "Request caps on auto-renewal price increases (e.g. max 5% per year).",
  ],
  healthcare: [
    "Ask for explicit consent language — what procedures are you authorizing?",
    "Request a clear billing statement before any elective procedure.",
    "Ask what your financial responsibility is if insurance doesn't cover a service.",
    "Request a HIPAA authorization form that specifies exactly who sees your records.",
    "Ask for an itemized bill — you have the right to one.",
  ],
  music: [
    "Ask for a reversion clause — rights should return to you if the label fails to release or promote.",
    "Request an accounting clause with the right to audit royalty statements.",
    "Ask for a clear definition of 'net receipts' — definitions vary wildly.",
    "Push for a term limit on any exclusivity clause (no more than 2–3 years for new artists).",
    "Ask who controls sync licensing and at what split.",
  ],
  small_business: [
    "Ask for a personal liability carveout if you're signing as an individual on behalf of your business.",
    "Request a payment dispute resolution clause that doesn't require expensive arbitration.",
    "Push for mutual indemnification — not one-sided.",
    "Ask for a force majeure clause covering supply chain disruptions.",
    "Request a clear termination for convenience clause so you can exit without cause with 30 days notice.",
  ],
  general: [
    "Ask for a mutual non-disclosure clause — not just one-sided.",
    "Request an exit clause with reasonable notice period.",
    "Ask for a liability cap tied to the contract value.",
    "Request a governing law clause that uses your state/country's laws.",
    "Always ask: 'What happens if either party fails to perform?'",
  ],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const RiskBadge = ({ level }) => {
  const map = {
    low: { cls: "risk-low", label: "Low Risk" },
    medium: { cls: "risk-medium", label: "Medium Risk" },
    high: { cls: "risk-high", label: "High Risk" },
  };
  const { cls, label } = map[level] || map.low;
  return <span className={`risk-badge ${cls}`}>{label}</span>;
};

const ClauseCard = ({ clause, index }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="clause-card" style={{ animationDelay: `${index * 70}ms` }}>
      <button className="clause-header" onClick={() => setOpen(!o => !o)}>
        <div className="clause-header-left">
          <span className="clause-num">#{index + 1}</span>
          <span className="clause-title">{clause.title}</span>
          <RiskBadge level={clause.riskLevel} />
        </div>
        <span className="toggle-icon">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="clause-body">
          <div className="clause-section">
            <p className="section-label">Original language</p>
            <p className="original-text">{clause.original}</p>
          </div>
          <div className="clause-section">
            <p className="section-label">Plain English</p>
            <p className="plain-text">{clause.plainEnglish}</p>
          </div>
          {clause.riskExplanation && (
            <div className={`risk-block risk-block-${clause.riskLevel}`}>
              <strong>Risk: </strong>{clause.riskExplanation}
            </div>
          )}
          {clause.suggestedRewrite && (
            <div className="clause-section">
              <p className="section-label">Suggested rewrite</p>
              <p className="rewrite-text">"{clause.suggestedRewrite}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function ClearClause() {
  const [step, setStep] = useState("home"); // home | analyze | results | checklist
  const [industry, setIndustry] = useState("general");
  const [contractText, setContractText] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const highRisk = results?.filter(c => c.riskLevel === "high").length ?? 0;
  const medRisk = results?.filter(c => c.riskLevel === "medium").length ?? 0;
  const lowRisk = results?.filter(c => c.riskLevel === "low").length ?? 0;

  const analyze = async () => {
    if (!contractText.trim()) return;
    setLoading(true);
    setError(null);
    setResults(null);
    setStep("results");

    const industryLabel = INDUSTRIES.find(i => i.id === industry)?.label || "General";

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a legal plain-language expert specializing in ${industryLabel} contracts. Analyze this contract text and break it into its key clauses.

For each clause return a JSON array. Each item must have:
- "title": short clause name (e.g. "Non-Compete", "Termination")
- "original": exact original clause text (max 350 chars)
- "plainEnglish": clear simple explanation of what it means for someone in the ${industryLabel} industry
- "riskLevel": "low", "medium", or "high"
- "riskExplanation": why it is or isn't risky, with industry-specific context
- "suggestedRewrite": a fairer/clearer rewrite (null if it's already fair)

Return ONLY a raw JSON array. No markdown, no backticks, no preamble.

Contract:
${contractText}`,
          }],
        }),
      });
      const data = await res.json();
      const raw = data.content?.find(b => b.type === "text")?.text || "";
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setResults(parsed);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── HOME ──────────────────────────────────────────────────────────────────
  if (step === "home") return (
    <div className="app">
      <header className="header">
        <div className="logo">ClearClause</div>
        <nav className="nav">
          <button className="nav-link" onClick={() => setStep("checklist")}>Negotiation Checklists</button>
          <button className="nav-cta" onClick={() => setStep("analyze")}>Analyze a Contract</button>
        </nav>
      </header>

      <main className="home-main">
        <div className="hero">
          <div className="hero-badge">AI-Powered Legal Clarity</div>
          <h1 className="hero-title">Understand any contract<br /><em>before you sign.</em></h1>
          <p className="hero-sub">
            Paste your contract. ClearClause breaks down every clause in plain English,
            flags risks, suggests fairer wording — for any industry.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => setStep("analyze")}>Analyze a Contract →</button>
            <button className="btn-ghost" onClick={() => setStep("checklist")}>View Negotiation Checklists</button>
          </div>
        </div>

        <div className="features">
          {[
            { icon: "📋", title: "Plain English breakdown", desc: "Every clause explained clearly, no law degree required." },
            { icon: "⚠️", title: "Risk flagging", desc: "High, medium, and low risk clauses identified automatically." },
            { icon: "✏️", title: "Suggested rewrites", desc: "Fairer, clearer language you can bring to the table." },
            { icon: "🏷️", title: "Any industry", desc: "Employment, real estate, freelance, healthcare, music, and more." },
          ].map(f => (
            <div className="feature-card" key={f.title}>
              <span className="feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="disclaimer">
          ClearClause is not a law firm and does not provide legal advice. For significant legal matters, consult a licensed attorney.
        </div>
      </main>
    </div>
  );

  // ── ANALYZE ───────────────────────────────────────────────────────────────
  if (step === "analyze") return (
    <div className="app">
      <header className="header">
        <button className="logo" onClick={() => setStep("home")}>ClearClause</button>
        <nav className="nav">
          <button className="nav-link" onClick={() => setStep("checklist")}>Negotiation Checklists</button>
        </nav>
      </header>
      <main className="analyze-main">
        <h2 className="analyze-title">Analyze your contract</h2>
        <p className="analyze-sub">Choose your industry for more relevant insights, then paste your contract text.</p>

        <div className="industry-grid">
          {INDUSTRIES.map(ind => (
            <button
              key={ind.id}
              className={`industry-btn ${industry === ind.id ? "active" : ""}`}
              onClick={() => setIndustry(ind.id)}
            >
              <span>{ind.icon}</span> {ind.label}
            </button>
          ))}
        </div>

        <textarea
          className="contract-input"
          placeholder="Paste your contract text here…"
          value={contractText}
          onChange={e => setContractText(e.target.value)}
        />
        <div className="input-footer">
          <span className="char-count">{contractText.length.toLocaleString()} characters</span>
          <button className="btn-primary" onClick={analyze} disabled={!contractText.trim()}>
            Analyze Contract →
          </button>
        </div>
      </main>
    </div>
  );

  // ── RESULTS ───────────────────────────────────────────────────────────────
  if (step === "results") return (
    <div className="app">
      <header className="header">
        <button className="logo" onClick={() => setStep("home")}>ClearClause</button>
        <nav className="nav">
          <button className="nav-link" onClick={() => { setStep("analyze"); setResults(null); }}>← New Analysis</button>
          <button className="nav-link" onClick={() => setStep("checklist")}>Negotiation Checklists</button>
        </nav>
      </header>

      <main className="results-main">
        {loading && (
          <div className="loading-state">
            <div className="spinner" />
            <p>Reading the fine print…</p>
          </div>
        )}

        {error && <div className="error-block">{error}</div>}

        {results && (
          <>
            <div className="results-summary">
              <h2>Analysis complete</h2>
              <div className="summary-stats">
                <div className="stat stat-high"><span>{highRisk}</span> High Risk</div>
                <div className="stat stat-medium"><span>{medRisk}</span> Medium Risk</div>
                <div className="stat stat-low"><span>{lowRisk}</span> Low Risk</div>
                <div className="stat stat-total"><span>{results.length}</span> Total Clauses</div>
              </div>
            </div>

            <div className="checklist-nudge">
              <span>💡</span>
              <span>Know what to ask for? Check our <button className="inline-link" onClick={() => setStep("checklist")}>negotiation checklists</button> for {INDUSTRIES.find(i => i.id === industry)?.label} contracts.</span>
            </div>

            <div className="clauses-list">
              {results.map((clause, i) => (
                <ClauseCard key={i} clause={clause} index={i} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );

  // ── CHECKLIST ─────────────────────────────────────────────────────────────
  if (step === "checklist") return (
    <div className="app">
      <header className="header">
        <button className="logo" onClick={() => setStep("home")}>ClearClause</button>
        <nav className="nav">
          <button className="nav-cta" onClick={() => setStep("analyze")}>Analyze a Contract</button>
        </nav>
      </header>
      <main className="checklist-main">
        <h2 className="analyze-title">Negotiation checklists</h2>
        <p className="analyze-sub">Before you sign, know what to ask for. Select your contract type.</p>

        <div className="industry-grid">
          {INDUSTRIES.map(ind => (
            <button
              key={ind.id}
              className={`industry-btn ${industry === ind.id ? "active" : ""}`}
              onClick={() => setIndustry(ind.id)}
            >
              <span>{ind.icon}</span> {ind.label}
            </button>
          ))}
        </div>

        <div className="checklist-items">
          <h3 className="checklist-heading">
            {INDUSTRIES.find(i => i.id === industry)?.icon} {INDUSTRIES.find(i => i.id === industry)?.label} — What to ask for
          </h3>
          {(MUST_ASK[industry] || MUST_ASK.general).map((item, i) => (
            <div className="checklist-item" key={i} style={{ animationDelay: `${i * 60}ms` }}>
              <span className="check-num">{i + 1}</span>
              <p>{item}</p>
            </div>
          ))}
        </div>
        <button className="btn-primary" style={{ marginTop: "2rem" }} onClick={() => setStep("analyze")}>
          Analyze a Contract →
        </button>
      </main>
    </div>
  );
}
