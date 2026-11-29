"use client";

import { useEffect, useRef } from "react";

/**
 * InteractiveAvatar — 5方向フレーム連動アバター（透過・Canvas描画、親要素いっぱいに広がる）
 *
 * - 操作なし: PC作業（idle、ピンポンループ）
 * - マウスが動く: 方向ごとのフレームで視線追従（下側にあるときは作業に戻る）（方向をまたぐときは正面経由、切り替えはクロスフェード）
 * - 5秒操作なし: 作業に戻る
 * - クリック: 手を振る（wave）
 * - PC は高画質（hq 1080px）、タッチ端末は軽量（lite 540px）。タッチ端末: idle＋タップでwave
 * - 視差効果を減らす設定: 静止画＋クリックでwave
 * - 全フレームを読み込むまではデフォルト画像（idle の1枚目）を表示。読み込めないフレームは直前のフレームのまま
 */

const BASE = "/avatar";
// 画面上の角度（右=0°、反時計回り）。ファイル名の向きは見る人から見た向き
const DIRS: Record<string, number> = {
  right: 0, "top-right": 45, top: 90, "top-left": 135, left: 180,
};
const DIR_FRAMES = 20;
const SEQ = { idle: 120, wave: 72 };
const XFADE = 220, IDLE_RETURN_MS = 5000, CANVAS = 1080;

type Mode = "idle" | "follow" | "wave";

export default function InteractiveAvatar({ label }: { label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLButtonElement>(null);
  const fallbackRef = useRef<HTMLImageElement>(null);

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
        }
        im = seq.idle[seqI];
      } else if (mode === "wave") {
        if (step) { lastStep = now; seqI++; }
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

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseout", onLeave);
    el.addEventListener("click", onClick);
    canvas.addEventListener("contextlost", onLost);
    canvas.addEventListener("contextrestored", onRestored);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseout", onLeave);
      el.removeEventListener("click", onClick);
      canvas.removeEventListener("contextlost", onLost);
      canvas.removeEventListener("contextrestored", onRestored);
    };
  }, []);

  return (
    <button ref={wrapRef} type="button" aria-label={label} className="absolute inset-0 w-full h-full">
      {/* 全フレームを読み込むまでのデフォルト画像（作業中の1枚目） */}
      {/* eslint-disable-next-line @next/next/no-img-element -- canvas と同じ素材をそのまま重ねるため */}
      <img ref={fallbackRef} src={`${BASE}/lite/idle_001.webp`} alt="" className="absolute inset-0 w-full h-full" />
      <canvas ref={canvasRef} width={CANVAS} height={CANVAS} className="relative w-full h-full" />
    </button>
  );
}
