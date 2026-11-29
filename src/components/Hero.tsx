"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { getImageProps } from "next/image";
import { useLocale } from "@/i18n/LocaleContext";
import InteractiveAvatar from "@/components/InteractiveAvatar";
import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";
import { buildNavLinks } from "@/components/Navigation";

const letterVariants = {
  hidden: { opacity: 0, y: 50, rotateX: -90 },
  visible: (i: number) => ({
    opacity: 1, y: 0, rotateX: 0,
    transition: { delay: i * 0.04, duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

// 付箋メニューの色と傾き（オフィスの付箋ボードに合わせた暖色のパステル）
const NOTES = [
  { bg: "#fbe7a1", rotate: -3 },
  { bg: "#f9cfd8", rotate: 2 },
  { bg: "#fcd8c4", rotate: -1.5 },
  { bg: "#f6d3e0", rotate: 2.5 },
  { bg: "#fde9b5", rotate: -2 },
];


export default function Hero() {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const { m, locale } = useLocale();
  const navLinks = buildNavLinks(locale === "en" ? "/en" : "/", locale).filter((l) => l.label !== "Home");
  // 写真は PC 用（横長）とスマホ用（縦長）を画面幅で切り替える
  const { props: { srcSet: desktopSrc } } = getImageProps({ alt: "", src: "/images/office.jpg", width: 1671, height: 941, sizes: "100vw", priority: true });
  const { props: { srcSet: mobileSrc, ...imgProps } } = getImageProps({ alt: "", src: "/images/office-mobile.jpg", width: 941, height: 1672, sizes: "100vw", priority: true });
  const line1 = "Hello, I'm";
  const line2 = ["Munise", "Haruyama."];

  return (
    <section id="home" className="relative overflow-hidden h-svh min-h-[720px] lg:min-h-[560px]">

      {/* ── Office background
           スマホは縦長、lg 以上は横長の写真を、下（机）が切れないよう下寄せで画面いっぱいに表示する
           アバターを椅子の位置に固定するため、写真と同じ縦横比の箱に入れる ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.3 }}
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[max(100%,calc(max(100svh,720px)*941/1672))] aspect-[941/1672] lg:w-[max(100%,calc(max(100svh,560px)*1671/941))] lg:aspect-[1671/941]"
      >
        <picture>
          <source media="(min-width: 1024px)" srcSet={desktopSrc} />
          <source srcSet={mobileSrc} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- getImageProps で作った props（alt="" の装飾画像） */}
          <img {...imgProps} className="absolute inset-0 w-full h-full object-cover" />
        </picture>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="absolute left-1/2 -translate-x-1/2 bottom-[17.5%] w-[55%] aspect-square lg:bottom-[6.5%] lg:h-[74%] lg:w-auto"
          // 素材の下端に入っている机の帯を、背景の机になじませる。大きさは椅子の背もたれとのバランスで決めている（スマホ・PC 共通）
          style={{ maskImage: "linear-gradient(to bottom, black 93%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, black 93%, transparent)" }}
        >
          <InteractiveAvatar label={m.hero.avatarLabel} />
        </motion.div>
      </motion.div>

      {/* 言語切替（上のメニューバーの代わり） */}
      <div className="absolute top-5 inset-x-0 z-20 px-6 pointer-events-none">
        <div className="max-w-5xl mx-auto flex justify-end">
          <div className="pointer-events-auto"><LanguageToggle /></div>
        </div>
      </div>

      {/* 写真の上部に重ねる（スマホは名前の下に付箋メニュー、lg 以上は左に名前・右に付箋メニュー） */}
      <motion.div style={{ opacity }} className="absolute inset-x-0 top-0 z-10 max-w-5xl mx-auto w-full px-6 pt-16 lg:pt-12 flex flex-col lg:flex-row lg:justify-between items-start text-left pointer-events-none">
        {/* 吹き出し: アバターが名乗っている形。付箋と同じ紙っぽさ（細い線・小さな影・少し傾ける）。しっぽは右下（アバターの方）を向く */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85, rotate: -1 }}
          animate={{ opacity: 1, scale: 1, rotate: -1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.5 }}
          className="relative origin-bottom-right rounded-[20px] border border-[#e8cfc4] bg-[#fffaf6] px-5 py-4 lg:px-6 lg:py-5 [filter:drop-shadow(2px_6px_6px_rgba(80,40,30,0.22))]"
        >
          {/* しっぽ（塗りで吹き出しの下の線を隠し、左右だけ線を引く） */}
          <svg aria-hidden viewBox="0 0 40 40" className="absolute w-7 h-7 right-10 -bottom-[27px] overflow-visible">
            <path d="M0 0 H28 C26 14 32 28 40 40 C24 34 10 22 0 0 Z" fill="#fffaf6" />
            <path d="M28 0 C26 14 32 28 40 40 C24 34 10 22 0 0" fill="none" stroke="#e8cfc4" strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          <h1 className="section-title text-3xl md:text-4xl font-black leading-[1.1] mb-2">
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

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1 }}>
            <span className="text-xs md:text-sm font-mono text-zinc-500">{">"} DESIGNER &amp; DEVELOPER</span>
          </motion.div>
        </motion.div>

        <nav aria-label="Menu" className="flex flex-row flex-wrap lg:flex-col lg:items-end gap-3 mt-9 lg:mt-0 lg:pt-14 pointer-events-auto">
          {navLinks.map((link, i) => {
            const note = NOTES[i % NOTES.length];
            const cls = "block px-4 py-2.5 lg:px-5 lg:py-3 text-sm font-bold text-zinc-800 rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-[#a8305f]";
            return (
              <motion.div
                key={link.href}
                className="relative lg:min-w-[8.5rem] shadow-[2px_8px_12px_-6px_rgba(80,40,30,0.45)]"
                style={{ background: note.bg }}
                initial={{ opacity: 0, y: -24, rotate: note.rotate * 3 }}
                animate={{ opacity: 1, y: 0, rotate: note.rotate }}
                whileHover={{ rotate: 0, y: -4, scale: 1.06 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: 1.2 + i * 0.08 }}
              >
                {/* マスキングテープ */}
                <span aria-hidden className="absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-4 bg-white/55 rotate-[-4deg] shadow-sm" />
                {link.href.startsWith("/") && !link.href.includes("#") ? (
                  <Link href={link.href} className={cls}>{link.label}</Link>
                ) : (
                  <a href={link.href} className={cls}>{link.label}</a>
                )}
              </motion.div>
            );
          })}
        </nav>
      </motion.div>

      {/* SCROLL のあたりは次のセクションの背景色へなじませる */}
      <div className="absolute inset-x-0 bottom-0 h-16 z-[5] pointer-events-none bg-gradient-to-b from-transparent to-[#f6e6e0]" />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5, duration: 1 }} className="absolute z-10 bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-xs font-medium text-zinc-700 tracking-widest uppercase">Scroll</span>
        <div className="animate-float" style={{ "--float-y": "6px", animationDuration: "1.5s" } as React.CSSProperties}>
          <svg className="w-5 h-5 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
        </div>
      </motion.div>
    </section>
  );
}
