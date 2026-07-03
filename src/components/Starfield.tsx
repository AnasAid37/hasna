import { useEffect, useRef } from "react";
import * as THREE from "three";
import { audio } from "../audio/AudioEngine";

const STAR_COUNT = 2600;

const vertexShader = `
  attribute float aSize;
  attribute float aPhase;
  varying float vTwinkle;
  uniform float uTime;
  uniform float uPixelRatio;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vTwinkle = 0.6 + 0.4 * sin(uTime * (0.6 + aPhase) + aPhase * 20.0);
    gl_PointSize = aSize * uPixelRatio * (140.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = `
  varying float vTwinkle;
  uniform float uLevel;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    float alpha = smoothstep(0.5, 0.05, d);
    vec3 color = mix(vec3(0.75, 0.82, 1.0), vec3(0.95, 0.9, 1.0), vTwinkle);
    gl_FragColor = vec4(color, alpha * vTwinkle * (0.65 + uLevel * 0.8));
  }
`;

export default function Starfield() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 400);
    camera.position.z = 60;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    // Stars
    const positions = new Float32Array(STAR_COUNT * 3);
    const sizes = new Float32Array(STAR_COUNT);
    const phases = new Float32Array(STAR_COUNT);
    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 40 + Math.random() * 160;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
      positions[i * 3 + 2] = r * Math.cos(phi) - 60;
      sizes[i] = 0.6 + Math.pow(Math.random(), 3) * 2.6;
      phases[i] = Math.random();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLevel: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
    });
    const stars = new THREE.Points(geometry, material);
    scene.add(stars);

    // Shooting stars (easter egg + occasional ambience)
    interface Streak {
      mesh: THREE.Line;
      velocity: THREE.Vector3;
      life: number;
    }
    const streaks: Streak[] = [];
    const spawnStreak = () => {
      const start = new THREE.Vector3(
        (Math.random() - 0.2) * 120,
        30 + Math.random() * 40,
        -30 - Math.random() * 40,
      );
      const dir = new THREE.Vector3(-1, -0.45, 0).normalize().multiplyScalar(1.6 + Math.random());
      const geo = new THREE.BufferGeometry().setFromPoints([start, start.clone().sub(dir.clone().multiplyScalar(6))]);
      const mat = new THREE.LineBasicMaterial({
        color: 0xfff2d0,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Line(geo, mat);
      scene.add(mesh);
      streaks.push({ mesh, velocity: dir, life: 1 });
    };
    const onEasterEgg = () => {
      for (let i = 0; i < 7; i++) setTimeout(spawnStreak, i * 180);
    };
    window.addEventListener("hasna:shooting-stars", onEasterEgg);

    // Parallax
    const target = new THREE.Vector2();
    const onPointer = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer);

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    let nextAmbientStreak = 8 + Math.random() * 14;
    let smoothedLevel = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      material.uniforms.uTime.value = t;

      smoothedLevel += (audio.level() - smoothedLevel) * 0.06;
      material.uniforms.uLevel.value = smoothedLevel;

      if (!reduced) {
        stars.rotation.y = t * 0.008;
        camera.position.x += (target.x * 4 - camera.position.x) * 0.02;
        camera.position.y += (-target.y * 2.5 - camera.position.y) * 0.02;
        camera.lookAt(0, 0, -40);

        if (t > nextAmbientStreak) {
          spawnStreak();
          nextAmbientStreak = t + 12 + Math.random() * 20;
        }
      }

      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i];
        s.mesh.position.add(s.velocity);
        s.life -= 0.016;
        (s.mesh.material as THREE.LineBasicMaterial).opacity = Math.max(0, s.life);
        if (s.life <= 0) {
          scene.remove(s.mesh);
          s.mesh.geometry.dispose();
          (s.mesh.material as THREE.Material).dispose();
          streaks.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hasna:shooting-stars", onEasterEgg);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 -z-10" aria-hidden="true" />;
}
