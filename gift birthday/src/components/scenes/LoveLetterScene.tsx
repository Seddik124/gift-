import { motion } from "framer-motion";

interface LoveLetterSceneProps {
  onComplete: () => void;
}

const letterLines = [
  "My Love,",
  "",
  "I don't think words will ever be enough to explain what you truly mean to me.",
  "Before you came into my life, days were simply days. But somehow, you turned ordinary moments into memories I never want to lose.",
  "You have become my peace after difficult days, my smile when life feels heavy, and the person I always look forward to talking to.",
  "Thank you for being patient with me, for believing in me, and for loving me even with all my imperfections.",
  "Every dream I have for the future somehow includes you.",
  "You make my world softer, brighter, and infinitely more beautiful.",
  "Today isn't only your birthday.",
  "It's the day the world received someone who completely changed mine.",
  "Happy Birthday, my love.",
  "I hope this new year brings you happiness, success, laughter, and every beautiful thing your heart deserves.",
  "No matter how many birthdays pass...",
  "I promise that every year I'll find another way to remind you how deeply you're loved.",
  "",
  "Forever yours,",
  "❤️"
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 1.5, // 1.5s between each line
    }
  }
};

const lineVariants = {
  hidden: { opacity: 0, y: 10, filter: "blur(4px)" },
  visible: { 
    opacity: 1, 
    y: 0, 
    filter: "blur(0px)",
    transition: { duration: 1.5, ease: "easeOut" }
  }
};

export function LoveLetterScene({ onComplete }: LoveLetterSceneProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex items-center justify-center p-4 md:p-12 overflow-hidden"
    >
      {/* Warm beige paper background overlay (on top of space background) */}
      <div className="absolute inset-0 bg-[#f4ebd0]/90 backdrop-blur-md" style={{ mixBlendMode: 'normal' }} />

      <div className="relative z-10 w-full max-w-3xl max-h-full overflow-y-auto no-scrollbar pb-32 pt-12 px-6 md:px-16 text-[#2c1e16]">
        <h1 className="text-2xl md:text-4xl text-center mb-12 font-serif tracking-widest text-[#5c3a21] border-b border-[#5c3a21]/20 pb-4">
          To My Favorite Person ❤️
        </h1>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6 text-lg md:text-xl leading-relaxed"
          style={{ fontFamily: "'Georgia', serif" }} // Fallback elegant font
        >
          {letterLines.map((line, index) => (
            <motion.p key={index} variants={lineVariants} className={line === "❤️" ? "text-center text-3xl mt-12" : ""}>
              {line}
            </motion.p>
          ))}
          
          <motion.div 
            variants={lineVariants}
            className="flex justify-center mt-20"
          >
            <button
              onClick={onComplete}
              className="px-8 py-3 rounded-full border border-[#5c3a21]/30 bg-[#5c3a21]/5 text-[#5c3a21] tracking-widest uppercase hover:bg-[#5c3a21]/10 transition-all duration-300"
            >
              Our Story ➔
            </button>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
