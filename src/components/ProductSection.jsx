import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"
import { SHOES } from "../data/shoes"

/* ══════════════════════════════════════════
   QUICK-VIEW MODAL
══════════════════════════════════════════ */
function QuickView({ shoe, onClose, onTryOn, isSelected, onSelect }) {
  const [selSize, setSelSize] = useState(shoe.sizes?.[2] || "EU 42")

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}>

      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />

      {/* Modal box */}
      <motion.div
        className="relative z-10 w-full max-w-2xl rounded-2xl overflow-hidden"
        style={{ background:"linear-gradient(135deg,#0b1220,#06080f)", border:`1px solid ${shoe.accent}30` }}
        initial={{ opacity: 0, scale: 0.88, y: 30 }}
        animate={{ opacity: 1, scale: 1,    y: 0  }}
        exit={{    opacity: 0, scale: 0.88, y: 30 }}
        transition={{ duration: 0.35, ease: [.22,1,.36,1] }}>

        {/* Corner accents */}
        <div className="corner-accent tl" /><div className="corner-accent tr" />
        <div className="corner-accent bl" /><div className="corner-accent br" />

        {/* Glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background:`radial-gradient(ellipse 60% 50% at 70% 30%, ${shoe.accent}0a, transparent 70%)` }} />

        {/* Close */}
        <button onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full flex items-center justify-center
                     border border-white/10 text-white/40 hover:text-white hover:border-white/30 transition-all">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">

          {/* Left — shoe image */}
          <div className="relative flex items-center justify-center p-8 min-h-[260px]"
            style={{ background:`radial-gradient(circle at 50% 60%, ${shoe.bg?.[1] || "#111"}, transparent 70%)` }}>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-4 rounded-full blur-xl opacity-30"
              style={{ background: shoe.accent }} />
            <motion.img src={shoe.img} alt={shoe.name}
              className="w-full max-w-[220px] object-contain relative z-10"
              style={{ filter:`drop-shadow(0 20px 40px ${shoe.accent}40)` }}
              initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }} />
          </div>

          {/* Right — info */}
          <div className="p-7 flex flex-col">

            {/* Tag + code */}
            <div className="flex items-center gap-2 mb-3">
              <span className="font-mono text-[8px] px-2 py-1 rounded-sm tracking-[0.2em] uppercase"
                style={{ background:`${shoe.tagColor}18`, border:`1px solid ${shoe.tagColor}50`, color:shoe.tagColor }}>
                {shoe.tag}
              </span>
              <span className="font-mono text-[8px] text-white/25 tracking-widest">{shoe.code}</span>
            </div>

            {/* Name */}
            <h2 className="font-display text-3xl tracking-wider text-white mb-1 leading-none">{shoe.name}</h2>

            {/* Price */}
            <div className="flex items-baseline gap-2 mb-4">
              <span className="font-display text-2xl tracking-wider" style={{ color: shoe.accent }}>{shoe.price}</span>
              <span className="font-mono text-[9px] text-white/25 line-through">{shoe.original}</span>
            </div>

            {/* Description */}
            <p className="font-mono text-[10px] text-white/40 leading-relaxed mb-5 tracking-wide">{shoe.longDesc}</p>

            {/* Spec row */}
            <div className="grid grid-cols-3 gap-1 mb-5">
              {[shoe.stat1, shoe.stat2, shoe.stat3].map(([label, val]) => (
                <div key={label} className="rounded-lg px-2 py-2 text-center"
                  style={{ background:`${shoe.accent}08`, border:`1px solid ${shoe.accent}15` }}>
                  <div className="font-mono text-[7px] tracking-widest uppercase mb-0.5" style={{ color:`${shoe.accent}70` }}>{label}</div>
                  <div className="font-display text-base tracking-wider text-white">{val}</div>
                </div>
              ))}
            </div>

            {/* Size selector */}
            <div className="mb-5">
              <div className="font-mono text-[8px] tracking-[0.25em] uppercase text-white/30 mb-2">Select Size</div>
              <div className="flex flex-wrap gap-1.5">
                {(shoe.sizes || ["EU 40","EU 41","EU 42","EU 43","EU 44"]).map(sz => (
                  <button key={sz} onClick={() => setSelSize(sz)}
                    className="font-mono text-[9px] px-2.5 py-1.5 rounded transition-all duration-150"
                    style={{
                      background: selSize === sz ? shoe.accent : "rgba(255,255,255,0.04)",
                      color: selSize === sz ? "#02040a" : "rgba(255,255,255,0.4)",
                      border: `1px solid ${selSize === sz ? shoe.accent : "rgba(255,255,255,0.08)"}`,
                      fontWeight: selSize === sz ? "700" : "400",
                    }}>
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="flex gap-2 mt-auto">
              <button
                onClick={() => { onSelect(shoe); onTryOn(shoe); onClose() }}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-mono text-[10px] tracking-[0.15em] uppercase transition-all duration-200"
                style={{ background:`${shoe.accent}18`, border:`1px solid ${shoe.accent}60`, color: shoe.accent }}>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <circle cx="12" cy="10" r="3"/>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
                </svg>
                Try On Live
              </button>
              <button
                onClick={() => { onSelect(shoe); onClose() }}
                className="px-4 py-3 rounded-lg border font-mono text-[10px] tracking-widest uppercase transition-all duration-200"
                style={{
                  borderColor: isSelected ? shoe.accent : "rgba(255,255,255,0.1)",
                  color: isSelected ? shoe.accent : "rgba(255,255,255,0.4)",
                  background: isSelected ? `${shoe.accent}12` : "transparent",
                }}>
                {isSelected ? "✓ Selected" : "Select"}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ══════════════════════════════════════════
   PRODUCT CARD
══════════════════════════════════════════ */
function ProductCard({ p, onTryOn, onQuickView, isSelected, onSelect, index }) {
  const [hov, setHov] = useState(false)

  return (
    <motion.div
      initial={{ opacity:0, y:50 }}
      whileInView={{ opacity:1, y:0 }}
      viewport={{ once:true, margin:"-60px" }}
      transition={{ duration:.6, delay:index*.12, ease:[.22,1,.36,1] }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="card rounded-2xl group relative flex flex-col overflow-hidden cursor-pointer"
      onClick={() => onQuickView(p)}
      style={{ borderColor: isSelected ? `${p.accent}50` : undefined,
               boxShadow: isSelected ? `0 0 0 1px ${p.accent}20, 0 8px 40px ${p.accent}10` : undefined }}
    >
      <div className="absolute inset-0 rounded-2xl holo-shimmer pointer-events-none z-10" />
      <div className="corner-accent tl"/><div className="corner-accent tr"/>
      <div className="corner-accent bl"/><div className="corner-accent br"/>

      {/* Selected indicator */}
      {isSelected && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20">
          <span className="font-mono text-[7px] px-2 py-0.5 rounded-full tracking-[0.2em] uppercase"
            style={{ background:`${p.accent}25`, border:`1px solid ${p.accent}60`, color: p.accent }}>
            ● Selected for Try-On
          </span>
        </div>
      )}

      {/* Tag */}
      <div className="absolute top-4 left-4 z-20">
        <span className="font-mono text-[9px] px-2.5 py-1 rounded-sm font-medium tracking-[0.2em] uppercase"
          style={{ background:`${p.tagColor}18`, border:`1px solid ${p.tagColor}50`, color:p.tagColor }}>
          {p.tag}
        </span>
      </div>

      {/* Quick view hint */}
      <motion.div
        className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none rounded-2xl"
        animate={{ opacity: hov ? 1 : 0 }}
        transition={{ duration: 0.2 }}>
        <div className="bg-black/60 backdrop-blur px-4 py-2 rounded-full flex items-center gap-2 border border-white/10">
          <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
          <span className="font-mono text-[10px] text-white tracking-widest uppercase">Quick View</span>
        </div>
      </motion.div>

      {/* Shoe image */}
      <div className="relative h-52 flex items-center justify-center p-6">
        <div className="absolute inset-0"
          style={{background:`radial-gradient(ellipse at 50% 70%,${p.accent}08,transparent 65%)`}} />
        <motion.img src={p.img} alt={p.name}
          animate={{ y: hov ? -10 : 0, scale: hov ? 1.08 : 1, rotate: hov ? -2 : 0 }}
          transition={{ type:"spring", stiffness:180, damping:18 }}
          className="max-h-40 object-contain relative z-10"
          style={{ filter: hov
            ? `drop-shadow(0 24px 48px ${p.accent}30) drop-shadow(0 8px 16px rgba(0,0,0,0.6))`
            : "drop-shadow(0 10px 24px rgba(0,0,0,0.5))" }}
        />
      </div>

      <div className="h-px mx-6 bg-gradient-to-r from-transparent via-[rgba(93,224,255,0.12)] to-transparent" />

      <div className="px-6 py-5 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-display text-2xl tracking-wider text-white leading-none">{p.name}</h3>
          <div className="text-right ml-2">
            <div className="font-display text-xl leading-none" style={{ color: p.accent }}>{p.price}</div>
            <div className="font-mono text-[9px] text-[var(--muted)] line-through mt-0.5">{p.original}</div>
          </div>
        </div>

        <p className="font-mono text-[10px] text-[var(--muted)] tracking-wide mb-4 leading-relaxed">{p.desc}</p>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {p.badges.map(b => (
            <span key={b} className="font-mono text-[8px] px-2 py-0.5 rounded-sm tracking-[0.2em] uppercase
                                     bg-[rgba(93,224,255,0.05)] border border-[rgba(93,224,255,0.15)] text-[var(--cyan)]">
              {b}
            </span>
          ))}
        </div>

        <div className="flex gap-2 mt-auto" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => { onSelect(p); onTryOn(p) }}
            className="btn-primary flex-1 py-3 rounded flex items-center justify-center gap-2">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="10" r="3"/>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
            </svg>
            Try On
          </button>
          <button
            onClick={() => { onSelect(p) }}
            className="w-11 h-11 rounded flex items-center justify-center transition-all duration-200"
            style={{
              border: `1px solid ${isSelected ? p.accent + "60" : "rgba(148,163,210,0.12)"}`,
              color: isSelected ? p.accent : "var(--muted)",
              background: isSelected ? `${p.accent}12` : "transparent",
            }}>
            {isSelected
              ? <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/></svg>
            }
          </button>
        </div>
      </div>
    </motion.div>
  )
}

/* ══════════════════════════════════════════
   PRODUCT SECTION
══════════════════════════════════════════ */
export default function ProductSection({ onTryOn, selectedShoe, onSelectShoe }) {
  const [quickView, setQuickView] = useState(null)

  return (
    <section id="products" className="relative py-32 px-6 z-10">
      <div className="absolute inset-0 pointer-events-none"
        style={{background:"radial-gradient(ellipse 80% 60% at 50% 50%, rgba(93,224,255,0.02) 0%, transparent 70%)"}} />

      <div className="max-w-7xl mx-auto relative">

        {/* Header */}
        <motion.div initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}}
          className="flex items-center gap-3 mb-5">
          <div className="w-10 h-px bg-gradient-to-r from-[var(--cyan)] to-transparent" />
          <span className="font-mono text-[10px] text-[var(--cyan)] tracking-[0.35em] uppercase">Collection 2025</span>
        </motion.div>

        <motion.h2 initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}}
          viewport={{once:true}} transition={{duration:.6}}
          className="font-display text-[clamp(44px,8vw,88px)] text-white tracking-wider leading-none mb-1">
          FEATURED
        </motion.h2>
        <motion.h2 initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}}
          viewport={{once:true}} transition={{duration:.6,delay:.08}}
          className="font-display text-[clamp(44px,8vw,88px)] tracking-wider leading-none mb-4"
          style={{WebkitTextStroke:"1px rgba(93,224,255,0.45)", color:"transparent"}}>
          SNEAKERS
        </motion.h2>

        {/* Selected shoe indicator */}
        {selectedShoe && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}}
            className="flex items-center gap-2 mb-10">
            <span className="font-mono text-[9px] text-[var(--muted)] tracking-widest uppercase">Try-On ready:</span>
            <span className="font-mono text-[9px] tracking-widest uppercase font-bold" style={{color: selectedShoe.accent}}>
              {selectedShoe.name}
            </span>
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{background: selectedShoe.accent}} />
          </motion.div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SHOES.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i}
              onTryOn={onTryOn}
              onQuickView={setQuickView}
              isSelected={selectedShoe?.id === p.id}
              onSelect={onSelectShoe}
            />
          ))}
        </div>

        {/* AR Banner */}
        <motion.div
          initial={{opacity:0,y:40}} whileInView={{opacity:1,y:0}}
          viewport={{once:true}} transition={{duration:.7,delay:.15}}
          className="mt-20 relative rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#060b14] via-[#0b1525] to-[#060b14]" />
          <div className="absolute inset-0" style={{background:"radial-gradient(ellipse 60% 100% at 20% 50%, rgba(93,224,255,0.07) 0%, transparent 60%)"}} />
          <div className="absolute inset-0" style={{background:"radial-gradient(ellipse 40% 80% at 85% 50%, rgba(212,168,67,0.06) 0%, transparent 60%)"}} />
          <div className="absolute inset-0 opacity-40" style={{backgroundImage:"linear-gradient(rgba(93,224,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(93,224,255,0.04) 1px,transparent 1px)",backgroundSize:"40px 40px"}} />
          <div className="corner-accent tl"/><div className="corner-accent tr"/>
          <div className="corner-accent bl"/><div className="corner-accent br"/>
          <div className="absolute inset-0 overflow-hidden pointer-events-none"><div className="scan-line" /></div>

          <div className="relative z-10 p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-10">
            <div>
              <div className="font-mono text-[9px] text-[var(--cyan)] tracking-[0.4em] uppercase mb-4 flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-[var(--cyan)] animate-pulse" />
                Powered by MediaPipe AI
              </div>
              <h3 className="font-display text-[clamp(32px,6vw,64px)] text-white tracking-wider leading-none mb-4">
                SEE THEM ON<br/>
                <span style={{WebkitTextStroke:"1px rgba(93,224,255,0.6)",color:"transparent"}}>YOUR FEET</span>
              </h3>
              <div className="flex flex-wrap gap-4 font-mono text-[10px] text-[var(--muted)] tracking-widest uppercase">
                {["Zero install","Browser-native","Any shoe","< 50ms lag"].map(f => (
                  <span key={f} className="flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-[var(--gold)]" />{f}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-center gap-4 flex-shrink-0">
              <div className="relative w-20 h-20 mb-2">
                <div className="absolute inset-0 rounded-full border border-[rgba(93,224,255,0.2)] animate-ping" style={{animationDuration:"2s"}} />
                <div className="absolute inset-2 rounded-full border border-[rgba(93,224,255,0.15)] animate-ping" style={{animationDuration:"2.5s",animationDelay:".3s"}} />
                <div className="absolute inset-0 rounded-full border border-[rgba(93,224,255,0.4)]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-7 h-7 text-[var(--cyan)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                    <circle cx="12" cy="10" r="3"/>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
                  </svg>
                </div>
              </div>
              <button onClick={() => onTryOn(selectedShoe)}
                className="btn-gold px-12 py-4 rounded text-xs whitespace-nowrap flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#02040a] animate-ping" style={{animationDuration:"1.5s"}} />
                Open Camera
              </button>
              {selectedShoe && (
                <p className="font-mono text-[8px] tracking-widest uppercase text-center" style={{color:`${selectedShoe.accent}80`}}>
                  {selectedShoe.name} selected
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick-view modal */}
      <AnimatePresence>
        {quickView && (
          <QuickView
            shoe={quickView}
            onClose={() => setQuickView(null)}
            onTryOn={onTryOn}
            isSelected={selectedShoe?.id === quickView.id}
            onSelect={onSelectShoe}
          />
        )}
      </AnimatePresence>
    </section>
  )
}