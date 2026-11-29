"use client";

import { useEffect } from "react";
import { isSoundOn, subscribeSound } from "@/lib/sound";

const VOLUME = 0.15; // 裏で静かに流れるくらい
const FADE_IN_MS = 2500, FADE_OUT_MS = 600;

/**
 * BGM（mangmaru「Cotton Candy」/ Pixabay）。ナビの音ボタンがオンのあいだ、全ページで小さくループ再生する
 * ページを移動しても途切れないよう、ルートレイアウトに置く。タブが裏にあるときは止める
 */
export default function BackgroundMusic() {
  useEffect(() => {
    const bgm = new Audio("/sounds/bgm.m4a");
    bgm.loop = true;
    bgm.preload = "none";
    bgm.volume = 0;
    let raf = 0;

    // 音量を target までなめらかに変え、0 になったら止める
    const fadeTo = (target: number, ms: number) => {
      cancelAnimationFrame(raf);
      const from = bgm.volume, start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / ms);
        bgm.volume = from + (target - from) * t;
        if (t < 1) raf = requestAnimationFrame(step);
        else if (target === 0) bgm.pause();
      };
      raf = requestAnimationFrame(step);
    };

    const sync = () => {
      if (isSoundOn() && !document.hidden) {
        if (bgm.paused) bgm.play().catch(() => {});
        fadeTo(VOLUME, FADE_IN_MS);
      } else if (!bgm.paused) {
        fadeTo(0, FADE_OUT_MS);
      }
    };

    const unsubscribe = subscribeSound(sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      unsubscribe();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(raf);
      bgm.pause();
    };
  }, []);

  return null;
}
