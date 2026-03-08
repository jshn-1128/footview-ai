import { useState, useEffect } from "react"


function FootViewLogo() {
  return (
    <div className="flex items-center gap-3 group cursor-pointer">
      {/* ── Icon Mark ── */}
      <div className="relative" style={{ width: 38, height: 38 }}>
        <svg viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg"
          style={{ width: 38, height: 38, overflow: "visible" }}>
          <defs>
            <linearGradient id="fv-cyan-gold" x1="0" y1="0" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5de0ff"/>
              <stop offset="100%" stopColor="#d4a843"/>
            </linearGradient>
            <linearGradient id="fv-sole" x1="0" y1="0" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5de0ff" stopOpacity="0.9"/>
              <stop offset="100%" stopColor="#5de0ff" stopOpacity="0.3"/>
            </linearGradient>
            <filter id="fv-glow">
              <feGaussianBlur stdDeviation="1.5" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="fv-glow-strong">
              <feGaussianBlur stdDeviation="3" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          {/* Outer hex ring */}
          <polygon
            points="19,2 33,10.5 33,27.5 19,36 5,27.5 5,10.5"
            stroke="url(#fv-cyan-gold)" strokeWidth="0.8" fill="none" strokeOpacity="0.5"
            style={{ transition: "all 0.4s" }}
            className="group-hover:stroke-opacity-100"
          />

          {/* Inner hex ring */}
          <polygon
            points="19,6.5 29,12.25 29,25.75 19,31.5 9,25.75 9,12.25"
            stroke="#5de0ff" strokeWidth="0.5" fill="none" strokeOpacity="0.2"
          />

          {/* Shoe silhouette — stylised side view */}
          {/* Sole */}
          <path
            d="M8 26 Q9 28 13 28.5 L28 28.5 Q30 28.5 30 27 Q30 25.5 28 25.5 L22 25.5"
            stroke="url(#fv-sole)" strokeWidth="1.8" fill="none" strokeLinecap="round"
            filter="url(#fv-glow)"
          />
          {/* Upper body */}
          <path
            d="M8 26 L9 22 Q10 18 13 16.5 L18 15.5 Q22 15 24 16 L27 18 Q29 19.5 29 21 L29 25.5"
            stroke="url(#fv-cyan-gold)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round"
            filter="url(#fv-glow)"
          />
          {/* Toe cap */}
          <path
            d="M22 25.5 Q20 24 19 22 Q20 19.5 22.5 19 Q25 18.5 26.5 20 Q28 21.5 27.5 23.5 L27 25.5"
            stroke="#5de0ff" strokeWidth="1.2" fill="none" strokeLinecap="round"
            strokeOpacity="0.7"
          />
          {/* Laces */}
          <line x1="14" y1="20" x2="21" y2="19.5" stroke="#5de0ff" strokeWidth="0.7" strokeOpacity="0.5" strokeLinecap="round"/>
          <line x1="13.5" y1="22" x2="21.5" y2="21.5" stroke="#5de0ff" strokeWidth="0.7" strokeOpacity="0.4" strokeLinecap="round"/>

          {/* AR scan line — horizontal sweep */}
          <line x1="5" y1="19" x2="33" y2="19"
            stroke="#5de0ff" strokeWidth="0.5" strokeOpacity="0.25" strokeDasharray="2 2"/>

          {/* Corner accent dots */}
          <circle cx="19" cy="2" r="1.2" fill="#5de0ff" filter="url(#fv-glow-strong)" opacity="0.9"/>
          <circle cx="33" cy="10.5" r="0.8" fill="#d4a843" opacity="0.7"/>
          <circle cx="5" cy="27.5" r="0.8" fill="#d4a843" opacity="0.7"/>
          <circle cx="19" cy="36" r="1.2" fill="#5de0ff" filter="url(#fv-glow-strong)" opacity="0.9"/>

          {/* Center eye / lens dot */}
          <circle cx="19" cy="19" r="1.8" fill="none" stroke="#5de0ff" strokeWidth="0.8" strokeOpacity="0.6"/>
          <circle cx="19" cy="19" r="0.7" fill="#5de0ff" filter="url(#fv-glow-strong)"/>
        </svg>

        {/* Rotating ring animation */}
        <div className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            border: "1px solid transparent",
            borderTopColor: "rgba(93,224,255,0.4)",
            borderRightColor: "rgba(212,168,67,0.2)",
            animation: "spin 8s linear infinite",
            borderRadius: "50%",
          }} />
      </div>

      {/* ── Wordmark ── */}
      <div className="flex flex-col leading-none">
        {/* Main wordmark */}
        <div className="flex items-baseline gap-0">
          <span style={{
            fontFamily:"'Bebas Neue', cursive",
            fontSize: "1.6rem",
            letterSpacing: "0.18em",
            color: "#e8f0ff",
            lineHeight: 1,
            textShadow: "0 0 20px rgba(93,224,255,0.15)",
            transition: "text-shadow 0.3s",
          }}
          className="group-hover:[text-shadow:0_0_25px_rgba(93,224,255,0.4)]">
            FOOT
          </span>
          <span style={{
            fontFamily:"'Bebas Neue', cursive",
            fontSize: "1.6rem",
            letterSpacing: "0.18em",
            background: "linear-gradient(135deg, #5de0ff 0%, #7ee8ff 40%, #d4a843 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            lineHeight: 1,
            filter: "drop-shadow(0 0 8px rgba(93,224,255,0.5))",
          }}>
            VIEW
          </span>
        </div>
        {/* Tagline */}
        <div className="flex items-center gap-1.5 mt-0.5">
          <div style={{ width:16, height:"1px", background:"linear-gradient(to right, #5de0ff, transparent)" }}/>
          <span style={{
            fontFamily:"'DM Mono', monospace",
            fontSize: "0.45rem",
            letterSpacing: "0.35em",
            color: "rgba(93,224,255,0.45)",
            textTransform: "uppercase",
          }}>
            AR · TRY-ON
          </span>
          <div style={{ width:16, height:"1px", background:"linear-gradient(to left, #d4a843, transparent)", opacity:0.6 }}/>
        </div>
      </div>
    </div>
  )
}

export default function Navbar({ onTryOn }) {
  const [scrolled,  setScrolled]  = useState(false)
  const [menuOpen,  setMenuOpen]  = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50)
    window.addEventListener("scroll", fn)
    return () => window.removeEventListener("scroll", fn)
  }, [])

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
      scrolled
        ? "py-3 bg-[#02040a]/85 backdrop-blur-2xl border-b border-[rgba(93,224,255,0.07)]"
        : "py-6"
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">

        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 group select-none">
          <FootViewLogo />
        </a>

        {/* Links */}
        <div className="hidden md:flex items-center gap-10">
          {["Shop", "Try-On", "Size Lab", "About"].map(item => (
            <a key={item} href="#"
              className="font-mono text-[11px] tracking-[0.2em] uppercase text-[var(--muted)]
                         hover:text-[var(--cyan)] transition-colors duration-200 relative group">
              {item}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-[var(--cyan)]
                               group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <button onClick={onTryOn}
            className="btn-primary hidden md:flex items-center gap-2.5 px-5 py-2.5 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] animate-pulse" />
            Live Try-On
          </button>
          <button
            className="md:hidden text-[var(--muted)] hover:text-white transition-colors"
            onClick={() => setMenuOpen(v => !v)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? "max-h-64" : "max-h-0"}`}>
        <div className="px-6 py-5 bg-[#060b14] border-t border-[rgba(93,224,255,0.07)] flex flex-col gap-4">
          {["Shop","Try-On","Size Lab","About"].map(item => (
            <a key={item} href="#"
              className="font-mono text-[11px] tracking-[0.2em] uppercase text-[var(--muted)] hover:text-[var(--cyan)] transition-colors">
              {item}
            </a>
          ))}
          <button onClick={onTryOn} className="btn-primary flex items-center justify-center gap-2 px-5 py-3 rounded mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] animate-pulse" />
            Live Try-On
          </button>
        </div>
      </div>
    </nav>
  )
}