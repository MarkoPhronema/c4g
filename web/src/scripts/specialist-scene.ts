// Three.js scene for the "talk to a specialist" panel (AuditForm).
// A dimmed photo on a shader plane (ripple + RGB split that follow the pointer, slow scroll parallax),
// the Clicks4Grow mark extruded into 3D and tilting toward the pointer, and soft round dots drifting upward.
// The mark is built from the same paths as src/components/Logo.astro.
// three is loaded on demand (dynamic import) only when the panel is near the viewport, and nothing
// runs for visitors who prefer reduced motion: they keep the plain <img>.
import type * as THREE_T from 'three'

const LOGO_PATHS = [
  'M149.41,25.29c-8.39-8.39-17.78-14.72-28.13-18.94C110.94,2.12,99.67,0,87.51,0c-23.89,0-44.71,8.48-61.9,25.23C8.63,42.03,0,62.69,0,86.63c0,22.71,7.49,42.29,22.28,58.23l15.89-15.88c-10.57-11.69-15.72-25.59-15.72-42.35,0-17.98,6.19-32.81,18.89-45.35,13.01-12.67,28.1-18.83,46.17-18.83s33.47,6.14,46.09,18.76c12.73,12.59,18.92,27.44,18.92,45.42,0,16.82-5.2,30.79-15.84,42.55l15.88,15.88c14.88-16,22.42-35.63,22.42-58.42,0-23.96-8.6-44.6-25.56-61.34Z',
  'M125.61,50.76c-10.3-10.3-23.12-15.52-38.11-15.52s-27.58,5.23-38.15,15.53c-10.42,10.29-15.72,22.97-15.72,37.68,0,12.89,3.91,24.13,11.61,33.43.04.05.08.09.12.14,1.22,1.49,2.56,2.94,3.99,4.33,4.98,4.91,10.56,8.67,16.6,11.18l19.95-19.94,1.41-1.42,1.41,1.42,20.09,20.09c6.14-2.53,11.78-6.33,16.79-11.32,1.39-1.34,2.69-2.73,3.88-4.14.04-.04.07-.09.11-.13,7.8-9.34,11.75-20.66,11.75-33.64,0-14.71-5.3-27.39-15.73-37.69ZM106.37,98.87c-.91,1.94-2.17,3.69-3.72,5.28-3.97,4.04-9.03,6.05-15.15,6.05s-11-2.06-14.97-6.17c-1.61-1.68-2.92-3.53-3.86-5.58l-1.5,1.5c-.11-.22-.22-.45-.32-.67-1.51-3.17-2.28-6.82-2.28-10.83,0-6.78,2.19-12.49,6.52-16.96,4.34-4.5,9.86-6.78,16.41-6.78s12.25,2.24,16.58,6.65c4.33,4.41,6.53,10.16,6.53,17.09,0,4.2-.82,8-2.45,11.3-.1.2-.19.41-.3.61l-1.49-1.49Z',
  'M129.59,122.09s-.07.09-.11.13c-1.19,1.41-2.49,2.8-3.88,4.14-5.01,4.99-10.65,8.79-16.79,11.32l-20.09-20.09-1.41-1.42-1.41,1.42-19.95,19.94c-6.04-2.51-11.62-6.27-16.6-11.18-1.43-1.39-2.77-2.84-3.99-4.33-.04-.05-.08-.09-.12-.14l17.69-17.69,4.24-4.24,1.5-1.5,18.64-18.64,42.28,42.28Z'
]

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform vec2 uMouse;
  uniform vec2 uCover;
  uniform float uAspect;
  uniform float uTime;
  uniform float uHover;
  uniform float uScroll;
  uniform float uDim;
  varying vec2 vUv;

  void main() {
    // object-fit: cover, with a little extra zoom so the parallax never shows an edge
    vec2 uv = (vUv - 0.5) * uCover * 0.92 + 0.5;
    uv.y += uScroll * 0.04;

    vec2 d = vUv - uMouse;
    d.x *= uAspect;
    float dist = length(d);
    vec2 dir = d / max(dist, 1e-4);
    dir.x /= uAspect;

    float falloff = exp(-dist * 4.5);
    float ripple = sin(dist * 30.0 - uTime * 3.2) * falloff * uHover;
    vec2 ambient = vec2(sin(vUv.y * 7.0 + uTime * 0.6), cos(vUv.x * 7.0 + uTime * 0.5)) * 0.0018;
    vec2 off = dir * ripple * 0.018 + ambient;

    float split = 0.0025 + 0.012 * falloff * uHover;
    float r = texture2D(uTex, uv + off + dir * split).r;
    float g = texture2D(uTex, uv + off).g;
    float b = texture2D(uTex, uv + off - dir * split).b;
    vec3 col = vec3(r, g, b);

    // warm light under the pointer, soft ink vignette at the edges
    col = mix(col, vec3(0.973, 0.490, 0.051), 0.22 * falloff * uHover);
    float vig = smoothstep(0.95, 0.35, length(vUv - 0.5));
    col *= mix(0.78, 1.0, vig) * uDim;

    gl_FragColor = vec4(col, 1.0);
  }
`

// Used when the section has no photo: ink background with an orange glow and a fine grid.
function fallbackTexture(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 1200
  c.height = 750
  const ctx = c.getContext('2d')!
  const bg = ctx.createLinearGradient(0, 0, 1200, 750)
  bg.addColorStop(0, '#1d2939')
  bg.addColorStop(1, '#101828')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1200, 750)
  const glow = ctx.createRadialGradient(820, 260, 0, 820, 260, 520)
  glow.addColorStop(0, 'rgba(248,125,13,0.55)')
  glow.addColorStop(1, 'rgba(248,125,13,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 1200, 750)
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'
  ctx.lineWidth = 1
  for (let x = 0; x <= 1200; x += 48) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 750)
    ctx.stroke()
  }
  for (let y = 0; y <= 750; y += 48) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(1200, y)
    ctx.stroke()
  }
  return c
}

function dotTexture(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.45, 'rgba(255,255,255,0.7)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return c
}

async function mount(host: HTMLElement) {
  const canvas = host.querySelector<HTMLCanvasElement>('[data-scene-canvas]')
  if (!canvas) return
  const THREE = await import('three')
  const {SVGLoader} = await import('three/examples/jsm/loaders/SVGLoader.js')
  // Keep colours exactly as authored: no automatic sRGB conversion anywhere in this scene.
  THREE.ColorManagement.enabled = false

  let renderer: THREE_T.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false, powerPreference: 'low-power'})
  } catch {
    return // no WebGL: the <img> stays as it is
  }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  // ----- Texture -----
  const src = host.dataset.sceneSrc
  let texture: THREE_T.Texture
  if (src) {
    try {
      texture = await new THREE.TextureLoader().setCrossOrigin('anonymous').loadAsync(src)
    } catch {
      texture = new THREE.CanvasTexture(fallbackTexture())
    }
  } else {
    texture = new THREE.CanvasTexture(fallbackTexture())
  }
  texture.colorSpace = THREE.NoColorSpace
  texture.minFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  const imgW = (texture.image as any).width || (texture.image as any).naturalWidth || 1200
  const imgH = (texture.image as any).height || (texture.image as any).naturalHeight || 750

  // ----- Scene -----
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
  camera.position.z = 5

  const uniforms = {
    uTex: {value: texture},
    uMouse: {value: new THREE.Vector2(0.5, 0.5)},
    uCover: {value: new THREE.Vector2(1, 1)},
    uAspect: {value: 1},
    uTime: {value: 0},
    uHover: {value: 0},
    uScroll: {value: 0},
    uDim: {value: 0.55},
  }
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({uniforms, vertexShader: VERT, fragmentShader: FRAG}))
  scene.add(plane)

  // The Clicks4Grow mark, extruded: white arcs, brand-orange chevron sitting slightly proud of them.
  const white = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.3, metalness: 0.15, side: THREE.DoubleSide})
  const orangeMat = new THREE.MeshStandardMaterial({color: 0xf87d0d, roughness: 0.35, metalness: 0.1, emissive: 0xf87d0d, emissiveIntensity: 0.2, side: THREE.DoubleSide})
  const mats = [white, white, orangeMat]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 174.98 145.05">${LOGO_PATHS.map((d) => `<path d="${d}"/>`).join('')}</svg>`
  const logo = new THREE.Group()
  new SVGLoader().parse(svg).paths.forEach((path, i) => {
    SVGLoader.createShapes(path).forEach((shape) => {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: i === 2 ? 10 : 14,
        bevelEnabled: true,
        bevelThickness: 1.4,
        bevelSize: 0.9,
        bevelSegments: 3,
        curveSegments: 24,
      })
      geo.translate(-87.49, -72.52, i === 2 ? 5 : 0)
      logo.add(new THREE.Mesh(geo, mats[i]))
    })
  })
  logo.scale.y = -1 // SVG's y axis points down
  const mark = new THREE.Group()
  mark.add(logo)
  scene.add(mark)

  scene.add(new THREE.AmbientLight(0xffffff, 0.9))
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(-2, 3, 4)
  scene.add(key)
  // An orange light follows the pointer and slides across the mark.
  const glow = new THREE.PointLight(0xf87d0d, 28, 9, 1.6)
  glow.position.z = 2
  scene.add(glow)

  // Soft round dots drifting up through the frame.
  const COUNT = 90
  const pos = new Float32Array(COUNT * 3)
  const speed = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 4
    pos[i * 3 + 1] = (Math.random() - 0.5) * 3
    pos[i * 3 + 2] = Math.random() * 1.2
    speed[i] = 0.05 + Math.random() * 0.12
  }
  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const dots = new THREE.Points(
    dotGeo,
    new THREE.PointsMaterial({
      size: 0.05,
      map: new THREE.CanvasTexture(dotTexture()),
      color: 0xffb36b,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  scene.add(dots)

  // ----- Sizing -----
  let viewH = 1
  let markScale = 0.01
  let viewW = 1
  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    viewH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    viewW = viewH * camera.aspect
    plane.scale.set(viewW, viewH, 1)
    // cover: shrink the sampled area on the axis where the image is proportionally larger
    const imgAspect = imgW / imgH
    uniforms.uCover.value.set(camera.aspect > imgAspect ? 1 : camera.aspect / imgAspect, camera.aspect > imgAspect ? imgAspect / camera.aspect : 1)
    uniforms.uAspect.value = camera.aspect
    markScale = (Math.min(viewW, viewH) * 0.58) / 145
    mark.position.set(viewW * 0.1, 0, 0.6)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  // ----- Pointer -----
  const target = new THREE.Vector2(0.5, 0.5)
  let hoverTarget = 0
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect()
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height)
    hoverTarget = 1
  })
  host.addEventListener('pointerleave', () => (hoverTarget = 0))

  // ----- Loop (only while visible) -----
  const clock = new THREE.Clock()
  let raf = 0
  let t0 = -1
  let visible = false
  const frame = () => {
    const t = clock.getElapsedTime()
    const m = uniforms.uMouse.value
    m.lerp(target, 0.08)
    uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * 0.06
    uniforms.uTime.value = t

    const r = host.getBoundingClientRect()
    uniforms.uScroll.value = THREE.MathUtils.clamp(((r.top + r.height / 2) / window.innerHeight - 0.5) * 2, -1, 1)

    // Entrance, then a slow float; the mark leans toward the pointer.
    if (t0 < 0) t0 = t
    const k = Math.min((t - t0) / 1.4, 1)
    const ease = 1 - Math.pow(1 - k, 3)
    mark.scale.setScalar(markScale * (0.55 + 0.45 * ease))
    mark.rotation.y = (1 - ease) * -1.2 + (m.x - 0.5) * 0.7 + Math.sin(t * 0.5) * 0.12
    mark.rotation.x = (0.5 - m.y) * 0.45 + Math.sin(t * 0.7) * 0.05
    mark.position.y = Math.sin(t * 0.9) * viewH * 0.02
    orangeMat.emissiveIntensity = 0.2 + 0.12 * Math.sin(t * 2)
    glow.position.set((m.x - 0.5) * viewW, (m.y - 0.5) * viewH, 2)

    const p = dotGeo.attributes.position as THREE_T.BufferAttribute
    for (let i = 0; i < COUNT; i++) {
      let y = p.getY(i) + speed[i] * 0.016
      if (y > viewH / 2) y = -viewH / 2
      p.setY(i, y)
    }
    p.needsUpdate = true

    renderer.render(scene, camera)
    raf = requestAnimationFrame(frame)
  }
  const start = () => {
    if (!raf) {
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

  // First frame, then reveal the canvas over the plain image.
  renderer.render(scene, camera)
  host.dataset.sceneReady = '1'

  window.addEventListener('pagehide', () => {
    stop()
    ro.disconnect()
    renderer.dispose()
  })
}

export function initSpecialistScenes() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((host) => {
    // Load three only when the panel is about to scroll into view.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        mount(host).catch(() => {})
      },
      {rootMargin: '300px'},
    )
    io.observe(host)
  })
}
