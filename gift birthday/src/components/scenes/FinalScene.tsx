import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";

export function FinalScene() {
  const [phase, setPhase] = useState<"text" | "stars">("text");

  useEffect(() => {
    const timer = setTimeout(() => {
      setPhase("stars");
    }, 8000); // Wait 8 seconds before showing the final names

    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 3 }}
      className="absolute inset-0 z-[100] flex items-center justify-center bg-black"
    >
      <AnimatePresence mode="wait">
        {phase === "text" && (
          <motion.div
            key="text"
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(10px)" }}
            transition={{ duration: 2.5 }}
            className="max-w-2xl text-center px-6"
          >
            <p className="text-xl md:text-3xl text-white/90 font-light leading-loose tracking-wide mb-8">
              "If I could choose one birthday to celebrate forever, it would always be yours."
            </p>
            <p className="text-2xl md:text-4xl text-pink-300 font-extralight tracking-widest" style={{ textShadow: "0 0 20px rgba(255, 102, 204, 0.5)" }}>
              Happy Birthday, my love. ❤️
            </p>
          </motion.div>
        )}

        {phase === "stars" && (
          <motion.div
            key="stars"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 3 }}
            className="flex flex-col items-center justify-center space-y-8"
          >
            <div className="flex flex-col md:flex-row items-center gap-6 text-3xl md:text-5xl font-extralight tracking-[0.2em] text-white/90 text-center" style={{ textShadow: "0 0 15px rgba(255, 255, 255, 0.5)" }}>
              {/* Show only 'Mon' (removed the separate 'Amour' word) */}
              <span className="block">Mon</span>
              
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.8, 1, 0.8]
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="text-pink-500"
                style={{ filter: "drop-shadow(0 0 15px rgba(255, 20, 147, 0.8))" }}
              >
                <Heart fill="currentColor" size={40} />
              </motion.div>
              
              <span className="block max-w-4xl text-left md:text-left break-words">bathoul d'amour saghrounti ou ruuhy ou 3omrii ou 3inaya</span>
            </div>
            
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2, duration: 2 }}
              className="text-white/50 tracking-[0.3em] uppercase text-sm font-light mt-8"
            >
              Forever isn't enough.
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
