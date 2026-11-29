"use client";

import { useSyncExternalStore } from "react";
import { isSoundOn, setSoundOn, subscribeSound } from "@/lib/sound";

export default function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, isSoundOn, () => true);

  return (
    <button
      type="button"
      onClick={() => setSoundOn(!on)}
      aria-pressed={on}
      aria-label={on ? "Sound off" : "Sound on"}
      className="group inline-flex items-center justify-center w-8 h-8 rounded-full border border-zinc-200 bg-white/60 hover:border-[#a8305f]/50 hover:bg-[#a8305f]/5 transition-colors"
    >
      <svg
        className={`w-3.5 h-3.5 transition-colors ${on ? "text-[#a8305f]" : "text-zinc-400 group-hover:text-[#a8305f]"}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 5 6 9H2v6h4l5 4V5z" />
        {on ? (
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        ) : (
          <path d="m16 9 6 6M22 9l-6 6" />
        )}
      </svg>
    </button>
  );
}
