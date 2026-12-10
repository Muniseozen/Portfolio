"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";

type Paragraph = { text: string }[];

const TYPING_MS = 450; // 「…」を出しておく時間
const PROMPT_DELAY_MS = 300; // 返信のあと、クイックリプライ「もっと経歴を聞かせて！」が出るまで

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
 * 見る人の質問 → 「…」→ Munise の返信（1つの長いメッセージ）→ クイックリプライ（キャリアページへのリンク）の順に出す。「視差効果を減らす」設定のときは最初から全部出す
 * メッセージ欄は高さを固定し、新しいメッセージが出るたびに中だけ自動でスクロールする（ページの高さは変わらない）
 */
export default function ChatIntro({ question, paragraphs, careerLink }: { question: string; paragraphs: Paragraph[]; careerLink: { href: string; prompt: string } }) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const replyRef = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const reduced = useReducedMotion();
  const [replied, setReplied] = useState(false);
  const [typing, setTyping] = useState(false);
  const [prompted, setPrompted] = useState(false);

  // 質問が出てから少しして「…」、そのあと返信
  useEffect(() => {
    if (!inView || reduced || replied) return;
    if (!typing) {
      const t = window.setTimeout(() => setTyping(true), 200);
      return () => clearTimeout(t);
    }
    const t = window.setTimeout(() => { setTyping(false); setReplied(true); }, TYPING_MS);
    return () => clearTimeout(t);
  }, [inView, reduced, replied, typing]);

  // 返信が出てから少しして、クイックリプライが出る
  useEffect(() => {
    if (!replied || prompted) return;
    const t = window.setTimeout(() => setPrompted(true), PROMPT_DELAY_MS);
    return () => clearTimeout(t);
  }, [replied, prompted]);

  const showReply = reduced || replied;
  const showPrompt = reduced || prompted;
  const asked = reduced || inView;

  // 新しいメッセージが出たら、メッセージ欄の中だけスクロールする。返信は長いので、読み始めの位置（返信の上端）に合わせる
  useEffect(() => {
    const box = scrollRef.current;
    if (!box || !asked) return;
    const top = showReply && replyRef.current ? replyRef.current.offsetTop - 12 : box.scrollHeight;
    box.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, [asked, typing, showReply, reduced]);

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

      {/* メッセージ（高さ固定・中だけスクロール）。メッセージが少ないうちは下に寄せる */}
      <div ref={scrollRef} tabIndex={0} className="relative h-[360px] lg:h-[320px] overflow-y-auto px-4 py-3 bg-[#f8efeb] flex flex-col focus-visible:outline-2 focus-visible:outline-[#a8305f]">
        <div className="mt-auto flex flex-col gap-1">
        {/* 見る人からの質問（右・淡いピンク）。ワイン色の目立つ要素はクイックリプライだけにして、押せるものと区別する */}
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

        {/* Munise の返信（左・白）。段落は分けず、1つの長いメッセージにする。返信が来るまでは「…」（入力中） */}
        {(typing || showReply) && (
          <div ref={replyRef} className="flex items-end gap-2">
            <Image src="/images/chat-icon.webp" alt="" width={28} height={28} className="w-7 h-7 rounded-full shrink-0" />
            {showReply ? (
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                className="flex-1 min-w-0 origin-bottom-left"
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
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                aria-hidden
                className="relative origin-bottom-left flex gap-1 rounded-[20px] bg-white px-4 py-3.5"
              >
                {[0, 1, 2].map((i) => (
                  <span key={i} className="animate-typing-dot w-1.5 h-1.5 rounded-full bg-zinc-400" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
                <Tail side="left" className="text-white" />
              </motion.div>
            )}
          </div>
        )}
        </div>
      </div>

      {/* 返信のあとに出るクイックリプライ（入力欄のすぐ上・スクロールしない）。押すとキャリアページへ。出る前から場所を取っておき、高さが変わらないようにする */}
      <div className="flex justify-end px-4 py-2 bg-[#f8efeb]">
        <motion.div
          initial={false}
          animate={showPrompt ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          transition={{ duration: 0.25 }}
        >
          <Link
            href={careerLink.href}
            tabIndex={showPrompt ? undefined : -1}
            aria-hidden={showPrompt ? undefined : true}
            className={`group inline-flex items-center gap-1.5 rounded-full border border-[#a8305f]/40 bg-white px-4 py-2 text-sm text-[#a8305f] transition-colors duration-200 hover:bg-[#a8305f] hover:text-white ${showPrompt ? "" : "pointer-events-none"}`}
          >
            {careerLink.prompt}
            <span aria-hidden className="transition-transform duration-200 ease-out group-hover:translate-x-0.5">→</span>
          </Link>
        </motion.div>
      </div>

      {/* 入力欄は飾り（押せない） */}
      <div aria-hidden className="flex items-center gap-2 px-4 py-2 bg-white/80 border-t border-black/5">
        <span className="flex-1 rounded-full bg-[#f8efeb] px-4 py-1.5 text-sm text-zinc-500">Message</span>
        <span className="w-8 h-8 flex items-center justify-center text-zinc-300">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7z" />
          </svg>
        </span>
      </div>
    </div>
  );
}
