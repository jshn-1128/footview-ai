import { useState } from "react"
import Navbar         from "./components/Navbar"
import Hero           from "./components/Hero"
import ProductSection from "./components/ProductSection"
import AISizeLab      from "./components/AISizeLab"
import TryOn          from "./pages/TryOn"
import { SHOES }      from "./data/shoes"

function LoadingScreen({ shoe }) {
  return (
    <div className="fixed inset-0 z-[100] bg-[#02040a] flex items-center justify-center">
      <div className="absolute inset-0 pointer-events-none"
        style={{backgroundImage:"linear-gradient(rgba(93,224,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(93,224,255,0.04) 1px,transparent 1px)",backgroundSize:"50px 50px"}} />
      <div className="text-center relative z-10 px-6">
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border border-[rgba(93,224,255,0.15)]" />
          <div className="absolute inset-0 rounded-full border-t-2 border-[var(--cyan)] animate-spin" />
          <div className="absolute inset-3 rounded-full border border-[rgba(212,168,67,0.1)]" />
          <div className="absolute inset-3 rounded-full border-b-2 border-[var(--gold)] animate-spin"
            style={{animationDuration:"1.8s",animationDirection:"reverse"}} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[var(--cyan)] shadow-[0_0_8px_var(--cyan)]" />
          </div>
        </div>
        <div className="font-display text-3xl tracking-[0.35em] text-[var(--cyan)] mb-1">FOOTVIEW</div>
        {shoe && (
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase mb-2" style={{color: shoe.accent}}>
            Loading {shoe.name}
          </div>
        )}
        <div className="font-mono text-[10px] tracking-[0.25em] text-[var(--muted)] mb-8 uppercase">Initializing AI Systems</div>
        <div className="space-y-2.5 font-mono text-[9px] tracking-[0.2em] uppercase text-left inline-block">
          {[
            ["Loading MediaPipe model",     true ],
            ["Calibrating pose estimation", true ],
            ["Starting camera feed",        true ],
            ["AI tracking ready",           false],
          ].map(([label, done], i) => (
            <div key={i} className="flex items-center gap-3" style={{opacity: done ? 0.5 : 1}}>
              {done
                ? <span className="text-[var(--cyan)]">✓</span>
                : <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] animate-pulse" />
              }
              <span className={done ? "text-[var(--muted)]" : "text-white"}>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="scan-line" />
      </div>
    </div>
  )
}

function Footer() {
  const socials = [
    {
      label: "Email",
      handle: "footviewai@gmail.com",
      href: "mailto:footviewai@gmail.com",
      accent: "#5de0ff",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
          <rect x="2" y="4" width="20" height="16" rx="2"/>
          <path d="M2 7l10 7 10-7"/>
        </svg>
      ),
    },
    {
      label: "Instagram",
      handle: "@footview.ai",
      href: "https://instagram.com/footview.ai",
      accent: "#e1306c",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
          <rect x="2" y="2" width="20" height="20" rx="5"/>
          <circle cx="12" cy="12" r="4"/>
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/>
        </svg>
      ),
    },
    {
      label: "LinkedIn",
      handle: "FootView AI",
      href: "https://linkedin.com/company/footview-ai",
      accent: "#0a66c2",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/>
          <circle cx="4" cy="4" r="2"/>
        </svg>
      ),
    },
    {
      label: "Phone",
      handle: "+91 98765 43210",
      href: "tel:+919876543210",
      accent: "#d4a843",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.68A2 2 0 012 .99h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
        </svg>
      ),
    },
  ]

  return (
    <footer id="contact" className="relative z-10 overflow-hidden" style={{ background:"linear-gradient(180deg,#02040a 0%,#060d1a 100%)" }}>

      {/* Grid bg */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage:"linear-gradient(rgba(93,224,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(93,224,255,0.03) 1px,transparent 1px)",
        backgroundSize:"60px 60px"
      }}/>

      {/* Top glow line */}
      <div className="absolute top-0 inset-x-0 h-px" style={{
        background:"linear-gradient(to right,transparent,rgba(93,224,255,0.4),rgba(212,168,67,0.3),transparent)"
      }}/>

      {/* Radial glow bottom-center */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none" style={{
        background:"radial-gradient(ellipse at center bottom,rgba(93,224,255,0.06) 0%,transparent 70%)"
      }}/>

      <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-10">

        {/* ── CONTACT HEADLINE ── */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="h-px w-12" style={{background:"linear-gradient(to right,transparent,rgba(93,224,255,0.5))"}}/>
            <span className="font-mono text-[9px] tracking-[0.4em] uppercase text-[var(--cyan)] opacity-70">Get In Touch</span>
            <div className="h-px w-12" style={{background:"linear-gradient(to left,transparent,rgba(93,224,255,0.5))"}}/>
          </div>
          <h2 className="font-display text-5xl md:text-6xl tracking-[0.1em] mb-4">
            CONTACT <span style={{
              background:"linear-gradient(135deg,#5de0ff,#d4a843)",
              WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text"
            }}>US</span>
          </h2>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[var(--muted)] max-w-md mx-auto">
            Built with passion to innovate · We'd love to hear from you
          </p>
        </div>

        {/* ── SOCIAL CARDS ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer"
              className="group relative rounded-2xl p-5 flex flex-col items-center gap-3 transition-all duration-300 cursor-pointer"
              style={{
                background:"rgba(255,255,255,0.02)",
                border:`1px solid rgba(255,255,255,0.07)`,
                backdropFilter:"blur(12px)",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = `rgba(${s.accent === "#5de0ff" ? "93,224,255" : s.accent === "#e1306c" ? "225,48,108" : s.accent === "#0a66c2" ? "10,102,194" : "212,168,67"},0.07)`
                e.currentTarget.style.border = `1px solid ${s.accent}50`
                e.currentTarget.style.boxShadow = `0 0 30px ${s.accent}15, 0 8px 32px rgba(0,0,0,0.3)`
                e.currentTarget.style.transform = "translateY(-4px)"
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "rgba(255,255,255,0.02)"
                e.currentTarget.style.border = "1px solid rgba(255,255,255,0.07)"
                e.currentTarget.style.boxShadow = "none"
                e.currentTarget.style.transform = "translateY(0)"
              }}>

              {/* Corner accents */}
              <div className="absolute top-2 left-2 w-3 h-3 pointer-events-none" style={{
                borderTop:`1px solid ${s.accent}60`, borderLeft:`1px solid ${s.accent}60`
              }}/>
              <div className="absolute bottom-2 right-2 w-3 h-3 pointer-events-none" style={{
                borderBottom:`1px solid ${s.accent}60`, borderRight:`1px solid ${s.accent}60`
              }}/>

              {/* Icon */}
              <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300"
                style={{ background:`${s.accent}15`, color: s.accent, border:`1px solid ${s.accent}25` }}>
                {s.icon}
              </div>

              {/* Label */}
              <span className="font-mono text-[8px] tracking-[0.3em] uppercase"
                style={{ color:`${s.accent}80` }}>
                {s.label}
              </span>

              {/* Handle */}
              <span className="font-mono text-[11px] text-white/80 text-center leading-tight break-all">
                {s.handle}
              </span>

              {/* Arrow */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{ color: s.accent }}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3 h-3">
                  <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </a>
          ))}
        </div>

        {/* ── DIVIDER ── */}
        <div className="h-px mb-10" style={{
          background:"linear-gradient(to right,transparent,rgba(93,224,255,0.08),rgba(212,168,67,0.06),transparent)"
        }}/>

        {/* ── BOTTOM BAR ── */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative w-7 h-7">
              <div className="absolute inset-0 border border-[rgba(93,224,255,0.4)] rotate-45 rounded-sm"/>
              <div className="absolute inset-1.5 border border-[rgba(212,168,67,0.3)] rotate-45 rounded-sm"/>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] shadow-[0_0_6px_var(--cyan)]"/>
              </div>
            </div>
            <span className="font-display text-xl tracking-[0.15em]">
              FOOT<span className="text-[var(--cyan)]">VIEW</span>
            </span>
            <span className="font-mono text-[8px] tracking-[0.3em] uppercase text-[var(--muted)] opacity-40 hidden md:block">
              AI · AR Try-On
            </span>
          </div>

          {/* Nav links */}
          <div className="flex items-center gap-6">
            {["Shop","Try-On","Size Lab","About"].map(l => (
              <a key={l} href="#"
                className="font-mono text-[9px] tracking-[0.2em] uppercase text-[var(--muted)] hover:text-[var(--cyan)] transition-colors duration-200">
                {l}
              </a>
            ))}
          </div>

          {/* Copyright */}
          <p className="font-mono text-[8px] tracking-[0.15em] uppercase text-center"
            style={{ color:"rgba(148,163,210,0.25)" }}>
            © 2026 FootView AI · All rights reserved
          </p>
        </div>

        {/* ── HACKATHON BADGE ── */}
        <div className="flex justify-center mt-10">
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full"
            style={{
              background:"rgba(212,168,67,0.06)",
              border:"1px solid rgba(212,168,67,0.2)",
            }}>
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] animate-pulse"/>
            <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--gold)] opacity-70">
              Built at Hackathon 2026 · Powered by MediaPipe + React
            </span>
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] animate-pulse"/>
          </div>
        </div>

      </div>
    </footer>
  )
}

export default function App() {
  const [showTryOn,     setShowTryOn]     = useState(false)
  const [loading,       setLoading]       = useState(false)
  const [selectedShoe,  setSelectedShoe]  = useState(SHOES[0])  // ← global selected shoe

  // Open TryOn with whatever shoe is currently selected
  const startTryOn = (shoe) => {
    if (shoe) setSelectedShoe(shoe)
    setLoading(true)
    setTimeout(() => { setLoading(false); setShowTryOn(true) }, 2000)
  }

  return (
    <div className="bg-[#02040a] text-white" style={{minHeight:"100vh"}}>
      <Navbar onTryOn={() => startTryOn(selectedShoe)} />

      {/* Hero — knows which shoe is selected, can change it */}
      <Hero
        openTryOn={startTryOn}
        selectedShoe={selectedShoe}
        onSelectShoe={setSelectedShoe}
      />

      {/* Products — each card can select + open TryOn */}
      <ProductSection
        onTryOn={startTryOn}
        selectedShoe={selectedShoe}
        onSelectShoe={setSelectedShoe}
      />

      <AISizeLab onTryOn={() => startTryOn(selectedShoe)} />
      <Footer />

      {loading   && <LoadingScreen shoe={selectedShoe} />}
      {showTryOn && (
        <TryOn
          closeTryOn={() => setShowTryOn(false)}
          initialShoe={selectedShoe}
        />
      )}
    </div>
  )
}