import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";

interface CakeSceneProps {
  onComplete: () => void;
}

function useCakeRenderer(wished: boolean) {
  const mountRef = useRef<HTMLDivElement>(null);
  const wishedRef = useRef(wished);

  useEffect(() => {
    wishedRef.current = wished;
  }, [wished]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const w = mount.clientWidth;
    const h = mount.clientHeight;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 4, 10);
    camera.lookAt(0, 1, 0);

    // Lights
    const ambient = new THREE.AmbientLight(0xfff0f5, 0.6);
    scene.add(ambient);
    const spotlight = new THREE.SpotLight(0xffffff, 2, 30, Math.PI / 6, 0.5);
    spotlight.position.set(5, 10, 5);
    spotlight.castShadow = true;
    scene.add(spotlight);

    // ── CAKE GROUP ──
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Bottom layer (chocolate)
    const layer1Geo = new THREE.CylinderGeometry(2.5, 2.6, 1.4, 64);
    const layer1Mat = new THREE.MeshStandardMaterial({ color: 0x3b1f0a, roughness: 0.8 });
    const layer1 = new THREE.Mesh(layer1Geo, layer1Mat);
    layer1.position.y = 0;
    layer1.castShadow = true;
    cakeGroup.add(layer1);

    // Cream between layers
    const cream1Geo = new THREE.CylinderGeometry(2.55, 2.55, 0.15, 64);
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.3 });
    const cream1 = new THREE.Mesh(cream1Geo, creamMat);
    cream1.position.y = 0.77;
    cakeGroup.add(cream1);

    // Top layer (pink / strawberry)
    const layer2Geo = new THREE.CylinderGeometry(2.0, 2.1, 1.2, 64);
    const layer2Mat = new THREE.MeshStandardMaterial({ color: 0xff69b4, roughness: 0.6 });
    const layer2 = new THREE.Mesh(layer2Geo, layer2Mat);
    layer2.position.y = 1.55;
    layer2.castShadow = true;
    cakeGroup.add(layer2);

    // Top icing
    const icingGeo = new THREE.CylinderGeometry(2.05, 2.05, 0.12, 64);
    const icingMat = new THREE.MeshStandardMaterial({ color: 0xfffaff, roughness: 0.2 });
    const icing = new THREE.Mesh(icingGeo, icingMat);
    icing.position.y = 2.21;
    cakeGroup.add(icing);

    // Icing drips (small spheres around top edge)
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const dripGeo = new THREE.SphereGeometry(0.22, 16, 16);
      const drip = new THREE.Mesh(dripGeo, icingMat);
      drip.position.set(Math.cos(angle) * 2.0, 2.05, Math.sin(angle) * 2.0);
      cakeGroup.add(drip);
    }

    // Strawberry decorations on top
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const berryGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const berryMat = new THREE.MeshStandardMaterial({ color: 0xff2244, roughness: 0.5 });
      const berry = new THREE.Mesh(berryGeo, berryMat);
      berry.position.set(Math.cos(angle) * 1.4, 2.35, Math.sin(angle) * 1.4);
      cakeGroup.add(berry);
    }

    // Small rose on top center
    const rosePetalMat = new THREE.MeshStandardMaterial({ color: 0xff1493, roughness: 0.4 });
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const petalGeo = new THREE.SphereGeometry(0.18, 16, 16);
      petalGeo.scale(1.2, 0.6, 0.8);
      const petal = new THREE.Mesh(petalGeo, rosePetalMat);
      petal.position.set(Math.cos(angle) * 0.25, 2.38, Math.sin(angle) * 0.25);
      cakeGroup.add(petal);
    }

    // ── CANDLES ──
    const candleLights: THREE.PointLight[] = [];
    const candleFlames: THREE.Mesh[] = [];
    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xffaa00,
      emissive: 0xffaa00,
      emissiveIntensity: 3,
    });

    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const cx = Math.cos(angle) * 1.0;
      const cz = Math.sin(angle) * 1.0;
      const cy = 2.27;

      // Candle body
      const candleGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.9, 16);
      const candleMat = new THREE.MeshStandardMaterial({ color: 0xffdde1 });
      const candle = new THREE.Mesh(candleGeo, candleMat);
      candle.position.set(cx, cy + 0.45, cz);
      cakeGroup.add(candle);

      // Flame
      const flameGeo = new THREE.ConeGeometry(0.07, 0.2, 16);
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(cx, cy + 1.0, cz);
      cakeGroup.add(flame);
      candleFlames.push(flame);

      // Point light from flame
      const light = new THREE.PointLight(0xffaa33, 1.5, 4);
      light.position.set(cx, cy + 1.1, cz);
      cakeGroup.add(light);
      candleLights.push(light);
    }

    // ── ORBIT CONTROLS (manual drag) ──
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    let rotationX = 0;
    let rotationY = 0;

    const onMouseDown = (e: MouseEvent) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; };
    const onMouseUp = () => { isDragging = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      rotationY += dx * 0.01;
      rotationX += dy * 0.005;
      rotationX = Math.max(-0.5, Math.min(0.5, rotationX));
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onTouchStart = (e: TouchEvent) => { isDragging = true; prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    const onTouchEnd = () => { isDragging = false; };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      const dx = e.touches[0].clientX - prevMouse.x;
      const dy = e.touches[0].clientY - prevMouse.y;
      rotationY += dx * 0.01;
      rotationX += dy * 0.005;
      rotationX = Math.max(-0.5, Math.min(0.5, rotationX));
      prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    mount.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);
    mount.addEventListener("touchstart", onTouchStart);
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchmove", onTouchMove);

    // ── Fireflies ──
    const fireflyCount = 80;
    const fireflyGeo = new THREE.BufferGeometry();
    const fireflyPos = new Float32Array(fireflyCount * 3);
    const fireflySeeds = new Float32Array(fireflyCount);
    for (let i = 0; i < fireflyCount; i++) {
      fireflyPos[i * 3] = (Math.random() - 0.5) * 10;
      fireflyPos[i * 3 + 1] = Math.random() * 6;
      fireflyPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      fireflySeeds[i] = Math.random() * Math.PI * 2;
    }
    fireflyGeo.setAttribute("position", new THREE.BufferAttribute(fireflyPos, 3));
    const fireflyMat = new THREE.PointsMaterial({
      color: 0xffff88,
      size: 0.12,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
    fireflies.visible = false;
    scene.add(fireflies);

    // Animation
    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Auto-rotate + drag
      if (!isDragging) rotationY += 0.004;
      cakeGroup.rotation.y = rotationY;
      cakeGroup.rotation.x = rotationX;

      // Flame flicker
      if (!wishedRef.current) {
        candleFlames.forEach((flame, i) => {
          const flicker = Math.sin(t * 8 + i * 1.3) * 0.03;
          flame.scale.setScalar(1 + flicker);
          flame.material.emissiveIntensity = 2.5 + Math.sin(t * 6 + i) * 0.5;
        });
        candleLights.forEach((light, i) => {
          light.intensity = 1.5 + Math.sin(t * 7 + i * 1.7) * 0.4;
        });
        fireflies.visible = false;
      } else {
        // Candles blown: hide flames & lights
        candleFlames.forEach(f => { f.visible = false; });
        candleLights.forEach(l => { l.intensity = 0; });
        fireflies.visible = true;
        ambient.intensity = 0.15;
        spotlight.intensity = 0.2;

        // Animate fireflies
        const pos = fireflyGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < fireflyCount; i++) {
          pos[i * 3 + 1] += Math.sin(t * 0.8 + fireflySeeds[i]) * 0.01;
          pos[i * 3] += Math.cos(t * 0.5 + fireflySeeds[i]) * 0.005;
        }
        fireflyGeo.attributes.position.needsUpdate = true;
        fireflyMat.opacity = 0.5 + Math.sin(t * 2) * 0.3;
      }

      camera.position.y = 4 + Math.sin(t * 0.4) * 0.3;
      camera.lookAt(0, 1, 0);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!mount) return;
      const nw = mount.clientWidth;
      const nh = mount.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchmove", onTouchMove);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return mountRef;
}

export function CakeScene({ onComplete }: CakeSceneProps) {
  const [wished, setWished] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const mountRef = useCakeRenderer(wished);

  const handleWish = () => {
    setWished(true);
    setTimeout(() => setShowNext(true), 4000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-end pb-16"
    >
      {/* Three.js canvas container */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* UI Overlay */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-6 px-4">
        <AnimatePresence mode="wait">
          {!wished ? (
            <motion.div
              key="pre-wish"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 1 }}
              className="flex flex-col items-center space-y-5"
            >
              <h2
                className="text-3xl md:text-5xl font-extralight text-white tracking-widest"
                style={{ textShadow: "0 0 20px rgba(255,102,204,0.7)" }}
              >
                Happy Birthday
              </h2>
              <p className="text-lg text-pink-200/80 font-light tracking-wider">
                My Everything ❤️
              </p>
              <p className="text-xs text-white/40 tracking-widest uppercase">Drag to inspect</p>
              <button
                onClick={handleWish}
                className="px-8 py-3 rounded-full border border-pink-400/40 bg-pink-500/20 backdrop-blur-md text-white tracking-widest uppercase text-sm hover:bg-pink-500/40 transition-all duration-300 shadow-[0_0_20px_rgba(255,20,147,0.3)] hover:shadow-[0_0_35px_rgba(255,20,147,0.6)]"
              >
                ✨ Make a Wish
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="post-wish"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 1.5, duration: 2 }}
              className="flex flex-col items-center space-y-6"
            >
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 2 }}
                className="text-xl md:text-2xl font-light text-white/90 tracking-wider"
              >
                One wish has already come true...
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 3.5, duration: 2 }}
                className="text-2xl md:text-3xl text-pink-300 font-extralight tracking-widest"
                style={{ textShadow: "0 0 15px rgba(255,102,204,0.6)" }}
              >
                I found you. ❤️
              </motion.p>

              {showNext && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1 }}
                  onClick={onComplete}
                  className="mt-4 px-8 py-3 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white tracking-widest uppercase text-sm hover:bg-white/20 transition-all duration-300"
                >
                  Open Your Gift 🎁
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
