import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { audio } from "../audio/AudioEngine";
import { useExperience } from "../hooks/useExperience";
import { ContinueButton } from "../components/Ui";

/**
 * Solar System — kol kawkab = chi 7aja fik.
 * Orbites elliptiques 7a9i9iyin (Kepler), procedural shaders (bla textures),
 * bloom + depth-of-field cinematic. Kteb 3la chi kawkab bach tkتachfو.
 *
 * Bach tزید photo 7a9i9iya: 7et `image: "/hasna/xxx.jpg"` f chi planet.
 */

interface PlanetDef {
  key: string;
  name: string; // Marcellus display
  quality: string; // mono label
  text: string; // overlay text (نفس fragments dyal Memories)
  color: string; // hex, من l'palette
  a: number; // semi-major axis (world units)
  e: number; // eccentricity
  incl: number; // inclination (rad)
  node: number; // ascending node (rad)
  phase: number; // mean anomaly f t=0
  size: number; // radius
  image?: string; // optionnel — la photo 7a9i9iya
}

const PLANETS: PlanetDef[] = [
  {
    key: "tbessima",
    image: import.meta.env.BASE_URL + "1.png",
    name: "Tbessima",
    quality: "L'ambiance li tبدّل",
    text: "Tbessima li tqder tbeddel l'ambiance dyal bit kaml.",
    color: "#f0c778",
    a: 7.0,
    e: 0.05,
    incl: 0.05,
    node: 0.0,
    phase: 0.4,
    size: 0.62,
  },
  {
    key: "skoun",
    image: import.meta.env.BASE_URL + "2.png",
    name: "Skoun",
    quality: "Quwwa hadya",
    text: "Quwwa hadya — dik li ma m7tajach t3len 3la rasha.",
    color: "#8b7cf6",
    a: 9.7,
    e: 0.12,
    incl: -0.08,
    node: 1.1,
    phase: 2.1,
    size: 1.15,
  },
  {
    key: "hass",
    image: import.meta.env.BASE_URL + "3.png",
    name: "L'7ass",
    quality: "T7ess b li muhim",
    text: "Talent nadir: tsenti b7al ila kolchi muhim. 7it m3ak, huwa muhim b sa7.",
    color: "#6fe7dd",
    a: 12.4,
    e: 0.08,
    incl: 0.12,
    node: 2.3,
    phase: 4.2,
    size: 0.8,
  },
  {
    key: "d7ka",
    image: import.meta.env.BASE_URL + "4.png",
    name: "D7ka",
    quality: "Li ma katnsach",
    text: "D7ka li nas kayt3eqlo 3liha 7etta men ba3d ma yensaw 3lach kano kaydh7ko.",
    color: "#4f7cff",
    a: 15.3,
    e: 0.06,
    incl: -0.05,
    node: 3.6,
    phase: 0.9,
    size: 1.35,
  },
  {
    key: "niya",
    image: import.meta.env.BASE_URL + "5.png",
    name: "Niya",
    quality: "Khir bla 7sab",
    text: "Niya w khir, bla 7sabat.",
    color: "#a99cf0",
    a: 17.9,
    e: 0.14,
    incl: 0.09,
    node: 4.9,
    phase: 3.1,
    size: 0.7,
  },
  {
    key: "mazal",
    image: import.meta.env.BASE_URL + "6.png",
    name: "Mazal",
    quality: "Chapitre mazal kaytkteb",
    text: "Chapitre zwin, mazal kaytekteb — w a7san les pages jayin.",
    color: "#f0d0a0",
    a: 20.6,
    e: 0.1,
    incl: -0.11,
    node: 5.7,
    phase: 1.5,
    size: 0.95,
  },
];

/* ---------- GLSL: procedural gradient-noise fbm (chared bin sun w planets) ---------- */
const NOISE_CHUNK = /* glsl */ `
  vec3 hash3(vec3 p){
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
             dot(p, vec3(269.5, 183.3, 246.1)),
             dot(p, vec3(113.5, 271.9, 124.6)));
    return fract(sin(p) * 43758.5453123) * 2.0 - 1.0;
  }
  float vnoise(vec3 p){
    vec3 i = floor(p); vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(dot(hash3(i + vec3(0,0,0)), f - vec3(0,0,0)),
                       dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                   mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)),
                       dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
               mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)),
                       dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                   mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)),
                       dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
  }
  float fbm(vec3 p){
    float v = 0.0; float amp = 0.5;
    for(int i = 0; i < 4; i++){ v += amp * vnoise(p); p *= 2.03; amp *= 0.5; }
    return v * 0.5 + 0.5;
  }
`;

const PLANET_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main(){
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PLANET_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uHover;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  ${NOISE_CHUNK}
  void main(){
    vec3 N = normalize(vNormalW);
    // sun kayn f l'origine → direction l'sun = -worldPos
    vec3 sunDir = normalize(-vWorldPos);
    float terrain = fbm(vWorldPos * 1.8 + uTime * 0.02);
    float bands = fbm(vWorldPos * vec3(0.6, 3.4, 0.6));
    vec3 base = uColor * (0.5 + terrain * 0.45) * (0.85 + bands * 0.3);
    float diff = clamp(dot(N, sunDir), 0.0, 1.0);
    vec3 lit = base * (0.12 + diff * 1.15);
    // fresnel rim glow
    float fres = pow(1.0 - clamp(dot(N, normalize(vViewDir)), 0.0, 1.0), 3.0);
    lit += fres * uColor * (0.7 + uHover * 0.9);
    // ghmza dyal specular 3la l'jiha dyal l'sun
    vec3 H = normalize(sunDir + vViewDir);
    float spec = pow(clamp(dot(N, H), 0.0, 1.0), 24.0) * diff;
    lit += spec * 0.25;
    gl_FragColor = vec4(lit, 1.0);
  }
`;

const SUN_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  ${NOISE_CHUNK}
  void main(){
    float n = fbm(vWorldPos * 1.3 + uTime * 0.06);
    float n2 = fbm(vWorldPos * 3.0 - uTime * 0.04);
    vec3 core = mix(vec3(1.0, 0.72, 0.32), vec3(1.0, 0.95, 0.72), n);
    core += vec3(1.0, 0.5, 0.18) * n2 * 0.4;
    float rim = pow(1.0 - clamp(dot(normalize(vNormalW), normalize(vViewDir)), 0.0, 1.0), 2.2);
    vec3 col = core * (1.35 + n * 0.7) + rim * vec3(1.0, 0.55, 0.22) * 1.4;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/* Kepler: 7ell l'eccentric anomaly b Newton */
function solveKepler(M: number, e: number): number {
  let E = M;
  for (let i = 0; i < 6; i++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

export default function SolarSystem() {
  const { next } = useExperience();
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [touring, setTouring] = useState(false);

  // refs bach l'RAF loop yقra l'état l7ali bla ma yت3ادو les closures
  const focusRef = useRef<number | null>(null);
  const touringRef = useRef(false);
  useEffect(() => {
    focusRef.current = selected;
  }, [selected]);
  useEffect(() => {
    touringRef.current = touring;
  }, [touring]);

  useEffect(() => {
    const mount = mountRef.current!;
    const label = labelRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.innerWidth > 900;
    const dpr = Math.min(window.devicePixelRatio, 2);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 500);
    camera.position.set(0, 12, 30);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(dpr);
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x04060e, 1); // نفس --ink bach l'transition tبقى smooth
    mount.appendChild(renderer.domElement);

    /* ---------- starfield dyal l'profondeur (khass b had l'scene) ---------- */
    const STAR_N = reduced ? 600 : 1500;
    const sPos = new Float32Array(STAR_N * 3);
    const sSize = new Float32Array(STAR_N);
    for (let i = 0; i < STAR_N; i++) {
      const r = 70 + Math.random() * 220;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      sPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      sPos[i * 3 + 1] = r * Math.cos(ph) * 0.75;
      sPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      sSize[i] = 0.5 + Math.pow(Math.random(), 3) * 2.4;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(sSize, 1));
    const starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uPr: { value: dpr }, uTime: { value: 0 } },
      vertexShader: `
        attribute float aSize; varying float vT; uniform float uPr; uniform float uTime;
        void main(){
          vT = 0.6 + 0.4 * sin(uTime * 0.8 + position.x * 12.0);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPr * (150.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying float vT;
        void main(){
          float d = distance(gl_PointCoord, vec2(0.5));
          float a = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(vec3(0.85, 0.9, 1.0), a * vT * 0.8);
        }`,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    /* ---------- l'sun ---------- */
    const sunUniforms = { uTime: { value: 0 } };
    const sunMat = new THREE.ShaderMaterial({
      vertexShader: PLANET_VERT,
      fragmentShader: SUN_FRAG,
      uniforms: sunUniforms,
    });
    const sun = new THREE.Mesh(new THREE.SphereGeometry(2.2, 64, 64), sunMat);
    scene.add(sun);

    // halo sprite (glow doux, m3a l'bloom kayعطي soleil 7ay)
    const haloTex = makeGlowTexture();
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex,
        color: 0xffce88,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.9,
      }),
    );
    halo.scale.set(12, 12, 1);
    scene.add(halo);

    /* ---------- les planets + orbites ---------- */
    interface Body {
      mesh: THREE.Mesh;
      def: PlanetDef;
      uniforms: { uTime: THREE.IUniform; uColor: THREE.IUniform; uHover: THREE.IUniform };
      hover: number; // 0..1 smoothed
      pos: THREE.Vector3;
    }
    const bodies: Body[] = [];
    const ringGeos: THREE.BufferGeometry[] = [];
    const sharedSphere = new THREE.SphereGeometry(1, 48, 48);

    for (const def of PLANETS) {
      const uniforms = {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(def.color) },
        uHover: { value: 0 },
      };
      const mat = new THREE.ShaderMaterial({
        vertexShader: PLANET_VERT,
        fragmentShader: PLANET_FRAG,
        uniforms,
      });
      const mesh = new THREE.Mesh(sharedSphere, mat);
      mesh.scale.setScalar(def.size);
      mesh.userData.index = bodies.length;
      scene.add(mesh);

      // orbit ring (khafif)
      const ringPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 160; k++) {
        const E = (k / 160) * Math.PI * 2;
        ringPts.push(orbitPoint(def, E));
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      ringGeos.push(ringGeo);
      const ring = new THREE.LineLoop(
        ringGeo,
        new THREE.LineBasicMaterial({
          color: new THREE.Color(def.color),
          transparent: true,
          opacity: 0.12,
          blending: THREE.AdditiveBlending,
        }),
      );
      scene.add(ring);

      bodies.push({ mesh, def, uniforms, hover: 0, pos: new THREE.Vector3() });
    }

    /* ---------- postprocessing (bloom + DoF) ---------- */
    let composer: EffectComposer | null = null;
    let bokeh: BokehPass | null = null;
    const usePost = !reduced;
    if (usePost) {
      try {
        composer = new EffectComposer(renderer);
        composer.setPixelRatio(dpr);
        composer.setSize(mount.clientWidth, mount.clientHeight);
        composer.addPass(new RenderPass(scene, camera));
        const bloom = new UnrealBloomPass(
          new THREE.Vector2(mount.clientWidth, mount.clientHeight),
          0.9, // strength
          0.5, // radius
          0.6, // threshold — ghir l'7wayej l'باينين kayبلومو
        );
        composer.addPass(bloom);
        // depth-of-field ghir 3la desktop (khfif 3la l'perf f mobile)
        if (isDesktop) {
          bokeh = new BokehPass(scene, camera, {
            focus: 30.0,
            aperture: 0.00016,
            maxblur: 0.006,
          });
          composer.addPass(bokeh);
        }
        composer.addPass(new OutputPass());
      } catch (err) {
        console.warn("Postprocessing غير disponible, kanرجعو l'render 3adi.", err);
        composer = null;
      }
    }

    /* ---------- interaction: raycaster ---------- */
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hovered = -1;

    const pointerToNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const pickIndex = (): number => {
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(
        bodies.map((b) => b.mesh),
        false,
      );
      if (hits.length === 0) return -1;
      return (hits[0].object.userData.index as number) ?? -1;
    };

    const onMove = (e: PointerEvent) => {
      pointerToNdc(e);
      hovered = pickIndex();
      renderer.domElement.style.cursor = hovered >= 0 ? "pointer" : "default";
    };
    const onClick = (e: PointerEvent) => {
      pointerToNdc(e);
      const idx = pickIndex();
      if (idx >= 0) {
        setSelected(idx);
        setTouring(false);
      }
    };
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerdown", onClick);

    /* ---------- parallax dyal l'camera ---------- */
    const parallax = new THREE.Vector2();
    const onParallax = (e: PointerEvent) => {
      parallax.x = (e.clientX / window.innerWidth - 0.5) * 2;
      parallax.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onParallax);

    /* ---------- resize ---------- */
    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    /* ---------- boucle ---------- */
    const clock = new THREE.Clock();
    let raf = 0;
    let orbitT = 0;
    let smoothLevel = 0;
    let tourTimer = 0;
    let tourIdx = 0;

    const camPos = camera.position.clone();
    const camLook = new THREE.Vector3(0, 0, 0);
    const tmpGoal = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const project = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      if (!reduced) orbitT += dt;

      // audio-reactive doux
      smoothLevel += (audio.level() - smoothLevel) * 0.05;
      const pulse = 1 + smoothLevel * 0.06;

      // sun
      sunUniforms.uTime.value = t;
      sun.scale.setScalar(pulse);
      halo.scale.setScalar(12 * (1 + smoothLevel * 0.08));
      (halo.material as THREE.SpriteMaterial).opacity = 0.8 + smoothLevel * 0.2;

      // planets: orbit + hover + shader time
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const M = b.def.phase + orbitT * meanMotion(b.def.a);
        const E = solveKepler(M, b.def.e);
        orbitPointInto(b.def, E, b.pos);
        b.mesh.position.copy(b.pos);
        b.uniforms.uTime.value = t;

        const want = hovered === i ? 1 : 0;
        b.hover += (want - b.hover) * 0.12;
        b.uniforms.uHover.value = b.hover;
        b.mesh.scale.setScalar(b.def.size * (1 + b.hover * 0.12) * pulse);
        b.mesh.rotation.y += dt * 0.15;
      }

      /* ---------- camera: libre / focus / tour ---------- */
      const focus = focusRef.current;
      const isTour = touringRef.current;

      if (isTour) {
        tourTimer += dt;
        if (tourTimer > 4.2) {
          tourTimer = 0;
          tourIdx = (tourIdx + 1) % bodies.length;
        }
        const b = bodies[tourIdx];
        const dir = b.pos.clone().normalize();
        tmpGoal.copy(b.pos).add(dir.multiplyScalar(b.def.size * 3 + 5)).add(new THREE.Vector3(0, b.def.size + 1.5, 0));
        tmpLook.copy(b.pos);
        hovered = tourIdx; // 7et l'label 3la l'kawkab l7ali
      } else if (focus !== null && bodies[focus]) {
        const b = bodies[focus];
        const dir = b.pos.clone().normalize();
        tmpGoal.copy(b.pos).add(dir.multiplyScalar(b.def.size * 3 + 4.5)).add(new THREE.Vector3(0, b.def.size + 1.2, 0));
        tmpLook.copy(b.pos);
      } else {
        // libre: dawaran doux + parallax
        const ang = reduced ? 0.6 : t * 0.045;
        tmpGoal.set(Math.sin(ang) * 30 + parallax.x * 4, 12 + parallax.y * -3, Math.cos(ang) * 30);
        tmpLook.set(0, 0, 0);
      }

      const ease = reduced ? 1 : 0.05;
      camPos.lerp(tmpGoal, ease);
      camLook.lerp(tmpLook, ease);
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      if (bokeh) {
        // focus dynamique 3la l'point l'mنظور
        const d = camera.position.distanceTo(camLook);
        const mat = bokeh.uniforms as Record<string, THREE.IUniform>;
        if (mat.focus) mat.focus.value += (d - mat.focus.value) * 0.1;
      }

      starMat.uniforms.uTime.value = t;
      stars.rotation.y = t * 0.005;

      // hover label (DOM, projeté — bla React re-render)
      if (hovered >= 0) {
        const b = bodies[hovered];
        project.copy(b.pos).project(camera);
        const x = (project.x * 0.5 + 0.5) * mount.clientWidth;
        const y = (-project.y * 0.5 + 0.5) * mount.clientHeight;
        label.style.opacity = project.z < 1 ? "1" : "0";
        label.style.transform = `translate(-50%, -140%) translate(${x}px, ${y}px)`;
        label.textContent = b.def.name;
      } else {
        label.style.opacity = "0";
      }

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

    /* ---------- cleanup ---------- */
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onParallax);
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerdown", onClick);
      sharedSphere.dispose();
      starGeo.dispose();
      starMat.dispose();
      sunMat.dispose();
      (sun.geometry as THREE.BufferGeometry).dispose();
      haloTex.dispose();
      (halo.material as THREE.SpriteMaterial).dispose();
      bodies.forEach((b) => {
        (b.mesh.material as THREE.Material).dispose();
      });
      ringGeos.forEach((g) => g.dispose());
      scene.traverse((o) => {
        const line = o as THREE.LineLoop;
        if (line.type === "LineLoop") (line.material as THREE.Material).dispose();
      });
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const active = selected !== null ? PLANETS[selected] : null;

  return (
    <motion.section
      initial={{ opacity: 0, filter: "blur(12px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, filter: "blur(12px)" }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 overflow-hidden"
      style={{ background: "var(--ink)" }}
    >
      {/* l'canvas Three.js */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* vignette dyal l'cadrage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(4,6,14,0.75) 100%)" }}
      />

      {/* hover label (DOM, kayتحرّك m3a l'RAF) */}
      <div
        ref={labelRef}
        aria-hidden="true"
        className="font-display pointer-events-none absolute left-0 top-0 whitespace-nowrap text-lg text-white opacity-0 transition-opacity duration-200"
        style={{ textShadow: "0 0 18px rgba(139,124,246,0.7)" }}
      />

      {/* titre + instruction (top-center, taht l'HUD label) */}
      <div className="pointer-events-none absolute inset-x-0 top-16 flex flex-col items-center px-6 text-center sm:top-20">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          transition={{ duration: 1.6 }}
          className="font-mono text-[10px] uppercase tracking-[0.45em] text-white"
        >
          Had l'3alam kaملْk
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1.2 }}
          className="font-display glow-text mt-3 text-2xl text-white sm:text-4xl"
        >
          Kol kawkab, chi 7aja fik
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 1, duration: 1.4 }}
          className="mt-2 text-xs text-white/60"
        >
          Kteb 3la chi kawkab bach tkتachfو
        </motion.p>
      </div>

      {/* controls: tour + kammli (fu9 les dots dyal l'HUD) */}
      <div className="absolute inset-x-0 bottom-16 z-40 flex flex-col items-center gap-3 sm:bottom-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setTouring((v) => !v)}
            className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-white/75 transition-all duration-500 hover:border-white/30 hover:text-white hover:shadow-[0_0_30px_rgba(139,124,246,0.3)]"
          >
            {touring ? "Wqef l'jawla" : "Dour f l'3alam"}
          </button>
          <ContinueButton onClick={next} label="Kammli" delay={0} />
        </div>
      </div>

      {/* overlay dyal l'kawkab l'مختار — نفس l'style dyal Memories */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 z-50 flex items-center justify-center px-6"
          >
            {/* backdrop — click بار bach tسد */}
            <button
              aria-label="Sedd"
              onClick={() => setSelected(null)}
              className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-sm"
            />
            <motion.article
              initial={{ opacity: 0, y: 30, scale: 0.96, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 20, scale: 0.97, filter: "blur(8px)" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="glass relative w-full max-w-lg rounded-2xl p-7 sm:p-8"
              style={{ boxShadow: `0 0 60px ${active.color}33` }}
            >
              <button
                onClick={() => setSelected(null)}
                aria-label="Sedd"
                className="absolute right-4 top-4 text-white/50 transition hover:text-white"
              >
                ✕
              </button>

              {/* photo dyalek (wla placeholder) — cadre kayتأقلم m3a أي orientation */}
              <div
                className="relative mb-6 aspect-[4/3] w-full overflow-hidden rounded-xl ring-1 ring-white/10"
                style={{
                  background: active.image
                    ? "#04060e"
                    : `linear-gradient(135deg, ${active.color}55, ${active.color}11)`,
                }}
              >
                {active.image ? (
                  <>
                    {/* khelfiya mmوّها (نفس l'photo) — kتعمّر l'cadre bلا bars */}
                    <img
                      src={active.image}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full scale-125 object-cover opacity-55 blur-2xl"
                    />
                    {/* l'photo l'7a9i9iya kamla f l'wسط (bلا قصّ) */}
                    <img
                      src={active.image}
                      alt={active.name}
                      loading="lazy"
                      className="relative z-10 h-full w-full object-contain drop-shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/50">
                      Photo dyalek hna
                    </span>
                  </div>
                )}
              </div>

              <span className="font-mono text-[9px] uppercase tracking-[0.35em]" style={{ color: active.color }}>
                {active.quality}
              </span>
              <h3 className="font-display glow-text mt-2 text-3xl text-white">{active.name}</h3>
              <p className="mt-4 text-[15px] leading-relaxed text-white/80">{active.text}</p>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

/* ============ helpers (module scope) ============ */

// mean motion: Kepler 3 → n ∝ 1 / a^1.5 (dakhel kayدور بزربة, برا ببطء)
function meanMotion(a: number): number {
  const base = 0.24; // vitesse dyal l'kawkab dakhli
  const aMin = 7;
  return base / Math.pow(a / aMin, 1.5);
}

// position f l'orbite (world) 3la 7sab l'eccentric anomaly E
function orbitPoint(def: PlanetDef, E: number): THREE.Vector3 {
  const v = new THREE.Vector3();
  orbitPointInto(def, E, v);
  return v;
}

function orbitPointInto(def: PlanetDef, E: number, out: THREE.Vector3) {
  const x = def.a * (Math.cos(E) - def.e);
  const z = def.a * Math.sqrt(1 - def.e * def.e) * Math.sin(E);
  // plan XZ, mن ba3d rotation b l'inclination (7wal X) w l'node (7wal Y)
  let px = x;
  let py = 0;
  let pz = z;
  // inclination 7wal X
  const ci = Math.cos(def.incl);
  const si = Math.sin(def.incl);
  const py2 = py * ci - pz * si;
  const pz2 = py * si + pz * ci;
  py = py2;
  pz = pz2;
  // node 7wal Y
  const cn = Math.cos(def.node);
  const sn = Math.sin(def.node);
  const px2 = px * cn + pz * sn;
  const pz3 = -px * sn + pz * cn;
  px = px2;
  pz = pz3;
  out.set(px, py, pz);
}

// texture radiale dyal l'glow (canvas) l'halo dyal l'sun
function makeGlowTexture(): THREE.Texture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,240,210,0.9)");
  g.addColorStop(0.25, "rgba(255,200,130,0.5)");
  g.addColorStop(0.6, "rgba(240,150,80,0.15)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}