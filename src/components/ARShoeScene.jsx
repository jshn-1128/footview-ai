// ARShoeScene.jsx — v10 3D FINAL
//
// Full 3D shoe AR overlay using @react-three/fiber
// Auto-normalises the GLB bounding box so any model fits correctly
// Graceful PNG fallback if GLB fails or WebGL unavailable

import { useRef, useEffect, Suspense, useState, useMemo } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import * as THREE from "three"

const MAX_TILT = 35 * (Math.PI / 180)

function lerp(a, b, t) {
  if (a == null) return b
  return a + (b - a) * t
}

function getAngleFlip(hx, hy, tx, ty) {
  const raw = Math.atan2(ty - hy, tx - hx)
  if (Math.abs(raw) <= Math.PI / 2) {
    return { angle: Math.max(-MAX_TILT, Math.min(MAX_TILT, raw)), flip: false }
  } else {
    const mirrored = Math.PI - Math.abs(raw)
    const sign = raw > 0 ? 1 : -1
    return { angle: sign * Math.max(-MAX_TILT, Math.min(MAX_TILT, mirrored)), flip: true }
  }
}

// ── Preprocess GLB: center it, set pivot to sole, normalize size to 1 unit ──
function useNormalizedShoe(color) {
  const { scene } = useGLTF("/models/shoe.glb")

  return useMemo(() => {
    const cloned = scene.clone(true)

    // Compute bounding box
    const box    = new THREE.Box3().setFromObject(cloned)
    const size   = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    // Normalize: make the shoe 1 unit long (heel to toe = X axis)
    const maxDim = Math.max(size.x, size.y, size.z)
    const normScale = 1.0 / maxDim

    // Shift so sole (bottom of bounding box) sits at Y=0, centered in X/Z
    cloned.position.set(
      -center.x * normScale,
      (-box.min.y) * normScale,   // sole at y=0
      -center.z * normScale
    )
    cloned.scale.setScalar(normScale)

    // Wrap in a group so we can transform from outside
    const group = new THREE.Group()
    group.add(cloned)

    // Apply color tint to all meshes
    cloned.traverse(child => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone()
        if (color) child.material.color = new THREE.Color(color)
        child.material.roughness   = 0.45
        child.material.metalness   = 0.08
        child.castShadow    = false
        child.receiveShadow = false
        child.material.needsUpdate = true
      }
    })

    return group
  }, [scene, color])
}

// ── Single 3D shoe ────────────────────────────────────────────────────────
function Shoe3D({ foot, color, containerH, isLeft }) {
  const groupRef = useRef()
  const smooth   = useRef({ mx: null, my: null, angle: 0, scale: 1 })
  const shoe     = useNormalizedShoe(color)

  useFrame(() => {
    if (!foot || !groupRef.current) return
    const { hx, hy, tx, ty, sizePx } = foot

    const mx = (hx + tx) / 2
    // Flip Y: Three.js Y is up, screen Y is down
    const my = containerH - ((hy + ty) / 2)

    const { angle, flip } = getAngleFlip(hx, hy, tx, ty)

    const s = smooth.current
    s.mx    = lerp(s.mx,    mx,    0.2)
    s.my    = lerp(s.my,    my,    0.2)
    s.angle = lerp(s.angle, angle, 0.15)
    s.scale = lerp(s.scale, sizePx * 1.3, 0.2)

    const g = groupRef.current
    g.position.set(s.mx, s.my, 0)
    g.rotation.z = -s.angle
    g.rotation.y = (flip !== isLeft) ? Math.PI : 0
    // scale: shoe is normalised to 1 unit = 1px * sizePx
    g.scale.setScalar(s.scale)
  })

  return <primitive ref={groupRef} object={shoe} dispose={null} />
}

// ── Ortho scene: world coords == screen pixels ────────────────────────────
function Scene({ leftFoot, rightFoot, color, containerW, containerH }) {
  const { camera } = useThree()

  useEffect(() => {
    if (!containerW || !containerH) return
    const cam = camera
    cam.left   = 0
    cam.right  = containerW
    cam.bottom = 0
    cam.top    = containerH
    cam.near   = -2000
    cam.far    = 2000
    cam.position.set(containerW / 2, containerH / 2, 500)
    cam.lookAt(containerW / 2, containerH / 2, 0)
    cam.updateProjectionMatrix()
  }, [camera, containerW, containerH])

  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight position={[200, 400, 300]} intensity={1.8} />
      <directionalLight position={[-200, -100, 200]} intensity={0.5} color="#5de0ff" />
      <directionalLight position={[0, -300, 100]}   intensity={0.3} color="#d4a843" />

      <Suspense fallback={null}>
        {rightFoot && (
          <Shoe3D foot={rightFoot} color={color}
            containerH={containerH} isLeft={false} />
        )}
        {leftFoot && (
          <Shoe3D foot={leftFoot} color={color}
            containerH={containerH} isLeft={true} />
        )}
      </Suspense>
    </>
  )
}

// ── PNG fallback (v9 — always works) ─────────────────────────────────────
function PNGOverlay({ leftFoot, rightFoot, colors, shoeImg }) {
  const applyTint = !!(colors?.upper)

  function Img({ foot, isLeft }) {
    if (!foot) return null
    const { hx, hy, tx, ty, sizePx } = foot
    const { angle, flip } = getAngleFlip(hx, hy, tx, ty)
    const mx = (hx + tx) / 2
    const my = (hy + ty) / 2 - sizePx * 1.35 * 0.08
    const displaySize = sizePx * 1.35
    const fid = isLeft ? "ptl" : "ptr"
    const hex  = (colors?.upper || "#2563eb").replace("#","").padEnd(6,"0")
    const r = parseInt(hex.slice(0,2),16)/255||0
    const g = parseInt(hex.slice(2,4),16)/255||0
    const b = parseInt(hex.slice(4,6),16)/255||0
    const tf = flip
      ? `translate(${mx}px,${my}px) rotate(${angle}rad) scaleX(-1)`
      : `translate(${mx}px,${my}px) rotate(${angle}rad)`
    return (
      <>
        {applyTint && (
          <svg width="0" height="0" style={{position:"absolute",overflow:"hidden"}}>
            <defs>
              <filter id={fid} colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
                <feColorMatrix type="matrix" values={`${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 0 0 0 0 1 0`}/>
              </filter>
            </defs>
          </svg>
        )}
        <img src={shoeImg} alt="" draggable={false} style={{
          position:"absolute", top:0, left:0,
          width:`${displaySize}px`, height:"auto",
          transformOrigin:"50% 79%", transform: tf,
          pointerEvents:"none", userSelect:"none",
          filter: applyTint
            ? `url(#${fid}) drop-shadow(0 6px 20px rgba(0,0,0,0.8))`
            : `drop-shadow(0 6px 20px rgba(0,0,0,0.8))`,
        }}/>
      </>
    )
  }

  return (
    <div style={{position:"absolute",inset:0,pointerEvents:"none",zIndex:25,overflow:"hidden"}}>
      <Img foot={rightFoot} isLeft={false}/>
      <Img foot={leftFoot}  isLeft={true}/>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────
export function ARShoeOverlay({
  leftFoot, rightFoot,
  containerW, containerH,
  colors,
  shoeImg = "/shoes/shoe1.png",
}) {
  const [mode, setMode] = useState("checking") // checking | 3d | png

  useEffect(() => {
    // Check GLB exists + WebGL available
    const hasWebGL = (() => {
      try {
        const c = document.createElement("canvas")
        return !!(c.getContext("webgl2") || c.getContext("webgl"))
      } catch { return false }
    })()

    if (!hasWebGL) { setMode("png"); return }

    fetch("/models/shoe.glb", { method: "HEAD" })
      .then(r => setMode(r.ok ? "3d" : "png"))
      .catch(() => setMode("png"))
  }, [])

  if (!containerW || !containerH || mode === "checking") return null

  if (mode === "png") {
    return <PNGOverlay leftFoot={leftFoot} rightFoot={rightFoot} colors={colors} shoeImg={shoeImg}/>
  }

  return (
    <div style={{position:"absolute",inset:0,pointerEvents:"none",zIndex:25}}>
      <Canvas
        orthographic
        camera={{ near:-2000, far:2000 }}
        gl={{ alpha:true, antialias:true, powerPreference:"high-performance" }}
        style={{ background:"transparent", width:"100%", height:"100%" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        onError={() => setMode("png")}
      >
        <Scene
          leftFoot={leftFoot}  rightFoot={rightFoot}
          color={colors?.upper || null}
          containerW={containerW} containerH={containerH}
        />
      </Canvas>
    </div>
  )
}

useGLTF.preload("/models/shoe.glb")