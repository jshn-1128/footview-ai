import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion"
import { useState, useEffect, useRef, useCallback } from "react"
import { SHOES } from "../data/shoes"


/* ── Magnetic cursor hook ── */
function useMagnetic(strength = 0.4) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 20 })
  const sy = useSpring(y, { stiffness: 200, damping: 20 })

  const onMove = useCallback((e) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect()
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2
    x.set((e.clientX - cx) * strength)
    y.set((e.clientY - cy) * strength)
  }, [strength, x, y])

  const onLeave = useCallback(() => { x.set(0); y.set(0) }, [x, y])

  return { ref, sx, sy, onMove, onLeave }
}

/* ── Parallax shoe on mouse ── */
function useParallax() {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 80, damping: 25 })
  const sry = useSpring(ry, { stiffness: 80, damping: 25 })
  const rotateX = useTransform(srx, [-1, 1], [6, -6])
  const rotateY = useTransform(sry, [-1, 1], [-8, 8])

  const onMove = useCallback((e) => {
    const nx = (e.clientX / window.innerWidth  - 0.5) * 2
    const ny = (e.clientY / window.innerHeight - 0.5) * 2
    rx.set(ny); ry.set(nx)
  }, [rx, ry])

  useEffect(() => {
    window.addEventListener("mousemove", onMove)
    return () => window.removeEventListener("mousemove", onMove)
  }, [onMove])

  return { rotateX, rotateY }
}

/* ── Animated number ── */
function Ticker({ value }) {
  return (
    <AnimatePresence mode="wait">
      <motion.span key={value}
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0,  opacity: 1 }}
        exit={{    y: -16, opacity: 0 }}
        transition={{ duration: 0.3, ease: [.22,1,.36,1] }}
        className="inline-block">
        {value}
      </motion.span>
    </AnimatePresence>
  )
}

export default function Hero({ openTryOn, selectedShoe, onSelectShoe }) {
  // Sync local active index with parent selectedShoe
  const [loaded, setLoaded]   = useState(false)
  const active = SHOES.findIndex(s => s.id === (selectedShoe?.id || SHOES[0].id))
  const safeActive = active === -1 ? 0 : active
  const shoe = SHOES[safeActive]

  const setActive = (indexOrFn) => {
    const newIdx = typeof indexOrFn === "function" ? indexOrFn(safeActive) : indexOrFn
    const bounded = (newIdx + SHOES.length) % SHOES.length
    onSelectShoe && onSelectShoe(SHOES[bounded])
  }
  const { rotateX, rotateY } = useParallax()
  const mag = useMagnetic(0.35)

  useEffect(() => { setTimeout(() => setLoaded(true), 100) }, [])

  // Auto-advance — safeActiveRef always holds latest index so interval never goes stale
  const safeActiveRef = useRef(safeActive)
  useEffect(() => { safeActiveRef.current = safeActive }, [safeActive])

  const onSelectRef = useRef(onSelectShoe)
  useEffect(() => { onSelectRef.current = onSelectShoe }, [onSelectShoe])

  useEffect(() => {
    const t = setInterval(() => {
      const next = (safeActiveRef.current + 1) % SHOES.length
      onSelectRef.current && onSelectRef.current(SHOES[next])
    }, 4000)
    return () => clearInterval(t)
  }, [])

  return (
    <section className="relative min-h-screen bg-[#02040a] pt-20 flex flex-col" style={{overflowX:"hidden"}}>

      {/* ══ LAYER 0 — Deep space background ══ */}
      <div className="absolute inset-0 z-0">
        {/* Noise grain */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize:"256px" }} />

        {/* Ambient glow shifts with active shoe */}
        <AnimatePresence>
          <motion.div key={`amb-${active}`}
            className="absolute inset-0"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            style={{ background: `radial-gradient(ellipse 60% 60% at 65% 40%, ${shoe.accent}0d 0%, transparent 70%)` }}
          />
        </AnimatePresence>

        {/* Static thin grid */}
        <div className="absolute inset-0 opacity-[0.035]"
          style={{ backgroundImage:"linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize:"80px 80px" }} />

        {/* Scan line */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="scan-line" />
        </div>
      </div>

      {/* ══ LAYER 1 — Left editorial column ══ */}
      <div className="absolute left-0 top-0 bottom-0 w-px z-20"
        style={{ background: `linear-gradient(to bottom, transparent, ${shoe.accent}40 30%, ${shoe.accent}40 70%, transparent)` }} />

      {/* Vertical label left */}
      <div className="absolute left-5 top-1/2 -translate-y-1/2 z-20 hidden lg:flex flex-col items-center gap-3">
        <div className="w-px h-16" style={{ background: `linear-gradient(to bottom, transparent, ${shoe.accent})` }} />
        <span className="font-mono text-[8px] tracking-[0.4em] uppercase text-[var(--muted)]"
          style={{ writingMode:"vertical-rl", transform:"rotate(180deg)" }}>
          FootView AI — 2025
        </span>
        <div className="w-px h-16" style={{ background: `linear-gradient(to top, transparent, ${shoe.accent})` }} />
      </div>

      {/* ══ MAIN CONTENT AREA ══ */}
      <div className="relative z-10 flex-1 flex flex-col lg:flex-row max-w-[1400px] mx-auto w-full px-8 lg:px-16">

        {/* ── LEFT TEXT PANEL ── */}
        <div className="flex flex-col justify-center lg:w-[38%] pt-12 lg:pt-0 pb-8 lg:pb-0">

          {/* Index + code */}
          <motion.div
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: loaded ? 1 : 0, x: loaded ? 0 : -20 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center gap-3 mb-8">
            <div className="flex items-center justify-center w-7 h-7 rounded border font-mono text-[10px] font-bold"
              style={{ borderColor:`${shoe.accent}50`, color: shoe.accent, background:`${shoe.accent}0d` }}>
              0{active + 1}
            </div>
            <div className="h-px w-8" style={{ background: shoe.accent }} />
            <span className="font-mono text-[9px] tracking-[0.3em] text-[var(--muted)] uppercase">{shoe.code}</span>
          </motion.div>

          {/* Giant name — split per letter with stagger */}
          <div className="overflow-hidden mb-2">
            <AnimatePresence mode="wait">
              <motion.div key={`nm-${active}`} className="flex flex-wrap gap-x-3">
                {shoe.name.split(" ").map((word, wi) => (
                  <div key={wi} className="overflow-hidden">
                    <motion.span
                      initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: -80 }}
                      transition={{ duration: 0.55, delay: wi * 0.08, ease: [.22,1,.36,1] }}
                      className="font-display block text-[clamp(42px,7.5vw,88px)] leading-none tracking-wider text-white">
                      {word}
                    </motion.span>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Accent line under name */}
          <AnimatePresence mode="wait">
            <motion.div key={`line-${active}`}
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0 }}
              transition={{ duration: 0.5, ease: [.22,1,.36,1] }}
              className="h-[2px] w-32 mb-8 origin-left"
              style={{ background: `linear-gradient(to right, ${shoe.accent}, transparent)` }} />
          </AnimatePresence>

          {/* Spec grid */}
          <AnimatePresence mode="wait">
            <motion.div key={`specs-${active}`}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="grid grid-cols-3 gap-0 mb-10 border border-[rgba(255,255,255,0.05)] rounded-lg overflow-hidden">
              {[shoe.stat1, shoe.stat2, shoe.stat3].map(([label, val], i) => (
                <div key={i} className="px-4 py-3 border-r last:border-r-0 border-[rgba(255,255,255,0.05)]"
                  style={{ background: `${shoe.accent}06` }}>
                  <div className="font-mono text-[8px] tracking-[0.25em] uppercase mb-1.5" style={{ color:`${shoe.accent}80` }}>{label}</div>
                  <div className="font-display text-xl tracking-wider text-white"><Ticker value={val} /></div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-8">
            <AnimatePresence mode="wait">
              <motion.span key={`p-${active}`}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="font-display text-5xl tracking-wider"
                style={{ color: shoe.accent }}>
                {shoe.price}
              </motion.span>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.span key={`tag-${active}`}
                initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className="font-mono text-[8px] px-2 py-1 rounded-sm tracking-[0.2em] uppercase"
                style={{ background:`${shoe.accent}18`, border:`1px solid ${shoe.accent}40`, color: shoe.accent }}>
                {shoe.tag}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: loaded ? 1 : 0, y: loaded ? 0 : 16 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex gap-3 mb-10">

            {/* Magnetic Try-On button */}
            <motion.button
              ref={mag.ref}
              onMouseMove={mag.onMove}
              onMouseLeave={mag.onLeave}
              onClick={() => openTryOn(shoe)}
              className="relative overflow-hidden flex items-center gap-2.5 px-8 py-4 rounded-lg font-mono text-[10px] tracking-[0.15em] uppercase font-medium"
              style={{ background:`linear-gradient(135deg, ${shoe.accent}22, ${shoe.accent}0d)`, border:`1px solid ${shoe.accent}60`, color: shoe.accent, x: mag.sx, y: mag.sy }}
              whileTap={{ scale: 0.97 }}>
              {/* Shine sweep */}
              <motion.div className="absolute inset-0 pointer-events-none"
                style={{ background:`linear-gradient(105deg, transparent 30%, ${shoe.accent}18 50%, transparent 70%)`, backgroundSize:"200% 100%" }}
                animate={{ backgroundPosition:["200% center","−200% center"] }}
                transition={{ duration: 2.5, repeat: Infinity, ease:"linear" }} />
              <svg className="w-3.5 h-3.5 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <circle cx="12" cy="10" r="3"/>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
              </svg>
              <span className="relative z-10">Try On Live</span>
            </motion.button>

            <a href="#products"
              className="flex items-center gap-2 px-6 py-4 rounded-lg border border-[rgba(255,255,255,0.07)]
                         font-mono text-[10px] tracking-[0.15em] uppercase text-[var(--muted)]
                         hover:border-[rgba(255,255,255,0.15)] hover:text-white transition-all duration-300">
              Explore
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
              </svg>
            </a>
          </motion.div>

          {/* Shoe selector — horizontal pill strip */}
          <div className="flex gap-2">
            {SHOES.map((s, i) => (
              <button key={i} onClick={() => setActive(i)}
                className="group relative flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300"
                style={{
                  background: i === active ? `${s.accent}12` : "transparent",
                  border: `1px solid ${i === active ? s.accent + "50" : "rgba(255,255,255,0.06)"}`,
                }}>
                <div className="w-2 h-2 rounded-full transition-all duration-300"
                  style={{ background: s.accent, boxShadow: i === active ? `0 0 8px ${s.accent}` : "none",
                           opacity: i === active ? 1 : 0.35 }} />
                <span className="font-mono text-[8px] tracking-widest uppercase transition-colors duration-300"
                  style={{ color: i === active ? s.accent : "rgba(148,163,210,0.4)" }}>
                  {s.code}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── CENTER SHOE STAGE ── */}
        <div className="flex-1 flex items-center justify-center relative lg:px-8 min-h-[45vw] lg:min-h-0">

          {/* Circular ring track behind shoe */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <AnimatePresence>
              <motion.div key={`ring-${active}`}
                className="absolute rounded-full border"
                style={{ width:"62%", paddingTop:"62%", borderColor:`${shoe.accent}12`, boxShadow:`0 0 60px ${shoe.accent}08` }}
                initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }} />
            </AnimatePresence>
            <AnimatePresence>
              <motion.div key={`ring2-${active}`}
                className="absolute rounded-full border"
                style={{ width:"44%", paddingTop:"44%", borderColor:`${shoe.accent}08` }}
                initial={{ scale: 1.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
              />
            </AnimatePresence>

            {/* Cross-hair ticks */}
            {[0,90,180,270].map(deg => (
              <motion.div key={deg}
                className="absolute w-2 h-px"
                animate={{ rotate: deg, x: "calc(-50% + 0px)" }}
                style={{
                  background: `${shoe.accent}40`,
                  transformOrigin:"center",
                  left:"50%", top:"50%",
                  marginLeft: deg === 0 ? "calc(31% - 4px)" : deg === 180 ? "calc(-31% - 4px)" : 0,
                  marginTop:  deg === 90 ? "calc(31% - 0.5px)" : deg === 270 ? "calc(-31% - 0.5px)" : 0,
                }} />
            ))}
          </div>

          {/* Floor shadow ellipse */}
          <div className="absolute bottom-[14%] left-1/2 -translate-x-1/2 pointer-events-none"
            style={{ width:"55%", height:20, borderRadius:"50%", background: shoe.accent,
                     opacity:0.12, filter:"blur(18px)" }} />

          {/* THE SHOE — with 3D parallax */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`shoe-${active}`}
              className="relative z-10 w-full max-w-[500px] lg:max-w-[580px]"
              style={{ transformStyle:"preserve-3d", rotateX, rotateY }}
              initial={{ opacity: 0, scale: 0.82, rotate: 12, x: 80 }}
              animate={{ opacity: 1, scale: 1,    rotate: -4, x: 0  }}
              exit={{    opacity: 0, scale: 0.82, rotate: 12, x: -80 }}
              transition={{ duration: 0.65, ease: [.22,1,.36,1] }}>
              <img src={shoe.img} alt={shoe.name} className="w-full object-contain"
                style={{ filter:`drop-shadow(0 40px 80px ${shoe.accent}30) drop-shadow(0 12px 32px rgba(0,0,0,0.9))` }} />
            </motion.div>
          </AnimatePresence>

          {/* Floating data badge — top left of shoe */}
          <AnimatePresence>
            <motion.div key={`badge-${active}`}
              className="absolute top-[18%] left-[8%] z-20 hidden md:block"
              initial={{ opacity:0, scale:0.8, y:-8 }}
              animate={{ opacity:1, scale:1, y:0 }}
              exit={{ opacity:0, scale:0.8 }}
              transition={{ duration:0.4, delay:0.35 }}>
              <div className="relative card rounded-xl px-4 py-3 min-w-[100px]"
                style={{ borderColor:`${shoe.accent}25`, background:`rgba(2,4,10,0.85)` }}>
                <div className="corner-accent tl" style={{ "--tw-border-opacity":1 }} />
                <div className="corner-accent br" />
                <div className="font-mono text-[7px] tracking-[0.3em] uppercase mb-1.5"
                  style={{ color:`${shoe.accent}80` }}>AR Ready</div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: shoe.accent }} />
                  <span className="font-mono text-[9px] text-white tracking-wider">Live Tracking</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Floating data badge — bottom right */}
          <AnimatePresence>
            <motion.div key={`badge2-${active}`}
              className="absolute bottom-[20%] right-[6%] z-20 hidden md:block"
              initial={{ opacity:0, scale:0.8, y:8 }}
              animate={{ opacity:1, scale:1, y:0 }}
              exit={{ opacity:0, scale:0.8 }}
              transition={{ duration:0.4, delay:0.45 }}>
              <div className="card rounded-xl px-4 py-3"
                style={{ borderColor:`${shoe.accent}25`, background:`rgba(2,4,10,0.85)` }}>
                <div className="font-mono text-[7px] tracking-[0.3em] uppercase mb-1"
                  style={{ color:`${shoe.accent}80` }}>Size</div>
                <div className="font-display text-2xl tracking-wider" style={{ color: shoe.accent }}>
                  EU 42
                </div>
                <div className="font-mono text-[8px] text-[var(--muted)] tracking-wider mt-0.5">US 9 · UK 8</div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── RIGHT PANEL — large ghost number + progress ── */}
        <div className="hidden xl:flex flex-col items-end justify-between py-16 w-[80px]">

          {/* Progress bar vertical */}
          <div className="flex flex-col items-center gap-2">
            {SHOES.map((s, i) => (
              <button key={i} onClick={() => setActive(i)}
                className="relative transition-all duration-300 rounded-full overflow-hidden"
                style={{ width: 3, height: i === active ? 56 : 20,
                         background: i === active ? s.accent : "rgba(255,255,255,0.1)",
                         boxShadow: i === active ? `0 0 10px ${s.accent}` : "none" }}>
                {i === active && (
                  <motion.div className="absolute inset-0 rounded-full"
                    style={{ background: `linear-gradient(to bottom, white, ${s.accent})` }}
                    animate={{ y: ["-100%","100%"] }}
                    transition={{ duration: 5, repeat: Infinity, ease:"linear" }} />
                )}
              </button>
            ))}
          </div>

          {/* Giant ghost index */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div key={`idx-${active}`}
                initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-20 }}
                transition={{ duration:0.4 }}
                className="font-display leading-none text-right select-none"
                style={{ fontSize:96, color:"transparent", WebkitTextStroke:`1px ${shoe.accent}20`, letterSpacing:"0.05em" }}>
                0{active + 1}
              </motion.div>
            </AnimatePresence>
            <div className="font-mono text-[8px] text-right tracking-[0.3em] uppercase text-[var(--muted)] mt-1">
              of 0{SHOES.length}
            </div>
          </div>
        </div>
      </div>

      {/* ══ BOTTOM STATUS BAR ══ */}
      <div className="relative z-20 mt-auto border-t border-[rgba(255,255,255,0.04)]">
        <div className="max-w-[1400px] mx-auto px-8 lg:px-16 py-4 flex items-center justify-between">

          {/* Left — live indicator */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: shoe.accent }} />
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-[var(--muted)]">AI Tracking Active</span>
            </div>
            <div className="hidden md:block w-px h-3 bg-[rgba(255,255,255,0.1)]" />
            <span className="hidden md:block font-mono text-[9px] tracking-[0.2em] uppercase text-[var(--muted)]">
              MediaPipe v0.10
            </span>
          </div>

          {/* Center — shoe name ticker */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="w-px h-3 bg-[rgba(255,255,255,0.1)]" />
            <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color:`${shoe.accent}80` }}>
              <Ticker value={shoe.name} />
            </span>
            <div className="w-px h-3 bg-[rgba(255,255,255,0.1)]" />
          </div>

          {/* Right — navigation arrows */}
          <div className="flex items-center gap-2">
            <button onClick={() => setActive(a => (a - 1 + SHOES.length) % SHOES.length)}
              className="w-8 h-8 rounded border border-[rgba(255,255,255,0.08)] flex items-center justify-center
                         text-[var(--muted)] hover:border-[rgba(255,255,255,0.2)] hover:text-white transition-all">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5"/>
              </svg>
            </button>
            <span className="font-mono text-[9px] text-[var(--muted)] w-8 text-center">
              0{active+1}/0{SHOES.length}
            </span>
            <button onClick={() => setActive(a => (a + 1) % SHOES.length)}
              className="w-8 h-8 rounded border border-[rgba(255,255,255,0.08)] flex items-center justify-center
                         text-[var(--muted)] hover:border-[rgba(255,255,255,0.2)] hover:text-white transition-all">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

    </section>
  )
}