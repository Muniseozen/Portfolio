"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import ChatIntro from "@/components/ChatIntro";
import { useLocale } from "@/i18n/LocaleContext";
import { localePath } from "@/i18n/messages";

// 社員証。上からストラップごと揺れながら下りてきて、ホバーで少し揺れる（ストラップの付け根を軸に回す）
// クリックすると裏返って、出身や趣味などのプロフィールが見える
function IdBadge() {
  const { m } = useLocale();
  const [flipped, setFlipped] = useState(false);

  // 社員証の画像（表と裏で共通）。ストラップの上端は背景になじませて消す
  const badgeImage = (
    <Image
      src="/images/id-badge.webp"
      alt=""
      fill
      sizes="400px"
      className="object-contain"
      style={{ maskImage: "linear-gradient(to bottom, transparent, black 25%)", WebkitMaskImage: "linear-gradient(to bottom, transparent, black 25%)" }}
    />
  );
  // カードの白い部分（画像の中のケースは 上 38.8%・左 14.6%・幅 70.5% の位置にある）
  const cardArea = "absolute left-[18%] right-[18%] top-[44%] bottom-[3%] flex flex-col";

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -60, rotate: -6 }}
        whileInView={{ opacity: 1, y: 0, rotate: 0 }}
        whileHover={{ rotate: 2 }}
        viewport={{ once: true, margin: "0px 0px -150px 0px" }}
        transition={{ type: "spring", stiffness: 120, damping: 8 }}
        style={{ transformOrigin: "50% 0%" }}
        onClick={() => setFlipped((f) => !f)}
        data-cursor="click"
        className="relative w-[300px] lg:w-[400px] mx-auto -mt-44 lg:-mt-[276px] lg:-ml-[58px] lg:-mb-[4px] aspect-[1080/1920] cursor-pointer [perspective:1200px]"
      >
        {/* PC（幅400px）は -mt-[276px] でストラップの分を高さから外し（ケースの上端が箱の上端になる）、-ml-[58px] で左端を列の左端にそろえる */}
        <motion.div
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 14 }}
          className="absolute inset-0 [transform-style:preserve-3d]"
        >
          {/* 表：写真・名前・肩書き */}
          <div aria-hidden={flipped} className="absolute inset-0 [backface-visibility:hidden]">
            {badgeImage}
            <div className={`${cardArea} items-center justify-center text-center`}>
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
          </div>

          {/* 裏：ラフなプロフィール */}
          <div aria-hidden={!flipped} className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            {badgeImage}
            <div className={`${cardArea} justify-center px-[4%] lg:px-[6%]`}>
              <p className="text-sm font-mono font-bold tracking-[0.15em] lg:tracking-[0.3em] text-zinc-900 mb-2 lg:mb-4">MORE ABOUT ME</p>
              <dl className="space-y-1.5 lg:space-y-2.5">
                {m.about.badgeFacts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-xs font-mono text-zinc-500">{fact.label}</dt>
                    {/* 日本語は「・」の区切りでだけ改行する（単語の途中で折り返さない） */}
                    <dd className="text-xs lg:text-sm text-zinc-900">
                      {fact.value.split("・").map((part, i) => (
                        <span key={part} className="whitespace-nowrap">{i > 0 && "・"}{part}</span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* 裏返せることを知らせる。キーボード・読み上げでもここから操作できる */}
      <button
        type="button"
        aria-pressed={flipped}
        onClick={() => setFlipped((f) => !f)}
        className="mt-3 mx-auto w-fit flex items-center gap-1.5 text-xs font-mono text-zinc-500 hover:text-zinc-900 transition-colors duration-200"
      >
        <svg aria-hidden className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M5.5 15a7 7 0 0 0 12.4 2M18.5 9A7 7 0 0 0 6.1 7" />
        </svg>
        {flipped ? m.about.unflipHint : m.about.flipHint}
      </button>
    </div>
  );
}

export default function About() {
  const { m, locale } = useLocale();

  return (
    <section id="about" className="pt-16 pb-6 px-6 relative overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        {/* PC は左に社員証、右に自己紹介のチャット（最後にキャリアへのリンク）。スマホは 社員証 → チャット の順 */}
        <div className="grid lg:grid-cols-[282px_1fr] gap-x-10 items-start">
          {/* 見出しは画面に出さず、読み上げ用にだけ置く */}
          <h2 className="sr-only">About</h2>

          {/* 左の列：社員証。PC は右のメッセージ画面に対して上下の中央に置く */}
          <div className="lg:col-start-1 lg:row-start-1 lg:self-center">
            <IdBadge />
          </div>

          {/* 自己紹介は、アバターからのチャットとして見せる */}
          <div className="mt-10 lg:mt-0 lg:col-start-2 lg:row-start-1">
            <ChatIntro question={m.about.chatQuestion} paragraphs={m.about.selfIntroParagraphs} careerLink={{ href: localePath(locale, "/career"), prompt: m.about.careerPrompt }} />
          </div>
        </div>
      </div>
    </section>
  );
}
