import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const AnimatedShaderBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Respect user motion preference — skip the shader entirely.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });

    const rect = container.getBoundingClientRect();
    // Lower DPR on small screens to save GPU/battery
    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio, isMobile ? 0.4 : 0.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(rect.width, rect.height);
    container.appendChild(renderer.domElement);

    const material = new THREE.ShaderMaterial({
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new THREE.Vector2(rect.width * dpr, rect.height * dpr) }
      },
      vertexShader: `void main() { gl_Position = vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float iTime;
        uniform vec2 iResolution;

        float rand(vec2 n) {
          return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
        }

        float noise(vec2 p) {
          vec2 ip = floor(p);
          vec2 u = fract(p);
          u = u*u*(3.0-2.0*u);
          float res = mix(
            mix(rand(ip), rand(ip + vec2(1.0, 0.0)), u.x),
            mix(rand(ip + vec2(0.0, 1.0)), rand(ip + vec2(1.0, 1.0)), u.x), u.y);
          return res * res;
        }

        float fbm(vec2 x) {
          float v = 0.0, a = 0.3;
          vec2 shift = vec2(100);
          mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
          for (int i = 0; i < 2; ++i) {
            v += a * noise(x);
            x = rot * x * 2.0 + shift;
            a *= 0.4;
          }
          return v;
        }

        void main() {
          vec2 p = (gl_FragCoord.xy - iResolution.xy * 0.5) / iResolution.y * mat2(6.0, -4.0, 4.0, 6.0);
          vec2 v;
          vec4 o = vec4(0.0);

          for (float i = 0.0; i < 12.0; i++) {
            v = p + cos(i * i + iTime * 0.025 + i * vec2(13.0, 11.0)) * 3.5;
            vec4 ac = vec4(
              0.04 + 0.08 * sin(i * 0.2 + iTime * 0.4),
              0.45 + 0.20 * cos(i * 0.3 + iTime * 0.5),
              0.25 + 0.15 * sin(i * 0.4 + iTime * 0.3),
              1.0
            );
            vec4 cc = ac * exp(sin(i * i + iTime * 0.8)) / length(max(v, vec2(v.x * 0.03, v.y * 1.5)));
            float tf = smoothstep(0.0, 1.0, i / 12.0) * 0.6;
            o += cc * tf;
          }

          o = tanh(pow(o / 50.0, vec4(1.6)));
          gl_FragColor = o * 1.2;
        }
      `
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let frameId: number;
    let lastTime = 0;
    const interval = 1000 / (isMobile ? 24 : 30);
    const startTime = performance.now();
    let isVisible = true;
    let isPaused = false;

    const animate = (ts: number) => {
      frameId = requestAnimationFrame(animate);
      if (isPaused || !isVisible) return;
      if (ts - lastTime < interval) return;
      lastTime = ts;
      material.uniforms.iTime.value = (ts - startTime) / 1000;
      renderer.render(scene, camera);
    };
    frameId = requestAnimationFrame(animate);

    // Pause when canvas is off-screen to save battery/CPU
    const io = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; }, { threshold: 0 });
    io.observe(container);

    // Pause when tab hidden
    const handleVisibility = () => { isPaused = document.hidden; };
    document.addEventListener('visibilitychange', handleVisibility);

    let resizeTimer: number;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!container) return;
        const r = container.getBoundingClientRect();
        renderer.setSize(r.width, r.height);
        material.uniforms.iResolution.value.set(r.width * dpr, r.height * dpr);
      }, 150);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(resizeTimer);
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-0"
      style={{ pointerEvents: 'none' }}
    />
  );
};

export default AnimatedShaderBackground;
