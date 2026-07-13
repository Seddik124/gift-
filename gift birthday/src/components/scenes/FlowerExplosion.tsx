import { useEffect } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

interface FlowerExplosionProps {
  onComplete: () => void;
}

export function FlowerExplosion({ onComplete }: FlowerExplosionProps) {
  useEffect(() => {
    const duration = 5000;
    const end = Date.now() + duration;

    // Simulate flower petals with confetti
    const fireConfetti = typeof confetti === "function" ? confetti : (confetti as any).default || confetti;

    const frame = () => {
      try {
        fireConfetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#ffc0cb', '#ff69b4', '#ff1493', '#fff0f5']
        });
        fireConfetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#ffc0cb', '#ff69b4', '#ff1493', '#fff0f5']
        });
      } catch (e) {
        console.error("Confetti error:", e);
      }

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      } else {
        setTimeout(onComplete, 1500); // Wait a bit after explosion ends
      }
    };
    
    frame();
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
    >
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 0] }}
        transition={{ duration: 4, times: [0, 0.2, 1] }}
        className="text-white text-3xl font-light tracking-widest text-center"
        style={{ textShadow: "0 0 20px rgba(255, 102, 204, 0.8)" }}
      >
        The wait is over...
      </motion.div>
    </motion.div>
  );
}
