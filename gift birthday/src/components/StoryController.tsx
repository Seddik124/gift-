import { useState, Suspense, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { WaitingScene } from "./scenes/WaitingScene";
import { FlowerExplosion } from "./scenes/FlowerExplosion";
import { LoveLetterScene } from "./scenes/LoveLetterScene";
import { MemoriesScene } from "./scenes/MemoriesScene";
import { ReasonsScene } from "./scenes/ReasonsScene";
import { FinalScene } from "./scenes/FinalScene";
import { MusicButton } from "./MusicButton";
import { useAudioManager } from "@/hooks/useAudioManager";

export type Scene =
  | "WAITING"
  | "FLOWERS"
  | "CAKE"
  | "LETTER"
  | "MEMORIES"
  | "REASONS"
  | "FINAL";

// Which track plays for each scene
const SCENE_TRACKS: Partial<Record<Scene, "attente" | "birthday" | "lettre">> = {
  WAITING:   "attente",
  FLOWERS:   "birthday",
  CAKE:      "birthday",
  LETTER:    "lettre",
  MEMORIES:  "lettre",
  REASONS:   "lettre",
  FINAL:     "lettre",
};

interface StoryControllerProps {
  targetDate: Date;
}

export function StoryController({ targetDate }: StoryControllerProps) {
  const [currentScene, setCurrentScene] = useState<Scene>("WAITING");
  const [mounted, setMounted] = useState(false);
  const [CakeSceneComponent, setCakeSceneComponent] = useState<any>(null);
  const [isLocked, setIsLocked] = useState(() => Date.now() < targetDate.getTime());

  const { playTrack, toggleMute } = useAudioManager();

  // Client-side only init
  useEffect(() => {
    setMounted(true);
    // Queue attente.mp3 — will auto-start on the first user gesture (click/tap)
    playTrack("attente");

    // Lazy-load the 3D cake (avoids SSR crash with Three.js)
    import("./scenes/CakeScene")
      .then((m) => setCakeSceneComponent(() => m.CakeScene))
      .catch(console.error);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update locked state until the targetDate passes
  useEffect(() => {
    const id = setInterval(() => {
      setIsLocked(Date.now() < targetDate.getTime());
    }, 500);
    return () => clearInterval(id);
  }, [targetDate]);

  const nextScene = useCallback(
    (scene: Scene) => {
      setCurrentScene(scene);
      const track = SCENE_TRACKS[scene];
      if (track) playTrack(track);
    },
    [playTrack]
  );

  if (!mounted) return null;

  return (
    <div className="contents">
      {/* Floating music button — always visible */}
      <MusicButton onToggle={toggleMute} />
      {/* Floating skip button — jumps straight to FINAL (disabled while locked) */}
      <button
        onClick={() => {
          if (isLocked) return;
          nextScene("FINAL");
        }}
        title={isLocked ? "Locked until countdown ends" : "Skip to final"}
        aria-disabled={isLocked}
        className={
          "fixed bottom-6 right-20 z-[200] w-11 h-11 rounded-full flex items-center justify-center border border-white/20 backdrop-blur-md transition-all duration-300 shadow-lg " +
          (isLocked
            ? "bg-black/20 text-white/40 cursor-not-allowed"
            : "bg-black/30 text-white/80 hover:text-white hover:bg-black/50")
        }
      >
        {/* Fast-forward / skip icon */}
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="2 3 12 12 2 21 2 3" />
          <polygon points="13 3 23 12 13 21 13 3" />
        </svg>
      </button>

      <AnimatePresence mode="wait">
        {currentScene === "WAITING" && (
          <WaitingScene
            key="waiting"
            targetDate={targetDate}
            onComplete={() => nextScene("FLOWERS")}
          />
        )}

        {currentScene === "FLOWERS" && (
          <FlowerExplosion key="flowers" onComplete={() => nextScene("CAKE")} />
        )}

        {currentScene === "CAKE" && (
          <Suspense
            fallback={
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-black text-white font-light tracking-widest">
                Preparing a surprise...
              </div>
            }
          >
            {CakeSceneComponent ? (
              <CakeSceneComponent
                key="cake"
                onComplete={() => nextScene("LETTER")}
              />
            ) : (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-black text-white font-light tracking-widest">
                Loading 3D...
              </div>
            )}
          </Suspense>
        )}

        {currentScene === "LETTER" && (
          <LoveLetterScene
            key="letter"
            onComplete={() => nextScene("MEMORIES")}
          />
        )}

        {currentScene === "MEMORIES" && (
          <MemoriesScene
            key="memories"
            // Skip the "REASONS" scene and go directly to final
            onComplete={() => nextScene("FINAL")}
          />
        )}

        {currentScene === "REASONS" && (
          <ReasonsScene
            key="reasons"
            onComplete={() => nextScene("FINAL")}
          />
        )}

        {currentScene === "FINAL" && <FinalScene key="final" />}
      </AnimatePresence>
    </div>
  );
}
