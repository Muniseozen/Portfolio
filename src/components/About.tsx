"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import ChatIntro from "@/components/ChatIntro";
import { useLocale } from "@/i18n/LocaleContext";
import { localePath } from "@/i18n/messages";

// 社員証。上からストラップごと揺れながら下りてきて、ホバーで少し揺れる（ストラップの付け根を軸に回す）
function IdBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -60, rotate: -6 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      whileHover={{ rotate: 2 }}
      viewport={{ once: true, margin: "0px 0px -150px 0px" }}
      transition={{ type: "spring", stiffness: 120, damping: 8 }}
      style={{ transformOrigin: "50% 0%" }}
      className="relative w-[300px] lg:w-[400px] mx-auto -mt-44 lg:-mt-[276px] lg:-ml-[58px] lg:-mb-[4px] aspect-[1080/1920]"
    >
      {/* ストラップの上端は背景になじませて消す
          画像の中のケースは 上 38.8%・左 14.6%・幅 70.5% の位置にある。PC（幅400px）は -mt-[276px] でケースの上端を右のメッセージ画面の上端に、-ml-[58px] で左端を列の左端にそろえる */}
      <Image
        src="/images/id-badge.webp"
        alt=""
        fill
        sizes="400px"
        className="object-contain"
        style={{ maskImage: "linear-gradient(to bottom, transparent, black 25%)", WebkitMaskImage: "linear-gradient(to bottom, transparent, black 25%)" }}
      />
      {/* カードの白い部分に、写真・名前・肩書きを入れる */}
      <div className="absolute left-[18%] right-[18%] top-[44%] bottom-[3%] flex flex-col items-center justify-center text-center">
        {/* 社員証の会社名のように、カードの上に「About Me」。左端は写真の左端にそろえる */}
        <p className="self-start ml-[14%] text-sm font-mono font-bold tracking-[0.3em] text-zinc-900 mb-3">ABOUT ME</p>
        <div className="w-[72%] shrink-0 aspect-square rounded-lg overflow-hidden">
          <Image src="/images/id-photo.webp" alt="Munise Haruyama" width={400} height={400} className="w-full h-full object-cover" />
        </div>
        <p className="section-title text-xl font-black leading-tight mt-3 text-zinc-900">
          Munise
          <br />
          Haruyama
        </p>
        <p className="text-xs font-mono text-zinc-500 mt-1 whitespace-nowrap">Designer &amp; Developer</p>
        <p className="mt-4 text-xs font-mono text-[#a8305f]">UI · iOS · Web</p>
      </div>
    </motion.div>
  );
}

export default function About() {
  const { m, locale } = useLocale();

  return (
    <section id="about" className="pt-16 pb-8 px-6 relative overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        {/* PC は左に社員証とキャリアへのボタン、右に自己紹介。スマホは 社員証 → ボタン → 自己紹介 の順 */}
        <div className="grid lg:grid-cols-[282px_1fr] gap-x-10 items-start">
          {/* 見出しは画面に出さず、読み上げ用にだけ置く */}
          <h2 className="sr-only">About</h2>

          {/* 左の列：社員証と、その下に My Career Story へのボタン
               PC はメッセージ画面と同じ行に置いて高さをそろえ、ケースの上端とボタンの下端を画面の上下の端に合わせる */}
          <div className="lg:col-start-1 lg:row-start-1 lg:self-stretch lg:flex lg:flex-col lg:justify-between">
            <IdBadge />
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -100px 0px" }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-4 w-[260px] lg:w-full mx-auto"
            >
              {/* ワイン色のボタン。文字は見出しと同じ明朝体、ホバーで少し濃くなり、細い矢印が右へ伸びる */}
              <Link
                href={localePath(locale, "/career")}
                className="group flex items-center justify-between gap-4 rounded-full pl-6 pr-5 py-3 bg-[#a8305f] shadow-[0_6px_16px_-8px_rgba(168,48,95,0.6)] hover:bg-[#8e2650] hover:shadow-[0_8px_20px_-8px_rgba(142,38,80,0.7)] transition-[background-color,box-shadow] duration-300"
              >
                <span className="leading-tight">
                  <span className="block section-title text-lg font-medium text-white whitespace-nowrap">My Career Story</span>
                  <span className="block text-xs text-white/75 mt-0.5">{m.about.careerLinkDescription}</span>
                </span>
                <span aria-hidden className="relative flex items-center w-7 group-hover:w-10 transition-[width] duration-300 ease-out text-white">
                  <span className="h-px w-full bg-current" />
                  <svg className="absolute -right-px w-2.5 h-2.5" fill="none" viewBox="0 0 10 10" stroke="currentColor" strokeWidth={1.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 1 9 5 4.5 9" />
                  </svg>
                </span>
              </Link>
            </motion.div>
          </div>

          {/* 自己紹介は、アバターからのチャットとして見せる */}
          <div className="mt-10 lg:mt-0 lg:col-start-2 lg:row-start-1">
            <ChatIntro question={m.about.chatQuestion} paragraphs={m.about.selfIntroParagraphs} />
          </div>
        </div>
      </div>
    </section>
  );
}
