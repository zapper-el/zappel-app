import { useState, useEffect, useRef } from "react";

// ── CONSTANTS ──────────────────────────────────────────────────────────────
const TEAL = "#1de9a0";
const TEAL_DIM = "rgba(29,233,160,0.12)";
const TEAL_GLOW = "rgba(29,233,160,0.25)";
const BG = "#2e3147";
const CARD_BG = "#252840";
const CARD_BORDER = "#363b57";
const TEXT = "#e8edf8";
const MUTED = "#7a83a8";
const DARK = "#1e2138";
const RED = "#ef4444";

// ── MOCK USER DATABASE ────────────────────────────────────────────────────
const mockUsers = [
  { id:1, username:"stockholmsel", password:"el1234", company:"Stockholms El AB", role:"member", verified:true },
  { id:2, username:"gbgelteknik",  password:"gbg456", company:"Göteborg Elteknik", role:"member", verified:true },
  { id:3, username:"malmokraft",   password:"malmo789", company:"Malmö El & Kraft", role:"member", verified:true },
  { id:4, username:"demo",         password:"demo",   company:"Demo Företag AB",  role:"member", verified:false },
];

const initialListings = [
  { id: 1, company: "Stockholms El AB", location: "Stockholm", startDate: "2026-06-10", endDate: "2026-06-20", workers: 2, skills: ["Starkström", "Industri"], description: "Behöver 2 elektriker för industriinstallation i Kista. Erfarenhet av industrimiljö är ett krav.", contact: "lars@stockholmsel.se", posted: "2026-06-01", urgent: true, saved: false, views: 34, responses: 3 },
  { id: 2, company: "Göteborg Elteknik", location: "Göteborg", startDate: "2026-06-15", endDate: "2026-07-01", workers: 1, skills: ["Lågspänning", "Bostäder"], description: "Söker en elektriker för bostadsprojekt i centrala Göteborg. Bekantskap med ROT-avdrag meriterande.", contact: "info@gbgelteknik.se", posted: "2026-06-01", urgent: false, saved: false, views: 18, responses: 1 },
  { id: 3, company: "Malmö El & Kraft", location: "Malmö", startDate: "2026-06-20", endDate: "2026-07-15", workers: 3, skills: ["Solceller", "Automation"], description: "Stort solcellsprojekt i Malmö. Söker 3 elektriker med erfarenhet av solcellsinstallationer.", contact: "jobb@malmokraft.se", posted: "2026-06-01", urgent: true, saved: false, views: 52, responses: 5 },
];

const skillOptions = ["Starkström","Lågspänning","Industri","Bostäder","Solceller","Automation","Brandlarm","Elfordon"];
const cities = ["Stockholm","Göteborg","Malmö","Uppsala","Västerås","Örebro","Linköping","Helsingborg","Jönköping","Norrköping"];
const companyTypes = ["Enskild firma","Aktiebolag (AB)","Handelsbolag","Kommanditbolag"];
const regions = ["Stockholm","Västra Götaland","Skåne","Östergötland","Uppsala","Dalarna","Norrbotten","Västernorrland","Jämtland","Halland"];

// ── LOGO ──────────────────────────────────────────────────────────────────
function ZapperLogo({ compact = false }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: compact ? 8 : 10, cursor: "pointer" }}>
      <div style={{ position: "relative", width: compact ? 32 : 38, height: compact ? 32 : 38 }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: compact ? 20 : 24, height: compact ? 20 : 24, borderRadius: 5, background: `${TEAL}cc` }} />
        <div style={{ position: "absolute", bottom: 0, right: 0, width: compact ? 20 : 24, height: compact ? 20 : 24, borderRadius: 5, background: TEAL }} />
      </div>
      <div>
        <div style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: compact ? 17 : 20, color: TEXT, letterSpacing: "-0.03em", lineHeight: 1 }}>
          Zapper<span style={{ color: TEAL }}>/el</span>
        </div>
        {!compact && <div style={{ fontSize: 10, color: MUTED, marginTop: 2, letterSpacing: "0.02em" }}>Låna yrkesmän helt enkelt</div>}
      </div>
    </div>
  );
}

// ── ANIMATED COUNTER ─────────────────────────────────────────────────────
function Counter({ to, duration = 1400 }) {
  const [val, setVal] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect(); } },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let startTime = null;
    const animate = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      // easeOutExpo
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setVal(Math.floor(ease * to));
      if (progress < 1) requestAnimationFrame(animate);
      else setVal(to);
    };
    requestAnimationFrame(animate);
  }, [started, to, duration]);

  return <span ref={ref}>{val}</span>;
}

// ── TOAST ────────────────────────────────────────────────────────────────
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 300, background: CARD_BG, border: `1px solid ${toast.type === "error" ? "rgba(239,68,68,0.4)" : TEAL_GLOW}`, borderRadius: 14, padding: "14px 22px", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 10, boxShadow: "0 12px 48px rgba(0,0,0,0.5)", animation: "slideInRight 0.3s cubic-bezier(.4,0,.2,1)" }}>
      <span style={{ fontSize: 18 }}>{toast.type === "error" ? "🗑️" : toast.type === "info" ? "ℹ️" : "✅"}</span>
      <span style={{ color: toast.type === "error" ? RED : TEXT }}>{toast.msg}</span>
    </div>
  );
}

// ── SHARE BUTTON v2 ──────────────────────────────────────────────────────
function ShareBtn() {
  const [copied, setCopied] = useState(false);
  const shareUrl = "https://zappel.se"; // Byt ut mot riktig URL
  const shareText = `Kolla in Zapper/el – Sveriges elektrikernätverk där elföretag lånar personal av varandra, helt utan bemanningsföretag! ⚡\n\n👉 ${shareUrl}`;

  const handleCopy = () => {
    try { navigator.clipboard.writeText(shareText); } catch(e) {}
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
      <button className="btn-share" onClick={handleCopy} style={{width:"100%",maxWidth:320}}>
        {copied ? (
          <><span>✓</span> Kopierat! Klistra in var du vill</>
        ) : (
          <>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
            </svg>
            Dela till dina kollegor
          </>
        )}
      </button>

      {copied && (
        <div style={{display:"flex",gap:14,alignItems:"center",animation:"fadeInUp 0.3s forwards"}}>
          <div style={{textAlign:"center"}}>
            <div style={{width:48,height:48,borderRadius:14,background:"#1877f2",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:4,fontSize:22}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </div>
            <div style={{fontSize:10,color:"#7a83a8",fontWeight:600}}>Facebook</div>
          </div>
          <div style={{textAlign:"center"}}>
            <div style={{width:48,height:48,borderRadius:14,background:"#25d366",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:4}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M11.5 2C6.262 2 2 6.262 2 11.5c0 1.922.548 3.717 1.5 5.23L2 22l5.418-1.48A9.455 9.455 0 0 0 11.5 21.999C16.738 22 21 17.738 21 12.5S16.738 2 11.5 2z"/></svg>
            </div>
            <div style={{fontSize:10,color:"#7a83a8",fontWeight:600}}>WhatsApp</div>
          </div>
          <div style={{textAlign:"center"}}>
            <div style={{width:48,height:48,borderRadius:14,background:"#0084ff",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:4,fontSize:22}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>
            </div>
            <div style={{fontSize:10,color:"#7a83a8",fontWeight:600}}>SMS</div>
          </div>
        </div>
      )}
      {copied && (
        <div style={{fontSize:12,color:"#7a83a8",textAlign:"center",maxWidth:280,lineHeight:1.5}}>
          Texten är kopierad — öppna appen och klistra in 📋
        </div>
      )}
    </div>
  );
}

// ── LOGIN PAGE ────────────────────────────────────────────────────────────
function LoginPage({ onLogin, onBack, onSignup }) {
  const [form, setForm] = useState({ username:"", password:"", show:false });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = () => {
    setLoading(true); setError("");
    setTimeout(() => {
      const user = mockUsers.find(u => u.username===form.username.trim().toLowerCase() && u.password===form.password);
      if(user) { onLogin(user); }
      else { setError("Fel användarnamn eller lösenord"); }
      setLoading(false);
    }, 800);
  };

  return (
    <div className="login-bg">
      <div className="login-glow"/>
      {/* Back */}
      {onBack&&<button onClick={onBack} style={{position:"absolute",top:24,left:24,background:"transparent",border:`1px solid ${CARD_BORDER}`,borderRadius:10,padding:"8px 14px",color:MUTED,fontSize:13,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>← Tillbaka</button>}
      <div className="login-card">
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,marginBottom:8}}>
            <div style={{position:"relative",width:38,height:38}}>
              <div style={{position:"absolute",top:0,left:0,width:24,height:24,borderRadius:5,background:`${TEAL}cc`}}/>
              <div style={{position:"absolute",bottom:0,right:0,width:24,height:24,borderRadius:5,background:TEAL}}/>
            </div>
            <div>
              <div style={{fontFamily:"'DM Sans',sans-serif",fontWeight:800,fontSize:22,color:TEXT,letterSpacing:"-0.03em",lineHeight:1}}>Zapper<span style={{color:TEAL}}>/el</span></div>
              <div style={{fontSize:10,color:MUTED,marginTop:2}}>Låna yrkesmän helt enkelt</div>
            </div>
          </div>
          <div style={{fontSize:14,color:MUTED}}>Logga in för att se och lägga upp behov</div>
        </div>

        {/* Demo hint */}
        <div style={{background:DARK,border:`1px solid ${CARD_BORDER}`,borderRadius:10,padding:"10px 14px",marginBottom:20,fontSize:12,color:MUTED,lineHeight:1.6}}>
          💡 <strong style={{color:TEXT}}>Testinloggning:</strong> användarnamn <span style={{color:TEAL,fontWeight:700}}>demo</span> · lösenord <span style={{color:TEAL,fontWeight:700}}>demo</span>
        </div>

        {error&&(
          <div className="err-banner" style={{marginBottom:16}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {error}
          </div>
        )}

        <div style={{marginBottom:16}}>
          <label>Användarnamn</label>
          <input
            placeholder="ditt-användarnamn"
            value={form.username}
            onChange={e=>setForm(f=>({...f,username:e.target.value}))}
            onKeyDown={e=>e.key==="Enter"&&submit()}
            style={{background:"rgba(255,255,255,0.05)"}}
            className={error?"err":""}
            autoComplete="username"
          />
        </div>

        <div style={{marginBottom:24}}>
          <label>Lösenord</label>
          <div className="input-wrap">
            <input
              type={form.show?"text":"password"}
              placeholder="••••••••"
              value={form.password}
              onChange={e=>setForm(f=>({...f,password:e.target.value}))}
              onKeyDown={e=>e.key==="Enter"&&submit()}
              style={{background:"rgba(255,255,255,0.05)"}}
              className={error?"err":""}
              autoComplete="current-password"
            />
            <button className="input-eye" onClick={()=>setForm(f=>({...f,show:!f.show}))}>
              {form.show
                ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              }
            </button>
          </div>
        </div>

        <button
          onClick={submit}
          disabled={loading||!form.username||!form.password}
          style={{width:"100%",background:`linear-gradient(135deg,${TEAL},#0fd68a)`,color:"#0f1f1a",border:"none",borderRadius:12,padding:"14px",fontWeight:800,fontSize:15,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",transition:"all 0.18s",opacity:(loading||!form.username||!form.password)?0.5:1,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}
        >
          {loading
            ? <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Loggar in...</>
            : "Logga in →"
          }
        </button>

        <div style={{textAlign:"center",marginTop:20,fontSize:13,color:MUTED}}>
          Inget konto? <span style={{color:TEAL,fontWeight:700,cursor:"pointer",textDecoration:"underline"}} onClick={()=>{ onSignup&&onSignup(); }}>Ansök om medlemskap</span>
        </div>
      </div>

      {/* Members note */}
      <div style={{marginTop:20,fontSize:12,color:MUTED,textAlign:"center",maxWidth:340}}>
        Ditt användarnamn och lösenord skickas via e-post när din ansökan godkänts.
      </div>
    </div>
  );
}

// ── RIPPLE BUTTON ─────────────────────────────────────────────────────────
function Btn({ children, className = "btn-p", onClick, style = {}, disabled = false }) {
  const ref = useRef();
  const handleClick = (e) => {
    if (disabled) return;
    const btn = ref.current;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.6;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
    onClick && onClick(e);
  };
  return (
    <button ref={ref} className={className} style={style} disabled={disabled} onClick={handleClick}>
      {children}
    </button>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────
export default function App() {
  const [listings, setListings] = useState(initialListings);
  const [view, setView] = useState("landing");   // landing | board | detail | new | signup | members
  const [selected, setSelected] = useState(null);
  const [filterLocation, setFilterLocation] = useState("");
  const [filterSkill, setFilterSkill] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [form, setForm] = useState({ company:"",location:"",startDate:"",endDate:"",workers:1,skills:[],description:"",contact:"",urgent:false });
  const [submitted, setSubmitted] = useState(false);
  const [contactModal, setContactModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [step, setStep] = useState(1);
  const [signupStep, setSignupStep] = useState(1);
  const [signupDone, setSignupDone] = useState(false);
  const [signupForm, setSignupForm] = useState({ company:"",orgNr:"",type:"Aktiebolag (AB)",region:"",city:"",contact:"",email:"",phone:"",workers:"",description:"",agree:false });
  const [signupErrors, setSignupErrors] = useState({});
  const [members] = useState([
    { id:1, company:"Stockholms El AB", region:"Stockholm", workers:12, skills:["Starkström","Industri"], verified:true, joined:"2026-01-15" },
    { id:2, company:"Göteborg Elteknik", region:"Västra Götaland", workers:6, skills:["Lågspänning","Bostäder"], verified:true, joined:"2026-02-03" },
    { id:3, company:"Malmö El & Kraft", region:"Skåne", workers:18, skills:["Solceller","Automation"], verified:true, joined:"2026-03-10" },
    { id:4, company:"Norrsken Elektro", region:"Norrbotten", workers:4, skills:["Brandlarm","Starkström"], verified:false, joined:"2026-04-22" },
  ]);
  const [memberFilter, setMemberFilter] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [preferences, setPreferences] = useState({ region:"", skills:[], active:false, email:"" });
  const [emailSent, setEmailSent] = useState([]);
  const [prefOpen, setPrefOpen] = useState(false);
  const [pushBanner, setPushBanner] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginView, setLoginView] = useState("login"); // login | forgot
  const [loginForm, setLoginForm] = useState({ username:"", password:"", show:false });
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const notifRef = useRef();
  const toastRef = useRef();

  const showToast = (msg, type="success") => { setToast({msg,type}); clearTimeout(toastRef.current); toastRef.current = setTimeout(()=>setToast(null),3000); };

  const handleLogin = () => {
    setLoginLoading(true);
    setLoginError("");
    setTimeout(() => {
      const user = mockUsers.find(u => u.username === loginForm.username.trim().toLowerCase() && u.password === loginForm.password);
      if(user) {
        setCurrentUser(user);
        setLoginForm({username:"",password:"",show:false});
        setLoginError("");
        showToast(`Välkommen, ${user.company}! ⚡`);
      } else {
        setLoginError("Fel användarnamn eller lösenord");
      }
      setLoginLoading(false);
    }, 800);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView("landing");
    showToast("Du har loggats ut");
  };

  const toggleSave = (id,e) => {
    e.stopPropagation();
    setListings(ls=>ls.map(l=>l.id===id?{...l,saved:!l.saved}:l));
    showToast(listings.find(x=>x.id===id)?.saved?"Borttagen från sparade":"Sparad! ⭐");
  };

  const handleSkillToggle = skill => setForm(f=>({...f,skills:f.skills.includes(skill)?f.skills.filter(s=>s!==skill):[...f.skills,skill]}));

  const validateStep = s => {
    const e={};
    if(s===1){if(!form.company.trim())e.company="Obligatoriskt";if(!form.location.trim())e.location="Obligatoriskt";}
    if(s===2){if(!form.startDate)e.startDate="Obligatoriskt";if(!form.endDate)e.endDate="Obligatoriskt";}
    if(s===3){if(!form.contact.trim())e.contact="Obligatoriskt";}
    setFormErrors(e); return Object.keys(e).length===0;
  };

  const validateSignup = s => {
    const e={};
    if(s===1){if(!signupForm.company.trim())e.company="Obligatoriskt";if(!signupForm.orgNr.trim())e.orgNr="Obligatoriskt";if(!signupForm.region)e.region="Välj region";}
    if(s===2){if(!signupForm.contact.trim())e.contact="Obligatoriskt";if(!signupForm.email.trim())e.email="Obligatoriskt";}
    if(s===3){if(!signupForm.agree)e.agree="Du måste godkänna villkoren";}
    setSignupErrors(e); return Object.keys(e).length===0;
  };

  const handleSubmit = () => {
    if(!validateStep(3))return;
    const newListing={...form,id:Date.now(),posted:new Date().toISOString().split("T")[0],saved:false,views:0,responses:0};
    setListings(l=>[newListing,...l]);
    // Match against preferences and fire push notification
    if(preferences.active) {
      const regionMatch = !preferences.region || newListing.location.toLowerCase().includes(preferences.region.toLowerCase());
      const skillMatch = preferences.skills.length === 0 || preferences.skills.some(s => newListing.skills.includes(s));
      if(regionMatch && skillMatch) {
        const notif = {
          id: Date.now(),
          title: "Nytt matchande behov! ⚡",
          body: `${newListing.company} i ${newListing.location} söker ${newListing.workers} elektriker`,
          skills: newListing.skills,
          listingId: newListing.id,
          time: new Date().toLocaleTimeString("sv-SE", {hour:"2-digit",minute:"2-digit"}),
          read: false,
        };
        setTimeout(() => {
          setNotifications(n => [notif, ...n]);
          // Show push banner
          setPushBanner(notif);
          setTimeout(() => setPushBanner(null), 5000);
          // Simulate email notification
          if(preferences.email) {
            setEmailSent(e => [...e, {
              id: Date.now(),
              to: preferences.email,
              subject: `Nytt matchande behov: ${newListing.company} i ${newListing.location}`,
              body: `${newListing.description}`,
              time: new Date().toLocaleTimeString("sv-SE",{hour:"2-digit",minute:"2-digit"}),
            }]);
          }
        }, 1800);
      }
    }
    setSubmitted(true);
    setTimeout(()=>{setSubmitted(false);setView("board");setStep(1);setForm({company:"",location:"",startDate:"",endDate:"",workers:1,skills:[],description:"",contact:"",urgent:false});showToast("Annons publicerad!");},2200);
  };

  const handleSignupSubmit = () => {
    if(!validateSignup(3))return;
    setSignupDone(true);
  };

  const filtered = listings
    .filter(l=>(!filterLocation||l.location.toLowerCase().includes(filterLocation.toLowerCase()))&&(!filterSkill||l.skills.includes(filterSkill)))
    .sort((a,b)=>sortBy==="newest"?b.id-a.id:sortBy==="urgent"?(b.urgent?1:0)-(a.urgent?1:0):b.workers-a.workers);

  const savedCount = listings.filter(l=>l.saved).length;

  // ── CSS ──
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    html{scroll-behavior:smooth;}
    body{background:${BG};font-family:'DM Sans',sans-serif;}
    .card{background:${CARD_BG};border:1px solid ${CARD_BORDER};border-radius:16px;transition:all 0.22s cubic-bezier(.4,0,.2,1);cursor:pointer;}
    .card:hover{border-color:${TEAL};transform:translateY(-3px);box-shadow:0 12px 48px rgba(29,233,160,0.10);}
    .btn-p{position:relative;overflow:hidden;background:linear-gradient(135deg,${TEAL} 0%,#0fd68a 60%,#00c87a 100%);color:#0f1f1a;border:none;border-radius:12px;padding:12px 26px;font-weight:800;font-size:14px;cursor:pointer;font-family:'DM Sans',sans-serif;letter-spacing:0.02em;white-space:nowrap;transition:transform 0.18s cubic-bezier(.4,0,.2,1),box-shadow 0.18s;box-shadow:0 0 0 rgba(29,233,160,0);}
    .btn-p::before{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,0.38) 50%,transparent 70%);transform:translateX(-110%);transition:transform 0s;}
    .btn-p:hover{transform:translateY(-2px) scale(1.03);box-shadow:0 8px 30px rgba(29,233,160,0.5),0 2px 8px rgba(29,233,160,0.2);}
    .btn-p:hover::before{transform:translateX(220%);transition:transform 0.55s ease;}
    .btn-p:active{transform:scale(0.96) translateY(1px);box-shadow:0 2px 10px rgba(29,233,160,0.25);}
    .btn-p:disabled{opacity:0.45;cursor:not-allowed;transform:none;box-shadow:none;}
    .btn-p .ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,0.35);transform:scale(0);animation:ripple-anim 0.6s linear;pointer-events:none;}
    .btn-g{position:relative;overflow:hidden;background:transparent;color:${MUTED};border:1.5px solid ${CARD_BORDER};border-radius:12px;padding:11px 22px;font-weight:600;font-size:14px;cursor:pointer;font-family:'DM Sans',sans-serif;white-space:nowrap;transition:all 0.22s cubic-bezier(.4,0,.2,1);}
    .btn-g::after{content:'';position:absolute;inset:0;border-radius:12px;background:linear-gradient(135deg,${TEAL_DIM},rgba(29,233,160,0.04));opacity:0;transition:opacity 0.22s;}
    .btn-g:hover{border-color:${TEAL};color:${TEAL};transform:translateY(-1px);box-shadow:0 4px 18px rgba(29,233,160,0.15),inset 0 0 0 1px rgba(29,233,160,0.08);}
    .btn-g:hover::after{opacity:1;}
    .btn-g:active{transform:scale(0.97);}
    .btn-d{position:relative;overflow:hidden;background:rgba(239,68,68,0.06);color:${RED};border:1.5px solid rgba(239,68,68,0.2);border-radius:12px;padding:10px 16px;font-size:14px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all 0.2s cubic-bezier(.4,0,.2,1);}
    .btn-d:hover{background:rgba(239,68,68,0.15);border-color:rgba(239,68,68,0.5);transform:translateY(-1px);box-shadow:0 4px 18px rgba(239,68,68,0.2);}
    .btn-d:active{transform:scale(0.96);}
    @keyframes ripple-anim{to{transform:scale(4);opacity:0;}}
    @keyframes bounce-attention{
      0%,100%{transform:translateY(0) scale(1);}
      15%{transform:translateY(-14px) scale(1.06);}
      30%{transform:translateY(0) scale(0.97);}
      45%{transform:translateY(-7px) scale(1.03);}
      60%{transform:translateY(0) scale(0.99);}
      75%{transform:translateY(-3px) scale(1.01);}
    }
    @keyframes border-pulse{
      0%,100%{box-shadow:0 0 0 0 rgba(29,233,160,0.0);}
      50%{box-shadow:0 0 0 0 rgba(29,233,160,0.0);}
    }
    @keyframes shimmer-outline{
      0%{background-position:200% center;}
      100%{background-position:-200% center;}
    }
    .btn-bounce{
      animation:bounce-attention 1.8s cubic-bezier(.4,0,.2,1) infinite 1.2s;
      border-color:${TEAL}!important;
      color:${TEAL}!important;
      background:linear-gradient(270deg,rgba(29,233,160,0.18),rgba(29,233,160,0.06),rgba(29,233,160,0.18))!important;
      background-size:200% auto!important;
      overflow:hidden;
    }
    .btn-bounce:hover{
      animation:none!important;
      transform:scale(1.05) translateY(-2px)!important;
    }
    .tag{display:inline-block;background:rgba(255,255,255,0.05);border:1px solid ${CARD_BORDER};color:${MUTED};border-radius:20px;padding:4px 12px;font-size:12px;font-weight:500;margin:2px;transition:all 0.15s;}
    .tag.on{background:${TEAL_DIM};border-color:${TEAL};color:${TEAL};}
    .tag.click:hover{border-color:${TEAL};color:${TEAL};cursor:pointer;background:${TEAL_DIM};transform:scale(1.04);}
    input,textarea,select{background:rgba(255,255,255,0.05);border:1px solid ${CARD_BORDER};border-radius:10px;color:${TEXT};padding:11px 14px;font-size:14px;width:100%;font-family:'DM Sans',sans-serif;transition:all 0.18s;outline:none;}
    input:focus,textarea:focus,select:focus{border-color:${TEAL};box-shadow:0 0 0 3px rgba(29,233,160,0.1);}
    input.err,select.err{border-color:${RED}!important;}
    label{display:block;font-size:11.5px;color:${MUTED};font-weight:600;margin-bottom:6px;letter-spacing:0.05em;text-transform:uppercase;}
    .field{margin-bottom:20px;}
    .err-msg{color:${RED};font-size:11px;margin-top:5px;}
    hr.div{border:none;border-top:1px solid ${CARD_BORDER};}
    .badge{display:inline-flex;align-items:center;gap:4px;background:${TEAL_DIM};color:${TEAL};border-radius:20px;padding:4px 12px;font-size:12px;font-weight:700;border:1px solid rgba(29,233,160,0.25);}
    .badge-u{background:rgba(239,68,68,0.1);color:${RED};border:1px solid rgba(239,68,68,0.25);border-radius:20px;padding:3px 10px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:4px;}
    .modal-bg{position:fixed;inset:0;background:rgba(10,12,28,0.85);display:flex;align-items:center;justify-content:center;z-index:200;backdrop-filter:blur(10px);animation:fadeIn 0.2s;}
    .modal{background:${CARD_BG};border:1px solid ${CARD_BORDER};border-radius:20px;padding:32px;max-width:440px;width:90%;animation:slideUp 0.28s cubic-bezier(.4,0,.2,1);}
    .save-btn{background:transparent;border:none;cursor:pointer;padding:7px;border-radius:8px;transition:all 0.15s;display:flex;align-items:center;}
    .save-btn:hover{background:${TEAL_DIM};transform:scale(1.18);}
    .step-dot{width:9px;height:9px;border-radius:50%;background:${CARD_BORDER};transition:all 0.3s;}
    .step-dot.act{background:${TEAL};transform:scale(1.4);box-shadow:0 0 10px rgba(29,233,160,0.5);}
    .step-dot.dn{background:rgba(29,233,160,0.4);}
    .nav-lnk{color:${MUTED};font-size:14px;font-weight:500;cursor:pointer;padding:8px 14px;border-radius:8px;transition:all 0.18s;border:none;background:transparent;font-family:'DM Sans',sans-serif;width:100%;}
    .nav-lnk:hover,.nav-lnk.act{color:${TEXT};background:rgba(255,255,255,0.06);}
    .desktop-nav{display:flex;gap:4px;align-items:center;}
    .mobile-nav{display:none;}
    @media(max-width:720px){
      .desktop-nav{display:none;}
      .mobile-nav{display:flex;}
    }
    @keyframes slideDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
    @keyframes welcomeIn{from{opacity:0;transform:translateY(40px) scale(0.92);}to{opacity:1;transform:translateY(0) scale(1);}}
    @keyframes welcomeOut{from{opacity:1;transform:scale(1);}to{opacity:0;transform:scale(0.95);}}
    @keyframes sparkle{0%,100%{transform:scale(1) rotate(0deg);opacity:1;}50%{transform:scale(1.3) rotate(10deg);opacity:0.8;}}
    @keyframes textReveal{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}
    .welcome-overlay{position:fixed;inset:0;background:rgba(10,12,28,0.88);display:flex;align-items:center;justify-content:center;z-index:500;backdrop-filter:blur(12px);padding:24px;}
    .welcome-card{background:${CARD_BG};border:1px solid ${CARD_BORDER};border-radius:28px;padding:40px 32px;max-width:420px;width:100%;text-align:center;animation:welcomeIn 0.55s cubic-bezier(.34,1.2,.64,1) forwards;position:relative;overflow:hidden;}
    .welcome-card::before{content:'';position:absolute;top:-60px;left:50%;transform:translateX(-50%);width:300px;height:300px;background:radial-gradient(circle,rgba(29,233,160,0.1) 0%,transparent 70%);border-radius:50%;pointer-events:none;}
    .login-card{background:${CARD_BG};border:1px solid ${CARD_BORDER};border-radius:24px;padding:36px 32px;width:100%;max-width:400px;animation:slideUp 0.35s cubic-bezier(.34,1.2,.64,1);}
    .input-wrap{position:relative;}
    .input-wrap input{padding-right:44px;}
    .input-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:${MUTED};padding:4px;display:flex;align-items:center;}
    .input-eye:hover{color:${TEAL};}
    .login-bg{min-height:100vh;background:${BG};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;position:relative;overflow:hidden;}
    .login-glow{position:absolute;top:30%;left:50%;transform:translate(-50%,-50%);width:500px;height:500px;background:radial-gradient(circle,rgba(29,233,160,0.07) 0%,transparent 65%);border-radius:50%;pointer-events:none;}
    .user-pill{display:inline-flex;align-items:center;gap:8px;background:${TEAL_DIM};border:1px solid rgba(29,233,160,0.3);border-radius:20px;padding:6px 14px;cursor:pointer;transition:all 0.18s;}
    .user-pill:hover{background:rgba(29,233,160,0.2);}
    .err-banner{background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:10px;padding:10px 14px;font-size:13px;color:${RED};display:flex;align-items:center;gap:8px;animation:fadeInUp 0.2s forwards;}
    .lock-overlay{position:fixed;inset:0;background:rgba(10,12,28,0.85);display:flex;align-items:center;justify-content:center;z-index:400;backdrop-filter:blur(10px);animation:fadeIn 0.2s;}50%{transform:translateY(-50%) translateX(5px);}}
    .w-btn{background:rgba(255,255,255,0.05);border:1px solid ${CARD_BORDER};border-radius:10px;color:${TEXT};width:40px;height:40px;font-size:20px;cursor:pointer;transition:all 0.15s;display:flex;align-items:center;justify-content:center;font-family:'DM Sans',sans-serif;}
    .w-btn:hover{border-color:${TEAL};color:${TEAL};background:${TEAL_DIM};}
    .toggle{position:relative;width:46px;height:26px;background:${CARD_BORDER};border-radius:13px;cursor:pointer;transition:background 0.22s;border:none;flex-shrink:0;}
    .toggle.on{background:${TEAL};}
    .toggle::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:white;transition:transform 0.22s;box-shadow:0 2px 4px rgba(0,0,0,0.3);}
    .toggle.on::after{transform:translateX(20px);}
    ::-webkit-scrollbar{width:6px;}::-webkit-scrollbar-track{background:${DARK};}::-webkit-scrollbar-thumb{background:${CARD_BORDER};border-radius:3px;}
    .sr-wrap{position:relative;}.sr-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:${MUTED};pointer-events:none;}.sr-wrap input{padding-left:36px;}
    .fade-in{opacity:0;transform:translateY(10px);animation:fadeInUp 0.32s forwards;}
    .card-in{opacity:0;transform:translateY(16px);animation:fadeInUp 0.34s forwards;}
    .hero-text{opacity:0;transform:translateY(20px);animation:fadeInUp 0.6s forwards;}
    .pulse{animation:pulse 2s infinite;}
    .spin{animation:spin 1s linear infinite;}
    .float{animation:float 3s ease-in-out infinite;}
    .check-anim{stroke-dasharray:100;stroke-dashoffset:100;animation:drawCheck 0.6s ease forwards 0.2s;}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes slideUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
    @keyframes slideInRight{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:translateX(0)}}
    @keyframes fadeInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
    @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
    @keyframes bell-ring{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}}
    @keyframes underline-draw{from{width:0;}to{width:100%;}}
    .btn-share{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:9px;background:linear-gradient(135deg,#7c3aed,#a855f7,#ec4899);color:white;border:none;border-radius:14px;padding:14px 28px;font-weight:800;font-size:15px;cursor:pointer;font-family:'DM Sans',sans-serif;letter-spacing:0.01em;white-space:nowrap;transition:transform 0.2s,box-shadow 0.2s;box-shadow:0 4px 20px rgba(168,85,247,0.4);}
    .btn-share:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(168,85,247,0.55);}
    .btn-share:active{transform:scale(0.97);}
    .btn-share .ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,0.3);transform:scale(0);animation:ripple-anim 0.6s linear;pointer-events:none;}
    @keyframes drawCheck{to{stroke-dashoffset:0}}
    @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
    @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(29,233,160,0.2)}50%{box-shadow:0 0 40px rgba(29,233,160,0.5)}}
    .glow-anim{animation:glow 2.5s ease-in-out infinite;}
    .member-card{background:${CARD_BG};border:1px solid ${CARD_BORDER};border-radius:14px;padding:20px;transition:all 0.2s;}
    .member-card:hover{border-color:${TEAL};box-shadow:0 8px 30px rgba(29,233,160,0.08);}
    .feature-card{background:${CARD_BG};border:1px solid ${CARD_BORDER};border-radius:16px;padding:28px;transition:all 0.25s;text-align:center;}
    .feature-card:hover{border-color:${TEAL};transform:translateY(-4px);box-shadow:0 16px 48px rgba(29,233,160,0.1);}
    .checkbox-wrap{display:flex;align-items:flex-start;gap:12px;cursor:pointer;}
    .checkbox{width:20px;height:20px;border-radius:5px;border:2px solid ${CARD_BORDER};background:transparent;transition:all 0.18s;flex-shrink:0;display:flex;align-items:center;justify-content:center;margin-top:1px;}
    .checkbox.on{background:${TEAL};border-color:${TEAL};}
    .progress-track{height:4px;background:${CARD_BORDER};border-radius:4px;overflow:hidden;}
    .progress-fill{height:100%;background:linear-gradient(90deg,${TEAL},#0fd68a);border-radius:4px;transition:width 0.4s cubic-bezier(.4,0,.2,1);}
    .notif-panel{position:absolute;top:56px;right:0;width:340px;background:${CARD_BG};border:1px solid ${CARD_BORDER};border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,0.5);z-index:200;animation:slideUp 0.22s cubic-bezier(.4,0,.2,1);overflow:hidden;}
    .notif-item{padding:14px 18px;border-bottom:1px solid ${CARD_BORDER};cursor:pointer;transition:background 0.15s;}
    .notif-item:hover{background:rgba(29,233,160,0.05);}
    .notif-item.unread{border-left:3px solid ${TEAL};}
    .push-banner{position:fixed;top:80px;right:20px;z-index:500;width:320px;background:${CARD_BG};border:1px solid rgba(29,233,160,0.4);border-radius:16px;padding:16px 18px;box-shadow:0 16px 48px rgba(0,0,0,0.6),0 0 0 1px rgba(29,233,160,0.1);animation:pushIn 0.45s cubic-bezier(.34,1.56,.64,1);}
    .pref-panel{position:absolute;top:56px;right:0;width:300px;background:${CARD_BG};border:1px solid ${CARD_BORDER};border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,0.5);z-index:200;animation:slideUp 0.22s cubic-bezier(.4,0,.2,1);padding:20px;}
    @keyframes pushIn{from{opacity:0;transform:translateX(120%) scale(0.9);}to{opacity:1;transform:translateX(0) scale(1);}}
    @keyframes pushOut{from{opacity:1;transform:translateX(0);}to{opacity:0;transform:translateX(120%);}}
  `;

  // ── HEADER ──────────────────────────────────────────────────────────────
  const unreadCount = notifications.filter(n=>!n.read).length;

  // Shared notification panel (used in both desktop nav and mobile menu)
  const NotifPanel = () => (
    <div className="notif-panel" style={{position:"static",width:"100%",borderRadius:12,animation:"none",boxShadow:"none",border:`1px solid ${CARD_BORDER}`}} onClick={e=>e.stopPropagation()}>
      <div style={{padding:"12px 16px",borderBottom:`1px solid ${CARD_BORDER}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{fontWeight:700,fontSize:14,color:TEXT}}>Notiser</span>
        {notifications.length>0&&<button onClick={()=>setNotifications([])} style={{fontSize:11,color:MUTED,background:"none",border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>Rensa alla</button>}
      </div>
      {notifications.length===0?(
        <div style={{padding:"24px",textAlign:"center",color:MUTED,fontSize:13}}>
          <div style={{fontSize:24,marginBottom:6}}>🔔</div>
          Inga notiser. Aktivera under Notiser!
        </div>
      ):notifications.map(n=>(
        <div key={n.id} className={`notif-item ${n.read?"":"unread"}`} onClick={()=>{const l=listings.find(x=>x.id===n.listingId);if(l){setSelected(l);setView("detail");setMenuOpen(false);setNotifOpen(false);}}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
            <span style={{fontSize:12,fontWeight:700,color:TEXT}}>{n.title}</span>
            <span style={{fontSize:11,color:MUTED}}>{n.time}</span>
          </div>
          <div style={{fontSize:12,color:MUTED,lineHeight:1.5}}>{n.body}</div>
          <div style={{marginTop:5}}>{n.skills.map(s=><span key={s} className="tag on" style={{fontSize:10,padding:"2px 7px"}}>{s}</span>)}</div>
        </div>
      ))}
    </div>
  );

  // Shared prefs panel
  const PrefPanel = () => (
    <div style={{background:DARK,borderRadius:12,padding:16,border:`1px solid ${CARD_BORDER}`}}>
      <div style={{fontSize:13,fontWeight:700,color:TEXT,marginBottom:3}}>🔔 Push-notiser</div>
      <div style={{fontSize:12,color:MUTED,marginBottom:12,lineHeight:1.5}}>Få notis när en annons matchar dina preferenser</div>
      <div style={{marginBottom:10}}>
        <label>Region</label>
        <input placeholder="Ex. Stockholm" value={preferences.region} onChange={e=>setPreferences(p=>({...p,region:e.target.value}))} style={{fontSize:12,padding:"8px 10px"}}/>
      </div>
      <div style={{marginBottom:12}}>
        <label>Kompetenser</label>
        <div style={{display:"flex",flexWrap:"wrap",gap:5,marginTop:4}}>
          {skillOptions.map(s=>(
            <span key={s} className={`tag click ${preferences.skills.includes(s)?"on":""}`} style={{fontSize:11,padding:"3px 9px"}} onClick={()=>setPreferences(p=>({...p,skills:p.skills.includes(s)?p.skills.filter(x=>x!==s):[...p.skills,s]}))}>
              {s}
            </span>
          ))}
        </div>
      </div>
      <div style={{marginBottom:12}}>
        <label>E-post för notiser</label>
        <input type="email" placeholder="din@epost.se" value={preferences.email} onChange={e=>setPreferences(p=>({...p,email:e.target.value}))} style={{fontSize:12,padding:"8px 10px"}}/>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <span style={{fontSize:12,color:preferences.active?TEAL:MUTED,fontWeight:600}}>{preferences.active?"✓ Notiser aktiva":"Inaktivt"}</span>
        <button className={`toggle ${preferences.active?"on":""}`} onClick={()=>setPreferences(p=>({...p,active:!p.active}))}/>
      </div>
      {preferences.active&&(
        <div style={{marginTop:10,fontSize:11,color:MUTED,background:CARD_BG,borderRadius:8,padding:"8px 10px",lineHeight:1.7}}>
          📍 {preferences.region||"Valfri region"} · {preferences.skills.join(", ")||"Alla kompetenser"}
          {preferences.email&&<div>📧 Notis till <strong style={{color:TEAL}}>{preferences.email}</strong></div>}
        </div>
      )}
      {emailSent.length>0&&(
        <div style={{marginTop:12,borderTop:`1px solid ${CARD_BORDER}`,paddingTop:12}}>
          <div style={{fontSize:11,color:MUTED,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8}}>📬 Skickade notiser ({emailSent.length})</div>
          {emailSent.slice().reverse().map(e=>(
            <div key={e.id} style={{background:DARK,borderRadius:8,padding:"10px 12px",marginBottom:6,border:`1px solid ${CARD_BORDER}`}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                <span style={{fontSize:11,fontWeight:700,color:TEAL}}>📧 {e.to}</span>
                <span style={{fontSize:10,color:MUTED}}>{e.time}</span>
              </div>
              <div style={{fontSize:11,color:TEXT,fontWeight:600}}>{e.subject}</div>
            </div>
          ))}
          <button onClick={()=>setEmailSent([])} style={{fontSize:11,color:MUTED,background:"none",border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>Rensa historik</button>
        </div>
      )}
    </div>
  );

  const Header = () => (
    <header style={{borderBottom:`1px solid ${CARD_BORDER}`,padding:"0 16px",position:"sticky",top:0,background:`${BG}f0`,backdropFilter:"blur(14px)",zIndex:100}}>
      <div style={{maxWidth:1140,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:60}}>
        {/* Logo */}
        <div onClick={()=>{setView("landing");setMenuOpen(false);}} style={{cursor:"pointer",flexShrink:0}}>
          <ZapperLogo compact />
        </div>

        {/* ── DESKTOP NAV (hidden on small screens via CSS) ── */}
        <nav className="desktop-nav">
          <button className={`nav-lnk ${view==="board"?"act":""}`} onClick={()=>setView("board")}>Vi önskar låna in</button>
          <button className={`nav-lnk ${view==="members"?"act":""}`} onClick={()=>setView("members")}>Medlemmar</button>
          {/* Notis prefs */}
          <div style={{position:"relative"}}>
            <button onClick={()=>{setPrefOpen(o=>!o);setNotifOpen(false);}} style={{background:preferences.active?TEAL_DIM:"transparent",border:`1px solid ${preferences.active?TEAL:CARD_BORDER}`,borderRadius:10,padding:"8px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:6,color:preferences.active?TEAL:MUTED,fontSize:13,fontWeight:600,fontFamily:"'DM Sans',sans-serif",transition:"all 0.18s"}}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
              {preferences.active?"Notiser på":"Notiser"}
            </button>
            {prefOpen&&<div className="pref-panel" onClick={e=>e.stopPropagation()}><PrefPanel/></div>}
          </div>
          {/* Bell */}
          <div style={{position:"relative"}}>
            <button onClick={()=>{setNotifOpen(o=>!o);setPrefOpen(false);setNotifications(n=>n.map(x=>({...x,read:true})));}} style={{background:unreadCount>0?TEAL_DIM:"transparent",border:`1px solid ${unreadCount>0?TEAL:CARD_BORDER}`,borderRadius:10,padding:"8px 10px",cursor:"pointer",position:"relative",display:"flex",alignItems:"center",color:unreadCount>0?TEAL:MUTED,transition:"all 0.18s",animation:unreadCount>0?"bell-ring 0.6s ease":"none"}}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              {unreadCount>0&&<span style={{position:"absolute",top:-5,right:-5,background:RED,color:"white",borderRadius:"50%",width:16,height:16,fontSize:9,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",animation:"bounce-attention 1s ease infinite"}}>{unreadCount}</span>}
            </button>
            {notifOpen&&<div className="notif-panel" onClick={e=>e.stopPropagation()}><div style={{padding:"12px 16px",borderBottom:`1px solid ${CARD_BORDER}`,display:"flex",justifyContent:"space-between"}}><span style={{fontWeight:700,fontSize:14,color:TEXT}}>Notiser</span>{notifications.length>0&&<button onClick={()=>setNotifications([])} style={{fontSize:11,color:MUTED,background:"none",border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>Rensa</button>}</div>{notifications.length===0?<div style={{padding:"24px",textAlign:"center",color:MUTED,fontSize:13}}><div style={{fontSize:24,marginBottom:6}}>🔔</div>Inga notiser ännu.</div>:notifications.map(n=><div key={n.id} className={`notif-item ${n.read?"":"unread"}`} onClick={()=>{const l=listings.find(x=>x.id===n.listingId);if(l){setSelected(l);setView("detail");setNotifOpen(false);}}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:12,fontWeight:700,color:TEXT}}>{n.title}</span><span style={{fontSize:11,color:MUTED}}>{n.time}</span></div><div style={{fontSize:12,color:MUTED}}>{n.body}</div><div style={{marginTop:5}}>{n.skills.map(s=><span key={s} className="tag on" style={{fontSize:10,padding:"2px 7px"}}>{s}</span>)}</div></div>)}</div>}
          </div>
          {!currentUser
            ? <><Btn className="btn-g" style={{fontSize:13,padding:"8px 14px"}} onClick={()=>setView("signup")}>Ansök</Btn>
                 <Btn className="btn-p" style={{fontSize:13,padding:"8px 16px"}} onClick={()=>setView("board")}>Logga in</Btn></>
            : <><Btn className="btn-p" style={{fontSize:13,padding:"8px 16px"}} onClick={()=>{setView("new");setStep(1);}}>+ Lägg upp</Btn>
                 <div className="user-pill" onClick={handleLogout} title="Logga ut">
                   <div style={{width:24,height:24,borderRadius:"50%",background:TEAL,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:"#0f1f1a",flexShrink:0}}>{currentUser.company.charAt(0)}</div>
                   <span style={{fontSize:12,fontWeight:700,color:TEAL,maxWidth:100,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{currentUser.company}</span>
                   <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                 </div></>
          }
        </nav>

        {/* ── MOBILE RIGHT: bell + hamburger ── */}
        <div className="mobile-nav" style={{display:"flex",alignItems:"center",gap:8}}>
          {/* Bell */}
          <button onClick={()=>{setMenuOpen(false);setNotifOpen(o=>!o);setNotifications(n=>n.map(x=>({...x,read:true})));}} style={{background:unreadCount>0?TEAL_DIM:"transparent",border:`1px solid ${unreadCount>0?TEAL:CARD_BORDER}`,borderRadius:10,padding:"9px",cursor:"pointer",position:"relative",display:"flex",alignItems:"center",color:unreadCount>0?TEAL:MUTED,transition:"all 0.18s"}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            {unreadCount>0&&<span style={{position:"absolute",top:-4,right:-4,background:RED,color:"white",borderRadius:"50%",width:16,height:16,fontSize:9,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center"}}>{unreadCount}</span>}
          </button>
          <button onClick={()=>{setMenuOpen(o=>!o);setNotifOpen(false);setPrefOpen(false);}} style={{background:TEAL_DIM,border:`1px solid ${TEAL}`,borderRadius:10,padding:"9px 11px",cursor:"pointer",display:"flex",flexDirection:"column",gap:"4px",transition:"all 0.2s",color:TEAL}}>
            <span style={{display:"block",width:18,height:2,background:TEAL,borderRadius:2,transition:"all 0.25s",transform:menuOpen?"rotate(45deg) translate(4px,4px)":"none"}}/>
            <span style={{display:"block",width:18,height:2,background:TEAL,borderRadius:2,transition:"all 0.25s",opacity:menuOpen?0:1}}/>
            <span style={{display:"block",width:18,height:2,background:TEAL,borderRadius:2,transition:"all 0.25s",transform:menuOpen?"rotate(-45deg) translate(4px,-4px)":"none"}}/>
          </button>
        </div>
      </div>

      {/* ── MOBILE DRAWER ── */}
      {menuOpen&&(
        <div style={{borderTop:`1px solid ${CARD_BORDER}`,background:BG,padding:"16px",animation:"slideDown 0.25s cubic-bezier(.4,0,.2,1)"}}>
          {/* Nav links */}
          <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:16}}>
            <button className={`nav-lnk ${view==="board"?"act":""}`} style={{textAlign:"left",padding:"12px 14px",borderRadius:10}} onClick={()=>{setView("board");setMenuOpen(false);}}>Vi önskar låna in</button>
            <button className={`nav-lnk ${view==="members"?"act":""}`} style={{textAlign:"left",padding:"12px 14px",borderRadius:10}} onClick={()=>{setView("members");setMenuOpen(false);}}>Medlemmar</button>
          </div>
          {/* Action buttons */}
          <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:16}}>
            {currentUser
              ? <>
                  <div style={{background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,borderRadius:12,padding:"12px 16px",display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:32,height:32,borderRadius:"50%",background:TEAL,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:"#0f1f1a",flexShrink:0}}>{currentUser.company.charAt(0)}</div>
                    <div><div style={{fontSize:13,fontWeight:700,color:TEXT}}>{currentUser.company}</div><div style={{fontSize:11,color:MUTED}}>Inloggad{currentUser.verified?" · ✓ Verifierad":""}</div></div>
                  </div>
                  <Btn className="btn-p" style={{width:"100%",padding:"13px",fontSize:15}} onClick={()=>{setView("new");setStep(1);setMenuOpen(false);}}>⚡ Lägg upp behov</Btn>
                  <button onClick={()=>{handleLogout();setMenuOpen(false);}} style={{width:"100%",padding:"11px",fontSize:14,background:"rgba(239,68,68,0.08)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:12,color:RED,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>Logga ut</button>
                </>
              : <>
                  <Btn className="btn-p" style={{width:"100%",padding:"13px",fontSize:15}} onClick={()=>{setView("board");setMenuOpen(false);}}>Logga in</Btn>
                  <Btn className="btn-g" style={{width:"100%",padding:"12px",fontSize:14}} onClick={()=>{setView("signup");setMenuOpen(false);}}>Ansök om medlemskap</Btn>
                </>
            }
          </div>
          {/* Notis prefs inline */}
          <div style={{marginBottom:16}}>
            <button onClick={()=>setPrefOpen(o=>!o)} style={{background:"none",border:"none",color:TEAL,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",padding:"4px 0",display:"flex",alignItems:"center",gap:6}}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
              {prefOpen?"Dölj notis-inställningar":"Notis-inställningar"}
            </button>
            {prefOpen&&<div style={{marginTop:10}}><PrefPanel/></div>}
          </div>
          {/* Notis list inline */}
          {notifOpen&&<NotifPanel/>}
        </div>
      )}
      {/* Notif drawer on mobile (when opened via bell without menu) */}
      {notifOpen&&!menuOpen&&(
        <div style={{borderTop:`1px solid ${CARD_BORDER}`,background:BG,padding:"12px 16px",animation:"slideDown 0.25s cubic-bezier(.4,0,.2,1)"}}>
          <NotifPanel/>
        </div>
      )}
    </header>
  );

  // ── LANDING PAGE ─────────────────────────────────────────────────────────
  if(view==="landing") return (
    <div style={{minHeight:"100vh",background:BG,color:TEXT,fontFamily:"'DM Sans',sans-serif",overflowX:"hidden"}}>
      <style>{css}</style>
      <Toast toast={toast}/>
      {/* Email Sent Banner */}
      {emailSent.length>0&&emailSent[emailSent.length-1]&&(()=>{
        const last = emailSent[emailSent.length-1];
        const isNew = Date.now() - last.id < 6000;
        return isNew ? (
          <div style={{position:"fixed",top:80,left:"50%",transform:"translateX(-50%)",zIndex:500,background:CARD_BG,border:`1px solid rgba(29,233,160,0.4)`,borderRadius:14,padding:"12px 20px",display:"flex",alignItems:"center",gap:12,boxShadow:"0 8px 32px rgba(0,0,0,0.5)",animation:"slideUp 0.35s cubic-bezier(.34,1.2,.64,1)",whiteSpace:"nowrap",maxWidth:"90vw"}}>
            <div style={{width:36,height:36,borderRadius:10,background:TEAL_DIM,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </div>
            <div>
              <div style={{fontSize:12,fontWeight:800,color:TEXT}}>📧 E-postnotis skickad!</div>
              <div style={{fontSize:11,color:MUTED}}>Till {last.to}</div>
            </div>
          </div>
        ) : null;
      })()}

      {/* Welcome Modal */}
      {showWelcome&&(
        <div className="welcome-overlay" onClick={()=>setShowWelcome(false)}>
          <div className="welcome-card" onClick={e=>e.stopPropagation()}>
            <div style={{position:"absolute",top:20,right:24,fontSize:20,animation:"sparkle 2s ease-in-out infinite"}}>⚡</div>
            <div style={{position:"absolute",top:44,left:22,fontSize:13,animation:"sparkle 2.8s ease-in-out infinite 0.6s",opacity:0.5}}>✨</div>
            <div style={{opacity:0,animation:"textReveal 0.5s forwards 0.05s",display:"flex",alignItems:"center",justifyContent:"center",gap:10,marginBottom:22}}>
              <div style={{position:"relative",width:42,height:42}}>
                <div style={{position:"absolute",top:0,left:0,width:26,height:26,borderRadius:6,background:`${TEAL}aa`}}/>
                <div style={{position:"absolute",bottom:0,right:0,width:26,height:26,borderRadius:6,background:TEAL}}/>
              </div>
              <div style={{fontFamily:"'DM Sans',sans-serif",fontWeight:800,fontSize:24,color:TEXT,letterSpacing:"-0.03em"}}>Zapper<span style={{color:TEAL}}>/el</span></div>
            </div>
            <div style={{opacity:0,animation:"textReveal 0.5s forwards 0.2s"}}>
              <div style={{fontSize:11,color:TEAL,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:10}}>Välkommen till nätverket</div>
              <h2 style={{fontSize:24,fontWeight:800,color:TEXT,letterSpacing:"-0.03em",lineHeight:1.25,marginBottom:14}}>
                För <span style={{color:TEAL}}>riktiga elektriker</span><br/>— av riktiga elektriker
              </h2>
              <p style={{fontSize:14,color:MUTED,lineHeight:1.7,marginBottom:22}}>
                Sveriges elektrikernätverk där elföretag lånar personal av varandra. <strong style={{color:TEXT}}>Inga bemanningsföretag. Inga påslag. Inga dolda kostnader.</strong>
              </p>
            </div>
            <div style={{opacity:0,animation:"textReveal 0.5s forwards 0.35s",display:"flex",flexDirection:"column",gap:10}}>
              <button onClick={()=>setShowWelcome(false)} style={{background:`linear-gradient(135deg,${TEAL},#0fd68a)`,color:"#0f1f1a",border:"none",borderRadius:12,padding:"14px",fontWeight:800,fontSize:15,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",transition:"all 0.18s"}}
                onMouseEnter={e=>{e.currentTarget.style.filter="brightness(1.1)";e.currentTarget.style.transform="scale(1.02)";}}
                onMouseLeave={e=>{e.currentTarget.style.filter="";e.currentTarget.style.transform="";}}>
                Utforska nätverket ⚡
              </button>
              <button onClick={()=>{setShowWelcome(false);setView("signup");}} style={{background:"transparent",color:TEAL,border:`1.5px solid rgba(29,233,160,0.35)`,borderRadius:12,padding:"12px",fontWeight:600,fontSize:14,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",transition:"all 0.18s"}}
                onMouseEnter={e=>{e.currentTarget.style.background=TEAL_DIM;e.currentTarget.style.borderColor=TEAL;}}
                onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.borderColor="rgba(29,233,160,0.35)";}}>
                Ansök om medlemskap
              </button>
            </div>
            <div style={{opacity:0,animation:"textReveal 0.5s forwards 0.65s",marginTop:14,fontSize:11,color:MUTED}}>Tryck var som helst för att stänga</div>
          </div>
        </div>
      )}

      {/* Push Banner */}
      {pushBanner&&(
        <div className="push-banner">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:32,height:32,borderRadius:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>⚡</div>
              <span style={{fontSize:13,fontWeight:800,color:TEXT}}>Matchande behov!</span>
            </div>
            <button onClick={()=>setPushBanner(null)} style={{background:"none",border:"none",color:MUTED,cursor:"pointer",fontSize:16,lineHeight:1,fontFamily:"'DM Sans',sans-serif"}}>✕</button>
          </div>
          <div style={{fontSize:13,color:TEXT,marginBottom:4,fontWeight:600}}>{pushBanner.body}</div>
          <div style={{marginBottom:10}}>{pushBanner.skills.map(s=><span key={s} className="tag on" style={{fontSize:11,padding:"2px 8px"}}>{s}</span>)}</div>
          <button className="btn-p" style={{fontSize:12,padding:"7px 16px",width:"100%"}} onClick={()=>{const l=listings.find(x=>x.id===pushBanner.listingId);if(l){setSelected(l);setView("detail");}setPushBanner(null);}}>Visa annons →</button>
        </div>
      )}
      {(notifOpen||prefOpen)&&<div style={{position:"fixed",inset:0,zIndex:150}} onClick={()=>{setNotifOpen(false);setPrefOpen(false);}}/>}
      <Header/>
      {/* Hero */}
      <section style={{position:"relative",padding:"80px 24px 100px",textAlign:"center",overflow:"hidden"}}>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:600,height:600,background:`radial-gradient(circle,rgba(29,233,160,0.06) 0%,transparent 70%)`,borderRadius:"50%",pointerEvents:"none"}}/>
        <div style={{maxWidth:720,margin:"0 auto",position:"relative"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,borderRadius:20,padding:"6px 16px",fontSize:12,color:TEAL,fontWeight:700,letterSpacing:"0.06em",marginBottom:28,animation:"fadeInUp 0.5s forwards"}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:TEAL,boxShadow:`0 0 8px ${TEAL}`}} className="pulse"/>
            LIVE — {listings.length} aktiva förfrågningar
          </div>
          <h1 style={{fontSize:"clamp(36px,6vw,64px)",fontWeight:800,lineHeight:1.1,letterSpacing:"-0.04em",marginBottom:24,opacity:0,animation:"fadeInUp 0.6s forwards 0.1s"}}>
            Låna elektriker<br/><span style={{color:TEAL}}>helt enkelt</span>
          </h1>
          <div style={{opacity:0,animation:"fadeInUp 0.6s forwards 0.2s"}}>
          <p style={{fontSize:18,color:MUTED,lineHeight:1.7,maxWidth:500,margin:"0 auto 40px"}}>
            Sveriges elektrikernätverk där riktiga elföretag lånar personal av varandra — <span style={{color:TEAL,fontWeight:700}}>helt utan bemanningsföretag</span>. Endast verifierade elföretag.
          </p>
          </div>
          <div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap",opacity:0,animation:"fadeInUp 0.6s forwards 0.3s"}}>
            <Btn className="btn-p glow-anim" style={{fontSize:16,padding:"14px 36px"}} onClick={()=>setView("board")}>Se alla behov →</Btn>
            <Btn className="btn-g btn-bounce" style={{fontSize:16,padding:"14px 36px",position:"relative"}} onClick={()=>setView("signup")}>Bli medlem gratis</Btn>
            <ShareBtn/>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div style={{background:DARK,borderTop:`1px solid ${CARD_BORDER}`,borderBottom:`1px solid ${CARD_BORDER}`,padding:"32px 24px"}}>
        <div style={{maxWidth:900,margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:24,textAlign:"center"}}>
          {[{n:listings.length,label:"Aktiva annonser"},{n:members.length,label:"Registrerade företag"},{n:listings.reduce((a,b)=>a+b.workers,0),label:"Elektriker efterfrågas"},{n:listings.reduce((a,b)=>a+b.responses,0),label:"Mottagna svar"}].map((s,i)=>(
            <div key={i} style={{opacity:0,animation:`fadeInUp 0.5s forwards ${0.1+i*0.1}s`}}>
              <div style={{fontSize:40,fontWeight:800,color:TEAL,lineHeight:1}}><Counter to={s.n}/></div>
              <div style={{fontSize:13,color:MUTED,marginTop:4}}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section style={{padding:"80px 24px"}}>
        <div style={{maxWidth:1060,margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:56}}>
            <h2 style={{fontSize:36,fontWeight:800,letterSpacing:"-0.03em",color:TEXT}}>Varför Zapper<span style={{color:TEAL}}>/el</span>?</h2>
            <p style={{color:MUTED,marginTop:10,fontSize:16}}>Allt du behöver för att lösa personalbehov snabbt</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:20}}>
            {[
              {icon:"⚡",title:"Blixtsnabbt",desc:"Publicera ditt behov på under 2 minuter och nå hundratals elektriker direkt."},
              {icon:"🔒",title:"Verifierade företag",desc:"Alla medlemmar genomgår en enkel verifieringsprocess för trygghet."},
              {icon:"💰",title:"Inga bemanningsföretag",desc:"Sluta betala för bemanningsföretag. Låna personal direkt av andra elföretag — helt utan påslag, provisioner eller dolda kostnader."},
              {icon:"🗺️",title:"Hela Sverige",desc:"Sök och filtrera på region, kompetens och period för perfekt matchning."},
              {icon:"🔔",title:"Notiser",desc:"Få meddelande direkt när ett behov matchar din profil och kompetens."},
              {icon:"🤝",title:"Direktkontakt",desc:"Kontakta direkt utan mellanhänder. Ni sköter era egna avtal."},
            ].map((f,i)=>(
              <div key={i} className="feature-card" style={{opacity:0,animation:`fadeInUp 0.5s forwards ${0.05*i}s`}}>
                <div style={{fontSize:36,marginBottom:16}}>{f.icon}</div>
                <div style={{fontWeight:700,fontSize:16,color:TEXT,marginBottom:8}}>{f.title}</div>
                <div style={{fontSize:13,color:MUTED,lineHeight:1.65}}>
                  {f.title==="Inga bemanningsföretag"
                    ? <>Sluta betala för bemanningsföretag. Endast <strong style={{color:TEXT}}>riktiga elföretag</strong> — låna personal direkt utan <strong style={{color:TEXT}}>påslag</strong>, <strong style={{color:TEXT}}>provisioner</strong> eller <strong style={{color:TEXT}}>dolda kostnader</strong>.</>
                    : f.desc
                  }
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <div style={{background:DARK,border:`1px solid ${CARD_BORDER}`,margin:"0 24px 80px",borderRadius:24,padding:"48px 36px",textAlign:"center",position:"relative",overflow:"hidden",maxWidth:1060,marginLeft:"auto",marginRight:"auto"}}>
        <div style={{position:"absolute",inset:0,background:`radial-gradient(ellipse at center,rgba(29,233,160,0.06) 0%,transparent 65%)`,pointerEvents:"none"}}/>
        <h2 style={{fontSize:32,fontWeight:800,color:TEXT,letterSpacing:"-0.03em",marginBottom:12}}>Redo att komma igång?</h2>
        <p style={{color:MUTED,fontSize:16,marginBottom:32}}>Ansök om medlemskap idag och bli en del av Sveriges elektrikernätverk</p>
        <div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}}>
          <Btn className="btn-p glow-anim" style={{fontSize:16,padding:"14px 40px"}} onClick={()=>setView("signup")}>Ansök om medlemskap →</Btn>
          <Btn className="btn-g" style={{fontSize:16,padding:"14px 40px"}} onClick={()=>setView("board")}>Se annonser</Btn>
        </div>
      </div>

      {/* ── INSTALLERA APP ── */}
      <div style={{maxWidth:1060,margin:"0 auto 80px",padding:"0 24px"}}>
        <div style={{background:DARK,border:`1px solid ${CARD_BORDER}`,borderRadius:24,padding:"40px 36px",position:"relative",overflow:"hidden"}}>
          <div style={{position:"absolute",top:-40,right:-40,width:220,height:220,background:`radial-gradient(circle,rgba(29,233,160,0.07) 0%,transparent 70%)`,borderRadius:"50%",pointerEvents:"none"}}/>
          <div style={{textAlign:"center",marginBottom:36}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,borderRadius:20,padding:"5px 16px",fontSize:12,color:TEAL,fontWeight:700,marginBottom:16}}>📲 INSTALLERA APPEN</div>
            <h2 style={{fontSize:28,fontWeight:800,color:TEXT,letterSpacing:"-0.03em",marginBottom:8}}>Lägg till på hemskärmen</h2>
            <p style={{color:MUTED,fontSize:15}}>Få snabb åtkomst direkt från din telefon — fungerar som en vanlig app</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20}}>
            <div style={{background:CARD_BG,borderRadius:16,padding:24,border:`1px solid ${CARD_BORDER}`}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
                <div style={{width:40,height:40,borderRadius:12,background:"rgba(255,255,255,0.08)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🍎</div>
                <div><div style={{fontWeight:800,fontSize:16,color:TEXT}}>iPhone / iPad</div><div style={{fontSize:12,color:MUTED}}>Safari krävs</div></div>
              </div>
              {[{n:1,icon:"🌐",text:"Öppna appen i Safari"},{n:2,icon:"⬆️",text:'Tryck på dela-ikonen (fyrkantig pil) längst ner'},{n:3,icon:"➕",text:'"Lägg till på hemskärm"'},{n:4,icon:"✅",text:"Tryck Lägg till — klart!"}].map(s=>(
                <div key={s.n} style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:14}}>
                  <div style={{width:28,height:28,borderRadius:"50%",background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:TEAL,flexShrink:0}}>{s.n}</div>
                  <div style={{fontSize:14,color:MUTED,lineHeight:1.5,paddingTop:4}}><span style={{fontSize:16,marginRight:6}}>{s.icon}</span>{s.text}</div>
                </div>
              ))}
            </div>
            <div style={{background:CARD_BG,borderRadius:16,padding:24,border:`1px solid ${CARD_BORDER}`}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
                <div style={{width:40,height:40,borderRadius:12,background:"rgba(255,255,255,0.08)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🤖</div>
                <div><div style={{fontWeight:800,fontSize:16,color:TEXT}}>Android</div><div style={{fontSize:12,color:MUTED}}>Chrome krävs</div></div>
              </div>
              {[{n:1,icon:"🌐",text:"Öppna appen i Chrome"},{n:2,icon:"⋮",text:"Tryck på menyn (tre punkter) uppe till höger"},{n:3,icon:"➕",text:'"Lägg till på startskärmen"'},{n:4,icon:"✅",text:"Bekräfta — klart!"}].map(s=>(
                <div key={s.n} style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:14}}>
                  <div style={{width:28,height:28,borderRadius:"50%",background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:TEAL,flexShrink:0}}>{s.n}</div>
                  <div style={{fontSize:14,color:MUTED,lineHeight:1.5,paddingTop:4}}><span style={{fontSize:16,marginRight:6}}>{s.icon}</span>{s.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <footer style={{borderTop:`1px solid ${CARD_BORDER}`,padding:"32px 24px",marginTop:0}}>
        <div style={{maxWidth:1140,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:20,marginBottom:20}}>
            <div>
              <ZapperLogo compact/>
              <div style={{fontSize:12,color:MUTED,marginTop:10,lineHeight:1.7}}>
                Zapper/el är en del av <span style={{color:TEXT,fontWeight:700}}>Leasab-gruppen</span>.<br/>
                Sveriges elektrikernätverk för företag som lånar personal av varandra.
              </div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:11,color:MUTED,textTransform:"uppercase",letterSpacing:"0.08em",fontWeight:700,marginBottom:8}}>Support</div>
              <a href="mailto:support@leasab.se" style={{display:"inline-flex",alignItems:"center",gap:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,borderRadius:10,padding:"9px 16px",textDecoration:"none",color:TEAL,fontSize:13,fontWeight:700,transition:"all 0.18s"}}
                onMouseEnter={e=>{e.currentTarget.style.background="rgba(29,233,160,0.2)";e.currentTarget.style.boxShadow="0 4px 16px rgba(29,233,160,0.2)";}}
                onMouseLeave={e=>{e.currentTarget.style.background=TEAL_DIM;e.currentTarget.style.boxShadow="none";}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                support@leasab.se
              </a>
            </div>
          </div>
          <div style={{borderTop:`1px solid ${CARD_BORDER}`,paddingTop:16,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
            <span style={{color:MUTED,fontSize:11}}>© 2026 Zapper/el — En del av Leasab-gruppen</span>
            <span style={{color:MUTED,fontSize:11}}>Kostnadsfri personalförmedling för elektrikerföretag</span>
          </div>
        </div>
      </footer>
    </div>
  );

  // ── SIGNUP PAGE ──────────────────────────────────────────────────────────
  if(view==="signup") return (
    <div style={{minHeight:"100vh",background:BG,color:TEXT,fontFamily:"'DM Sans',sans-serif"}}>
      <style>{css}</style>
      <Toast toast={toast}/>
      {pushBanner&&(
        <div className="push-banner">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:32,height:32,borderRadius:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>⚡</div>
              <span style={{fontSize:13,fontWeight:800,color:TEXT}}>Matchande behov!</span>
            </div>
            <button onClick={()=>setPushBanner(null)} style={{background:"none",border:"none",color:MUTED,cursor:"pointer",fontSize:16,lineHeight:1,fontFamily:"'DM Sans',sans-serif"}}>✕</button>
          </div>
          <div style={{fontSize:13,color:TEXT,marginBottom:4,fontWeight:600}}>{pushBanner.body}</div>
        </div>
      )}
      {(notifOpen||prefOpen)&&<div style={{position:"fixed",inset:0,zIndex:150}} onClick={()=>{setNotifOpen(false);setPrefOpen(false);}}/>}
      <Header/>
      <main style={{maxWidth:640,margin:"0 auto",padding:"48px 24px"}}>
        <Btn className="btn-g" style={{marginBottom:28,fontSize:13,padding:"8px 16px"}} onClick={()=>setView("landing")}>← Tillbaka</Btn>

        {signupDone ? (
          <div style={{textAlign:"center",padding:"48px 32px",background:CARD_BG,border:`1px solid ${CARD_BORDER}`,borderRadius:24}} className="fade-in">
            <div className="float" style={{marginBottom:24}}>
              <div style={{width:88,height:88,borderRadius:"50%",background:TEAL_DIM,border:`2px solid ${TEAL}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto"}}>
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" className="check-anim"/>
                </svg>
              </div>
            </div>
            <h2 style={{fontSize:26,fontWeight:800,color:TEXT,marginBottom:10}}>Ansökan mottagen!</h2>
            <p style={{color:MUTED,fontSize:15,lineHeight:1.7,marginBottom:20,maxWidth:400,margin:"0 auto 20px"}}>
              Tack <strong style={{color:TEXT}}>{signupForm.company}</strong>! Vi granskar din ansökan och återkommer inom 1–2 arbetsdagar.
            </p>
            <div style={{background:DARK,border:`1px solid rgba(29,233,160,0.3)`,borderRadius:14,padding:"18px 20px",marginBottom:24,textAlign:"left",maxWidth:340,margin:"0 auto 24px"}}>
              <div style={{fontSize:11,color:MUTED,textTransform:"uppercase",letterSpacing:"0.08em",fontWeight:700,marginBottom:12}}>Dina inloggningsuppgifter skickas till</div>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <span style={{color:TEAL,fontWeight:700,fontSize:14}}>{signupForm.email}</span>
              </div>
              <div style={{fontSize:12,color:MUTED,lineHeight:1.6}}>
                När ansökan godkänts får du ett <strong style={{color:TEXT}}>användarnamn</strong> och ett <strong style={{color:TEXT}}>lösenord</strong> via e-post så du kan logga in direkt.
              </div>
            </div>
            <div style={{display:"flex",gap:12,justifyContent:"center"}}>
              <Btn className="btn-p" onClick={()=>setView("board")}>Se annonser →</Btn>
              <Btn className="btn-g" onClick={()=>{setSignupDone(false);setSignupStep(1);setSignupForm({company:"",orgNr:"",type:"Aktiebolag (AB)",region:"",city:"",contact:"",email:"",phone:"",workers:"",description:"",agree:false});}}>Ny ansökan</Btn>
            </div>
          </div>
        ) : (
          <>
            <div style={{marginBottom:32}}>
              <div style={{display:"inline-flex",alignItems:"center",gap:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,borderRadius:20,padding:"5px 14px",fontSize:12,color:TEAL,fontWeight:700,marginBottom:16}}>GRATIS MEDLEMSKAP</div>
              <h1 style={{fontSize:30,fontWeight:800,color:TEXT,letterSpacing:"-0.03em",marginBottom:8}}>Ansök om medlemskap</h1>
              <p style={{color:MUTED,fontSize:14}}>Steg {signupStep} av 3 — {["Företagsinformation","Kontaktperson","Bekräfta & skicka"][signupStep-1]}</p>
            </div>

            {/* Progress */}
            <div style={{display:"flex",gap:6,marginBottom:32,alignItems:"center"}}>
              {[1,2,3].map(s=><div key={s} className={`step-dot ${signupStep===s?"act":signupStep>s?"dn":""}`}/>)}
              <div className="progress-track" style={{flex:1,marginLeft:10}}>
                <div className="progress-fill" style={{width:`${((signupStep-1)/2)*100}%`}}/>
              </div>
              <span style={{fontSize:12,color:MUTED,marginLeft:8}}>{Math.round(((signupStep-1)/2)*100)}%</span>
            </div>

            <div style={{background:CARD_BG,border:`1px solid ${CARD_BORDER}`,borderRadius:20,padding:28}}>
              {signupStep===1&&(
                <div className="fade-in">
                  <div style={{fontSize:11,color:TEAL,fontWeight:700,marginBottom:20,textTransform:"uppercase",letterSpacing:"0.1em"}}>Företagsinformation</div>
                  <div className="field">
                    <label>Företagsnamn *</label>
                    <input className={signupErrors.company?"err":""} placeholder="Ex. Svensson El AB" value={signupForm.company} onChange={e=>setSignupForm(f=>({...f,company:e.target.value}))}/>
                    {signupErrors.company&&<div className="err-msg">{signupErrors.company}</div>}
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                    <div className="field">
                      <label>Organisationsnummer *</label>
                      <input className={signupErrors.orgNr?"err":""} placeholder="556XXX-XXXX" value={signupForm.orgNr} onChange={e=>setSignupForm(f=>({...f,orgNr:e.target.value}))}/>
                      {signupErrors.orgNr&&<div className="err-msg">{signupErrors.orgNr}</div>}
                    </div>
                    <div className="field">
                      <label>Företagsform</label>
                      <select value={signupForm.type} onChange={e=>setSignupForm(f=>({...f,type:e.target.value}))}>
                        {companyTypes.map(t=><option key={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                    <div className="field">
                      <label>Region *</label>
                      <select className={signupErrors.region?"err":""} value={signupForm.region} onChange={e=>setSignupForm(f=>({...f,region:e.target.value}))}>
                        <option value="">Välj region</option>
                        {regions.map(r=><option key={r}>{r}</option>)}
                      </select>
                      {signupErrors.region&&<div className="err-msg">{signupErrors.region}</div>}
                    </div>
                    <div className="field">
                      <label>Ort</label>
                      <input placeholder="Ex. Stockholm" value={signupForm.city} onChange={e=>setSignupForm(f=>({...f,city:e.target.value}))} list="cities-list2"/>
                      <datalist id="cities-list2">{cities.map(c=><option key={c} value={c}/>)}</datalist>
                    </div>
                  </div>
                  <div className="field">
                    <label>Antal anställda elektriker</label>
                    <input type="number" min={1} placeholder="Ex. 8" value={signupForm.workers} onChange={e=>setSignupForm(f=>({...f,workers:e.target.value}))}/>
                  </div>
                  <div className="field">
                    <label>Om företaget (valfritt)</label>
                    <textarea rows={3} placeholder="Berätta kort om ert företag och er verksamhet..." value={signupForm.description} onChange={e=>setSignupForm(f=>({...f,description:e.target.value}))} style={{resize:"vertical"}}/>
                  </div>
                </div>
              )}

              {signupStep===2&&(
                <div className="fade-in">
                  <div style={{fontSize:11,color:TEAL,fontWeight:700,marginBottom:20,textTransform:"uppercase",letterSpacing:"0.1em"}}>Kontaktperson</div>
                  <div className="field">
                    <label>Namn på kontaktperson *</label>
                    <input className={signupErrors.contact?"err":""} placeholder="Ex. Lars Svensson" value={signupForm.contact} onChange={e=>setSignupForm(f=>({...f,contact:e.target.value}))}/>
                    {signupErrors.contact&&<div className="err-msg">{signupErrors.contact}</div>}
                  </div>
                  <div className="field">
                    <label>E-postadress *</label>
                    <input type="email" className={signupErrors.email?"err":""} placeholder="Ex. lars@mittforetag.se" value={signupForm.email} onChange={e=>setSignupForm(f=>({...f,email:e.target.value}))}/>
                    {signupErrors.email&&<div className="err-msg">{signupErrors.email}</div>}
                  </div>
                  <div className="field">
                    <label>Telefonnummer</label>
                    <input type="tel" placeholder="Ex. 070-123 45 67" value={signupForm.phone} onChange={e=>setSignupForm(f=>({...f,phone:e.target.value}))}/>
                  </div>
                  <div style={{background:DARK,borderRadius:12,padding:"16px",border:`1px solid ${CARD_BORDER}`,marginTop:4}}>
                    <div style={{fontSize:12,color:MUTED,lineHeight:1.7}}>
                      📧 Vi skickar en bekräftelse till din e-post. Din kontaktuppgift visas <strong style={{color:TEXT}}>aldrig</strong> publikt – enbart för företag som uttryckligen kontaktar er via plattformen.
                    </div>
                  </div>
                </div>
              )}

              {signupStep===3&&(
                <div className="fade-in">
                  <div style={{fontSize:11,color:TEAL,fontWeight:700,marginBottom:20,textTransform:"uppercase",letterSpacing:"0.1em"}}>Bekräfta & Skicka</div>
                  {/* Summary card */}
                  <div style={{background:DARK,borderRadius:14,padding:20,border:`1px solid ${CARD_BORDER}`,marginBottom:22}}>
                    <div style={{fontSize:11,color:MUTED,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:14,fontWeight:700}}>Sammanfattning</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,fontSize:13}}>
                      {[["Företag",signupForm.company],["Org.nr",signupForm.orgNr],["Typ",signupForm.type],["Region",signupForm.region||"–"],["Kontakt",signupForm.contact||"–"],["E-post",signupForm.email||"–"]].map(([k,v])=>(
                        <div key={k}><span style={{color:MUTED}}>{k}: </span><span style={{color:TEXT,fontWeight:600}}>{v||"–"}</span></div>
                      ))}
                    </div>
                  </div>
                  {/* Agree */}
                  <div className="checkbox-wrap field" onClick={()=>setSignupForm(f=>({...f,agree:!f.agree}))}>
                    <div className={`checkbox ${signupForm.agree?"on":""}`}>
                      {signupForm.agree&&<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1a1e36" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                    </div>
                    <span style={{fontSize:13,color:MUTED,lineHeight:1.6}}>Jag godkänner <span style={{color:TEAL,textDecoration:"underline"}}>användarvillkoren</span> och bekräftar att uppgifterna stämmer. Zapper/el är gratis och vi säljer aldrig dina uppgifter.</span>
                  </div>
                  {signupErrors.agree&&<div className="err-msg" style={{marginTop:-10,marginBottom:10}}>{signupErrors.agree}</div>}
                </div>
              )}

              <div style={{display:"flex",gap:10,marginTop:24}}>
                {signupStep>1&&<Btn className="btn-g" onClick={()=>{setSignupStep(s=>s-1);setSignupErrors({});}}>← Tillbaka</Btn>}
                {signupStep<3&&<Btn className="btn-p" style={{flex:1}} onClick={()=>{if(validateSignup(signupStep))setSignupStep(s=>s+1);}}>Nästa →</Btn>}
                {signupStep===3&&<Btn className="btn-p" style={{flex:1}} onClick={handleSignupSubmit} disabled={!signupForm.agree}>Skicka ansökan ✓</Btn>}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );

  // ── MEMBERS PAGE ─────────────────────────────────────────────────────────
  if(view==="members") return (
    <div style={{minHeight:"100vh",background:BG,color:TEXT,fontFamily:"'DM Sans',sans-serif"}}>
      <style>{css}</style>
      <Toast toast={toast}/>
      {pushBanner&&(
        <div className="push-banner">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:32,height:32,borderRadius:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>⚡</div>
              <span style={{fontSize:13,fontWeight:800,color:TEXT}}>Matchande behov!</span>
            </div>
            <button onClick={()=>setPushBanner(null)} style={{background:"none",border:"none",color:MUTED,cursor:"pointer",fontSize:16,lineHeight:1,fontFamily:"'DM Sans',sans-serif"}}>✕</button>
          </div>
          <div style={{fontSize:13,color:TEXT,marginBottom:4,fontWeight:600}}>{pushBanner.body}</div>
        </div>
      )}
      {(notifOpen||prefOpen)&&<div style={{position:"fixed",inset:0,zIndex:150}} onClick={()=>{setNotifOpen(false);setPrefOpen(false);}}/>}
      <Header/>
      <main style={{maxWidth:1140,margin:"0 auto",padding:"36px 24px"}}>
        <div style={{marginBottom:32,display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:12}}>
          <div>
            <h1 style={{fontSize:30,fontWeight:800,color:TEXT,letterSpacing:"-0.03em"}} className="fade-in">Medlemmar</h1>
            <p style={{color:MUTED,marginTop:6,fontSize:14}}>{members.length} registrerade elektrikerföretag</p>
          </div>
          <div className="sr-wrap" style={{width:260}}>
            <span className="sr-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg></span>
            <input placeholder="Sök företag..." value={memberFilter} onChange={e=>setMemberFilter(e.target.value)}/>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
          {members.filter(m=>!memberFilter||m.company.toLowerCase().includes(memberFilter.toLowerCase())).map((m,i)=>(
            <div key={m.id} className="member-card card-in" style={{animationDelay:`${i*0.07}s`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                <div style={{width:44,height:44,borderRadius:12,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:800,color:TEAL}}>
                  {m.company.charAt(0)}
                </div>
                <div style={{display:"flex",alignItems:"center",gap:6}}>
                  {m.verified&&<span style={{background:"rgba(29,233,160,0.08)",color:TEAL,border:`1px solid rgba(29,233,160,0.2)`,borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:700}}>✓ Verifierad</span>}
                </div>
              </div>
              <div style={{fontWeight:700,fontSize:16,color:TEXT,marginBottom:4}}>{m.company}</div>
              <div style={{fontSize:13,color:MUTED,marginBottom:12,display:"flex",gap:12}}>
                <span>📍 {m.region}</span>
                <span>👷 {m.workers} el.</span>
              </div>
              <div style={{marginBottom:12}}>{m.skills.map(s=><span key={s} className="tag">{s}</span>)}</div>
              <div style={{fontSize:11,color:MUTED,borderTop:`1px solid ${CARD_BORDER}`,paddingTop:10,marginTop:4}}>Medlem sedan {m.joined}</div>
            </div>
          ))}
        </div>
        <div style={{marginTop:48,background:DARK,borderRadius:20,padding:"36px",textAlign:"center",border:`1px solid ${CARD_BORDER}`}}>
          <h3 style={{fontSize:22,fontWeight:800,color:TEXT,marginBottom:8}}>Är ditt företag inte med?</h3>
          <p style={{color:MUTED,marginBottom:24}}>Ansök om gratis medlemskap och bli synlig för hela nätverket</p>
          <Btn className="btn-p glow-anim" onClick={()=>setView("signup")}>Ansök om medlemskap →</Btn>
        </div>
      </main>
    </div>
  );

  // ── BOARD + DETAIL + NEW ─────────────────────────────────────────────────
  return (
    <div style={{minHeight:"100vh",background:BG,color:TEXT,fontFamily:"'DM Sans',sans-serif"}}>
      <style>{css}</style>
      <Toast toast={toast}/>
      {/* Push Banner */}
      {pushBanner&&(
        <div className="push-banner">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:32,height:32,borderRadius:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>⚡</div>
              <span style={{fontSize:13,fontWeight:800,color:TEXT}}>Matchande behov!</span>
            </div>
            <button onClick={()=>setPushBanner(null)} style={{background:"none",border:"none",color:MUTED,cursor:"pointer",fontSize:16,lineHeight:1,fontFamily:"'DM Sans',sans-serif"}}>✕</button>
          </div>
          <div style={{fontSize:13,color:TEXT,marginBottom:4,fontWeight:600}}>{pushBanner.body}</div>
          <div style={{marginBottom:10}}>{pushBanner.skills.map(s=><span key={s} className="tag on" style={{fontSize:11,padding:"2px 8px"}}>{s}</span>)}</div>
          <button className="btn-p" style={{fontSize:12,padding:"7px 16px",width:"100%"}} onClick={()=>{const l=listings.find(x=>x.id===pushBanner.listingId);if(l){setSelected(l);setView("detail");}setPushBanner(null);}}>Visa annons →</button>
        </div>
      )}
      {(notifOpen||prefOpen)&&<div style={{position:"fixed",inset:0,zIndex:150}} onClick={()=>{setNotifOpen(false);setPrefOpen(false);}}/>}

      {/* Delete Modal */}
      {deleteConfirm&&(
        <div className="modal-bg" onClick={()=>setDeleteConfirm(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{fontSize:40,textAlign:"center",marginBottom:14}}>🗑️</div>
            <h3 style={{fontSize:20,color:TEXT,textAlign:"center",marginBottom:8,fontWeight:700}}>Ta bort annons?</h3>
            <p style={{color:MUTED,textAlign:"center",marginBottom:24,fontSize:14}}>Det går inte att ångra.</p>
            <div style={{display:"flex",gap:10}}>
              <Btn className="btn-g" style={{flex:1}} onClick={()=>setDeleteConfirm(null)}>Avbryt</Btn>
              <Btn className="btn-d" style={{flex:1}} onClick={()=>{setListings(ls=>ls.filter(l=>l.id!==deleteConfirm));setDeleteConfirm(null);if(view==="detail")setView("board");showToast("Borttagen","error");}}>Ta bort</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {contactModal&&(
        <div className="modal-bg" onClick={()=>setContactModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{width:50,height:50,borderRadius:14,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:16}}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth="2" strokeLinecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.07 3.18 2 2 0 0 1 3.05 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21 16z"/></svg>
            </div>
            <h3 style={{fontSize:20,fontWeight:700,color:TEXT,marginBottom:6}}>Kontakta {contactModal.company}</h3>
            <p style={{color:MUTED,fontSize:14,marginBottom:18}}>Nå dem direkt via:</p>
            <div style={{background:DARK,borderRadius:12,padding:"14px 18px",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between",border:`1px solid rgba(29,233,160,0.2)`}}>
              <span style={{fontSize:15,color:TEAL,fontWeight:600}}>{contactModal.contact}</span>
              <button onClick={()=>{navigator.clipboard?.writeText(contactModal.contact);showToast("Kopierat!");}} style={{background:TEAL_DIM,border:"none",color:TEAL,borderRadius:8,padding:"5px 12px",fontSize:12,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>Kopiera</button>
            </div>
            <Btn className="btn-p" style={{width:"100%"}} onClick={()=>setContactModal(null)}>Stäng</Btn>
          </div>
        </div>
      )}

      <Header/>
      <main style={{maxWidth:1140,margin:"0 auto",padding:"36px 24px"}}>

        {/* ── AUTH GATE: board + new require login ── */}
        {(view==="board"||view==="detail"||view==="new")&&!currentUser&&(
          <div className="lock-overlay">
            <div style={{width:"100%",maxWidth:420,padding:24}}>
              <LoginPage
                onLogin={(user)=>{setCurrentUser(user);showToast(`Välkommen, ${user.company}! ⚡`);}}
                onBack={()=>setView("landing")}
                onSignup={()=>setView("signup")}
              />
            </div>
          </div>
        )}
        {/* ── BOARD ── */}
        {view==="board"&&(
          <div className="fade-in">
            <div style={{position:"relative",background:DARK,borderRadius:20,padding:"32px 36px",marginBottom:36,border:`1px solid ${CARD_BORDER}`,overflow:"hidden"}}>
              <div style={{position:"absolute",top:-60,right:-60,width:320,height:320,background:`radial-gradient(circle,rgba(29,233,160,0.07) 0%,transparent 70%)`,borderRadius:"50%",pointerEvents:"none"}}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:16}}>
                <div>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:TEAL,boxShadow:`0 0 8px ${TEAL}`}} className="pulse"/>
                    <span style={{color:TEAL,fontSize:12,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase"}}>Live anslagstavla</span>
                  </div>
                  <h1 style={{fontSize:28,fontWeight:800,color:TEXT,letterSpacing:"-0.03em"}}>Vi önskar låna in</h1>
                  <p style={{color:MUTED,marginTop:6,fontSize:14}}>{filtered.length} av {listings.length} aktiva förfrågningar</p>
                </div>
                <div style={{display:"flex",gap:24,textAlign:"center"}}>
                  {[{n:listings.length,l:"Annonser"},{n:listings.filter(l=>l.urgent).length,l:"Brådskande"},{n:listings.reduce((a,b)=>a+b.workers,0),l:"Elektriker"}].map(s=>(
                    <div key={s.l}><div style={{fontSize:28,fontWeight:800,color:TEAL}}>{s.n}</div><div style={{fontSize:12,color:MUTED}}>{s.l}</div></div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{display:"flex",gap:12,marginBottom:18,flexWrap:"wrap",alignItems:"center"}}>
              <div className="sr-wrap" style={{flex:"1 1 200px"}}>
                <span className="sr-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg></span>
                <input placeholder="Filtrera på ort..." value={filterLocation} onChange={e=>setFilterLocation(e.target.value)}/>
              </div>
              <select value={filterSkill} onChange={e=>setFilterSkill(e.target.value)} style={{flex:"0 1 190px"}}>
                <option value="">Alla kompetenser</option>
                {skillOptions.map(s=><option key={s}>{s}</option>)}
              </select>
              <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{flex:"0 1 190px"}}>
                <option value="newest">Senast publicerade</option>
                <option value="urgent">Brådskande först</option>
                <option value="workers">Flest elektriker</option>
              </select>
              {(filterLocation||filterSkill)&&<Btn className="btn-g" style={{fontSize:13,padding:"10px 14px"}} onClick={()=>{setFilterLocation("");setFilterSkill("");}}>✕ Rensa</Btn>}
            </div>

            <div style={{display:"flex",gap:6,marginBottom:28,flexWrap:"wrap"}}>
              {skillOptions.map(s=><span key={s} className={`tag click ${filterSkill===s?"on":""}`} onClick={()=>setFilterSkill(filterSkill===s?"":s)}>{s}</span>)}
            </div>

            {filtered.length===0?(
              <div style={{textAlign:"center",padding:"72px 0",color:MUTED}}>
                <div style={{fontSize:52,marginBottom:14}}>🔍</div>
                <div style={{fontSize:16,color:TEXT}}>Inga matchande annonser</div>
                <Btn className="btn-g" style={{marginTop:16}} onClick={()=>{setFilterLocation("");setFilterSkill("");}}>Rensa filter</Btn>
              </div>
            ):(
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(330px,1fr))",gap:18}}>
                {filtered.map((l,i)=>(
                  <div key={l.id} className="card card-in" style={{padding:24,animationDelay:`${i*0.06}s`}} onClick={()=>{setSelected(l);setView("detail");}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                      <div style={{flex:1}}>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                          <span style={{fontWeight:700,fontSize:16,color:TEXT}}>{l.company}</span>
                          {l.urgent&&<span className="badge-u">🔥 Brådskande</span>}
                        </div>
                        <div style={{fontSize:13,color:MUTED,display:"flex",alignItems:"center",gap:4}}>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                          {l.location}
                        </div>
                      </div>
                      <div style={{display:"flex",gap:6,alignItems:"center"}}>
                        <button className="save-btn" onClick={e=>toggleSave(l.id,e)}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill={l.saved?TEAL:"none"} stroke={l.saved?TEAL:MUTED} strokeWidth="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                        </button>
                        <div className="badge">⚡ {l.workers}</div>
                      </div>
                    </div>
                    <p style={{fontSize:13,color:MUTED,lineHeight:1.65,marginBottom:14,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{l.description}</p>
                    <div style={{marginBottom:14}}>{l.skills.map(s=><span key={s} className="tag">{s}</span>)}</div>
                    <hr className="div" style={{marginBottom:14}}/>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:MUTED}}>
                      <span>📅 {l.startDate} – {l.endDate}</span>
                      <span style={{display:"flex",gap:10}}>
                        <span>👁 {l.views}</span>
                        <span>💬 {l.responses}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── DETAIL ── */}
        {view==="detail"&&selected&&(
          <div style={{maxWidth:660,margin:"0 auto"}} className="fade-in">
            <Btn className="btn-g" style={{marginBottom:28,fontSize:13,padding:"8px 16px"}} onClick={()=>setView("board")}>← Tillbaka</Btn>
            <div style={{background:CARD_BG,border:`1px solid ${CARD_BORDER}`,borderRadius:20,overflow:"hidden"}}>
              <div style={{background:DARK,padding:"28px 32px",borderBottom:`1px solid ${CARD_BORDER}`,position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:-40,right:-40,width:200,height:200,background:`radial-gradient(circle,rgba(29,233,160,0.08) 0%,transparent 70%)`,borderRadius:"50%"}}/>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
                      <h2 style={{fontSize:24,fontWeight:800,color:TEXT,letterSpacing:"-0.02em"}}>{selected.company}</h2>
                      {selected.urgent&&<span className="badge-u">🔥 Brådskande</span>}
                    </div>
                    <div style={{color:MUTED,fontSize:14,display:"flex",gap:18}}>
                      <span>📍 {selected.location}</span>
                      <span>👁 {selected.views} visningar</span>
                      <span>💬 {selected.responses} svar</span>
                    </div>
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <button className="save-btn" style={{background:selected.saved?TEAL_DIM:"transparent",borderRadius:10,padding:8}} onClick={e=>{toggleSave(selected.id,e);setSelected(s=>({...s,saved:!s.saved}));}}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={selected.saved?TEAL:"none"} stroke={selected.saved?TEAL:MUTED} strokeWidth="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                    </button>
                    <div className="badge" style={{fontSize:14,padding:"6px 16px"}}>⚡ {selected.workers} person{selected.workers>1?"er":""}</div>
                  </div>
                </div>
              </div>
              <div style={{padding:"28px 32px"}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:22}}>
                  {[["Startdatum",selected.startDate],["Slutdatum",selected.endDate]].map(([k,v])=>(
                    <div key={k} style={{background:DARK,borderRadius:12,padding:"14px 18px",border:`1px solid ${CARD_BORDER}`}}>
                      <div style={{fontSize:11,color:MUTED,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>{k}</div>
                      <div style={{fontWeight:700,color:TEXT}}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{marginBottom:20}}>
                  <div style={{fontSize:11,color:MUTED,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:10}}>Kompetenser</div>
                  <div>{selected.skills.map(s=><span key={s} className="tag on">{s}</span>)}</div>
                </div>
                {selected.description&&(
                  <div style={{marginBottom:24}}>
                    <div style={{fontSize:11,color:MUTED,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:10}}>Beskrivning</div>
                    <div style={{background:DARK,borderRadius:12,padding:16,fontSize:14,color:MUTED,lineHeight:1.7,border:`1px solid ${CARD_BORDER}`}}>{selected.description}</div>
                  </div>
                )}
                <div style={{display:"flex",gap:10}}>
                  <Btn className="btn-p" style={{flex:1}} onClick={()=>setContactModal(selected)}>Kontakta företaget</Btn>
                  <Btn className="btn-g" onClick={()=>setView("board")}>Tillbaka</Btn>
                  <Btn className="btn-d" onClick={()=>setDeleteConfirm(selected.id)}>🗑️</Btn>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── NEW ── */}
        {view==="new"&&(
          <div style={{maxWidth:560,margin:"0 auto"}} className="fade-in">
            <Btn className="btn-g" style={{marginBottom:28,fontSize:13,padding:"8px 16px"}} onClick={()=>setView("board")}>← Tillbaka</Btn>
            <div style={{marginBottom:28}}>
              <h1 style={{fontSize:26,fontWeight:800,color:TEXT,letterSpacing:"-0.02em"}}>Lägg upp personalbehov</h1>
              <p style={{color:MUTED,marginTop:6,fontSize:14}}>Steg {step} av 3 — {["Företag & personal","Period & kompetenser","Kontakt & publicera"][step-1]}</p>
            </div>
            <div style={{display:"flex",gap:6,marginBottom:28,alignItems:"center"}}>
              {[1,2,3].map(s=><div key={s} className={`step-dot ${step===s?"act":step>s?"dn":""}`}/>)}
              <div className="progress-track" style={{flex:1,marginLeft:8}}>
                <div className="progress-fill" style={{width:`${((step-1)/2)*100}%`}}/>
              </div>
              <span style={{fontSize:12,color:MUTED,marginLeft:8}}>{Math.round(((step-1)/2)*100)}%</span>
            </div>
            {submitted?(
              <div style={{textAlign:"center",padding:"56px 0"}} className="fade-in">
                <div className="float" style={{marginBottom:20}}>
                  <div style={{width:80,height:80,borderRadius:"50%",background:TEAL_DIM,border:`2px solid ${TEAL}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto"}}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" className="check-anim"/></svg>
                  </div>
                </div>
                <div style={{fontSize:22,fontWeight:800,color:TEXT}}>Annons publicerad!</div>
                <div style={{color:MUTED,marginTop:8,fontSize:14}}>Skickar dig tillbaka...</div>
              </div>
            ):(
              <div style={{background:CARD_BG,border:`1px solid ${CARD_BORDER}`,borderRadius:20,padding:28}}>
                {step===1&&(
                  <div className="fade-in">
                    <div style={{fontSize:11,color:TEAL,fontWeight:700,marginBottom:20,textTransform:"uppercase",letterSpacing:"0.1em"}}>Företagsinformation</div>
                    <div className="field"><label>Företagsnamn *</label><input className={formErrors.company?"err":""} placeholder="Ex. Svensson El AB" value={form.company} onChange={e=>setForm(f=>({...f,company:e.target.value}))}/>{formErrors.company&&<div className="err-msg">{formErrors.company}</div>}</div>
                    <div className="field"><label>Ort *</label><input className={formErrors.location?"err":""} placeholder="Ex. Stockholm" value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))} list="cities-list"/><datalist id="cities-list">{cities.map(c=><option key={c} value={c}/>)}</datalist>{formErrors.location&&<div className="err-msg">{formErrors.location}</div>}</div>
                    <div className="field">
                      <label>Antal elektriker</label>
                      <div style={{display:"flex",alignItems:"center",gap:14}}>
                        <button className="w-btn" onClick={()=>setForm(f=>({...f,workers:Math.max(1,f.workers-1)}))}>−</button>
                        <div style={{fontSize:26,fontWeight:800,color:TEAL,minWidth:36,textAlign:"center"}}>{form.workers}</div>
                        <button className="w-btn" onClick={()=>setForm(f=>({...f,workers:Math.min(20,f.workers+1)}))}>+</button>
                        <div style={{color:MUTED,fontSize:13}}>person{form.workers>1?"er":""}</div>
                      </div>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:12}}><button className={`toggle ${form.urgent?"on":""}`} onClick={()=>setForm(f=>({...f,urgent:!f.urgent}))}/><span style={{fontSize:14,color:form.urgent?RED:MUTED}}>{form.urgent?"🔥 Markeras som brådskande":"Ej brådskande"}</span></div>
                  </div>
                )}
                {step===2&&(
                  <div className="fade-in">
                    <div style={{fontSize:11,color:TEAL,fontWeight:700,marginBottom:20,textTransform:"uppercase",letterSpacing:"0.1em"}}>Period & Kompetenser</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                      <div className="field"><label>Startdatum *</label><input type="date" className={formErrors.startDate?"err":""} value={form.startDate} onChange={e=>setForm(f=>({...f,startDate:e.target.value}))}/>{formErrors.startDate&&<div className="err-msg">{formErrors.startDate}</div>}</div>
                      <div className="field"><label>Slutdatum *</label><input type="date" className={formErrors.endDate?"err":""} value={form.endDate} onChange={e=>setForm(f=>({...f,endDate:e.target.value}))}/>{formErrors.endDate&&<div className="err-msg">{formErrors.endDate}</div>}</div>
                    </div>
                    <div className="field"><label>Kompetenser</label><div style={{display:"flex",flexWrap:"wrap",gap:7,marginTop:4}}>{skillOptions.map(s=><span key={s} className={`tag click ${form.skills.includes(s)?"on":""}`} onClick={()=>handleSkillToggle(s)}>{s}</span>)}</div></div>
                    <div className="field"><label>Beskrivning</label><textarea rows={4} placeholder="Arbetsuppgifter, behörigheter, miljö..." value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} style={{resize:"vertical"}}/></div>
                  </div>
                )}
                {step===3&&(
                  <div className="fade-in">
                    <div style={{fontSize:11,color:TEAL,fontWeight:700,marginBottom:20,textTransform:"uppercase",letterSpacing:"0.1em"}}>Kontakt & Bekräfta</div>
                    <div className="field"><label>Kontaktuppgifter *</label><input className={formErrors.contact?"err":""} placeholder="Ex. kontakt@mittforetag.se" value={form.contact} onChange={e=>setForm(f=>({...f,contact:e.target.value}))}/>{formErrors.contact&&<div className="err-msg">{formErrors.contact}</div>}</div>
                    <div style={{background:DARK,borderRadius:14,padding:18,border:`1px solid ${CARD_BORDER}`}}>
                      <div style={{fontSize:11,color:MUTED,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:12,fontWeight:700}}>Sammanfattning</div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,fontSize:13}}>
                        <div><span style={{color:MUTED}}>Företag: </span><span style={{color:TEXT,fontWeight:600}}>{form.company||"–"}</span></div>
                        <div><span style={{color:MUTED}}>Ort: </span><span style={{color:TEXT,fontWeight:600}}>{form.location||"–"}</span></div>
                        <div><span style={{color:MUTED}}>Från: </span><span style={{color:TEXT,fontWeight:600}}>{form.startDate||"–"}</span></div>
                        <div><span style={{color:MUTED}}>Till: </span><span style={{color:TEXT,fontWeight:600}}>{form.endDate||"–"}</span></div>
                        <div><span style={{color:MUTED}}>Personal: </span><span style={{color:TEAL,fontWeight:800}}>{form.workers} pers.</span></div>
                        {form.urgent&&<div><span className="badge-u">🔥 Brådskande</span></div>}
                      </div>
                      {form.skills.length>0&&<div style={{marginTop:10}}>{form.skills.map(s=><span key={s} className="tag on" style={{fontSize:11}}>{s}</span>)}</div>}
                    </div>
                  </div>
                )}
                <div style={{display:"flex",gap:10,marginTop:24}}>
                  {step>1&&<Btn className="btn-g" onClick={()=>{setStep(s=>s-1);setFormErrors({});}}>← Tillbaka</Btn>}
                  {step<3&&<Btn className="btn-p" style={{flex:1}} onClick={()=>{if(validateStep(step))setStep(s=>s+1);}}>Nästa →</Btn>}
                  {step===3&&<Btn className="btn-p" style={{flex:1}} onClick={handleSubmit}>Publicera annons ✓</Btn>}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer style={{borderTop:`1px solid ${CARD_BORDER}`,padding:"32px 24px",marginTop:0}}>
        <div style={{maxWidth:1140,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:20,marginBottom:20}}>
            <div>
              <ZapperLogo compact/>
              <div style={{fontSize:12,color:MUTED,marginTop:10,lineHeight:1.7}}>
                Zapper/el är en del av <span style={{color:TEXT,fontWeight:700}}>Leasab-gruppen</span>.<br/>
                Sveriges elektrikernätverk för företag som lånar personal av varandra.
              </div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:11,color:MUTED,textTransform:"uppercase",letterSpacing:"0.08em",fontWeight:700,marginBottom:8}}>Support</div>
              <a href="mailto:support@leasab.se" style={{display:"inline-flex",alignItems:"center",gap:8,background:TEAL_DIM,border:`1px solid rgba(29,233,160,0.3)`,borderRadius:10,padding:"9px 16px",textDecoration:"none",color:TEAL,fontSize:13,fontWeight:700,transition:"all 0.18s"}}
                onMouseEnter={e=>{e.currentTarget.style.background="rgba(29,233,160,0.2)";e.currentTarget.style.boxShadow="0 4px 16px rgba(29,233,160,0.2)";}}
                onMouseLeave={e=>{e.currentTarget.style.background=TEAL_DIM;e.currentTarget.style.boxShadow="none";}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                support@leasab.se
              </a>
            </div>
          </div>
          <div style={{borderTop:`1px solid ${CARD_BORDER}`,paddingTop:16,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
            <span style={{color:MUTED,fontSize:11}}>© 2026 Zapper/el — En del av Leasab-gruppen</span>
            <span style={{color:MUTED,fontSize:11}}>Kostnadsfri personalförmedling för elektrikerföretag</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
