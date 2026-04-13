// ── Shared micro-components ──────────────────────────────────────────────────

export function Badge({ children, color = "green" }) {
  const styles = {
    green:  "background:rgba(22,163,74,.2);color:#34d399;border:1px solid rgba(52,211,153,.25)",
    yellow: "background:rgba(245,158,11,.15);color:#fbbf24;border:1px solid rgba(251,191,36,.25)",
    red:    "background:rgba(239,68,68,.15);color:#f87171;border:1px solid rgba(239,68,68,.25)",
    blue:   "background:rgba(96,165,250,.15);color:#60a5fa;border:1px solid rgba(96,165,250,.25)",
    purple: "background:rgba(167,139,250,.15);color:#a78bfa;border:1px solid rgba(167,139,250,.25)",
    gray:   "background:rgba(113,113,122,.2);color:#a1a1aa;border:1px solid rgba(113,113,122,.3)",
  };
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, fontSize:11, fontWeight:700,
      padding:"3px 9px", borderRadius:999, ...Object.fromEntries(styles[color].split(";").map(s=>s.split(":"))) }}>
      {children}
    </span>
  );
}

export function Sparkline({ data, color = "#34d399", width = 120, height = 44 }) {
  const pad = 4;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / (max - min || 1)) * (height - pad * 2);
    return `${x},${y}`;
  }).join(" ");
  const lastPt = pts.split(" ").pop().split(",");
  const area = `M ${pts.split(" ").join(" L ")} L ${lastPt[0]},${height} L ${pad},${height} Z`;
  return (
    <svg width={width} height={height} style={{ overflow:"visible" }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg-${color.replace("#","")})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lastPt[0]} cy={lastPt[1]} r="3.5" fill={color} />
    </svg>
  );
}

export function BarChart({ data, labels, color = "#34d399" }) {
  const max = Math.max(...data);
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:5, height:72 }}>
      {data.map((v, i) => (
        <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4, flex:1 }}>
          <div style={{ width:"100%", borderRadius:"4px 4px 0 0", transition:"height 0.8s ease",
            height: `${(v / max) * 56}px`,
            background: `linear-gradient(to top, ${color}99, ${color})`,
          }} />
          <span style={{ fontSize:9, color:"#4a7a4a", fontWeight:600 }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export function StatCard({ icon, label, value, sub, color, badge }) {
  return (
    <div className="card" style={{ padding:22, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:-10, right:-10, fontSize:64, opacity:0.04, userSelect:"none" }}>{icon}</div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
        <div style={{ width:42, height:42, borderRadius:12, background:`${color}18`,
          border:`1px solid ${color}30`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>
          {icon}
        </div>
        {badge && <Badge color={badge.color}>{badge.label}</Badge>}
      </div>
      <div style={{ fontSize:30, fontWeight:700, color, fontFamily:"'Playfair Display',serif", marginBottom:4, lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:11, color:"#6b8f6b", fontWeight:700, textTransform:"uppercase", letterSpacing:0.6, marginBottom:4 }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:"#4a7a4a" }}>{sub}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, sub, action, onAction }) {
  return (
    <div style={{ textAlign:"center", padding:"72px 24px", display:"flex", flexDirection:"column", alignItems:"center", gap:16 }}>
      <div style={{ fontSize:64, marginBottom:4, filter:"grayscale(0.4)" }}>{icon}</div>
      <div style={{ fontSize:20, fontWeight:700, color:"#c8e0c8" }}>{title}</div>
      <div style={{ fontSize:14, color:"#4a7a4a", maxWidth:300 }}>{sub}</div>
      {action && <button className="btn-primary" onClick={onAction} style={{ marginTop:8 }}>{action}</button>}
    </div>
  );
}

export function ProgressBar({ value, color }) {
  const pct   = Math.min(100, Math.round(value));
  const fillColor = pct > 90 ? "#ef4444" : pct > 70 ? "#f59e0b" : color || "linear-gradient(90deg,#16a34a,#34d399)";
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width:`${pct}%`, background: fillColor }} />
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
          <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, color:"#e8f0e8" }}>{title}</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#4a7a4a",
            fontSize:26, cursor:"pointer", lineHeight:1, width:32, height:32, display:"flex",
            alignItems:"center", justifyContent:"center", borderRadius:8, transition:"color 0.2s" }}
            onMouseEnter={e=>e.target.style.color="#e8f0e8"} onMouseLeave={e=>e.target.style.color="#4a7a4a"}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function InfoRow({ label, value, valueStyle }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
      padding:"9px 0", borderBottom:"1px solid #101a10" }}>
      <span style={{ fontSize:12, color:"#4a7a4a", fontWeight:600 }}>{label}</span>
      <span style={{ fontSize:13, color:"#c8e0c8", fontWeight:600, ...valueStyle }}>{value}</span>
    </div>
  );
}

export function SectionHeader({ title, sub, action, onAction, actionOutline }) {
  return (
    <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24, flexWrap:"wrap", gap:12 }}>
      <div>
        <h1 className="section-title">{title}</h1>
        {sub && <p style={{ color:"#4a7a4a", fontSize:13, marginTop:4 }}>{sub}</p>}
      </div>
      {action && (
        <button className={actionOutline ? "btn-outline" : "btn-primary"} onClick={onAction}>{action}</button>
      )}
    </div>
  );
}
