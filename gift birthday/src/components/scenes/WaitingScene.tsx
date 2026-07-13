import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock } from "lucide-react";

interface WaitingSceneProps {
  targetDate: Date;
  onComplete: () => void;
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export function WaitingScene({ targetDate, onComplete }: WaitingSceneProps) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, targetDate.getTime() - Date.now()),
  );
  // Start locked until the countdown reaches zero
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showLockMessage, setShowLockMessage] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      const ms = Math.max(0, targetDate.getTime() - Date.now());
      setRemaining(ms);

      if (ms <= 0) {
        if (!isUnlocked) setIsUnlocked(true);
        // Automatically proceed once when countdown finishes
        if (!completed) {
          setCompleted(true);
          onComplete();
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [targetDate, isUnlocked]);

  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const handleClick = () => {
    if (isUnlocked) {
      onComplete();
    } else {
      setShowLockMessage(true);
      setTimeout(() => setShowLockMessage(false), 3000);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(10px)" }}
      transition={{ duration: 1.5 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 cursor-pointer"
      onClick={handleClick}
    >
      {/* Background dark overlay to make it moody */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center max-w-2xl text-center">
        {/* Poetic Intro */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="space-y-4 mb-16"
        >
          <p className="text-xl md:text-2xl font-light text-white/80 tracking-wide">
            One special date.
          </p>
          <p className="text-xl md:text-2xl font-light text-white/90 tracking-wide">
            One extraordinary woman.
          </p>
          <p className="text-2xl md:text-3xl font-normal text-pink-300 tracking-wider" style={{ textShadow: "0 0 15px rgba(255, 102, 204, 0.5)" }}>
            One heart that beats only for you.
          </p>
        </motion.div>

        {/* Glassmorphism Countdown */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, delay: 1 }}
          className="flex gap-4 sm:gap-8 p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md shadow-2xl"
          style={{ boxShadow: "0 0 40px rgba(255, 20, 147, 0.15), inset 0 0 20px rgba(255, 255, 255, 0.05)" }}
        >
          {[
            { label: "Hours", value: hours },
            { label: "Minutes", value: minutes },
            { label: "Seconds", value: seconds },
          ].map((u) => (
            <div key={u.label} className="flex flex-col items-center min-w-[80px] sm:min-w-[100px]">
              <span 
                className="text-5xl sm:text-7xl font-extralight tabular-nums text-white"
                style={{ textShadow: "0 0 20px rgba(255, 255, 255, 0.5)" }}
              >
                {pad(u.value)}
              </span>
              <span className="mt-4 text-xs sm:text-sm uppercase tracking-[0.3em] text-white/50 font-light">
                {u.label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* removed test bypass button to ensure countdown blocks until completion */}

        {/* Lock Message */}
        <AnimatePresence>
          {showLockMessage && !isUnlocked && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute bottom-[-80px] flex items-center gap-3 px-6 py-3 rounded-full bg-black/60 border border-white/10 backdrop-blur-md text-pink-200"
            >
              <Lock size={16} />
              <span className="text-sm tracking-wide font-light">Your surprise will bloom at midnight.</span>
            </motion.div>
          )}
        </AnimatePresence>
        
        <AnimatePresence>
          {isUnlocked && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute bottom-[-80px] text-white/80 tracking-widest uppercase text-sm font-light animate-pulse"
            >
              Click anywhere to begin
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
