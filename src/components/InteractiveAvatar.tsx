"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { isSoundOn, subscribeSound } from "@/lib/sound";

/**
 * InteractiveAvatar — 5方向フレーム連動アバター（透過・Canvas描画、親要素いっぱいに広がる）
 *
 * - 操作なし: PC作業（idle、ピンポンループ）
 * - マウスが動く: 方向ごとのフレームで視線追従（下側にあるときは作業に戻る）（方向をまたぐときは正面経由、切り替えはクロスフェード）
 * - 5秒操作なし: 作業に戻る
 * - クリック: 手を振る（wave）。手が上がったところでチャット風のポップアップを順番に出す
 * - PC は高画質（hq 1080px）、タッチ端末は軽量（lite 540px）。タッチ端末: idle＋タップでwave
 * - 視差効果を減らす設定: 静止画＋クリックでwave
 * - 全フレームを読み込むまではデフォルト画像（idle の1枚目）を表示。読み込めないフレームは直前のフレームのまま
 * - 音がオンのときは、PC作業中（idle）で腕が動いているフレームの間だけタイピング音を鳴らす（画面外・タブが裏にあるとき・視差効果を減らす設定では鳴らさない）
 */

const BASE = "/avatar";
// 画面上の角度（右=0°、反時計回り）。ファイル名の向きは見る人から見た向き
// left-high は top-left と left の間（首をかしげて斜め上を見る）
const DIRS: Record<string, number> = {
  right: 0, "top-right": 45, top: 90, "top-left": 135, "left-high": 157.5, left: 180,
};
const DIR_FRAMES = 20;
const SEQ = { idle: 120, wave: 72 };
// idle で腕が動いて打っているフレーム（0始まり）。前後の折り返し付近は手が止まっているので鳴らさない
const TYPING_FROM = 21, TYPING_TO = 111;
export const AVATAR_TYPING_EVENT = "avatar-typing";
const HI_FRAME = 22; // wave でちょうど手が上がるフレーム（0始まり）。ここでポップアップを出す
// 手を振るたびに、チャットのように順番に出すセリフ
const LINES = ["Hi! You look great today!", "Want to see my work? Scroll down!"];
const LINE_GAP_MS = 1300; // 次のセリフを出すまでの間
const LINES_HOLD_MS = 2000; // 最後のセリフを出してから消すまでの時間
const XFADE = 220, IDLE_RETURN_MS = 5000, CANVAS = 1080;
// 素材の下端に入っている机の帯を、背景の机になじませる（吹き出しは切らないよう画像にだけかける）
const FADE_BOTTOM = { maskImage: "linear-gradient(to bottom, black 93%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, black 93%, transparent)" };

type Mode = "idle" | "follow" | "wave";

export default function InteractiveAvatar({ label }: { label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLButtonElement>(null);
  const fallbackRef = useRef<HTMLImageElement>(null);
  const [shown, setShown] = useState(0); // 今出ているセリフの数

  useEffect(() => {
    const el = wrapRef.current;
    const ctx = canvasRef.current?.getContext("2d");
    if (!el || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const FR = `${BASE}/${coarse ? "lite" : "hq"}`;
    const followEnabled = !reduced && !coarse;

    // ---- preload ----
    let toLoad = 0, loadedN = 0, started = false;
    const mk = (src: string) => {
      toLoad++;
      const im = new Image();
      im.onload = im.onerror = () => { loadedN++; };
      im.src = src;
      return im;
    };
    const dirs: Record<string, HTMLImageElement[]> = {};
    if (followEnabled)
      for (const d of Object.keys(DIRS))
        dirs[d] = Array.from({ length: DIR_FRAMES }, (_, i) => mk(`${FR}/${d}_${String(i).padStart(2, "0")}.webp`));
    const seq: Record<string, HTMLImageElement[]> = { idle: [], wave: [] };
    for (const [name, n] of Object.entries(SEQ))
      for (let i = 1; i <= n; i++) seq[name].push(mk(`${FR}/${name}_${String(i).padStart(3, "0")}.webp`));
    const center = mk(`${FR}/center_00.webp`);

    // ---- state ----
    let mode: Mode = "idle", seqI = 0, ping = 1, lastStep = 0, lastMove = 0;
    let inView = true;
    let lineTimers: number[] = [];
    const showLines = () => {
      lineTimers.forEach(clearTimeout);
      lineTimers = LINES.map((_, i) => window.setTimeout(() => setShown(i + 1), i * LINE_GAP_MS));
      lineTimers.push(window.setTimeout(() => setShown(0), (LINES.length - 1) * LINE_GAP_MS + LINES_HOLD_MS));
    };

    // ---- typing sound ----
    const typing = new Audio("/sounds/typing.m4a");
    typing.loop = true;
    typing.volume = 0.35;
    typing.preload = "none";
    let typingShown = false;
    const syncSound = () => {
      const typingNow = mode === "idle" && seqI >= TYPING_FROM && seqI <= TYPING_TO;
      // 打っている間だけ、浮かぶ PC 画面のコードが書き進む（Hero の FloatingLaptop が受け取る）
      const shown = typingNow && inView && !document.hidden;
      if (shown !== typingShown) {
        typingShown = shown;
        window.dispatchEvent(new CustomEvent(AVATAR_TYPING_EVENT, { detail: shown }));
      }
      const want = isSoundOn() && typingNow && inView && !document.hidden && !reduced;
      if (want && typing.paused) typing.play().catch(() => {});
      else if (!want && !typing.paused) typing.pause();
    };
    // Safari などは、クリック・キー入力の最中に一度再生した音しか後から鳴らせない
    // 最初の操作のときにタイピング音を無音で一瞬再生しておき、あとで作業に戻ったときに鳴るようにする
    const unlockEvents = ["pointerdown", "keydown", "touchend"];
    const unlockTyping = () => {
      unlockEvents.forEach((t) => window.removeEventListener(t, unlockTyping));
      if (!typing.paused) return;
      typing.muted = true;
      typing.play().then(() => { typing.pause(); typing.muted = false; syncSound(); }, () => { typing.muted = false; });
    };
    unlockEvents.forEach((t) => window.addEventListener(t, unlockTyping));
    let curDir = "right", tgtDir = "right", curMag = 0, tgtMag = 0;
    let pendingDir: string | null = null, pendingMag = 0;
    let prevImg: HTMLImageElement | null = null, fadeStart = 0, lastImg: HTMLImageElement | null = null;
    let raf = 0;

    const setMode = (m: Mode) => {
      if (m === mode) return;
      prevImg = lastImg; fadeStart = performance.now(); mode = m;
      if (m === "idle") { seqI = 0; ping = 1; }
      if (m === "wave") seqI = 0;
      if (m === "follow") curMag = 0;
      syncSound();
    };

    // マウスが下側（左下〜真下〜右下）にあるときは "bottom" を返す
    const pickDir = (nx: number, ny: number): string => {
      let ang = (Math.atan2(-ny, nx) * 180) / Math.PI;
      if (ang < 0) ang += 360;
      if (ang > 202.5 && ang < 337.5) return "bottom";
      let best = "right", bd = 1e9;
      for (const d of Object.keys(DIRS)) {
        let dd = Math.abs(DIRS[d] - ang);
        if (dd > 180) dd = 360 - dd;
        if (dd < bd) { bd = dd; best = d; }
      }
      return best;
    };

    const onMove = (e: MouseEvent) => {
      if (!followEnabled) return;
      lastMove = performance.now();
      if (mode === "wave") return;

      const r = el.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      const ny = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
      const mag = Math.min(1, Math.hypot(nx, ny) * 1.15);
      const d = pickDir(nx, ny);
      // 下側にマウスがあるときは作業に戻る
      if (d === "bottom") { setMode("idle"); return; }
      if (mode === "idle") setMode("follow");
      if (mag < 0.12) { tgtMag = 0; return; }
      if (d !== curDir && curMag > 0.12) { pendingDir = d; pendingMag = mag; tgtMag = 0; }
      else { tgtDir = d; pendingDir = null; tgtMag = mag; }
    };
    const onClick = () => { if (mode !== "wave") setMode("wave"); };

    // 読み込みに失敗・未完了のフレームは描かず、直前に描けたフレームを出し続ける（アバターが消えないように）
    const ready = (i: HTMLImageElement | null | undefined): i is HTMLImageElement => !!i && i.complete && i.naturalWidth > 0;
    let lastGood: HTMLImageElement | null = null;

    const draw = (want: HTMLImageElement | undefined, now: number) => {
      const im = ready(want) ? want : lastGood;
      if (!im) return;
      lastGood = im;
      ctx.clearRect(0, 0, CANVAS, CANVAS);
      const ft = Math.min(1, Math.max(0, (now - fadeStart) / XFADE));
      // 切り替え中は前のフレームを不透明のまま描き、その上に新しいフレームを重ねる（途中で全体が透けないように）
      const fading = !!prevImg && ft < 1 && ready(prevImg);
      if (fading) ctx.drawImage(prevImg!, 0, 0, CANVAS, CANVAS);
      ctx.globalAlpha = fading ? ft : 1;
      ctx.drawImage(im, 0, 0, CANVAS, CANVAS);
      ctx.globalAlpha = 1;
      if (ft >= 1) prevImg = null;
      lastImg = im;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!started) {
        if (loadedN < toLoad) return;
        started = true; lastStep = now;
        // 全フレームがそろったらデフォルト画像を隠してアニメーションに切り替える
        if (fallbackRef.current) fallbackRef.current.style.visibility = "hidden";
      }
      const step = now - lastStep > 83;
      let im: HTMLImageElement | undefined;
      if (mode === "idle") {
        if (step && !reduced) {
          lastStep = now; seqI += ping;
          if (seqI >= seq.idle.length - 1) { seqI = seq.idle.length - 1; ping = -1; }
          if (seqI <= 0) { seqI = 0; ping = 1; }
          syncSound();
        }
        im = seq.idle[seqI];
      } else if (mode === "wave") {
        if (step) { lastStep = now; seqI++; if (seqI === HI_FRAME) showLines(); }
        if (seqI >= seq.wave.length) { setMode("idle"); im = seq.idle[0]; }
        else im = seq.wave[seqI];
      } else {
        // follow
        curMag += (tgtMag - curMag) * 0.22;
        if (pendingDir && curMag < 0.1) { curDir = pendingDir; tgtDir = pendingDir; pendingDir = null; tgtMag = pendingMag; }
        if (!pendingDir) curDir = tgtDir;
        const set = dirs[curDir];
        const idx = Math.round(curMag * (set.length - 1));
        im = idx <= 0 ? center : set[idx];
        if (performance.now() - lastMove > IDLE_RETURN_MS) setMode("idle");
      }
      draw(im, now);
    };
    raf = requestAnimationFrame(tick);

    // カーソルがウィンドウの外に出たら作業に戻る
    const onLeave = (e: MouseEvent) => { if (!e.relatedTarget && mode === "follow") setMode("idle"); };
    // メモリ不足などで canvas が消された場合はデフォルト画像を出す
    const canvas = canvasRef.current!;
    const showFallback = (v: boolean) => { if (fallbackRef.current) fallbackRef.current.style.visibility = v ? "visible" : "hidden"; };
    const onLost = () => showFallback(true);
    const onRestored = () => { lastGood = null; showFallback(!started); };

    const io = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncSound(); });
    io.observe(el);
    const unsubscribeSound = subscribeSound(syncSound);
    document.addEventListener("visibilitychange", syncSound);

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseout", onLeave);
    el.addEventListener("click", onClick);
    // ページで最初にクリック・タップしたとき（カーソルの「Click to start」）にも、手を振って挨拶する
    window.addEventListener("pointerdown", onClick, { once: true });
    canvas.addEventListener("contextlost", onLost);
    canvas.addEventListener("contextrestored", onRestored);
    return () => {
      cancelAnimationFrame(raf);
      lineTimers.forEach(clearTimeout);
      io.disconnect();
      unsubscribeSound();
      unlockEvents.forEach((t) => window.removeEventListener(t, unlockTyping));
      document.removeEventListener("visibilitychange", syncSound);
      typing.pause();
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseout", onLeave);
      el.removeEventListener("click", onClick);
      window.removeEventListener("pointerdown", onClick);
      canvas.removeEventListener("contextlost", onLost);
      canvas.removeEventListener("contextrestored", onRestored);
    };
  }, []);

  return (
    <button ref={wrapRef} type="button" aria-label={label} className="absolute inset-0 w-full h-full rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-[#a8305f]/50">
      {/* 全フレームを読み込むまでのデフォルト画像（作業中の1枚目） */}
      {/* eslint-disable-next-line @next/next/no-img-element -- canvas と同じ素材をそのまま重ねるため */}
      <img ref={fallbackRef} src={`${BASE}/lite/idle_001.webp`} alt="" className="absolute inset-0 w-full h-full" style={FADE_BOTTOM} />
      <canvas ref={canvasRef} width={CANVAS} height={CANVAS} className="relative w-full h-full" style={FADE_BOTTOM} />
      {/* 手が上がったときに出るチャット風のポップアップ。セリフを順番に下へ積み、少ししたらまとめて消す。顔にかからないよう、PC は頭の左、スマホは頭の上に置く */}
      <span aria-hidden className="absolute bottom-[96%] right-[4%] lg:bottom-auto lg:right-[72%] lg:top-[40%] flex flex-col items-end gap-1.5 pointer-events-none">
        <AnimatePresence>
          {LINES.slice(0, shown).map((line) => (
            <motion.span
              key={line}
              initial={{ opacity: 0, y: 6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="origin-bottom-right whitespace-nowrap rounded-2xl rounded-br-md bg-white/90 px-3 py-1.5 text-xs lg:text-sm text-zinc-600 shadow-[0_2px_8px_-2px_rgba(80,40,30,0.18)]"
            >
              {line}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </button>
  );
}
