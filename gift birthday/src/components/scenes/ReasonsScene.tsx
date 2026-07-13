import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X } from "lucide-react";

interface ReasonsSceneProps {
  onComplete: () => void;
}

const reasons = [
  "your smile makes my worst days better.",
  "you believe in me even when I don't.",
  "you are my safest place in the world.",
  "your laugh is my favorite sound.",
  "you always know how to make me feel special.",
  "of the way you look at me.",
  "you inspire me to be a better person.",
  "every moment with you feels like magic.",
  "you understand my silence.",
  "you hold my hand when I'm scared.",
  "of your beautiful, kind heart.",
  "you tolerate my weird jokes.",
  "you make ordinary days extraordinary.",
  "of the way you care for others.",
  "you remember the little things.",
  "home is wherever you are.",
  "you challenge me to grow.",
  "of your endless patience with me.",
  "you light up every room you walk into.",
  "you are my biggest supporter.",
  "you are incredibly strong.",
  "I simply can't imagine my life without you."
];

function FlipCard({ reason, index }: { reason: string, index: number }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="relative w-full aspect-square cursor-pointer perspective-1000"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="w-full h-full preserve-3d relative"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100, damping: 20 }}
      >
        {/* Front */}
        <div className="absolute inset-0 backface-hidden flex items-center justify-center p-4 rounded-xl bg-white/5 border border-pink-500/20 backdrop-blur-sm shadow-lg hover:shadow-[0_0_15px_rgba(255,20,147,0.3)] transition-shadow">
          <span className="text-4xl text-pink-400 opacity-50 font-light">{index + 1}</span>
        </div>

        {/* Back */}
        <div className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-4 rounded-xl bg-pink-500/10 border border-pink-400/40 backdrop-blur-md shadow-[0_0_20px_rgba(255,20,147,0.2)] text-center" style={{ transform: "rotateY(180deg)" }}>
          <span className="text-pink-300 mb-2">❤️</span>
          <p className="text-sm md:text-base text-white font-light leading-relaxed">
            Because {reason}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export function ReasonsScene({ onComplete }: ReasonsSceneProps) {
  const [showSecret, setShowSecret] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 1.5 }}
      className="absolute inset-0 z-50 overflow-y-auto no-scrollbar py-20 px-4 md:px-12 bg-black/50"
    >
      <div className="max-w-6xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 
            className="text-3xl md:text-5xl font-light text-white tracking-widest mb-4"
            style={{ textShadow: "0 0 20px rgba(255, 102, 204, 0.6)" }}
          >
            22 Reasons Why
          </h2>
          <p className="text-white/60 font-light tracking-wider">Tap a card to reveal</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
          {reasons.map((reason, i) => (
            <FlipCard key={i} reason={reason} index={i} />
          ))}
        </div>

        <div className="flex justify-center mt-20 mb-20 relative">
          <button
            onClick={onComplete}
            className="px-8 py-3 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white tracking-widest uppercase hover:bg-white/20 transition-all duration-300"
          >
            The End ➔
          </button>
          
          {/* Secret Button */}
          <button 
            onClick={() => setShowSecret(true)}
            className="absolute -right-4 -bottom-4 md:right-10 md:bottom-2 text-white/20 hover:text-yellow-200 transition-colors duration-500"
          >
            <Star size={12} />
          </button>
        </div>
      </div>

      {/* Secret Modal */}
      <AnimatePresence>
        {showSecret && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative max-w-md w-full bg-gradient-to-br from-[#2a0845] to-[#6441A5] p-8 rounded-3xl border border-pink-400/30 shadow-[0_0_50px_rgba(255,20,147,0.3)] text-center"
            >
              <button 
                onClick={() => setShowSecret(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
              
              <h3 className="text-2xl text-pink-200 font-light mb-6 tracking-wide">
                Why You Are My Favorite Human ❤️
              </h3>
              
              <div className="space-y-4 text-white/90 font-light text-lg">
                <p>Honestly? Because you let me steal your fries even when you said you weren't sharing.</p>
                <p>Because your weirdness perfectly matches my weirdness.</p>
                <p>And most importantly, because you're you. Never change.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
