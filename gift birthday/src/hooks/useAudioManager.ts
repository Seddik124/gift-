import { useRef, useEffect, useCallback } from "react";

export type Track = "attente" | "birthday" | "lettre";

const SRCS: Record<Track, string> = {
  // Files in the `public` folder currently include ".mp3.mp3" suffixes
  // (e.g. "attente.mp3.mp3"), so point to those exact filenames.
  attente:  "/attente.mp3.mp3",
  birthday: "/birthday.mp3.mp3",
  lettre:   "/lettre.mp3.mp3",
};

const TARGET_VOL = 0.75;
const FADE_DURATION_MS = 2000;

function fadeVolume(
  audio: HTMLAudioElement,
  from: number,
  to: number,
  duration: number,
  onDone?: () => void
) {
  const steps = 40;
  const intervalMs = duration / steps;
  const diff = to - from;
  let step = 0;

  audio.volume = Math.max(0, Math.min(1, from));

  const id = setInterval(() => {
    step++;
    audio.volume = Math.max(0, Math.min(1, from + (diff * step) / steps));
    if (step >= steps) {
      clearInterval(id);
      onDone?.();
    }
  }, intervalMs);

  return id;
}

export function useAudioManager() {
  // One HTMLAudioElement per track — created once, reused
  const audios = useRef<Record<Track, HTMLAudioElement> | null>(null);
  const currentTrack = useRef<Track | null>(null);
  const muted = useRef(false);
  const unlocked = useRef(false); // true after first user gesture

  // Lazily create elements (client-side only)
  const getAudios = useCallback(() => {
    if (!audios.current) {
      audios.current = {
        attente:  new Audio(SRCS.attente),
        birthday: new Audio(SRCS.birthday),
        lettre:   new Audio(SRCS.lettre),
      };
      (Object.values(audios.current) as HTMLAudioElement[]).forEach((a) => {
        a.loop = true;
        a.volume = 0;
        a.preload = "auto";
      });
    }
    return audios.current;
  }, []);

  // Play the audio element and fade in
  const startAudio = useCallback(
    (track: Track) => {
      const all = getAudios();
      const audio = all[track];
      audio.currentTime = 0;
      audio.volume = 0;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!muted.current) {
              fadeVolume(audio, 0, TARGET_VOL, FADE_DURATION_MS);
            }
          })
          .catch(() => {
            // Play was blocked — will be retried on next gesture
          });
      }
    },
    [getAudios]
  );

  // Switch track: fade out old, fade in new
  const playTrack = useCallback(
    (track: Track) => {
      if (track === currentTrack.current) return;
      const all = getAudios();
      const prev = currentTrack.current;
      currentTrack.current = track;

      // Fade out previous
      if (prev) {
        const prevAudio = all[prev];
        fadeVolume(prevAudio, prevAudio.volume, 0, FADE_DURATION_MS, () => {
          prevAudio.pause();
          prevAudio.currentTime = 0;
        });
      }

      // Start new track only if audio context is unlocked
      if (unlocked.current) {
        startAudio(track);
      }
      // Otherwise it will be started when the user first clicks (see useEffect below)
    },
    [getAudios, startAudio]
  );

  // Toggle mute
  const toggleMute = useCallback(() => {
    const all = getAudios();
    muted.current = !muted.current;
    const track = currentTrack.current;
    if (track) {
      if (muted.current) {
        fadeVolume(all[track], all[track].volume, 0, 800);
      } else {
        // If paused (blocked earlier), try to play now
        if (all[track].paused) {
          startAudio(track);
        } else {
          fadeVolume(all[track], all[track].volume, TARGET_VOL, 800);
        }
      }
    }
    return muted.current;
  }, [getAudios, startAudio]);

  // Register a one-time listener for the first user gesture
  useEffect(() => {
    const all = getAudios();

    const unlock = () => {
      if (unlocked.current) return;
      unlocked.current = true;

      // Start whatever track is queued
      const track = currentTrack.current;
      if (track && all[track].paused && !muted.current) {
        startAudio(track);
      }

      document.removeEventListener("click", unlock);
      document.removeEventListener("touchstart", unlock);
      document.removeEventListener("keydown", unlock);
    };

    document.addEventListener("click", unlock);
    document.addEventListener("touchstart", unlock);
    document.addEventListener("keydown", unlock);

    return () => {
      document.removeEventListener("click", unlock);
      document.removeEventListener("touchstart", unlock);
      document.removeEventListener("keydown", unlock);
      // Pause everything on unmount
      if (audios.current) {
        (Object.values(audios.current) as HTMLAudioElement[]).forEach((a) => a.pause());
      }
    };
  }, [getAudios, startAudio]);

  return { playTrack, toggleMute };
}
