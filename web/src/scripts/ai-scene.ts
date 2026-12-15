// Three.js scene for the AI Search hero: a "citation network". A bright core (your brand) sits inside a shell of
// knowledge-graph nodes. Light pulses travel from the outer nodes into the core, the way an answer engine pulls
// passages from many sources into one answer, and the core flashes when each one lands.
// three is loaded on demand when the hero is near the viewport; visitors who prefer reduced motion get one still frame.
import type * as THREE_T from 'three'

const ORANGE = [0.973, 0.49, 0.051] as const
const NODES = 150
const PULSES = 26

// Small deterministic random generator, so the network looks the same on every visit.
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const PT_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aHot;
  uniform float uPixel;
  uniform float uTime;
  uniform float uCam;
  varying float vHot;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float tw = 0.75 + 0.25 * sin(uTime * 1.6 + aPhase);
    vHot = aHot;
    vDepth = clamp(1.0 - (-mv.z - (uCam - 1.8)) / 3.6, 0.18, 1.0);
    gl_PointSize = aSize * tw * uPixel * (3.6 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const PT_FRAG = /* glsl */ `
  precision highp float;
  varying float vHot;
  varying float vDepth;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.26, 0.1, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.35;
    vec3 col = mix(vec3(0.72, 0.8, 0.95), vec3(0.973, 0.49, 0.051), vHot);
    col = mix(col, vec3(1.0), core * 0.5);
    gl_FragColor = vec4(col, clamp(core + halo, 0.0, 1.0) * vDepth * mix(0.7, 1.0, vHot));
  }
`
const CORE_VERT = /* glsl */ `
  uniform float uPixel;
  uniform float uSize;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * uPixel * (3.6 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const CORE_FRAG = /* glsl */ `
  precision highp float;
  uniform float uFlash;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.13, 0.04, d);
    float mid = smoothstep(0.3, 0.0, d) * (0.55 + uFlash * 0.4);
    float halo = smoothstep(0.5, 0.0, d) * (0.28 + uFlash * 0.3);
    vec3 col = mix(vec3(0.973, 0.49, 0.051), vec3(1.0, 0.92, 0.8), core);
    gl_FragColor = vec4(col, clamp(core + mid + halo, 0.0, 1.0));
  }
`

async function mount(host: HTMLElement, still: boolean) {
  const canvas = host.querySelector<HTMLCanvasElement>('[data-ai-canvas]')
  if (!canvas) return
  const THREE = await import('three')
  THREE.ColorManagement.enabled = false

  let renderer: THREE_T.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'low-power'})
  } catch {
    return // no WebGL: the CSS glow behind stays as it is
  }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30)
  const net = new THREE.Group()
  scene.add(net)
  const uPixel = {value: renderer.getPixelRatio()}
  const uTime = {value: 0}
  const uCam = {value: 6}
  const rand = rng(7)

  // Nodes: a Fibonacci shell with varied radius. A few are "hot" (sources that get cited).
  const base: THREE_T.Vector3[] = []
  const pos = new Float32Array(NODES * 3)
  const size = new Float32Array(NODES)
  const phase = new Float32Array(NODES)
  const hot = new Float32Array(NODES)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < NODES; i++) {
    const y = 1 - (i / (NODES - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const th = golden * i
    const radius = 0.95 + rand() * 0.85
    const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(radius)
    base.push(v)
    v.toArray(pos, i * 3)
    const isHot = rand() < 0.13
    hot[i] = isHot ? 1 : 0
    size[i] = isHot ? 22 : 10 + rand() * 6
    phase[i] = rand() * 6.28
  }
  const nodeGeo = new THREE.BufferGeometry()
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
  nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))
  nodeGeo.setAttribute('aHot', new THREE.BufferAttribute(hot, 1))
  const nodes = new THREE.Points(
    nodeGeo,
    new THREE.ShaderMaterial({vertexShader: PT_VERT, fragmentShader: PT_FRAG, uniforms: {uPixel, uTime, uCam}, transparent: true, depthWrite: false}),
  )
  net.add(nodes)

  // Edges: every node links to its two nearest neighbours (the knowledge graph).
  const seen = new Set<string>()
  const edge: number[] = []
  for (let i = 0; i < NODES; i++) {
    const near = base
      .map((p, j) => ({j, d: p.distanceToSquared(base[i])}))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
    near.forEach(({j}) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`
      if (seen.has(key)) return
      seen.add(key)
      edge.push(...base[i].toArray(), ...base[j].toArray())
    })
  }
  const edgeGeo = new THREE.BufferGeometry()
  edgeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edge), 3))
  net.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({color: 0x9fb2d0, transparent: true, opacity: 0.26})))

  // Spokes: the hot nodes feed the core. One pulse of light runs along each.
  const hotIdx = base.map((_, i) => i).filter((i) => hot[i] === 1).slice(0, PULSES)
  const spokes: number[] = []
  hotIdx.forEach((i) => spokes.push(...base[i].toArray(), 0, 0, 0))
  const spokeGeo = new THREE.BufferGeometry()
  spokeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(spokes), 3))
  net.add(new THREE.LineSegments(spokeGeo, new THREE.LineBasicMaterial({color: new THREE.Color(...ORANGE), transparent: true, opacity: 0.2})))

  const pPos = new Float32Array(hotIdx.length * 3)
  const pSize = new Float32Array(hotIdx.length).fill(18)
  const pPhase = new Float32Array(hotIdx.length)
  const pHot = new Float32Array(hotIdx.length).fill(1)
  const pulseGeo = new THREE.BufferGeometry()
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
  pulseGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1))
  pulseGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhase, 1))
  pulseGeo.setAttribute('aHot', new THREE.BufferAttribute(pHot, 1))
  net.add(
    new THREE.Points(
      pulseGeo,
      new THREE.ShaderMaterial({vertexShader: PT_VERT, fragmentShader: PT_FRAG, uniforms: {uPixel, uTime: {value: 0}, uCam}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}),
    ),
  )

  // Core: the brand being cited.
  const uFlash = {value: 0}
  const uCoreSize = {value: 170}
  const core = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3)),
    new THREE.ShaderMaterial({vertexShader: CORE_VERT, fragmentShader: CORE_FRAG, uniforms: {uPixel, uSize: uCoreSize, uFlash}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}),
  )
  scene.add(core)

  // Two thin orbit rings that turn against each other.
  const ring = (radius: number, opacity: number) => {
    const pts: THREE_T.Vector3[] = []
    for (let s = 0; s <= 160; s++) {
      const a = (s / 160) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
    }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({color: new THREE.Color(...ORANGE), transparent: true, opacity}))
  }
  const ringA = ring(1.0, 0.4)
  const ringB = ring(2.05, 0.18)
  ringA.rotation.x = 1.15
  ringB.rotation.x = 1.4
  ringB.rotation.z = 0.5
  net.add(ringA, ringB)

  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const fit = 1.95 / (Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, camera.aspect))
    camera.position.set(0, 0, fit)
    uCam.value = fit
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  const pointer = {x: 0, y: 0, tx: 0, ty: 0}
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect()
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2
  })
  host.addEventListener('pointerleave', () => {
    pointer.tx = 0
    pointer.ty = 0
  })

  const tmp = new THREE.Vector3()
  const clock = new THREE.Clock()
  let raf = 0
  let visible = true
  const draw = (time: number) => {
    pointer.x += (pointer.tx - pointer.x) * 0.05
    pointer.y += (pointer.ty - pointer.y) * 0.05
    uTime.value = time
    net.rotation.y = time * 0.1 + pointer.x * 0.45
    net.rotation.x = 0.28 + pointer.y * 0.22
    ringA.rotation.z = time * 0.16
    ringB.rotation.y = -time * 0.09

    // Pulses glide from their source node into the core; the core flashes as each one lands.
    let flash = 0
    hotIdx.forEach((nodeIndex, i) => {
      const t = (time * 0.2 + i * 0.173) % 1
      const k = t * t * (3 - 2 * t)
      tmp.copy(base[nodeIndex]).multiplyScalar(1 - k)
      tmp.toArray(pPos, i * 3)
      flash = Math.max(flash, Math.max(0, 1 - Math.abs(t - 0.985) * 40))
    })
    pulseGeo.attributes.position.needsUpdate = true
    uFlash.value += (flash - uFlash.value) * 0.25
    uCoreSize.value = 170 + uFlash.value * 45 + Math.sin(time * 1.8) * 6

    renderer.render(scene, camera)
  }
  const frame = () => {
    draw(clock.getElapsedTime())
    raf = requestAnimationFrame(frame)
  }
  const start = () => {
    if (!raf && !still) {
      clock.start()
      raf = requestAnimationFrame(frame)
    }
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    visible && !document.hidden ? start() : stop()
  }).observe(host)
  document.addEventListener('visibilitychange', () => (visible && !document.hidden ? start() : stop()))

  draw(2.4)
  host.dataset.aiReady = '1'

  window.addEventListener('pagehide', () => {
    stop()
    ro.disconnect()
    renderer.dispose()
  })
}

export function initAiScenes() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.querySelectorAll<HTMLElement>('[data-ai-scene]').forEach((host) => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        mount(host, still).catch(() => {})
      },
      {rootMargin: '300px'},
    )
    io.observe(host)
  })
}
