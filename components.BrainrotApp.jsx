import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

const TIERS = [
  { id: "broke", name: "BROKE", emoji: "💀", price: "FREE", priceNum: 0, color: "#FF6B6B", bg: "#1A0A0A",
    features: ["3 scripts per month","5 hooks per month","Basic brainrot mode","1 niche topic"],
    locked: ["Unlimited everything","Trend tracker","Caption kit","Analytics"], cta: "START FREE" },
  { id: "viral", name: "VIRAL", emoji: "🔥", price: "$9.99", priceNum: 9.99, period: "/mo", color: "#FFE500", bg: "#1A1800", popular: true,
    features: ["UNLIMITED scripts","UNLIMITED hooks","Full brainrot engine","Viral caption kit","10 niches","Trend tracker"],
    locked: ["AI Persona builder","Bulk generator","Advanced analytics"], cta: "GO VIRAL →" },
  { id: "sigma", name: "SIGMA", emoji: "⚡", price: "$24.99", priceNum: 24.99, period: "/mo", color: "#00FFD1", bg: "#001A16",
    features: ["EVERYTHING in Viral","Custom AI Persona","Bulk generate 50/day","Advanced analytics","Priority generation","Discord community"],
    locked: [], cta: "BECOME SIGMA →" },
];

const NICHES = ["Minecraft Parkour","Subway Surfers","Skibidi Toilet","Ohio Rizz","NPC Moments","Sigma Grindset","Conspiracy Facts","Did You Know","Life Hacks","True Crime","Scary Facts","AI Stuff"];
const STYLES = ["Unhinged chaos","Calm narrator chaos","NPC dialogue","Sigma monologue","Conspiracy theorist","Zoomer factdump"];
const HOOKS = [
  "POV: you just found out that","Nobody is talking about this but",
  "This will break your brain in 3 seconds:","The government doesn't want you to know",
  "I did NOT expect this to work but","Bro woke up and chose violence 💀",
  "Tell me you're from Ohio without telling me","Things that live rent free in my head:",
  "Main character moment unlocked:","This is your sign to touch grass because",
];

function GlitchText({ text, color }) {
  return (
    <span style={{ position: "relative", color }}>
      {text}
      <span aria-hidden style={{ position: "absolute", top: 0, left: 2, color: "#FF006E", opacity: 0.5, clipPath: "polygon(0 30%,100% 30%,100% 50%,0 50%)" }}>{text}</span>
      <span aria-hidden style={{ position: "absolute", top: 0, left: -2, color: "#00F5FF", opacity: 0.4, clipPath: "polygon(0 60%,100% 60%,100% 78%,0 78%)" }}>{text}</span>
    </span>
  );
}

function Toast({ msg, type = "success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, []);
  const colors = { success: "#00FFD1", error: "#FF4444", info: "#FFE500" };
  return (
    <div style={{ position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", width: "calc(100% - 32px)", maxWidth: 400, background: "#111", border: `1px solid ${colors[type]}`, borderRadius: 12, padding: "13px 18px", color: colors[type], fontSize: 13, zIndex: 9999, fontFamily: "'DM Mono',monospace", boxShadow: `0 4px 24px ${colors[type]}22` }}>
      {msg}
    </div>
  );
}

function ProgressBar({ value, color }) {
  return (
    <div style={{ height: 5, background: "#1A1A1A", borderRadius: 3, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min(100, value)}%`, background: color, borderRadius: 3, transition: "width 1s ease" }} />
    </div>
  );
}

function FieldInput({ label, type = "text", value, onChange, placeholder, error }) {
  const [show, setShow] = useState(false);
  const isPass = type === "password";
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <div style={{ fontSize: 10, color: "#555", letterSpacing: 2, marginBottom: 6, fontFamily: "'DM Mono',monospace" }}>{label}</div>}
      <div style={{ position: "relative" }}>
        <input type={isPass && show ? "text" : type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          style={{ background: "#0A0A0A", border: `1px solid ${error ? "#FF4444" : "#222"}`, borderRadius: 10, padding: "12px 16px", color: "#EEE", fontFamily: "'DM Mono',monospace", fontSize: 13, width: "100%", outline: "none", paddingRight: isPass ? 44 : 16 }} />
        {isPass && <button type="button" onClick={() => setShow(s => !s)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 16 }}>{show ? "🙈" : "👁️"}</button>}
      </div>
      {error && <div style={{ fontSize: 10, color: "#FF4444", marginTop: 4 }}>{error}</div>}
    </div>
  );
}

function AuthScreen({ mode, onAuth, onSwitch }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const isSignup = mode === "signup";

  const validate = () => {
    const e = {};
    if (isSignup && name.trim().length < 2) e.name = "Enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email";
    if (password.length < 8) e.password = "Password must be 8+ characters";
    if (isSignup && password !== confirm) e.confirm = "Passwords don't match";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setAuthError("");
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
        if (error) throw error;
        if (data.user) onAuth(data.user);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) onAuth(data.user);
      }
    } catch (err) {
      setAuthError(err.message || "Authentication failed");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#080808", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'DM Mono',monospace" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ fontSize: 52, marginBottom: 10 }}>🧠</div>
        <div style={{ fontFamily: "'Righteous',cursive", fontSize: 32 }}>
          <GlitchText text="BRAINROT" color="#FFE500" />
          <span style={{ color: "#FF006E" }}> STUDIO</span>
        </div>
      </div>
      <div style={{ background: "#0D0D0D", border: "1px solid #1A1A1A", borderRadius: 18, padding: "28px 22px", width: "100%", maxWidth: 400 }}>
        <div style={{ fontFamily: "'Righteous',cursive", fontSize: 20, marginBottom: 20 }}>{isSignup ? "Sign Up" : "Sign In"}</div>
        {authError && <div style={{ background: "#1A0000", border: "1px solid #FF444433", borderRadius: 9, padding: "10px 14px", marginBottom: 16, fontSize: 12, color: "#FF6B6B" }}>⚠️ {authError}</div>}
        {isSignup && <FieldInput label="YOUR NAME" value={name} onChange={setName} placeholder="Sigma Creator" error={errors.name} />}
        <FieldInput label="EMAIL" type="email" value={email} onChange={setEmail} placeholder="you@brainrot.io" error={errors.email} />
        <FieldInput label="PASSWORD" type="password" value={password} onChange={setPassword} placeholder="8+ characters" error={errors.password} />
        {isSignup && <FieldInput label="CONFIRM PASSWORD" type="password" value={confirm} onChange={setConfirm} placeholder="Same password" error={errors.confirm} />}
        <button onClick={handleSubmit} disabled={loading}
          style={{ width: "100%", background: loading ? "#1A1A1A" : "linear-gradient(135deg,#FF006E,#FFE500)", color: loading ? "#555" : "#080808", border: "none", borderRadius: 12, padding: "15px", fontFamily: "'Righteous',cursive", fontSize: 16, cursor: loading ? "default" : "pointer", marginTop: 8 }}>
          {loading ? "⏳ LOADING..." : isSignup ? "CREATE ACCOUNT →" : "SIGN IN →"}
        </button>
        <div style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: "#444" }}>
          {isSignup ? "Already have an account? " : "New here? "}
          <span onClick={onSwitch} style={{ color: "#FFE500", cursor: "pointer" }}>{isSignup ? "Sign in" : "Sign up free"}</span>
        </div>
      </div>
    </div>
  );
}

export default function BrainrotApp() {
  const [authMode, setAuthMode] = useState("loading");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState("studio");
  const [toast, setToast] = useState(null);
  const [niche, setNiche] = useState("Skibidi Toilet");
  const [style, setStyle] = useState("Unhinged chaos");
  const [duration, setDuration] = useState(30);
  const [loading, setLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [hookOutput, setHookOutput] = useState("");
  const [ideaOutput, setIdeaOutput] = useState("");
  const [captionOutput, setCaptionOutput] = useState("");
  const [activeTab, setActiveTab] = useState("script");
  const [customPrompt, setCustomPrompt] = useState("");
  const [copied, setCopied] = useState(false);

  const currentTier = TIERS.find(t => t.id === (profile?.tier || "broke")) || TIERS[0];
  const maxScripts = profile?.tier === "broke" ? 3 : 999;
  const scriptsUsed = profile?.scripts_used || 0;
  const canGenerate = scriptsUsed < maxScripts;

  const showToast = (msg, type = "success") => setToast({ msg, type });
  const copy = (text) => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success")) { showToast("🔥 Payment successful! Your plan is now active."); window.history.replaceState({}, "", "/"); }
    if (params.get("canceled")) { showToast("Payment canceled.", "info"); window.history.replaceState({}, "", "/"); }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) { setUser(session.user); loadProfile(session.user.id); setAuthMode("app"); }
      else setAuthMode("landing");
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) { setUser(session.user); loadProfile(session.user.id); setAuthMode("app"); }
      else { setUser(null); setProfile(null); setAuthMode("landing"); }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId) => {
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
    if (data) setProfile(data);
  };

  const handleAuth = async (authUser) => {
    setUser(authUser);
    await loadProfile(authUser.id);
    setAuthMode("app");
    showToast("✅ Welcome to Brainrot Studio!");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null); setProfile(null); setAuthMode("landing");
  };

  const generate = async (type) => {
    if (!canGenerate) { showToast("Monthly limit hit! Upgrade to keep going.", "error"); setView("pricing"); return; }
    setLoading(true);
    const prompts = {
      script: `You are a viral YouTube Shorts script writer specializing in "${style}" brainrot content. Write a ${duration}-second script about "${niche}". Include [HOOK], [MAIN CONTENT], [CTA] sections. Be unhinged, use Gen Z language and emojis.${customPrompt ? ` Extra: ${customPrompt}` : ""}`,
      hook: `Generate 5 viral YouTube Shorts hooks for "${niche}". Under 10 words each, impossible to scroll past, Gen Z energy. Number them 1-5.`,
      idea: `Generate 6 viral YouTube Shorts ideas for "${niche}". For each: 🎬 Title, 📋 Premise (1 sentence), 🔥 Why viral (1 sentence). Emojis and brainrot language.`,
      caption: `YouTube Shorts caption kit for "${niche}" in "${style}" style. Include: 5 titles, description with emojis under 200 chars, 15 hashtags, 3 engagement comment options.`,
    };
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompts[type], type, userId: user.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 429) { showToast("Monthly limit reached! Upgrade to continue.", "error"); setView("pricing"); }
        else showToast(data.error || "Generation failed", "error");
        setLoading(false); return;
      }
      if (type === "script") setOutput(data.text);
      else if (type === "hook") setHookOutput(data.text);
      else if (type === "idea") setIdeaOutput(data.text);
      else if (type === "caption") setCaptionOutput(data.text);
      await loadProfile(user.id);
    } catch { showToast("Network error. Try again.", "error"); }
    setLoading(false);
  };

  const handleUpgrade = async (tierId) => {
    if (!user) return;
    setCheckoutLoading(tierId);
    try {
      const res = await fetch("/api/lemonsqueezy/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tierId, userId: user.id, userEmail: user.email, userName: profile?.name }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else showToast("Failed to start checkout.", "error");
    } catch { showToast("Network error.", "error"); }
    setCheckoutLoading(null);
  };

  const handleCancel = async () => {
    if (!confirm("Cancel subscription? You keep access until the billing period ends.")) return;
    setCancelLoading(true);
    try {
      const res = await fetch("/api/lemonsqueezy/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await res.json();
      if (data.success) showToast("Subscription cancelled. Access continues until period end.", "info");
      else showToast(data.error || "Cancel failed", "error");
    } catch { showToast("Network error.", "error"); }
    setCancelLoading(false);
  };

  if (authMode === "loading") {
    return <div style={{ minHeight: "100vh", background: "#080808", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Righteous',cursive", fontSize: 24, color: "#FFE500" }}>🧠 Loading...</div>;
  }

  if (authMode === "landing") {
    return (
      <div style={{ minHeight: "100vh", background: "#080808", fontFamily: "'DM Mono',monospace", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20 }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Righteous&family=DM+Mono:wght@400;500&display=swap'); @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}} @keyframes rainbow{0%{color:#FF006E}25%{color:#FFE500}50%{color:#00FFD1}75%{color:#7B2FFF}100%{color:#FF006E}}`}</style>
        <div style={{ textAlign: "center", maxWidth: 420, width: "100%" }}>
          <div style={{ fontSize: 70, animation: "float 3s ease-in-out infinite", marginBottom: 14 }}>🧠</div>
          <div style={{ fontFamily: "'Righteous',cursive", fontSize: 40, lineHeight: 1, marginBottom: 10 }}>
            <GlitchText text="BRAINROT" color="#FFE500" />
            <br /><span style={{ color: "#FF006E" }}>STUDIO</span>
          </div>
          <div style={{ fontSize: 13, color: "#555", marginBottom: 32, lineHeight: 1.8 }}>The only AI tool built for creating<br />viral YouTube Shorts. No cap. 🔥</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 32 }}>
            {[["12K+","Scripts made"],["3.2K","Creators"],["9M+","Views gen'd"]].map(([n, l]) => (
              <div key={l} style={{ background: "#0D0D0D", border: "1px solid #1A1A1A", borderRadius: 12, padding: "14px 8px" }}>
                <div style={{ fontFamily: "'Righteous',cursive", fontSize: 22, color: "#FFE500" }}>{n}</div>
                <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button onClick={() => setAuthMode("signup")} style={{ background: "linear-gradient(135deg,#FF006E,#FFE500)", color: "#080808", border: "none", borderRadius: 14, padding: "16px", fontFamily: "'Righteous',cursive", fontSize: 17, cursor: "pointer" }}>GET STARTED FREE →</button>
            <button onClick={() => setAuthMode("signin")} style={{ background: "#0D0D0D", color: "#888", border: "1px solid #1A1A1A", borderRadius: 14, padding: "14px", fontFamily: "'Righteous',cursive", fontSize: 15, cursor: "pointer" }}>SIGN IN</button>
          </div>
        </div>
      </div>
    );
  }

  if (authMode === "signup" || authMode === "signin") {
    return (
      <>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Righteous&family=DM+Mono:wght@400;500&display=swap');`}</style>
        <AuthScreen mode={authMode} onAuth={handleAuth} onSwitch={() => setAuthMode(authMode === "signup" ? "signin" : "signup")} />
      </>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#080808", fontFamily: "'DM Mono',monospace", color: "#F0F0F0", display: "flex", flexDirection: "column" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Righteous&family=DM+Mono:wght@400;500&display=swap'); *{box-sizing:border-box} @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}} @keyframes rainbow{0%{color:#FF006E}25%{color:#FFE500}50%{color:#00FFD1}75%{color:#7B2FFF}100%{color:#FF006E}} .pill{background:#141414;border:1px solid #222;border-radius:18px;padding:7px 14px;color:#888;font-family:'DM Mono',monospace;font-size:12px;cursor:pointer;transition:all .2s;display:inline-block} .pill.on{border-color:var(--c,#FFE500);color:var(--c,#FFE500);background:#0D0D0D} .gbtn{border:none;border-radius:11px;padding:12px 20px;font-family:'Righteous',cursive;font-size:14px;cursor:pointer;transition:all .2s} .gbtn:disabled{opacity:.4;cursor:default} .card{background:#0D0D0D;border:1px solid #1A1A1A;border-radius:16px;padding:18px} .ni{background:none;border:none;cursor:pointer;padding:9px 12px;font-family:'DM Mono',monospace;font-size:11px;color:#444;transition:all .2s;border-bottom:2px solid transparent;white-space:nowrap} .ni.on{color:#F0F0F0} .tabbtn{background:none;border:none;cursor:pointer;padding:9px 16px;border-radius:18px;font-family:'DM Mono',monospace;font-size:12px;color:#555;transition:all .2s} .tabbtn.on{background:#141414;color:#F0F0F0}`}</style>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ borderBottom: "1px solid #111", padding: "0 16px", height: 54, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#080808", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 22, animation: "float 3s ease-in-out infinite" }}>🧠</span>
          <span style={{ fontFamily: "'Righteous',cursive", fontSize: 19 }}>
            <GlitchText text="BRAINROT" color="#FFE500" />
            <span style={{ color: "#FF006E" }}> STUDIO</span>
          </span>
        </div>
        <div onClick={() => setView("account")} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
          <div style={{ background: currentTier.bg, border: `1px solid ${currentTier.color}55`, borderRadius: 18, padding: "4px 10px", fontSize: 11, color: currentTier.color }}>{currentTier.emoji} {currentTier.name}</div>
        </div>
      </div>

      <div style={{ display: "flex", padding: "0 12px", borderBottom: "1px solid #111", overflowX: "auto" }}>
        {[["studio","🎬 Studio"],["ideas","💡 Ideas"],["captions","#️⃣ Captions"],["pricing","💸 Pricing"],["account","👤 Account"]].map(([v, label]) => (
          <button key={v} className={`ni ${view === v ? "on" : ""}`} onClick={() => setView(v)} style={{ borderBottom: view === v ? `2px solid ${currentTier.color}` : "2px solid transparent" }}>{label}</button>
        ))}
      </div>

      <div style={{ flex: 1, padding: "16px", maxWidth: 780, margin: "0 auto", width: "100%" }}>

        {view === "studio" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="card">
              <div style={{ fontSize: 10, color: "#444", letterSpacing: 2, marginBottom: 10 }}>PICK YOUR NICHE</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {NICHES.map(n => <span key={n} className={`pill ${niche === n ? "on" : ""}`} style={{"--c": currentTier.color}} onClick={() => setNiche(n)}>{n}</span>)}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="card">
                <div style={{ fontSize: 10, color: "#444", letterSpacing: 2, marginBottom: 10 }}>CHAOS STYLE</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {STYLES.map(s => <span key={s} className={`pill ${style === s ? "on" : ""}`} style={{"--c": currentTier.color, display: "block", textAlign: "center"}} onClick={() => setStyle(s)}>{s}</span>)}
                </div>
              </div>
              <div className="card">
                <div style={{ fontSize: 10, color: "#444", letterSpacing: 2, marginBottom: 10 }}>VIDEO LENGTH</div>
                {[15,30,45,60].map(d => (
                  <div key={d} onClick={() => setDuration(d)} style={{ padding: "9px 12px", borderRadius: 9, cursor: "pointer", marginBottom: 6, border: `1px solid ${duration === d ? currentTier.color + "66" : "#1A1A1A"}`, background: duration === d ? currentTier.bg : "#0A0A0A", color: duration === d ? currentTier.color : "#666", transition: "all .2s", display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                    <span>{d}s</span><span style={{ fontSize: 10, color: "#444" }}>{d <= 15 ? "Quick hit" : d <= 30 ? "Sweet spot" : d <= 45 ? "Extended" : "Max"}</span>
                  </div>
                ))}
                <textarea value={customPrompt} onChange={e => setCustomPrompt(e.target.value)} placeholder="Extra instructions..." rows={2}
                  style={{ marginTop: 8, background: "#0A0A0A", border: "1px solid #1A1A1A", borderRadius: 8, padding: "8px 10px", color: "#AAA", fontFamily: "'DM Mono',monospace", fontSize: 11, width: "100%", outline: "none", resize: "none" }} />
              </div>
            </div>
            <div className="card">
              <div style={{ display: "flex", gap: 4, marginBottom: 14, background: "#0A0A0A", borderRadius: 22, padding: 3 }}>
                {[["script","📝 Script"],["hook","🪝 Hooks"]].map(([t, label]) => (
                  <button key={t} className={`tabbtn ${activeTab === t ? "on" : ""}`} style={{ flex: 1 }} onClick={() => setActiveTab(t)}>{label}</button>
                ))}
              </div>
              <button className="gbtn" onClick={() => generate(activeTab)} disabled={loading || !canGenerate}
                style={{ width: "100%", background: (loading || !canGenerate) ? "#141414" : `linear-gradient(135deg,${currentTier.color},${currentTier.color}88)`, color: (loading || !canGenerate) ? "#555" : "#080808", fontWeight: 700, fontSize: 15, marginBottom: 14 }}>
                {loading ? "🧠 GENERATING..." : !canGenerate ? "🔒 LIMIT REACHED" : activeTab === "script" ? "⚡ GENERATE SCRIPT" : "🪝 GENERATE HOOKS"}
              </button>
              {(() => {
                const text = activeTab === "script" ? output : hookOutput;
                return text ? (
                  <div>
                    <div style={{ background: "#0A0A0A", border: "1px solid #1A1A1A", borderRadius: 10, padding: "16px", fontSize: 12, lineHeight: 2, color: "#CCC", whiteSpace: "pre-wrap", maxHeight: 340, overflowY: "auto" }}>{text}</div>
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <button className="gbtn" onClick={() => copy(text)} style={{ background: copied ? "#00FFD1" : "#141414", color: copied ? "#080808" : "#888", flex: 1 }}>{copied ? "✅ COPIED" : "📋 COPY"}</button>
                      <button className="gbtn" onClick={() => generate(activeTab)} style={{ background: "#141414", color: "#888", flex: 1 }}>🔄 REDO</button>
                    </div>
                  </div>
                ) : <div style={{ textAlign: "center", padding: "36px 20px", color: "#2A2A2A" }}><div style={{ fontSize: 44 }}>🧠</div><div style={{ fontSize: 13, marginTop: 10 }}>Hit generate to create your content</div></div>;
              })()}
              {profile?.tier === "broke" && (
                <div style={{ marginTop: 12, padding: "10px 14px", background: "#0A0A0A", borderRadius: 9, border: "1px solid #1A1A1A" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#444", marginBottom: 5 }}>
                    <span>SCRIPTS USED</span><span style={{ color: "#FF6B6B" }}>{scriptsUsed}/{maxScripts}</span>
                  </div>
                  <ProgressBar value={(scriptsUsed / maxScripts) * 100} color="#FF6B6B" />
                </div>
              )}
            </div>
          </div>
        )}

        {view === "ideas" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="card">
              <div style={{ fontFamily: "'Righteous',cursive", fontSize: 17, color: "#FFE500", marginBottom: 4 }}>💡 Video Idea Generator</div>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 14 }}>Niche: <span style={{ color: "#AAA" }}>{niche}</span></div>
              <button className="gbtn" onClick={() => generate("idea")} disabled={loading}
                style={{ width: "100%", background: loading ? "#141414" : "linear-gradient(135deg,#7B2FFF,#FF006E)", color: loading ? "#555" : "#FFF", fontSize: 14, marginBottom: 14 }}>
                {loading ? "✨ IDEATING..." : "✨ GENERATE 6 IDEAS"}
              </button>
              {ideaOutput
                ? <div style={{ background: "#0A0A0A", border: "1px solid #1A1A1A", borderRadius: 10, padding: "16px", fontSize: 12, lineHeight: 2, color: "#CCC", whiteSpace: "pre-wrap", maxHeight: 360, overflowY: "auto" }}>{ideaOutput}</div>
                : <div style={{ textAlign: "center", padding: "44px 20px", color: "#2A2A2A" }}><div style={{ fontSize: 44 }}>💡</div><div style={{ marginTop: 10, fontSize: 13 }}>6 viral video concepts on demand</div></div>
              }
            </div>
            <div className="card">
              <div style={{ fontFamily: "'Righteous',cursive", fontSize: 15, color: "#00FFD1", marginBottom: 12 }}>⚡ Hook Templates</div>
              {HOOKS.map((h, i) => (
                <div key={i} onClick={() => { copy(h); showToast("🪝 Hook copied!"); }}
                  style={{ padding: "11px 14px", background: "#0A0A0A", borderRadius: 9, border: "1px solid #1A1A1A", cursor: "pointer", fontSize: 12, color: "#888", marginBottom: 7, display: "flex", justifyContent: "space-between" }}>
                  <span>"{h}"</span><span style={{ fontSize: 9, color: "#333" }}>COPY</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "captions" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="card">
              <div style={{ fontFamily: "'Righteous',cursive", fontSize: 17, color: "#FF006E", marginBottom: 4 }}>#️⃣ Caption & SEO Kit</div>
              {profile?.tier === "broke" && (
                <div style={{ background: "#160A0A", border: "1px solid #FF444433", borderRadius: 9, padding: "11px 14px", marginBottom: 12, fontSize: 12, color: "#FF6B6B" }}>
                  🔒 Captions require Viral or Sigma. <span onClick={() => setView("pricing")} style={{ color: "#FFE500", cursor: "pointer" }}>Upgrade →</span>
                </div>
              )}
              <button className="gbtn" onClick={() => profile?.tier === "broke" ? setView("pricing") : generate("caption")} disabled={loading}
                style={{ width: "100%", background: loading ? "#141414" : "linear-gradient(135deg,#FF006E,#FFE500)", color: loading ? "#555" : "#080808", fontSize: 14, marginBottom: 14 }}>
                {loading ? "🏷️ GENERATING..." : profile?.tier === "broke" ? "🔒 UNLOCK CAPTIONS" : "🏷️ GENERATE CAPTION KIT"}
              </button>
              {captionOutput
                ? <div style={{ background: "#0A0A0A", border: "1px solid #1A1A1A", borderRadius: 10, padding: "16px", fontSize: 12, lineHeight: 2, color: "#CCC", whiteSpace: "pre-wrap", maxHeight: 360, overflowY: "auto" }}>{captionOutput}</div>
                : <div style={{ textAlign: "center", padding: "44px 20px", color: "#2A2A2A" }}><div style={{ fontSize: 44 }}>#️⃣</div><div style={{ marginTop: 10, fontSize: 13 }}>Titles, hashtags, and engagement comments</div></div>
              }
            </div>
          </div>
        )}

        {view === "pricing" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ textAlign: "center", marginBottom: 4 }}>
              <div style={{ fontFamily: "'Righteous',cursive", fontSize: 26, animation: "rainbow 3s infinite" }}>PICK YOUR PLAN</div>
              <div style={{ fontSize: 11, color: "#444", marginTop: 4 }}>Cancel anytime. No cap.</div>
            </div>
            {TIERS.map(t => {
              const isCurrent = profile?.tier === t.id;
              const isLoading = checkoutLoading === t.id;
              return (
                <div key={t.id} style={{ background: t.bg, border: `2px solid ${isCurrent ? t.color : t.color + "33"}`, borderRadius: 18, padding: "22px 18px", position: "relative" }}>
                  {t.popular && <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", background: t.color, color: "#080808", padding: "3px 14px", borderRadius: 20, fontSize: 10, fontWeight: 700 }}>MOST POPULAR 🔥</div>}
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                    <div style={{ fontFamily: "'Righteous',cursive", fontSize: 24, color: t.color }}>{t.emoji} {t.name}</div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontFamily: "'Righteous',cursive", fontSize: 28, color: t.color }}>{t.price}</div>
                      {t.period && <div style={{ fontSize: 10, color: "#555" }}>{t.period}</div>}
                    </div>
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    {t.features.map(f => <div key={f} style={{ fontSize: 12, color: "#CCC", marginBottom: 7, display: "flex", gap: 7 }}><span style={{ color: t.color }}>✓</span>{f}</div>)}
                    {t.locked.map(f => <div key={f} style={{ fontSize: 12, color: "#333", marginBottom: 7, display: "flex", gap: 7 }}><span>🔒</span>{f}</div>)}
                  </div>
                  <button className="gbtn" disabled={isCurrent || isLoading} onClick={() => t.priceNum > 0 && handleUpgrade(t.id)}
                    style={{ width: "100%", background: isCurrent ? "transparent" : t.color, color: isCurrent ? t.color : "#080808", border: `2px solid ${t.color}`, fontSize: 14 }}>
                    {isCurrent ? "✓ CURRENT PLAN" : isLoading ? "⏳ REDIRECTING..." : t.cta}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {view === "account" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "#0D0D0D", border: `1px solid ${currentTier.color}33`, borderRadius: 18, padding: "24px 20px", textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: `linear-gradient(135deg,${currentTier.color}44,#111)`, border: `2px solid ${currentTier.color}55`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 14px" }}>🧠</div>
              <div style={{ fontFamily: "'Righteous',cursive", fontSize: 20 }}>{profile?.name || user?.email?.split("@")[0]}</div>
              <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>{user?.email}</div>
              <div style={{ marginTop: 10, background: currentTier.bg, border: `1px solid ${currentTier.color}44`, display: "inline-block", padding: "5px 16px", borderRadius: 20, fontSize: 13, color: currentTier.color }}>
                {currentTier.emoji} {currentTier.name} Plan
              </div>
            </div>
            <div className="card">
              <div style={{ fontFamily: "'Righteous',cursive", fontSize: 16, marginBottom: 14 }}>Usage This Month</div>
              {[["Scripts Generated", scriptsUsed, maxScripts, "#FFE500"],
                ["Hooks Created", Math.floor(scriptsUsed * 1.4), maxScripts === 999 ? 999 : 5, "#FF006E"],
                ["Ideas Generated", Math.floor(scriptsUsed * 0.6), maxScripts === 999 ? 999 : 2, "#00FFD1"]].map(([label, used, max, color]) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                    <span style={{ color: "#AAA" }}>{label}</span>
                    <span style={{ color }}>{used} / {max === 999 ? "∞" : max}</span>
                  </div>
                  <ProgressBar value={max === 999 ? 15 : Math.min(100, (used / max) * 100)} color={color} />
                </div>
              ))}
            </div>
            {profile?.tier !== "sigma" && (
              <button className="gbtn" onClick={() => setView("pricing")} style={{ width: "100%", background: `linear-gradient(135deg,${currentTier.color},${currentTier.color}88)`, color: "#080808", fontSize: 14 }}>⚡ UPGRADE PLAN</button>
            )}
            {profile?.ls_subscription_id && (
              <button className="gbtn" onClick={handleCancel} disabled={cancelLoading}
                style={{ width: "100%", background: "#0D0D0D", border: "1px solid #FF444433", color: "#FF6B6B", fontSize: 13 }}>
                {cancelLoading ? "Cancelling..." : "Cancel Subscription"}
              </button>
            )}
            <button className="gbtn" onClick={handleSignOut} style={{ width: "100%", background: "#0D0D0D", border: "1px solid #222", color: "#555", fontSize: 13 }}>Sign Out</button>
          </div>
        )}
      </div>

      <div style={{ borderTop: "1px solid #111", display: "flex", background: "#080808", position: "sticky", bottom: 0 }}>
        {[["studio","🎬","Studio"],["ideas","💡","Ideas"],["captions","#️⃣","Captions"],["pricing","💸","Pricing"],["account","👤","Account"]].map(([v, icon, label]) => (
          <button key={v} onClick={() => setView(v)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", padding: "10px 4px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
            <span style={{ fontSize: 19 }}>{icon}</span>
            <span style={{ fontSize: 9, color: view === v ? currentTier.color : "#444", fontFamily: "'DM Mono',monospace" }}>{label.toUpperCase()}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

