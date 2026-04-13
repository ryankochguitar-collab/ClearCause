import { useState } from "react";

const PLATFORMS = [
  { id: "tiktok", label: "TikTok", duration: "30–60 sec", icon: "🎵" },
  { id: "instagram", label: "Instagram Reels", duration: "15–45 sec", icon: "📸" },
  { id: "youtube", label: "YouTube Shorts", duration: "45–60 sec", icon: "▶️" },
  { id: "linkedin", label: "LinkedIn Video", duration: "60–90 sec", icon: "💼" },
];

const ANGLES = [
  "Real person got burned by a contract — show how ClearClause would have caught it",
  "Side-by-side: confusing legal language vs plain English translation",
  "'5 things your employer hopes you never notice in your contract'",
  "POV: You almost signed a non-compete that would've ruined you",
  "Before/after: freelancer invoice clause rewritten by AI",
  "Real estate contract red flag breakdown",
  "Music industry contract horror story — and how to protect yourself",
];

const HOOKS = {
  tiktok: ["Wait — did you actually read that contract?", "POV: You're about to sign your life away", "This one clause cost someone $40,000"],
  instagram: ["Your contract has a trap in it.", "The clause they're hoping you'll skip", "I just pasted my lease into an AI and…"],
  youtube: ["Before you sign anything, watch this.", "I analyzed 50 contracts so you don't have to.", "This clause is in almost every employment contract."],
  linkedin: ["Most professionals sign contracts they don't fully understand.", "I've seen this clause end careers.", "What your contract actually says vs what you think it says."],
};

export default function SocialEngine() {
  const [platform, setPlatform] = useState("tiktok");
  const [angle, setAngle] = useState(ANGLES[0]);
  const [scripts, setScripts] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(null);

  const generate = async () => {
    setLoading(true);
    setScripts(null);
    const p = PLATFORMS.find(p => p.id === platform);
    const hooks = HOOKS[platform];
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a viral short-form video script writer for a product called ClearClause — an AI that reads contracts and explains them in plain English, flags risks, and suggests fairer wording.

Write 2 short video scripts for ${p.label} (${p.duration}) about this angle: "${angle}"

Use one of these hooks (or write something better): ${hooks.join(" | ")}

Each script must:
- Open with a PATTERN INTERRUPT hook (first 3 seconds are everything)
- Be conversational, urgent, relatable — NOT corporate
- Include a clear CTA at the end mentioning ClearClause
- Be formatted for a talking-head or screen-share video (no graphics needed)
- Include [B-ROLL SUGGESTION] notes where visual cuts would help

Return a JSON array with 2 objects, each having:
- "title": short script title
- "hook": the opening line
- "script": the full script with [B-ROLL] notes inline
- "cta": the closing call to action
- "hashtags": array of 5–8 relevant hashtags for this platform

Return ONLY raw JSON. No backticks, no preamble.`,
          }],
        }),
      });
      const data = await res.json();
      const raw = data.content?.find(b => b.type === "text")?.text || "";
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setScripts(parsed);
    } catch {
      setScripts([{ title: "Error", hook: "", script: "Something went wrong. Please try again.", cta: "", hashtags: [] }]);
    } finally {
      setLoading(false);
    }
  };

  const copy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', system-ui, sans-serif", maxWidth: 760, margin: "0 auto", padding: "2rem 1.5rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.7rem", marginBottom: "0.4rem" }}>Social Media Script Engine</h2>
        <p style={{ color: "#6b6b6b", fontSize: "0.95rem" }}>Generate viral video scripts for ClearClause. One click, ready-to-film.</p>
      </div>

      {/* Platform */}
      <div style={{ marginBottom: "1.25rem" }}>
        <p style={{ fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b6b6b", marginBottom: "0.6rem" }}>Platform</p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {PLATFORMS.map(p => (
            <button key={p.id} onClick={() => setPlatform(p.id)} style={{
              display: "flex", alignItems: "center", gap: "0.4rem",
              background: platform === p.id ? "#1a4a3a" : "#f5f3ee",
              color: platform === p.id ? "white" : "#1a1a1a",
              border: `1px solid ${platform === p.id ? "#1a4a3a" : "#d4d0c8"}`,
              borderRadius: 99, padding: "0.45rem 0.9rem",
              fontSize: "0.85rem", cursor: "pointer", transition: "all 0.15s"
            }}>
              {p.icon} {p.label} <span style={{ opacity: 0.7, fontSize: "0.78rem" }}>({p.duration})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Angle */}
      <div style={{ marginBottom: "1.5rem" }}>
        <p style={{ fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b6b6b", marginBottom: "0.6rem" }}>Content Angle</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          {ANGLES.map(a => (
            <button key={a} onClick={() => setAngle(a)} style={{
              textAlign: "left", background: angle === a ? "#e8f0ed" : "#f5f3ee",
              color: angle === a ? "#1a4a3a" : "#1a1a1a",
              border: `1px solid ${angle === a ? "#1a4a3a" : "#e8e6e0"}`,
              borderRadius: 8, padding: "0.65rem 0.9rem",
              fontSize: "0.875rem", cursor: "pointer", transition: "all 0.15s",
              fontWeight: angle === a ? 500 : 400,
            }}>
              {angle === a ? "✓ " : ""}{a}
            </button>
          ))}
        </div>
      </div>

      <button onClick={generate} disabled={loading} style={{
        background: "#1a4a3a", color: "white", border: "none",
        padding: "0.75rem 1.6rem", borderRadius: 6, fontSize: "0.95rem",
        fontWeight: 500, cursor: "pointer", opacity: loading ? 0.6 : 1,
        marginBottom: "2rem", width: "100%"
      }}>
        {loading ? "Generating scripts…" : "Generate Scripts →"}
      </button>

      {/* Scripts */}
      {scripts && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {scripts.map((s, i) => (
            <div key={i} style={{
              background: "white", border: "1px solid #d4d0c8",
              borderRadius: 10, overflow: "hidden",
              boxShadow: "0 1px 3px rgba(0,0,0,0.06)"
            }}>
              <div style={{ background: "#f5f3ee", padding: "0.85rem 1.1rem", borderBottom: "1px solid #e8e6e0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontSize: "0.78rem", color: "#6b6b6b", fontWeight: 600 }}>SCRIPT {i + 1}</span>
                  <p style={{ fontSize: "0.95rem", fontWeight: 600, marginTop: "0.1rem" }}>{s.title}</p>
                </div>
                <button onClick={() => copy(`${s.hook}\n\n${s.script}\n\n${s.cta}\n\n${s.hashtags?.join(" ")}`, i)} style={{
                  background: copied === i ? "#1a4a3a" : "white",
                  color: copied === i ? "white" : "#1a4a3a",
                  border: "1px solid #1a4a3a", borderRadius: 6,
                  padding: "0.35rem 0.8rem", fontSize: "0.8rem",
                  cursor: "pointer", transition: "all 0.15s"
                }}>
                  {copied === i ? "Copied!" : "Copy Script"}
                </button>
              </div>
              <div style={{ padding: "1.1rem" }}>
                <p style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b6b6b", marginBottom: "0.3rem" }}>Hook</p>
                <p style={{ fontSize: "1rem", fontWeight: 600, color: "#1a4a3a", marginBottom: "1rem", fontStyle: "italic" }}>"{s.hook}"</p>

                <p style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b6b6b", marginBottom: "0.3rem" }}>Script</p>
                <p style={{ fontSize: "0.875rem", lineHeight: 1.65, whiteSpace: "pre-wrap", color: "#1a1a1a", marginBottom: "1rem" }}>{s.script}</p>

                <p style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b6b6b", marginBottom: "0.3rem" }}>CTA</p>
                <p style={{ fontSize: "0.875rem", color: "#1a4a3a", fontWeight: 500, marginBottom: "1rem" }}>{s.cta}</p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                  {s.hashtags?.map(h => (
                    <span key={h} style={{ background: "#e8f0ed", color: "#1a4a3a", borderRadius: 99, padding: "0.2rem 0.65rem", fontSize: "0.78rem", fontWeight: 500 }}>{h}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
