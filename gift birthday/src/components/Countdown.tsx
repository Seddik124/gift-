import { useEffect, useState } from "react";

interface CountdownProps {
  target: Date;
  onComplete: () => void;
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export function Countdown({ target, onComplete }: CountdownProps) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, target.getTime() - Date.now()),
  );

  useEffect(() => {
    const id = setInterval(() => {
      const ms = Math.max(0, target.getTime() - Date.now());
      setRemaining(ms);
      if (ms <= 0) {
        clearInterval(id);
        onComplete();
      }
    }, 250);
    return () => clearInterval(id);
  }, [target, onComplete]);

  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-center px-6">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,20,147,0.25), transparent 60%)",
        }}
      />
      <p className="relative mb-4 text-sm uppercase tracking-[0.4em] text-pink-300/70">
        Une surprise t'attend
      </p>
      <h1 className="relative mb-10 text-3xl font-light text-white sm:text-5xl">
        Rendez-vous à <span className="text-pink-400">minuit</span>
      </h1>
      <div className="relative flex gap-4 sm:gap-8">
        {[
          { label: "Heures", value: hours },
          { label: "Minutes", value: minutes },
          { label: "Secondes", value: seconds },
        ].map((u) => (
          <div
            key={u.label}
            className="flex min-w-[80px] flex-col items-center rounded-2xl border border-pink-500/20 bg-white/[0.03] px-4 py-5 backdrop-blur-sm sm:min-w-[110px]"
          >
            <span
              className="text-4xl font-light tabular-nums text-white sm:text-6xl"
              style={{ textShadow: "0 0 24px rgba(255,20,147,0.6)" }}
            >
              {pad(u.value)}
            </span>
            <span className="mt-2 text-[10px] uppercase tracking-widest text-pink-200/60 sm:text-xs">
              {u.label}
            </span>
          </div>
        ))}
      </div>
      <p className="relative mt-10 max-w-md text-sm text-white/50">
        Reviens à minuit pour découvrir ton cadeau ❤
      </p>
    </div>
  );
}