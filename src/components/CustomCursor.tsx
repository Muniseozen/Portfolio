"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { isStarted, subscribeSound } from "@/lib/sound";

export default function CustomCursor() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const opacity = useMotionValue(0);
  const isHover = useMotionValue(0);
  const isTouchRef = useRef(false);
  // 最初のクリックまでは「Click to start」と出す（ブラウザは操作するまで音を出せないため。クリックで BGM が鳴り、アバターが挨拶する）
  const started = useSyncExternalStore(subscribeSound, isStarted, () => false);

  // Ring follows with a soft spring delay
  const springConfig = { damping: 25, stiffness: 300, mass: 0.5 };
  const ringX = useSpring(mouseX, springConfig);
  const ringY = useSpring(mouseY, springConfig);

  // Hover transitions: 0/1 を切り替えるだけだと一瞬で変わるため、スプリングで補間する。
  // 輪は 52px 固定で scale を変える（width/height を動かすとレイアウト計算が毎フレーム走る）
  const hover = useSpring(isHover, { stiffness: 400, damping: 30 });
  const ringScale = useTransform(hover, [0, 1], [32 / 52, 1]);
  const ringBg = useTransform(hover, [0, 1], ["rgba(168,48,95,0)", "rgba(168,48,95,0.08)"]);
  const dotScale = useTransform(hover, [0, 1], [1, 0]);

  // 「Click to start」が出ているあいだはホイールでスクロールさせない（クリックかキー入力でスタートしてから）
  // スマホはこの表示が出ないので止めない。overflow: hidden だとスクロールバーが消えて横にずれるため、ホイールだけ止める
  useEffect(() => {
    if (started || "ontouchstart" in window) return;
    const block = (e: WheelEvent) => e.preventDefault();
    window.addEventListener("wheel", block, { passive: false });
    return () => window.removeEventListener("wheel", block);
  }, [started]);

  useEffect(() => {
    if ("ontouchstart" in window) {
      isTouchRef.current = true;
      return;
    }

    document.body.style.cursor = "none";

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      opacity.set(1);
    };

    const handlePointerOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      // リンク・ボタンと、data-cursor="click" の要素（About の社員証など、クリックできる div）の上では輪を大きくする
      const hit = t.tagName === "A" || t.tagName === "BUTTON" || t.closest("a") || t.closest("button") || t.closest('[data-cursor="click"]');
      isHover.set(hit ? 1 : 0);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseover", handlePointerOver, { passive: true });
    document.addEventListener("mouseleave", () => opacity.set(0));
    document.addEventListener("mouseenter", () => opacity.set(1));

    return () => {
      document.body.style.cursor = "";
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handlePointerOver);
    };
  }, [mouseX, mouseY, opacity, isHover]);

  if (typeof window !== "undefined" && "ontouchstart" in window) return null;

  return (
    <>
      {/* Center dot — follows mouse exactly */}
      <motion.div
        style={{ x: mouseX, y: mouseY, opacity, scale: dotScale }}
        className="fixed top-0 left-0 z-[9999] pointer-events-none"
      >
        <div
          className={`w-[5px] h-[5px] rounded-full -translate-x-1/2 -translate-y-1/2 transition-opacity ${started ? "" : "opacity-0"}`}
          style={{ background: "linear-gradient(135deg, #a8305f, #e88560)" }}
        />
      </motion.div>

      {/* Gradient ring — follows with spring delay */}
      <motion.div
        style={{ x: ringX, y: ringY, opacity }}
        className="fixed top-0 left-0 z-[9998] pointer-events-none"
      >
        <motion.div
          style={{ scale: ringScale, backgroundColor: ringBg }}
          className="w-[52px] h-[52px] -ml-[26px] -mt-[26px] rounded-full border-2 border-[#d4567e]/60 border-solid"
        />
        <AnimatePresence>
          {!started && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.25 } }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="absolute w-[68px] h-[68px] -left-[34px] -top-[34px] rounded-full bg-[#a8305f] text-white flex flex-col items-center justify-center text-xs font-bold leading-tight shadow-md"
            >
              <span>Click</span>
              <span className="font-normal">to start</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
