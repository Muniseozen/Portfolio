"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { getImageProps } from "next/image";
import { useLocale } from "@/i18n/LocaleContext";
import { isStarted, subscribeSound } from "@/lib/sound";
import InteractiveAvatar, { AVATAR_TYPING_EVENT } from "@/components/InteractiveAvatar";


const letterVariants = {
  hidden: { opacity: 0, y: 50, rotateX: -90 },
  visible: (i: number) => ({
    opacity: 1, y: 0, rotateX: 0,
    transition: { delay: i * 0.04, duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

// Floating Phone Mockup
function FloatingPhone({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay }}
      className={className}
    >
      <div
        className="relative animate-float"
        style={{ "--float-y": "-12px", "--float-r": "2deg", animationDuration: "5s" } as React.CSSProperties}
      >
        <div className="w-[130px] h-[260px] bg-zinc-800 rounded-[26px] p-[4px] shadow-2xl border border-zinc-700">
          <div className="w-full h-full bg-white rounded-[22px] relative overflow-hidden flex flex-col">
            {/* Notch */}
            <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-12 h-3.5 bg-zinc-900 rounded-full z-10" />

            {/* Status bar */}
            <div className="pt-6 px-3 pb-2 flex items-center justify-between">
              <span className="text-[7px] font-semibold text-zinc-800">9:41</span>
              <div className="flex gap-1 items-center">
                <div className="w-2.5 h-1.5 rounded-[1px] border border-zinc-400" />
                <div className="w-1.5 h-1.5 rounded-full border border-zinc-400" />
              </div>
            </div>

            {/* App header */}
            <div className="px-3 pb-2 flex items-center justify-between">
              <span className="text-[9px] font-bold text-zinc-900">Discover</span>
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#a8305f] to-[#e88560]" />
            </div>

            {/* Search bar */}
            <div className="mx-3 mb-3 h-5 rounded-full bg-zinc-100 flex items-center px-2.5 gap-1.5 border border-zinc-200">
              <svg className="w-2.5 h-2.5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <span className="text-[6px] font-medium text-zinc-400">Search projects...</span>
            </div>

            {/* Card */}
            <div className="mx-3 rounded-lg overflow-hidden mb-3 flex-shrink-0 shadow-sm">
              <div className="h-16 bg-gradient-to-br from-[#a8305f] via-[#d4567e] to-[#e88560] relative">
                <div className="absolute bottom-1.5 left-2 right-2">
                  <div className="h-1.5 bg-white/40 rounded w-3/4 mb-1" />
                  <div className="h-1.5 bg-white/20 rounded w-1/2" />
                </div>
              </div>
            </div>

            {/* List items */}
            <div className="px-3 flex-1 space-y-2">
              {[0.7, 0.5, 0.6].map((w, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-zinc-200 flex-shrink-0" style={{ background: i === 0 ? "linear-gradient(135deg, #d4567e, #e88560)" : undefined }} />
                  <div className="flex-1 space-y-1">
                    <div className="h-1.5 bg-zinc-300 rounded" style={{ width: `${w * 100}%` }} />
                    <div className="h-1.5 bg-zinc-200 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom nav */}
            <div className="mt-auto px-4 py-2.5 flex justify-around border-t border-zinc-100 bg-zinc-50/80">
              <div className="w-2 h-2 rounded-full bg-[#d4567e]" />
              <div className="w-2 h-2 rounded-full bg-zinc-300" />
              <div className="w-2 h-2 rounded-full bg-zinc-300" />
              <div className="w-2 h-2 rounded-full bg-zinc-300" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// PC 画面の最後の2行。アバターが打っている間だけ1文字ずつ書き進み、書き終えたら少し置いて書き直す
const TYPED_LINES: [string, string][][] = [
  [["colors", "text-blue-300"], [":", "text-white"], [" ", ""], ["[", "text-yellow-400"], [".pink", "text-pink-400"], [",", "text-white"], [" ", ""], [".orange", "text-orange-400"], [",", "text-white"], [" ", ""], [".purple", "text-fuchsia-400"], ["]", "text-yellow-400"], [",", "text-white"]],
  [["startPoint", "text-blue-300"], [":", "text-white"], [" ", ""], [".leading", "text-orange-300"], [",", "text-white"], [" ", ""], ["endPoint", "text-blue-300"], [":", "text-white"], [" ", ""], [".trailing", "text-orange-300"], ["))", "text-yellow-400"]],
];
// 各行・各トークンが全体の何文字目から始まるか（描画中に数え直さないよう先に計算しておく）
const TYPED_ROWS = (() => {
  let pos = 0;
  return TYPED_LINES.map((tokens) => {
    const parts = tokens.map(([text, cls]) => { const p = { text, cls, start: pos }; pos += text.length; return p; });
    return { end: pos, parts };
  });
})();
const TYPED_TOTAL = TYPED_ROWS[TYPED_ROWS.length - 1].end;

function TypingCode() {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const onTyping = (e: Event) => setTyping((e as CustomEvent<boolean>).detail);
    window.addEventListener(AVATAR_TYPING_EVENT, onTyping);
    return () => window.removeEventListener(AVATAR_TYPING_EVENT, onTyping);
  }, []);

  useEffect(() => {
    if (!typing || reduced) return;
    // 書き終えたら少し眺めてから消して書き直す。打つ間隔は少しばらつかせて人の手っぽくする
    const wait = count >= TYPED_TOTAL ? 1600 : 70 + Math.random() * 90;
    const t = window.setTimeout(() => setCount((c) => (c >= TYPED_TOTAL ? 0 : c + 1)), wait);
    return () => clearTimeout(t);
  }, [typing, count, reduced]);

  const shown = reduced ? TYPED_TOTAL : count;
  // カーソルは今書いている行に置く（書き終えたら最後の行の末尾）
  const caretRow = TYPED_ROWS.findIndex((r) => shown < r.end);
  const caretAt = caretRow === -1 ? TYPED_ROWS.length - 1 : caretRow;
  return TYPED_ROWS.map((row, ri) => (
    <span key={ri}>
      <br />
      <span className="ml-5">
        {row.parts.map((p, pi) => {
          const visible = p.text.slice(0, Math.max(0, shown - p.start));
          return visible && <span key={pi} className={p.cls}>{visible}</span>;
        })}
      </span>
      {!reduced && ri === caretAt && <span className="animate-caret inline-block w-[3px] h-[7px] -mb-[1px] ml-px bg-zinc-300" />}
    </span>
  ));
}

// Floating Laptop Mockup
function FloatingLaptop({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay }}
      className={className}
    >
      <div
        className="relative animate-float"
        style={{ "--float-y": "-10px", "--float-r": "-1deg", animationDuration: "6s", animationDelay: "0.5s" } as React.CSSProperties}
      >
        {/* Screen */}
        <div className="w-[190px] h-[125px] bg-zinc-800 rounded-t-lg p-[3px] shadow-2xl border border-zinc-700">
          <div className="w-full h-full bg-[#1e1e2e] rounded-t-md relative overflow-hidden">
            {/* Title bar */}
            <div className="flex items-center gap-1 px-2 py-1 bg-[#181825]">
              <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
              <div className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
              <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span className="text-[5px] text-zinc-500 ml-1.5 font-mono">ContentView.swift</span>
            </div>
            {/* Code（SwiftUI。グラデーションの色名でカラフルに見せる） */}
            <div className="px-2 py-1 text-[6px] font-mono leading-[1.7] whitespace-pre">
              <span className="text-purple-400">import</span> <span className="text-blue-400">SwiftUI</span>
              <br />
              <br />
              <span className="text-purple-400">struct</span> <span className="text-blue-300">ContentView</span><span className="text-white">:</span> <span className="text-blue-400">View</span> <span className="text-yellow-400">{"{"}</span>
              <br />
              <span className="ml-2 text-purple-400">var</span> <span className="text-blue-300">body</span><span className="text-white">:</span> <span className="text-purple-400">some</span> <span className="text-blue-400">View</span> <span className="text-yellow-400">{"{"}</span>
              <br />
              <span className="ml-3 text-blue-400">Text</span><span className="text-yellow-400">(</span><span className="text-green-400">&quot;Hello!&quot;</span><span className="text-yellow-400">)</span>
              <br />
              <span className="ml-4 text-white">.</span><span className="text-blue-300">font</span><span className="text-yellow-400">(</span><span className="text-white">.</span><span className="text-blue-300">title</span><span className="text-white">.</span><span className="text-blue-300">bold</span><span className="text-yellow-400">())</span>
              <br />
              <span className="ml-4 text-white">.</span><span className="text-blue-300">foregroundStyle</span><span className="text-yellow-400">(</span><span className="text-blue-400">LinearGradient</span><span className="text-yellow-400">(</span>
              <TypingCode />
            </div>
          </div>
        </div>
        {/* Base */}
        <div className="w-[190px] h-[8px] bg-gradient-to-b from-zinc-300 to-zinc-400 rounded-b-xl relative shadow-md">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-14 h-[3px] bg-zinc-400/60 rounded-b" />
        </div>
      </div>
    </motion.div>
  );
}

// Floating Color Palette
function FloatingPalette({ className, delay = 0 }: { className?: string; delay?: number }) {
  const colors = ["#a8305f", "#d4567e", "#e88560", "#f0b080", "#fafafa"];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay }}
      className={className}
    >
      <div
        className="bg-white/90 border border-zinc-200 rounded-xl p-3 shadow-lg animate-float"
        style={{ "--float-y": "-8px", "--float-r": "3deg", animationDuration: "5s" } as React.CSSProperties}
      >
        <div className="text-[9px] font-mono text-zinc-400 mb-2">Brand Colors</div>
        <div className="flex gap-1.5">
          {colors.map((c) => (
            <div key={c} className="flex flex-col items-center gap-1">
              <div className="w-7 h-7 rounded-lg shadow-sm border border-black/5" style={{ background: c }} />
              <span className="text-[7px] font-mono text-zinc-400">{c.slice(0, 4)}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Hero() {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const { m } = useLocale();
  // Scroll の案内は、スタート（最初のクリック）してスクロールできるようになってから出す。スマホは机とパソコンに重なるので出さない
  const canScroll = useSyncExternalStore(subscribeSound, () => isStarted() || "ontouchstart" in window, () => false);
  // 写真は PC 用（横長）とスマホ用（PC の画像から椅子のまわりを切り抜いたもの）を画面幅で切り替える。どちらも壁のない机だけの透過画像で、壁はサイトの背景と柄を見せる
  const { props: { srcSet: desktopSrc } } = getImageProps({ alt: "", src: "/images/office-desk.webp", width: 1670, height: 942, sizes: "100vw", quality: 90, priority: true });
  const { props: { srcSet: mobileSrc, ...imgProps } } = getImageProps({ alt: "", src: "/images/office-desk-sp.webp", width: 700, height: 742, sizes: "(max-width: 560px) 100vw, 560px", quality: 90, priority: true });
  const line1 = "Hello, I'm";
  const line2 = ["Munise", "Haruyama."];

  return (
    <section id="home" className="relative overflow-hidden h-svh min-h-[720px] lg:min-h-[560px]">

      {/* 壁の柄（アーチと半円）。机だけの透過画像の奥の壁として見せる。下に向かって消し、机の手前は見せない
           スマホは柄を90度回して縦向きにする */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{ maskImage: "linear-gradient(to bottom, black 60%, transparent 90%)", WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent 90%)" }}
      >
        <svg
          className="hidden lg:block absolute inset-0 w-full h-full"
          viewBox="0 -50 1500 884"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path d="M1071 237.5C1071 154.381 1138.38 87 1221.5 87C1304.62 87 1372 154.381 1372 237.5C1372 320.619 1304.62 388 1221.5 388H1071V237.5Z" fill="#FAEFEB" />
          <path d="M1066 -77.5C1066 5.619 1133.38 73 1216.5 73C1299.62 73 1367 5.619 1367 -77.5C1367 -160.619 1299.62 -228 1216.5 -228H1066V-77.5Z" fill="#FAE8EC" />
          <path d="M479 241.5C479 163.904 541.904 101 619.5 101C697.096 101 760 163.904 760 241.5C760 319.096 697.096 382 619.5 382H479V241.5Z" fill="#FAE8EC" />
          <path d="M479 395H1056V423.5C1056 582.834 926.834 712 767.5 712C608.166 712 479 582.834 479 423.5V395Z" fill="#FAE8EC" />
          <path d="M1071 547.5C1071 630.619 1138.38 698 1221.5 698C1304.62 698 1372 630.619 1372 547.5C1372 464.381 1304.62 397 1221.5 397H1071V547.5Z" fill="#FAEFEB" />
          <path d="M1056 241.5C1056 163.904 993.096 101 915.5 101C837.904 101 775 163.904 775 241.5V382H1056V241.5Z" fill="#FAEFEB" />
          <path d="M296 73C388.784 73 464 148.216 464 241V544C464 636.784 388.784 712 296 712C203.216 712 128 636.784 128 544V241C128 148.216 203.216 73 296 73ZM297.5 397C218.8 397 155 461.806 155 540.507C155 618.103 217.904 682 295.5 682C373.096 682 436 619.096 436 541.5V397H297.5Z" fill="#FAE8EC" />
        </svg>
        {/* スマホ・タブレット：90度回して縦向きに */}
        <svg
          className="lg:hidden absolute inset-0 w-full h-full"
          viewBox="250 -600 700 1200"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <g transform="rotate(90, 750, 242)">
            <path d="M1071 237.5C1071 154.381 1138.38 87 1221.5 87C1304.62 87 1372 154.381 1372 237.5C1372 320.619 1304.62 388 1221.5 388H1071V237.5Z" fill="#FAEFEB" />
            <path d="M1066 -77.5C1066 5.619 1133.38 73 1216.5 73C1299.62 73 1367 5.619 1367 -77.5C1367 -160.619 1299.62 -228 1216.5 -228H1066V-77.5Z" fill="#FAE8EC" />
            <path d="M479 241.5C479 163.904 541.904 101 619.5 101C697.096 101 760 163.904 760 241.5C760 319.096 697.096 382 619.5 382H479V241.5Z" fill="#FAE8EC" />
            <path d="M479 395H1056V423.5C1056 582.834 926.834 712 767.5 712C608.166 712 479 582.834 479 423.5V395Z" fill="#FAE8EC" />
            <path d="M1071 547.5C1071 630.619 1138.38 698 1221.5 698C1304.62 698 1372 630.619 1372 547.5C1372 464.381 1304.62 397 1221.5 397H1071V547.5Z" fill="#FAEFEB" />
            <path d="M1056 241.5C1056 163.904 993.096 101 915.5 101C837.904 101 775 163.904 775 241.5V382H1056V241.5Z" fill="#FAEFEB" />
            <path d="M296 73C388.784 73 464 148.216 464 241V544C464 636.784 388.784 712 296 712C203.216 712 128 636.784 128 544V241C128 148.216 203.216 73 296 73ZM297.5 397C218.8 397 155 461.806 155 540.507C155 618.103 217.904 682 295.5 682C373.096 682 436 619.096 436 541.5V397H297.5Z" fill="#FAE8EC" />
          </g>
        </svg>
      </div>

      {/* ── Office background
           スマホは椅子のまわりだけを、上の文字（約 380px）の下に収まる大きさで（最大は画面の幅か 560px）、lg 以上は横長の机を画面いっぱいに、どちらも下寄せで表示する
           アバターを椅子の位置に固定するため、写真と同じ縦横比の箱に入れる ── */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[min(100%,560px,calc((max(100svh,720px)-380px)*700/742))] aspect-[700/742] lg:max-w-none lg:w-[max(100%,calc(max(100svh,560px)*1670/942))] lg:aspect-[1670/942]"
      >
        <picture>
          <source media="(min-width: 1024px)" srcSet={desktopSrc} />
          <source srcSet={mobileSrc} />
          {/* スマホの切り抜き画像は、机の左右の端が途切れて見えないように両端をなじませる */}
          {/* eslint-disable-next-line jsx-a11y/alt-text -- getImageProps で作った props（alt="" の装飾画像） */}
          <img {...imgProps} className="absolute inset-0 w-full h-full object-cover [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] lg:[mask-image:none]" />
        </picture>
        {/* 浮かぶ飾り（デザイン＋コード）。アバターと同じ箱を基準に、頭のまわりへ散らす
             アバターより先に描き、重なったところはアバターの後ろに隠れるようにする
             PC: 左上に PC 画面、右横にスマホ（どちらも端がアバターに少し隠れる）、頭の上に小さなパレット／スマホ: 頭の左右に小さく2つ
             高さの低い画面ではパレットだけ隠す
             アバターの箱の位置：スマホは切り抜き画像の中で 横 50%・下 5.7%・幅 87%、PC は 横 70%・下 4.5%・高さ 65% */}
        <div aria-hidden className="absolute left-1/2 -translate-x-1/2 bottom-[5.7%] w-[87%] aspect-square lg:left-[70%] lg:bottom-[4.5%] lg:h-[65%] lg:w-auto pointer-events-none">
          {/* スマホと PC 画面は大きめ、パレットは小さめにしてメリハリをつける */}
          <FloatingLaptop className="absolute origin-top-left scale-[0.5] lg:scale-[1.3] left-[-2%] top-[2%] lg:left-[-14%] lg:top-[-4%]" delay={1.3} />
          <FloatingPhone className="absolute origin-top-left scale-[0.8] hidden lg:block lg:left-[77%] lg:top-[4%]" delay={1.5} />
          <FloatingPalette className="absolute origin-top-left scale-[0.5] lg:scale-[0.9] [@media(max-height:719px)]:hidden left-[76%] top-[14%] lg:left-[40%] lg:top-[-14%]" delay={1.7} />
        </div>
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[5.7%] w-[87%] aspect-square lg:left-[70%] lg:bottom-[4.5%] lg:h-[65%] lg:w-auto"
          // 大きさは椅子の背もたれとのバランスで決めている（スマホ・PC 共通）。下端のなじませは InteractiveAvatar 側で画像だけにかける
        >
          <InteractiveAvatar label={m.hero.avatarLabel} />
        </div>
      </div>

      {/* 写真の上部に重ねる（名前・サブタイトル・自己紹介。アバターは右側。上にはメニューバー） */}
      <motion.div style={{ opacity }} className="absolute inset-x-0 top-0 z-10 px-6 pt-24 lg:pt-28 text-left pointer-events-none">
        {/* 中の div は文字の幅に縮める（名前のグラデーションが広がりすぎないように） */}
        <div className="max-w-5xl mx-auto flex flex-col items-start">
          <div>
            <h1 className="section-title text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] mb-5">
              <span className="block text-zinc-900">
                {line1.split("").map((char, i) => (
                  <motion.span key={`l1-${i}`} custom={i} variants={letterVariants} initial="hidden" animate="visible"
                    style={{ display: "inline-block", whiteSpace: char === " " ? "pre" : undefined }}
                  >{char}</motion.span>
                ))}
              </span>
              {" "}
              <motion.span
                className="block gradient-text pb-[0.15em] -mb-[0.15em]" // y の下が切れないよう、グラデーションの範囲だけ下に広げる（余白は変えない）
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: line1.length * 0.04, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                {line2[0]}<br />{line2[1]}
              </motion.span>
            </h1>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1 }} className="mb-5">
              <span className="text-base md:text-lg font-mono text-zinc-500">{">"} DESIGNER &amp; DEVELOPER</span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.3 }}
              className="text-sm md:text-base text-zinc-600 max-w-2xl lg:max-w-[27rem] leading-relaxed whitespace-pre-line [word-break:auto-phrase]"
            >
              {m.hero.intro}
            </motion.p>
          </div>
        </div>

      </motion.div>

      {/* SCROLL のあたりは次のセクションの背景色へなじませる */}
      <div className="absolute inset-x-0 bottom-0 h-16 z-[5] pointer-events-none bg-gradient-to-b from-transparent to-[#f6e6e0]" />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: canScroll ? 1 : 0 }} transition={{ delay: 0.6, duration: 1 }} className="absolute z-10 bottom-3 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2">
        <span className="text-xs text-zinc-500 tracking-widest uppercase">Scroll</span>
        <div className="animate-float" style={{ "--float-y": "6px", animationDuration: "1.5s" } as React.CSSProperties}>
          <svg className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
        </div>
      </motion.div>
    </section>
  );
}
