import { useEffect, useRef, useState, useCallback } from "react"
import { Pose } from "@mediapipe/pose"
import { ARShoeOverlay } from "../components/ARShoeScene"
import { SHOES as ALL_SHOES } from "../data/shoes"

const LM  = { R_HEEL: 30, R_TOE: 32, L_HEEL: 29, L_TOE: 31 }
const VIS = 0.25

const COLOR_SWATCHES = [
  { id:"original", color: null   },
  { id:"blue",     color:"#2563eb" },
  { id:"red",      color:"#dc2626" },
  { id:"black",    color:"#1f2937" },
  { id:"white",    color:"#f0f0f0" },
  { id:"green",    color:"#16a34a" },
]

function lp(prev, next, a) {
  return prev == null ? next : prev + a * (next - prev)
}

function isMobile() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
}

export default function TryOn({ closeTryOn, initialShoe }) {
  const videoRef     = useRef(null)
  const canvasRef    = useRef(null)
  const containerRef = useRef(null)
  const camRef       = useRef(null)

  const rS  = useRef({ hx:null, hy:null, tx:null, ty:null })
  const lS  = useRef({ hx:null, hy:null, tx:null, ty:null })
  // Separate smoothing for canvas dots — use VIDEO space coords for stability
  const rDot = useRef({ hx:null, hy:null, tx:null, ty:null })
  const lDot = useRef({ hx:null, hy:null, tx:null, ty:null })
  const confRef  = useRef(0)
  const scaleRef = useRef(1.0)

  const [rightFoot,    setRightFoot]    = useState(null)
  const [leftFoot,     setLeftFoot]     = useState(null)
  const [confidence,   setConfidence]   = useState(0)
  const [activeShoe,   setActiveShoe]   = useState(initialShoe || ALL_SHOES[0])
  const [activeSwatch, setActiveSwatch] = useState(COLOR_SWATCHES[0])
  const [sizeScale,    setSizeScale]    = useState(1.0)
  const [showGuide,    setShowGuide]    = useState(true)
  const [containerSz,  setContainerSz]  = useState({ w:0, h:0 })
  const [facingMode,   setFacingMode]   = useState("environment")
  const [camError,     setCamError]     = useState(null)
  const [isPortrait,   setIsPortrait]   = useState(window.innerHeight > window.innerWidth)

  useEffect(() => { scaleRef.current = sizeScale }, [sizeScale])

  useEffect(() => {
    const onResize = () => setIsPortrait(window.innerHeight > window.innerWidth)
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  useEffect(() => {
    const el = containerRef.current; if (!el) return
    const upd = () => setContainerSz({ w: el.clientWidth, h: el.clientHeight })
    upd()
    const ro = new ResizeObserver(upd); ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const makeMapper = useCallback((VW, VH, CW, CH) => {
    const vAR = VW/VH, cAR = CW/CH
    let rW, rH, offX=0, offY=0
    if (vAR > cAR) { rH=CH; rW=CH*vAR; offX=(CW-rW)/2 }
    else           { rW=CW; rH=CW/vAR; offY=(CH-rH)/2 }
    const sX=rW/VW, sY=rH/VH
    const mirror = facingMode === "user"
    return (xV, yV) => ({
      x: mirror ? CW-(xV*sX+offX) : xV*sX+offX,
      y: yV*sY+offY
    })
  }, [facingMode])

  const extractFoot = useCallback((lm, hi, ti, toScreen, VW, VH) => {
    const heel=lm[hi], toe=lm[ti]
    if (!heel || !toe) return null
    if ((heel.visibility??0) < VIS || (toe.visibility??0) < VIS) return null
    const hxV=heel.x*VW, hyV=heel.y*VH
    const txV=toe.x*VW,  tyV=toe.y*VH
    const hs = toScreen(hxV, hyV)
    const ts = toScreen(txV, tyV)
    const dist = Math.hypot(ts.x-hs.x, ts.y-hs.y)
    if (dist < 5) return null
    const vidLen = Math.hypot(txV-hxV, tyV-hyV)
    const rawCm  = Math.max(vidLen / (3.5 + heel.y*18), 18)
    return { hx:hs.x, hy:hs.y, tx:ts.x, ty:ts.y, rawCm, hxV, hyV, txV, tyV }
  }, [])

  useEffect(() => {
    setCamError(null)
    let pose

    const startCamera = async () => {
      if (camRef.current) { camRef.current.stop(); camRef.current = null }

      pose = new Pose({ locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${f}` })
      const mob = isMobile()
      pose.setOptions({
        modelComplexity:        mob ? 0 : 1,  // lighter model on mobile = faster
        smoothLandmarks:        true,
        enableSegmentation:     false,
        minDetectionConfidence: 0.45,
        minTrackingConfidence:  0.45,
      })

      pose.onResults(results => {
        const video=videoRef.current, canvas=canvasRef.current, cont=containerRef.current
        if (!video||!canvas||!cont) return
        const VW=video.videoWidth||1280, VH=video.videoHeight||720
        const CW=cont.clientWidth, CH=cont.clientHeight
        if (canvas.width!==VW||canvas.height!==VH) { canvas.width=VW; canvas.height=VH }
        const ctx = canvas.getContext("2d")
        ctx.clearRect(0,0,VW,VH)

        if (!results.poseLandmarks) {
          setRightFoot(null); setLeftFoot(null)
          confRef.current = Math.max(confRef.current-3, 0)
          setConfidence(Math.round(confRef.current/30*100))
          return
        }

        const lm=results.poseLandmarks, scale=scaleRef.current
        const toScreen=makeMapper(VW,VH,CW,CH)

        const rf = extractFoot(lm, LM.R_HEEL, LM.R_TOE, toScreen, VW, VH)
        if (rf) {
          // Smooth shoe overlay position (screen space)
          const s=rS.current
          s.hx=lp(s.hx,rf.hx,.88); s.hy=lp(s.hy,rf.hy,.88)
          s.tx=lp(s.tx,rf.tx,.88); s.ty=lp(s.ty,rf.ty,.88)
          const sizePx = Math.hypot(s.tx-s.hx, s.ty-s.hy) * scale
          setRightFoot({ hx:s.hx, hy:s.hy, tx:s.tx, ty:s.ty, sizePx, cm:rf.rawCm.toFixed(1) })
          // Smooth dot positions separately in VIDEO space (stronger = more stable)
          const rd=rDot.current
          rd.hx=lp(rd.hx,rf.hxV,.55); rd.hy=lp(rd.hy,rf.hyV,.55)
          rd.tx=lp(rd.tx,rf.txV,.55); rd.ty=lp(rd.ty,rf.tyV,.55)
          if (rd.hx!=null) {
            dot(ctx,rd.hx,rd.hy,"#3B82F6","H")
            dot(ctx,rd.tx,rd.ty,"#93C5FD","T")
            line(ctx,rd.hx,rd.hy,rd.tx,rd.ty,"#3B82F6")
          }
        } else {
          rS.current={hx:null,hy:null,tx:null,ty:null}
          rDot.current={hx:null,hy:null,tx:null,ty:null}
          setRightFoot(null)
        }

        const lf = extractFoot(lm, LM.L_HEEL, LM.L_TOE, toScreen, VW, VH)
        if (lf) {
          // Smooth shoe overlay position (screen space)
          const s=lS.current
          s.hx=lp(s.hx,lf.hx,.88); s.hy=lp(s.hy,lf.hy,.88)
          s.tx=lp(s.tx,lf.tx,.88); s.ty=lp(s.ty,lf.ty,.88)
          const sizePx = Math.hypot(s.tx-s.hx, s.ty-s.hy) * scale
          setLeftFoot({ hx:s.hx, hy:s.hy, tx:s.tx, ty:s.ty, sizePx, cm:lf.rawCm.toFixed(1) })
          // Smooth dot positions separately in VIDEO space (stronger = more stable)
          const ld=lDot.current
          ld.hx=lp(ld.hx,lf.hxV,.55); ld.hy=lp(ld.hy,lf.hyV,.55)
          ld.tx=lp(ld.tx,lf.txV,.55); ld.ty=lp(ld.ty,lf.tyV,.55)
          if (ld.hx!=null) {
            dot(ctx,ld.hx,ld.hy,"#F97316","H")
            dot(ctx,ld.tx,ld.ty,"#FCA5A1","T")
            line(ctx,ld.hx,ld.hy,ld.tx,ld.ty,"#F97316")
          }
        } else {
          lS.current={hx:null,hy:null,tx:null,ty:null}
          lDot.current={hx:null,hy:null,tx:null,ty:null}
          setLeftFoot(null)
        }

        if (rf&&lf) confRef.current=Math.min(confRef.current+1,30)
        else        confRef.current=Math.max(confRef.current-1,0)
        setConfidence(Math.round(confRef.current/30*100))
        if (confRef.current>8) setShowGuide(false)
      })

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
        const video = videoRef.current
        if (!video) { stream.getTracks().forEach(t => t.stop()); return }
        video.srcObject = stream
        await new Promise((resolve) => {
          video.onloadedmetadata = () => { video.play().then(resolve).catch(resolve) }
          if (video.readyState >= 2) video.play().then(resolve).catch(resolve)
        })
        await new Promise(r => setTimeout(r, 300))
        setCamError(null)
        let running = true
        const sendFrame = async () => {
          if (!running || !videoRef.current) return
          try {
            if (videoRef.current.readyState >= 3 && videoRef.current.videoWidth > 0 && !videoRef.current.paused) {
              await pose.send({ image: videoRef.current })
            }
          } catch(e) {}
          if (running) requestAnimationFrame(sendFrame)
        }
        sendFrame()
        camRef.current = { stop: () => { running = false; stream.getTracks().forEach(t => t.stop()) } }
      } catch (err) {
        setCamError(err.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access in your browser settings."
          : "Could not access camera. Make sure no other app is using it.")
      }
    }

    startCamera()
    return () => {
      if (camRef.current) { camRef.current.stop(); camRef.current = null }
      if (videoRef.current?.srcObject) videoRef.current.srcObject.getTracks().forEach(t => t.stop())
    }
  }, [facingMode, extractFoot, makeMapper])

  const flipCamera = () => {
    rS.current = { hx:null,hy:null,tx:null,ty:null }
    lS.current = { hx:null,hy:null,tx:null,ty:null }
    setRightFoot(null); setLeftFoot(null)
    setFacingMode(f => f === "environment" ? "user" : "environment")
  }

  const sizes     = (rightFoot||leftFoot) ? getSizes((rightFoot||leftFoot).cm) : null
  const confColor = confidence>70?"#22c55e":confidence>40?"#f59e0b":"#ef4444"
  const mobile    = isMobile()
  const videoMirror = facingMode === "user" ? "scaleX(-1)" : "none"

  // Best foot measurement — prefer average if both detected
  const bestCm = rightFoot && leftFoot
    ? ((parseFloat(rightFoot.cm) + parseFloat(leftFoot.cm)) / 2).toFixed(1)
    : rightFoot ? rightFoot.cm
    : leftFoot  ? leftFoot.cm
    : null

  return (
    <div ref={containerRef} className="fixed inset-0 bg-black z-50 overflow-hidden"
      style={{ overscrollBehavior:"none", touchAction:"none" }}>

      {/* Camera */}
      <video ref={videoRef} autoPlay playsInline muted
        className="absolute inset-0 w-full h-full"
        style={{ objectFit:"cover", transform: videoMirror }}/>

      {/* Landmarks canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full"
        style={{ transform: videoMirror, pointerEvents:"none", zIndex:5 }}/>

      {/* AR shoe overlay */}
      <ARShoeOverlay
        leftFoot={leftFoot} rightFoot={rightFoot}
        colors={activeSwatch.color
          ? { upper: activeSwatch.color }
          : (activeShoe.colors || { upper: activeShoe.accent || "#2563eb" })}
        shoeImg={activeShoe.img}
        containerW={containerSz.w} containerH={containerSz.h}/>

      {/* Camera error */}
      {camError && (
        <div className="absolute inset-0 flex items-center justify-center z-50 p-6">
          <div className="bg-black/90 rounded-2xl p-6 max-w-sm text-center border border-red-500/30">
            <div className="text-4xl mb-3">📷</div>
            <p className="text-white font-medium mb-2">Camera Error</p>
            <p className="text-white/60 text-sm mb-4">{camError}</p>
            <button onClick={closeTryOn} className="bg-white text-black px-6 py-2 rounded-full font-semibold text-sm">Go Back</button>
          </div>
        </div>
      )}

      {/* Guide */}
      {showGuide && !camError && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="border-2 border-dashed border-white/30 rounded-3xl px-10 py-8 flex flex-col items-center gap-3 mx-6">
            <span className="text-5xl">👣</span>
            <span className="text-white/70 text-sm text-center leading-relaxed">
              Stand 1–2m away · Point camera at feet
            </span>
          </div>
        </div>
      )}

      {/* ── TOP BAR ── */}
      <div className="absolute top-0 inset-x-0 z-30" style={{ paddingTop:"env(safe-area-inset-top)" }}>
        <div className="flex items-center justify-between px-4 py-3">
          <div className="bg-black/70 backdrop-blur-xl px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{background:confColor}}/>
            <span className="text-white text-xs font-mono font-medium">Tracking {confidence}%</span>
          </div>
          <div className="flex items-center gap-2">
            {mobile && (
              <button onClick={flipCamera}
                className="bg-black/70 backdrop-blur-xl w-10 h-10 rounded-full flex items-center justify-center border border-white/10">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/>
                </svg>
              </button>
            )}
            <button onClick={closeTryOn}
              className="relative flex items-center gap-2 px-4 py-2 rounded-full font-mono text-[11px] tracking-[0.15em] uppercase font-semibold active:scale-95 transition-all duration-200"
              style={{
                background:"linear-gradient(135deg,rgba(239,68,68,0.18),rgba(239,68,68,0.06))",
                border:"1px solid rgba(239,68,68,0.55)",
                color:"#fca5a5",
                boxShadow:"0 0 18px rgba(239,68,68,0.18)",
                backdropFilter:"blur(12px)",
              }}>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
              Close
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          RIGHT PANEL — Shoe selector + colors + size
          Vertical strip on the right side
      ══════════════════════════════════════ */}
      <div className="absolute right-3 z-30 flex flex-col items-center gap-3"
        style={{ top:"64px", maxHeight:"calc(100vh - 76px)", overflowY:"auto", scrollbarWidth:"none" }}>

        {/* Panel background */}
        <div className="bg-black/65 backdrop-blur-xl rounded-2xl border border-white/10 px-2 py-3 flex flex-col items-center gap-4">

          {/* Label */}
          <span className="font-mono text-[7px] tracking-[0.25em] uppercase text-white/30">SHOES</span>

          {/* Shoe thumbnails — vertical */}
          <div className="flex flex-col gap-2">
            {ALL_SHOES.map(s => (
              <button key={s.id}
                onClick={() => { setActiveShoe(s); setActiveSwatch(COLOR_SWATCHES[0]) }}
                className="relative flex flex-col items-center gap-0.5 transition-all duration-200 active:scale-95 group">
                <div className="relative rounded-xl flex items-center justify-center transition-all duration-200"
                  style={{
                    width: 44, height: 44,
                    background: `radial-gradient(circle, ${s.bg?.[1]||"#111"}, ${s.bg?.[0]||"#000"})`,
                    border: `1.5px solid ${activeShoe.id===s.id ? s.accent : "rgba(255,255,255,0.08)"}`,
                    boxShadow: activeShoe.id===s.id ? `0 0 14px ${s.accent}70` : "none",
                  }}>
                  <img src={s.img} style={{ width:34, height:34, objectFit:"contain",
                    opacity: activeShoe.id===s.id ? 1 : 0.35,
                    filter: activeShoe.id===s.id ? `drop-shadow(0 2px 6px ${s.accent}80)` : "none"
                  }} />
                  {activeShoe.id===s.id && (
                    <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-black animate-pulse"
                      style={{ background: s.accent }} />
                  )}
                </div>
                <span className="font-mono text-[6px] tracking-widest uppercase"
                  style={{ color: activeShoe.id===s.id ? s.accent : "rgba(255,255,255,0.2)" }}>
                  {s.code}
                </span>
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="w-8 h-px bg-white/10" />

          {/* Label */}
          <span className="font-mono text-[7px] tracking-[0.25em] uppercase text-white/30">COLOR</span>

          {/* Color swatches — vertical */}
          <div className="flex flex-col gap-2 items-center">
            {COLOR_SWATCHES.map(sw => (
              <button key={sw.id} onClick={() => setActiveSwatch(sw)}
                className="transition-all duration-150 active:scale-95"
                style={{ transform: activeSwatch.id===sw.id ? "scale(1.3)" : "scale(1)" }}>
                <div className="rounded-full border-2 transition-all duration-150"
                  style={{
                    width: 22, height: 22,
                    background: sw.color || activeShoe.accent || "#5de0ff",
                    borderColor: activeSwatch.id===sw.id ? "#fff" : "rgba(255,255,255,0.12)",
                    boxShadow: activeSwatch.id===sw.id ? `0 0 10px ${sw.color||activeShoe.accent}` : "none",
                  }} />
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="w-8 h-px bg-white/10" />

          {/* Label */}
          <span className="font-mono text-[7px] tracking-[0.25em] uppercase text-white/30">SCALE</span>

          {/* Size slider — vertical */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-white/40 text-[9px]">+</span>
            <input type="range" min="0.6" max="1.8" step="0.02" value={sizeScale}
              onChange={e => setSizeScale(parseFloat(e.target.value))}
              className="accent-cyan-400"
              style={{ writingMode:"vertical-lr", direction:"rtl", height:80, width:20 }}/>
            <span className="text-white/40 text-[9px]">−</span>
            <span className="text-white font-mono text-[9px] font-bold">{sizeScale.toFixed(2)}×</span>
            <button onClick={() => setSizeScale(1.0)}
              className="text-white/30 font-mono text-[8px] hover:text-white/60 transition-colors">
              RST
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          BOTTOM LEFT — Foot measurement panel
      ══════════════════════════════════════ */}
      <div className="absolute bottom-4 left-3 z-30 flex flex-col gap-2"
        style={{ paddingBottom:"env(safe-area-inset-bottom)" }}>

        {/* Live foot length card */}
        <div className="bg-black/75 backdrop-blur-xl rounded-2xl border border-white/10 p-3 min-w-[160px]">

          {/* Header */}
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: bestCm ? "#22c55e" : "#ef4444" }} />
            <span className="font-mono text-[8px] tracking-[0.25em] uppercase text-white/40">
              Foot Measurement
            </span>
          </div>

          {/* Individual feet */}
          <div className="flex gap-2 mb-3">
            {/* Right foot */}
            <div className="flex-1 rounded-xl px-2 py-2 text-center"
              style={{ background: rightFoot ? "rgba(59,130,246,0.12)" : "rgba(255,255,255,0.03)",
                       border: `1px solid ${rightFoot ? "rgba(59,130,246,0.35)" : "rgba(255,255,255,0.06)"}` }}>
              <div className="font-mono text-[7px] uppercase tracking-widest mb-1"
                style={{ color: rightFoot ? "#60a5fa" : "rgba(255,255,255,0.2)" }}>R</div>
              <div className="font-mono font-bold text-sm"
                style={{ color: rightFoot ? "#fff" : "rgba(255,255,255,0.2)" }}>
                {rightFoot ? `${rightFoot.cm}` : "—"}
              </div>
              <div className="font-mono text-[7px] text-white/30">cm</div>
            </div>

            {/* Left foot */}
            <div className="flex-1 rounded-xl px-2 py-2 text-center"
              style={{ background: leftFoot ? "rgba(249,115,22,0.12)" : "rgba(255,255,255,0.03)",
                       border: `1px solid ${leftFoot ? "rgba(249,115,22,0.35)" : "rgba(255,255,255,0.06)"}` }}>
              <div className="font-mono text-[7px] uppercase tracking-widest mb-1"
                style={{ color: leftFoot ? "#fb923c" : "rgba(255,255,255,0.2)" }}>L</div>
              <div className="font-mono font-bold text-sm"
                style={{ color: leftFoot ? "#fff" : "rgba(255,255,255,0.2)" }}>
                {leftFoot ? `${leftFoot.cm}` : "—"}
              </div>
              <div className="font-mono text-[7px] text-white/30">cm</div>
            </div>
          </div>

          {/* Avg + visual bar */}
          {bestCm && (
            <>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-[7px] uppercase tracking-widest text-white/30">Avg Length</span>
                <span className="font-mono text-sm font-bold text-white">{bestCm} cm</span>
              </div>
              {/* Visual foot length bar */}
              <div className="relative h-1.5 rounded-full bg-white/10 overflow-hidden mb-3">
                <div className="absolute left-0 top-0 h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, ((parseFloat(bestCm) - 20) / 12) * 100)}%`,
                    background: "linear-gradient(to right, #3b82f6, #22c55e)"
                  }} />
              </div>
            </>
          )}

          {/* Size chart */}
          {sizes ? (
            <div className="grid grid-cols-4 gap-1">
              {[["EU", sizes.EU], ["US♂", sizes.US_M], ["US♀", sizes.US_W], ["UK", sizes.UK]].map(([l,v]) => (
                <div key={l} className="rounded-lg py-1.5 text-center"
                  style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.07)" }}>
                  <div className="font-mono text-[6px] uppercase text-white/30 mb-0.5">{l}</div>
                  <div className="font-mono text-[11px] font-bold text-white">{v}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-1">
              <span className="font-mono text-[8px] text-white/20 uppercase tracking-widest">
                Point at feet to measure
              </span>
            </div>
          )}
        </div>
      </div>

      {/* No feet detected hint */}
      {!rightFoot && !leftFoot && !showGuide && !camError && (
        <div className="absolute z-30 left-1/2 -translate-x-1/2 pointer-events-none"
          style={{ bottom: "calc(env(safe-area-inset-bottom) + 20px)" }}>
          <div className="bg-black/60 text-white/70 text-sm px-6 py-3 rounded-full backdrop-blur whitespace-nowrap">
            👣 Point camera at your feet
          </div>
        </div>
      )}
    </div>
  )
}

function dot(ctx, x, y, color, label) {
  ctx.beginPath(); ctx.arc(x,y,7,0,Math.PI*2)
  ctx.fillStyle=color; ctx.fill()
  ctx.strokeStyle="white"; ctx.lineWidth=2; ctx.stroke()
  ctx.fillStyle="white"; ctx.font="bold 10px sans-serif"
  ctx.fillText(label,x+9,y+4)
}
function line(ctx, x1,y1,x2,y2, color) {
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2)
  ctx.strokeStyle=color; ctx.lineWidth=2.5
  ctx.setLineDash([4,4]); ctx.stroke(); ctx.setLineDash([])
}

function getSizes(cmStr) {
  const cm=Math.max(parseFloat(cmStr)||0, 20), mm=cm*10
  return {
    EU:   Math.round((mm+15)/6.67),
    US_M: Math.round((mm/10-21.6)/0.84+3.5),
    US_W: Math.round((mm/10-21.6)/0.84+5.0),
    UK:   Math.round((mm/10-22.5)/0.84+2.5),
  }
}