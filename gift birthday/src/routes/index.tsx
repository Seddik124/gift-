import { createFileRoute } from "@tanstack/react-router";
import { BlackHoleHeart } from "@/components/BlackHoleHeart";
import { Countdown } from "@/components/Countdown";
import { StoryController } from "@/components/StoryController";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Pour toi ❤️" },
      { name: "description", content: "Un cœur de particules, rien que pour toi." },
    ],
  }),
});

function Index() {
  const [unlocked, setUnlocked] = useState(true); // TODO: remettre false pour la vraie date

  // Midnight target — recomputed once on mount
  const [target] = useState(() => {
    const t = new Date();
    t.setHours(24, 0, 0, 0);
    return t;
  });

  useEffect(() => {
    if (Date.now() >= target.getTime()) setUnlocked(true);
  }, [target]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black flex items-center justify-center">
      {/* 
        The BlackHoleHeart remains as the interactive background 
        We pass 'true' to active so it forms the heart, or we could link it to the story state later.
      */}
      <BlackHoleHeart active={true} />
      
      <StoryController targetDate={target} />
    </main>
  );
}
