"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { certifications } from "@/data/career";
import NumberRain from "@/components/NumberRain";
import { useLocale } from "@/i18n/LocaleContext";
import { localize } from "@/i18n/messages";

// PC（lg 以上）は4つの箱を横1列に。幅はツールの数に合わせて配分し（2個の箱は細く）、箱の中のアイコンは均等に並べて空きを作らない
// それより狭い画面は 2列×2段
// 箱の中のアイコンの列数（Tailwind は静的なクラスしか残らないのでマッピングで持つ）
const toolCols: Record<number, string> = { 2: "grid-cols-2", 4: "grid-cols-2 lg:grid-cols-4" };

const toolCategories: { title: string; tools: { name: string; logo: string }[] }[] = [
  {
    title: "UI/UX Design",
    tools: [
      { name: "Figma", logo: "/images/tools/figma.png" },
      { name: "Photoshop", logo: "/images/tools/photoshop.png" },
    ],
  },
  {
    title: "Development",
    tools: [
      { name: "VS Code", logo: "/images/tools/vscode.png" },
      { name: "Xcode", logo: "/images/tools/xcode.png" },
      { name: "GitHub", logo: "/images/tools/github.png" },
      { name: "Bitbucket", logo: "/images/tools/bitbucket.png" },
    ],
  },
  {
    title: "PM/Collaboration",
    tools: [
      { name: "Lark", logo: "/images/tools/lark.png" },
      { name: "Slack", logo: "/images/tools/slack.png" },
      { name: "Backlog", logo: "/images/tools/backlog.png" },
      { name: "Teams", logo: "/images/tools/teams.png" },
    ],
  },
  {
    title: "AI Tools",
    tools: [
      { name: "Claude", logo: "/images/tools/claude.svg" },
      { name: "ChatGPT", logo: "/images/tools/chatgpt.svg" },
      { name: "GitHub Copilot", logo: "/images/tools/copilot.svg" },
      { name: "Kling AI", logo: "/images/tools/kling.svg" },
    ],
  },
];

const skillCategories = [
  { title: "UI / UX Design", skills: ["UI Design", "UX Research", "Prototyping", "Design System"], border: "border-[#a8305f]/30" },
  { title: "Frontend", skills: ["React", "Next.js", "JavaScript", "HTML / CSS", "Tailwind CSS"], border: "border-[#b53a65]/30" },
  { title: "iOS App", skills: ["Swift", "SwiftUI", "AWS", "MySQL"], border: "border-[#e88560]/30" },
];

export default function Skills() {
  const { m, locale } = useLocale();

  return (
    <section id="skills" className="py-6 px-6 relative overflow-hidden">
      {/* 背景に流れる数字（Career と同じ） */}
      <NumberRain />
      <div className="max-w-5xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -40px 0px" }} transition={{ duration: 0.6 }} className="mb-8">
          <h2 className="section-title text-5xl md:text-6xl font-black mb-2 pr-2"><span className="gradient-text">Skills</span></h2>
          <p className="text-zinc-500 text-base max-w-xl mt-2">{m.skills.tagline}</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          {skillCategories.map((category, index) => (
            <motion.div key={category.title} initial={{ opacity: 0, y: 30, scale: 0.95 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: "0px 0px -40px 0px" }}
              transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              className={`card-dark rounded-xl px-4 py-3 border-l-2 ${category.border}`}
            >
              <div>
                <h3 className="text-sm font-bold text-zinc-900 leading-tight">{category.title}</h3>
                <span className="text-sm text-zinc-600">{m.skills.categoryTaglines[index]}</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {category.skills.map((skill) => (
                  <span key={skill} className="px-2 py-0.5 rounded-full text-xs font-mono bg-black/[0.03] border border-black/[0.06] text-zinc-500">{skill}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tools */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -40px 0px" }}
          transition={{ duration: 0.6 }}
          className="mt-5 mb-2"
        >
          <h3 className="text-sm font-mono uppercase tracking-widest text-zinc-500">Tools</h3>
        </motion.div>
        <div className="grid grid-cols-2 lg:grid-cols-[5fr_8fr_8fr_8fr] gap-3">
          {toolCategories.map((category, catIndex) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -40px 0px" }}
              transition={{ duration: 0.4, delay: catIndex * 0.06 }}
              className="card-dark rounded-xl px-3 py-2.5"
            >
              <p className="text-xs font-mono text-zinc-500 mb-1.5">{category.title}</p>
              <div className={`grid ${toolCols[category.tools.length]} gap-y-2`}>
                {category.tools.map((tool) => (
                  <div key={tool.name} className="flex flex-col items-center gap-1">
                    <div className="w-10 h-10 rounded-lg bg-white/90 border border-black/[0.06] shadow-sm flex items-center justify-center p-1.5">
                      <Image src={tool.logo} alt={tool.name} width={28} height={28} className="object-contain" />
                    </div>
                    <span className="text-xs text-zinc-500 text-center leading-tight">{tool.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Certifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -40px 0px" }}
          transition={{ duration: 0.6 }}
          className="mt-5 mb-2"
        >
          <h3 className="text-sm font-mono uppercase tracking-widest text-zinc-500">Certifications</h3>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
          {certifications.map((c) => localize(c, locale)).map((cert, index) => (
            <motion.div
              key={cert.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -40px 0px" }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              // スマホは1列で 名前（左）と説明（右）を横に並べ、sm 以上は3列で中央そろえ
              className="card-dark rounded-xl px-5 py-2.5 flex items-baseline justify-between gap-3 sm:block sm:text-center"
            >
              <p className="text-sm font-medium text-zinc-900 leading-tight [word-break:auto-phrase]">{cert.name}</p>
              {cert.detail && (
                <p className="text-xs text-zinc-500 sm:mt-0.5 shrink-0">{cert.detail}</p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
