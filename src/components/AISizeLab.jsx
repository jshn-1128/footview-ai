import { motion } from "framer-motion"

const steps = [
  { n:"01", title:"Point Camera",  desc:"Aim your device camera at your feet. Stand 1–2m away on a flat surface.", icon:"M15 10.5a3 3 0 11-6 0 3 3 0 016 0zM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" },
  { n:"02", title:"AI Scans Feet", desc:"MediaPipe identifies 33 body landmarks. Heel and toe points extracted in real-time.", icon:"M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 001.357 2.059l.182.088M14.25 3.104c.251.023.501.05.75.082M19.5 4.5a47.985 47.985 0 00-1.007-.042M18.5 4.5l-3.5 10M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" },
  { n:"03", title:"Shoe Overlaid", desc:"Chosen sneaker renders over your foot with pixel-accurate heel-toe alignment.", icon:"M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z M15 12a3 3 0 11-6 0 3 3 0 016 0z" },
  { n:"04", title:"Get Your Size", desc:"AI calculates foot length in cm and maps to EU, US, and UK sizing across all brands.", icon:"M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
]

export default function AISizeLab({ onTryOn }) {
  return (
    <section className="relative py-32 px-6 z-10 overflow-hidden">
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{background:"radial-gradient(circle,rgba(212,168,67,0.05) 0%,transparent 70%)"}} />

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          <div>
            <motion.div initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}}
              className="flex items-center gap-3 mb-4">
              <div className="w-6 h-px bg-[var(--gold)]" />
              <span className="font-mono text-[10px] text-[var(--gold)] tracking-[0.3em] uppercase">How It Works</span>
            </motion.div>

            <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
              className="font-display text-[clamp(36px,6vw,72px)] text-white tracking-wider leading-none mb-1">
              AI SIZE
            </motion.h2>
            <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
              transition={{delay:.1}}
              className="font-display text-[clamp(36px,6vw,72px)] tracking-wider leading-none mb-8"
              style={{WebkitTextStroke:"1px rgba(212,168,67,0.55)", color:"transparent"}}>
              INTELLIGENCE
            </motion.h2>

            <motion.p initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}}
              transition={{delay:.2}}
              className="text-[var(--muted)] text-base leading-relaxed mb-10 max-w-md">
              Our MediaPipe-powered engine detects your heel and toe landmarks from a live
              camera feed, calculates foot length in real-world centimetres, and recommends
              your size across all major sizing systems.
            </motion.p>

            <motion.button onClick={onTryOn}
              initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}}
              transition={{delay:.3}}
              className="btn-gold px-10 py-4 rounded flex items-center gap-3">
              Measure My Feet Now
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
              </svg>
            </motion.button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {steps.map((s,i) => (
              <motion.div key={s.n}
                initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
                transition={{duration:.5,delay:i*.1}}
                className="card rounded-xl p-5">
                <div className="corner-accent tl"/><div className="corner-accent br"/>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-3xl tracking-wider"
                    style={{color:"rgba(93,224,255,0.15)"}}>{s.n}</span>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{background:"rgba(93,224,255,0.06)",border:"1px solid rgba(93,224,255,0.15)"}}>
                    <svg className="w-4 h-4 text-[var(--cyan)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={s.icon}/>
                    </svg>
                  </div>
                </div>
                <h4 className="font-body font-semibold text-white text-sm mb-2 tracking-wide">{s.title}</h4>
                <p className="font-mono text-[10px] text-[var(--muted)] leading-relaxed tracking-wide">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Ticker */}
        <div className="mt-24 border-y py-4 overflow-hidden"
          style={{borderColor:"rgba(93,224,255,0.08)"}}>
          <div className="ticker-inner flex gap-16 font-mono text-[11px] tracking-[0.3em] uppercase"
            style={{color:"rgba(148,163,210,0.25)"}}>
            {Array(6).fill(["AR TRY-ON","REAL-TIME TRACKING","FOOT MEASUREMENT","AI SIZE GUIDE","ZERO INSTALL","WORKS ON ANY SHOE"]).flat().map((t,i)=>(
              <span key={i} className="flex items-center gap-4">
                <span className="w-1 h-1 rounded-full" style={{background:"var(--cyan)",opacity:.35}} />
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}