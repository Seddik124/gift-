import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";

interface MemoriesSceneProps {
  onComplete: () => void;
}

const memories = [
  {
    id: 1,
    title: "First conversation",
    icon: "💬",
    description: "hhh kona manhkiouch ma baadhna asln hhh kona sbeh el 5ir besif n9ouloha",
  },
  {
    id: 2,
    title: "First laugh",
    icon: "🌸",
    description: "kant wa9tha ala prof el arabiya aka el mast hh nsit esmouu ken ttfakrouchi",
  },
  {
    id: 3,
    title: "First coffee",
    icon: "☕",
    description: "kant fi aka el hoka fi nadhourr ama mhleha lha9 ahsne 9hwa chrabthaa ama el 9hwa shiha eli 9rib ti7 fiha ruuh kent fi soussa hhhh wa9tha ghdhobt aliya 5ater wa5rt alik",
  },
  { id: 4, title: "First 'I love you'", icon: "💕", description: "The words that changed my universe." },
  {
    id: 5,
    title: "Today",
    icon: "🎂",
    description: "baad hedha lkoll b9ina ana wayek ou hedhom lkolhom bech yb9zlna dhekrayat mahlehom nhkiouhom lsgharna nchalh nhar a5r ou tl9ana nadhe7kou ala rwahnaa",
  },
];

function MemoryCard({ memory, index }: { memory: any, index: number }) {
  const [isHovered, setIsHovered] = useState(false);
  const isEven = index % 2 === 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay: index * 0.2 }}
      className={`relative flex items-center w-full my-12 ${isEven ? 'justify-start' : 'justify-end'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Connector Line to Center */}
      <div className={`absolute top-1/2 w-1/2 h-px bg-pink-500/30 ${isEven ? 'left-1/2' : 'right-1/2'}`} />

      {/* Center Dot */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-pink-400 shadow-[0_0_10px_rgba(255,20,147,0.8)] z-10" />

      {/* Card */}
      <div className={`w-[45%] p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-pink-400/50 transition-colors duration-500 relative overflow-hidden group`}>
        
        {/* Placeholder for actual image */}
        <div className="w-full h-32 md:h-48 mb-4 rounded-xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center text-5xl">
          {memory.icon}
        </div>
        
        <h3 className="text-xl md:text-2xl font-light text-white mb-2">{memory.title}</h3>
        <p className="text-sm md:text-base text-white/60 font-light">{memory.description}</p>

        {/* Floating Hearts on Hover */}
        <AnimatePresence>
          {isHovered && (
            <>
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0, y: 0, x: 0 }}
                  animate={{ 
                    opacity: [0, 1, 0], 
                    scale: [0.5, 1.2, 1], 
                    y: -100 - Math.random() * 50,
                    x: (Math.random() - 0.5) * 100
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, delay: i * 0.1, ease: "easeOut" }}
                  className="absolute bottom-10 left-1/2 text-pink-400 pointer-events-none"
                >
                  <Heart fill="currentColor" size={20 + Math.random() * 10} />
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function MemoriesScene({ onComplete }: MemoriesSceneProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(10px)" }}
      transition={{ duration: 1.5 }}
      className="absolute inset-0 z-50 overflow-y-auto no-scrollbar py-20 px-4 md:px-12 bg-black/40"
    >
      <div className="max-w-4xl mx-auto relative">
        <motion.h2 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-6xl text-center font-light text-white tracking-widest mb-20"
          style={{ textShadow: "0 0 20px rgba(255, 102, 204, 0.6)" }}
        >
          Our Journey
        </motion.h2>

        {/* Vertical Center Line */}
        <div className="absolute left-1/2 top-32 bottom-32 w-px bg-gradient-to-b from-transparent via-pink-500/50 to-transparent -translate-x-1/2" />

        <div className="relative z-10 flex flex-col items-center">
          {memories.map((mem, i) => (
            <MemoryCard key={mem.id} memory={mem} index={i} />
          ))}
        </div>

        {/* Removed the "Why I Love You" button as requested */}
      </div>
    </motion.div>
  );
}
