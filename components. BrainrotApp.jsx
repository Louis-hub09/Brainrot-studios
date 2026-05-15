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
      hook: `Generate 5 viral YouTube Shorts hooks for "${niche}". Under 10 words each, impossible to scroll past, Gen​​​​​​​​​​​​​​​​
