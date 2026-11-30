"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";

type Paragraph = { text: string }[];

const TYPING_MS = 700; // 「…」を出しておく時間
const PROMPT_DELAY_MS = 500; // 返信のあと、入力欄に「もっと経歴を聞かせて！」が入るまで

// 吹き出しの下の角から出る、iMessage のような丸いしっぽ（色は currentColor）
function Tail({ side, className = "" }: { side: "left" | "right"; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 20"
      className={`absolute bottom-0 w-4 h-5 ${side === "left" ? "-left-1.5" : "-right-1.5 -scale-x-100"} ${className}`}
    >
      <path d="M16 0v14c0 3.3-2.7 6-6 6H0c4.4-1.5 7-5 7-10V0z" fill="currentColor" />
    </svg>
  );
}

/**
 * 自己紹介を、メッセージアプリの画面の中のチャットとして見せる（Hero の「Hi!」の吹き出しの続き）
 * 見る人の質問 → 「…」→ Munise の返信（1つの長いメッセージ）→ 入力欄に次の質問（キャリアページへのリンク）が入る の順に出す。「視差効果を減らす」設定のときは最初から全部出す
 * 返信は出る前から場所だけ取っておき、出たときに画面の高さが変わらないようにする
 */
export default function ChatIntro({ question, paragraphs, careerLink }: { question: string; paragraphs: Paragraph[]; careerLink: { href: string; prompt: string } }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -120px 0px" });
  const reduced = useReducedMotion();
  const [replied, setReplied] = useState(false);
  const [typing, setTyping] = useState(false);
  const [prompted, setPrompted] = useState(false);

  // 質問が出てから少しして「…」、そのあと返信
  useEffect(() => {
    if (!inView || reduced || replied) return;
    if (!typing) {
      const t = window.setTimeout(() => setTyping(true), 600);
      return () => clearTimeout(t);
    }
    const t = window.setTimeout(() => { setTyping(false); setReplied(true); }, TYPING_MS);
    return () => clearTimeout(t);
  }, [inView, reduced, replied, typing]);

  // 返信が出てから少しして、入力欄に次の質問が入る
  useEffect(() => {
    if (!replied || prompted) return;
    const t = window.setTimeout(() => setPrompted(true), PROMPT_DELAY_MS);
    return () => clearTimeout(t);
  }, [replied, prompted]);

  const showReply = reduced || replied;
  const showPrompt = reduced || prompted;
  const asked = reduced || inView;

  return (
    <div ref={ref} className="rounded-2xl overflow-hidden border border-black/5 bg-white/70 backdrop-blur-sm shadow-[0_8px_30px_-12px_rgba(80,40,30,0.25)]">
      {/* ヘッダー（相手の名前とオンライン表示） */}
      <div className="flex items-center gap-3 px-4 py-2 bg-white/80 border-b border-black/5">
        <span className="relative shrink-0">
          <Image src="/images/chat-icon.webp" alt="" width={40} height={40} className="w-10 h-10 rounded-full" />
          <span aria-hidden className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white" />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-bold text-zinc-900">Munise</p>
          <p className="text-xs text-zinc-500">Online</p>
        </div>
      </div>

      {/* メッセージ */}
      <div className="px-4 py-3 bg-[#f8efeb] flex flex-col gap-1">
        {/* 見る人からの質問（右・淡いピンク）。ワイン色の目立つ要素は送信ボタンだけにして、押せるものと区別する */}
        <motion.div
          initial={false}
          animate={asked ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.3 }}
          className="self-end max-w-[80%] mb-1"
        >
          <p className="relative rounded-[20px] bg-[#f0d6df] px-4 py-2.5 text-sm text-zinc-900 leading-relaxed">
            {question}
            <Tail side="right" className="text-[#f0d6df]" />
          </p>
        </motion.div>

        {/* Munise の返信（左・白）。段落は分けず、1つの長いメッセージにする */}
        <div className="flex items-end gap-2">
          <Image src="/images/chat-icon.webp" alt="" width={28} height={28} className="w-7 h-7 rounded-full shrink-0" />
          <div className="relative flex-1 min-w-0">
            <motion.div
              initial={false}
              animate={showReply ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="origin-bottom-left"
            >
              <div className="relative rounded-[20px] bg-white px-5 py-3 text-sm text-zinc-600 leading-relaxed space-y-1.5 md:[word-break:auto-phrase]">
                {paragraphs.map((paragraph, pi) => (
                  // 1段落目（あいさつ）だけ少し強く
                  <p key={pi} className={pi === 0 ? "font-bold text-zinc-900" : undefined}>
                    {paragraph.map((seg, si) => <Fragment key={si}>{seg.text}</Fragment>)}
                  </p>
                ))}
                <Tail side="left" className="text-white" />
              </div>
            </motion.div>
            {/* 返信が来るまで「…」（入力中）を左下に出す */}
            <AnimatePresence>
              {typing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  aria-hidden
                  className="absolute left-0 bottom-0 origin-bottom-left flex gap-1 rounded-[20px] bg-white px-4 py-3.5"
                >
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="animate-typing-dot w-1.5 h-1.5 rounded-full bg-zinc-400" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                  <Tail side="left" className="text-white" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 入力欄がキャリアページへのリンク。返信のあとに「もっと経歴を聞かせて！」が入り、送信ボタンを押すと /career へ */}
      <Link
        href={careerLink.href}
        aria-label={careerLink.prompt}
        className="group flex items-center gap-2 px-4 py-2 bg-white/80 border-t border-black/5"
      >
        <span className="flex-1 rounded-full bg-[#f8efeb] px-4 py-1.5 text-sm">
          {showPrompt ? (
            <span className="text-zinc-900">
              {careerLink.prompt}
              {!reduced && <span aria-hidden className="animate-caret inline-block w-px h-4 -mb-0.5 ml-0.5 bg-[#a8305f]" />}
            </span>
          ) : (
            <span className="text-zinc-500">Message</span>
          )}
        </span>
        {/* 送信ボタン：丸なし・ワイン色の紙飛行機。ホバーで右上へ少し飛び、押すと少し縮む */}
        <span aria-hidden className="w-8 h-8 flex items-center justify-center text-[#a8305f] group-active:scale-90 transition-transform duration-150 ease-out">
          <svg className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200 ease-out" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7z" />
          </svg>
        </span>
      </Link>
    </div>
  );
}
