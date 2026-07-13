import { useEffect, useRef } from "react";
import * as THREE from "three";

interface Props {
  active: boolean;
}

/**
 * A canvas that renders a rotating black hole with an accretion disk of pink
 * particles. When `active` becomes true, particles migrate from their orbit
 * into a 3D heart shape (16 sin³ t / 13 cos t - 5 cos 2t - 2 cos 3t - cos 4t),
 * then gently pulse.
 */
export function BlackHoleHeart({ active }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 0, 55);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    // --- Black hole core (dark sphere) + glow sprite ---
    const coreGeo = new THREE.SphereGeometry(3, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    scene.add(core);

    const glowTexture = makeGlowTexture();
    const glowMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xff1493,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(22, 22, 1);
    scene.add(glow);

    // --- Particle system ---
    const COUNT = 8000;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);

    // Orbit state
    const angles = new Float32Array(COUNT);
    const radii = new Float32Array(COUNT);
    const speeds = new Float32Array(COUNT);
    const yOff = new Float32Array(COUNT);

    // Heart target positions
    const heartTargets = new Float32Array(COUNT * 3);

    const c1 = new THREE.Color(0xff1493);
    const c2 = new THREE.Color(0xff66cc);
    const c3 = new THREE.Color(0xffffff);

    for (let i = 0; i < COUNT; i++) {
      // initial disk positions
      const angle = Math.random() * Math.PI * 2;
      const radius = 5 + Math.pow(Math.random(), 0.7) * 22;
      angles[i] = angle;
      radii[i] = radius;
      speeds[i] = (0.4 + Math.random() * 0.6) / radius;
      yOff[i] = (Math.random() - 0.5) * 0.8;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = yOff[i];
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      // heart parametric target
      const t = Math.random() * Math.PI * 2;
      const scale = 0.7;
      const hx =
        16 * Math.pow(Math.sin(t), 3) * scale;
      const hy =
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
        scale;
      // give the heart depth by extruding slightly + jitter
      const depth = (Math.random() - 0.5) * 3;
      const jitter = 0.6;
      heartTargets[i * 3] = hx + (Math.random() - 0.5) * jitter;
      heartTargets[i * 3 + 1] = hy + (Math.random() - 0.5) * jitter;
      heartTargets[i * 3 + 2] = depth;

      // colors
      const mix = Math.random();
      const col = mix < 0.7 ? c1 : mix < 0.95 ? c2 : c3;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleTexture = makeParticleTexture();
    const material = new THREE.PointsMaterial({
      size: 0.35,
      map: particleTexture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.95,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Background starfield
    const starCount = 1200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 300;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 300;
      starPos[i * 3 + 2] = -50 - Math.random() * 150;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.4,
        transparent: true,
        opacity: 0.7,
      }),
    );
    scene.add(stars);

    // Interaction
    let mouseX = 0;
    let mouseY = 0;

    const onMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMouseMove);

    // Animation
    const clock = new THREE.Clock();
    let heartProgress = 0; // 0 = disk, 1 = full heart
    let raf = 0;

    const tmp = new THREE.Vector3();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;

      if (activeRef.current) {
        heartProgress = Math.min(1, heartProgress + dt * 0.35);
      }

      const pos = geometry.attributes.position.array as Float32Array;
      const breathe = 1 + Math.sin(time * 1.8) * 0.05;

      for (let i = 0; i < COUNT; i++) {
        // advance orbit
        angles[i] += speeds[i] * dt * 1.4;
        const a = angles[i];
        const r = radii[i];
        const diskX = Math.cos(a) * r;
        const diskY = yOff[i];
        const diskZ = Math.sin(a) * r;

        if (heartProgress <= 0.001) {
          pos[i * 3] = diskX;
          pos[i * 3 + 1] = diskY;
          pos[i * 3 + 2] = diskZ;
          continue;
        }

        const tx = heartTargets[i * 3] * breathe;
        const ty = heartTargets[i * 3 + 1] * breathe;
        const tz = heartTargets[i * 3 + 2] * breathe;

        // smooth blend disk -> heart
        const k = easeInOut(heartProgress);
        pos[i * 3] = diskX * (1 - k) + tx * k;
        pos[i * 3 + 1] = diskY * (1 - k) + ty * k;
        pos[i * 3 + 2] = diskZ * (1 - k) + tz * k;
      }
      geometry.attributes.position.needsUpdate = true;

      // Rotate the whole system for style
      points.rotation.y += dt * 0.15;
      if (heartProgress > 0.5) {
        points.rotation.y += dt * 0.05;
      }

      // Hide black hole core as heart forms
      const coreVisibility = 1 - heartProgress;
      core.scale.setScalar(Math.max(0.001, coreVisibility));
      glowMat.opacity = 0.6 + Math.sin(time * 2) * 0.1;
      const glowScale = 22 * (1 - heartProgress * 0.4);
      glow.scale.set(glowScale, glowScale, 1);

      // Interactive camera parallax based on mouse
      const targetCamX = mouseX * 25;
      const targetCamY = mouseY * 25;
      
      camera.position.x += (targetCamX - camera.position.x) * 0.03;
      camera.position.y += (targetCamY - camera.position.y) * 0.03;
      
      // Keep looking at the center
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      geometry.dispose();
      material.dispose();
      particleTexture.dispose();
      glowTexture.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      starGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" />;
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function makeParticleTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.2, "rgba(255,150,220,0.9)");
  g.addColorStop(0.5, "rgba(255,20,147,0.4)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function makeGlowTexture(): THREE.Texture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,102,204,0.9)");
  g.addColorStop(0.3, "rgba(255,20,147,0.5)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}