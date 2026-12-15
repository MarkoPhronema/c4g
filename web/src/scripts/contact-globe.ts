// Three.js scene for the Contact hero: a globe of dots with orange routes that connect the US hubs.
// Land is a procedural mask (no texture to load). The globe sways slowly, tilts toward the pointer, and
// light pulses travel along the arcs. three is loaded on demand when the hero is near the viewport;
// visitors who prefer reduced motion get a single still frame.
import type * as THREE_T from 'three'

const ORANGE = [0.973, 0.49, 0.051] as const
const DOTS = 3200

// [lat, lon] of the markers; Chicago is the hub every route starts from.
const HUB: [number, number] = [41.9, -87.6]
const CITIES: [number, number][] = [
  [47.6, -122.3], // Seattle
  [34.1, -118.2], // Los Angeles
  [39.7, -105.0], // Denver
  [32.8, -96.8], // Dallas
  [25.8, -80.2], // Miami
  [40.7, -74.0], // New York
]

const DOT_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aLand;
  uniform float uPixel;
  varying float vAlpha;
  varying float vLand;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // How much this dot faces the camera: dots on the far side fade out.
    vec3 n = normalize(mat3(modelMatrix) * position);
    float facing = smoothstep(-0.15, 0.55, n.z);
    vAlpha = facing;
    vLand = aLand;
    gl_PointSize = aSize * uPixel * (3.6 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const DOT_FRAG = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  varying float vLand;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.2, d);
    vec3 col = mix(vec3(0.55, 0.62, 0.75), vec3(1.0), vLand);
    float alpha = a * vAlpha * mix(0.16, 0.9, vLand);
    gl_FragColor = vec4(col, alpha);
  }
`
const GLOW_VERT = /* glsl */ `
  varying vec3 vN;
  void main() {
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const GLOW_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vN;
  void main() {
    float f = pow(1.0 - abs(vN.z), 2.6);
    gl_FragColor = vec4(0.973, 0.49, 0.051, f * 0.55);
  }
`
const MARK_VERT = /* glsl */ `
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixel;
  uniform float uBase;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float pulse = 1.0 + 0.35 * sin(uTime * 2.2 + aPhase);
    gl_PointSize = uBase * pulse * uPixel * (3.6 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`
const MARK_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.2, 0.1, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.45;
    gl_FragColor = vec4(mix(uColor, vec3(1.0), core * 0.6), clamp(core + halo, 0.0, 1.0));
  }
`

// Pseudo-continents: a few layers of sines on the sphere, thresholded. Not geography, just a convincing land/ocean pattern
// with North America kept as one solid block so the routes always sit on "land".
function landMask(lat: number, lon: number): number {
  const la = (lat * Math.PI) / 180
  const lo = (lon * Math.PI) / 180
  const v =
    Math.sin(lo * 2.1 + 1.3) * Math.cos(la * 2.6) * 0.55 +
    Math.sin(lo * 4.3 - la * 3.1 + 0.7) * 0.3 +
    Math.cos(lo * 7.0 + la * 5.0) * 0.18
  const na = Math.exp(-(((lat - 40) / 22) ** 2 + ((lon + 98) / 38) ** 2))
  return v + na * 1.2 > 0.28 ? 1 : 0
}

function toVec(THREE: typeof THREE_T, lat: number, lon: number, r = 1) {
  const la = (lat * Math.PI) / 180
  const lo = (lon * Math.PI) / 180
  return new THREE.Vector3(Math.cos(la) * Math.sin(lo) * r, Math.sin(la) * r, Math.cos(la) * Math.cos(lo) * r)
}

async function mount(host: HTMLElement, still: boolean) {
  const canvas = host.querySelector<HTMLCanvasElement>('[data-globe-canvas]')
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
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20)
  const globe = new THREE.Group()
  scene.add(globe)
  const uPixel = {value: renderer.getPixelRatio()}

  // Occluder: hides everything on the far side (dots fade by themselves; markers and arcs need real occlusion).
  const occluder = new THREE.Mesh(new THREE.SphereGeometry(0.992, 48, 48), new THREE.MeshBasicMaterial({colorWrite: false}))
  occluder.renderOrder = -1
  globe.add(occluder)

  // Dots on a Fibonacci sphere.
  const pos = new Float32Array(DOTS * 3)
  const size = new Float32Array(DOTS)
  const land = new Float32Array(DOTS)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < DOTS; i++) {
    const y = 1 - (i / (DOTS - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const th = golden * i
    const x = Math.cos(th) * r
    const z = Math.sin(th) * r
    // Same convention as toVec: lon = atan2(x, z), lat = asin(y).
    const lat = (Math.asin(y) * 180) / Math.PI
    const lon = (Math.atan2(x, z) * 180) / Math.PI
    const isLand = landMask(lat, lon)
    pos.set([x, y, z], i * 3)
    land[i] = isLand
    size[i] = isLand ? 7.5 : 4
  }
  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  dotGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
  dotGeo.setAttribute('aLand', new THREE.BufferAttribute(land, 1))
  const dots = new THREE.Points(
    dotGeo,
    new THREE.ShaderMaterial({vertexShader: DOT_VERT, fragmentShader: DOT_FRAG, uniforms: {uPixel}, transparent: true, depthWrite: false}),
  )
  globe.add(dots)

  // Atmosphere: an orange fresnel rim just outside the dots (does not rotate with the globe).
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.08, 64, 64),
    new THREE.ShaderMaterial({vertexShader: GLOW_VERT, fragmentShader: GLOW_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}),
  )
  scene.add(glow)

  // Markers.
  const all = [HUB, ...CITIES]
  const markPos = new Float32Array(all.length * 3)
  const markPhase = new Float32Array(all.length)
  all.forEach(([lat, lon], i) => {
    toVec(THREE, lat, lon, 1.006).toArray(markPos, i * 3)
    markPhase[i] = i * 1.7
  })
  const markGeo = new THREE.BufferGeometry()
  markGeo.setAttribute('position', new THREE.BufferAttribute(markPos, 3))
  markGeo.setAttribute('aPhase', new THREE.BufferAttribute(markPhase, 1))
  const markUniforms = {uTime: {value: 0}, uPixel, uBase: {value: 26}, uColor: {value: new THREE.Color(...ORANGE)}}
  const marks = new THREE.Points(
    markGeo,
    new THREE.ShaderMaterial({vertexShader: MARK_VERT, fragmentShader: MARK_FRAG, uniforms: markUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}),
  )
  globe.add(marks)

  // Arcs: great-circle routes from the hub, lifted off the surface; a light travels along each.
  const hub = toVec(THREE, HUB[0], HUB[1])
  const arcs: THREE_T.Vector3[][] = CITIES.map(([lat, lon]) => {
    const b = toVec(THREE, lat, lon)
    const angle = hub.angleTo(b)
    const lift = 0.12 + angle * 0.28
    const pts: THREE_T.Vector3[] = []
    for (let s = 0; s <= 64; s++) {
      const t = s / 64
      const p = new THREE.Vector3().copy(hub).lerp(b, t).normalize().multiplyScalar(1.006 + Math.sin(Math.PI * t) * lift)
      pts.push(p)
    }
    return pts
  })
  arcs.forEach((pts) => {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({color: new THREE.Color(...ORANGE), transparent: true, opacity: 0.45}),
    )
    globe.add(line)
  })
  const runnerPos = new Float32Array(arcs.length * 3)
  const runnerPhase = new Float32Array(arcs.length)
  const runnerGeo = new THREE.BufferGeometry()
  runnerGeo.setAttribute('position', new THREE.BufferAttribute(runnerPos, 3))
  runnerGeo.setAttribute('aPhase', new THREE.BufferAttribute(runnerPhase, 1))
  const runners = new THREE.Points(
    runnerGeo,
    new THREE.ShaderMaterial({
      vertexShader: MARK_VERT,
      fragmentShader: MARK_FRAG,
      uniforms: {uTime: markUniforms.uTime, uPixel, uBase: {value: 16}, uColor: {value: new THREE.Color(1, 0.78, 0.5)}},
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  globe.add(runners)
  const setRunners = (time: number) => {
    arcs.forEach((pts, i) => {
      const t = (time * 0.18 + i * 0.37) % 1
      const f = t * (pts.length - 1)
      const a = pts[Math.floor(f)]
      const b = pts[Math.min(pts.length - 1, Math.floor(f) + 1)]
      new THREE.Vector3().copy(a).lerp(b, f - Math.floor(f)).toArray(runnerPos, i * 3)
    })
    runnerGeo.attributes.position.needsUpdate = true
  }

  // Sizing: the whole globe (and its glow) always fits the host, whatever its shape.
  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const fit = 1.2 / (Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, camera.aspect))
    camera.position.set(0, 0, fit)
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  // Pointer: the globe leans toward it.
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

  // North America faces the camera: lon -98 -> rotate by +98deg about Y, tilt ~30deg about X.
  const BASE_Y = (98 * Math.PI) / 180
  const BASE_X = 0.5
  const clock = new THREE.Clock()
  let raf = 0
  let visible = true
  const draw = (time: number) => {
    pointer.x += (pointer.tx - pointer.x) * 0.05
    pointer.y += (pointer.ty - pointer.y) * 0.05
    globe.rotation.y = BASE_Y + Math.sin(time * 0.22) * 0.38 + pointer.x * 0.35
    globe.rotation.x = BASE_X + pointer.y * 0.18
    markUniforms.uTime.value = time
    setRunners(time)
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

  draw(1.2)
  host.dataset.globeReady = '1'

  window.addEventListener('pagehide', () => {
    stop()
    ro.disconnect()
    renderer.dispose()
  })
}

export function initContactGlobes() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.querySelectorAll<HTMLElement>('[data-globe]').forEach((host) => {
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
