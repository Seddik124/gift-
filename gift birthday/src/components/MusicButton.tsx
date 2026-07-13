import { useState } from "react";
import { motion } from "framer-motion";

interface MusicButtonProps {
  onToggle: () => boolean; // returns new muted state
}

export function MusicButton({ onToggle }: MusicButtonProps) {
  const [isMuted, setIsMuted] = useState(false);

  const handleClick = () => {
    const newMuted = onToggle();
    setIsMuted(newMuted);
  };

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 2, duration: 0.5, type: "spring" }}
      onClick={handleClick}
      title={isMuted ? "Play music" : "Mute music"}
      className="fixed bottom-6 right-6 z-[200] w-11 h-11 rounded-full flex items-center justify-center border border-white/20 bg-black/40 backdrop-blur-md text-white/80 hover:text-white hover:bg-black/60 transition-all duration-300 shadow-lg"
    >
      {isMuted ? (
        /* Muted icon */
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <line x1="23" y1="9" x2="17" y2="15"/>
          <line x1="17" y1="9" x2="23" y2="15"/>
        </svg>
      ) : (
        /* Playing icon — musical note */
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18V5l12-2v13"/>
          <circle cx="6" cy="18" r="3"/>
          <circle cx="18" cy="16" r="3"/>
        </svg>
      )}

      {/* Pulsing ring when playing */}
      {!isMuted && (
        <motion.span
          className="absolute inset-0 rounded-full border border-pink-400/40"
          animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </motion.button>
  );
}
