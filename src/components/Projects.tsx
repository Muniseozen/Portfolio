"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { projects, projectTypeLabels, graphicCategories, graphicWorkCount } from "@/data/projects";
import { useLocale } from "@/i18n/LocaleContext";
import { localize, localePath } from "@/i18n/messages";

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];
const groups = [
  { num: "01", title: projectTypeLabels.web, type: "web" },
  { num: "02", title: projectTypeLabels.app, type: "app" },
] as const;

/* ─── Grid card ─── */

type CardProps = {
  href: string;
  image?: string;
  emoji?: string;
  title: string;
  subtitle?: string;
  count?: string; // Graphic の点数。タイトルの横に並べる
  isWork: boolean;
  tags?: string[];
  index: number;
};

function GridCard({ href, image, emoji, title, subtitle, count, isWork, tags = [], index }: CardProps) {
  const { m } = useLocale();
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -150px 0px" }}
      transition={{ duration: 0.5, delay: index * 0.08, ease }}
    >
      <Link href={href}>
        {/* ホバー（PC のみ）：カードが少し浮いてワイン色の影、画像がゆっくり寄る、番号の横の線がワイン色で左から伸び、タイトルがワイン色に
             「視差効果を減らす」設定のときは動き（浮く・寄る）をやめ、色の変化だけにする */}
        <div className="group h-full flex flex-col rounded-xl overflow-hidden cursor-pointer bg-white/[0.92] border border-black/[0.06] shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:shadow-[0_18px_36px_-16px_rgba(168,48,95,0.45)] motion-safe:hover:-translate-y-1">
          {/* Thumbnail */}
          <div className="overflow-hidden bg-[#f5f0ee] aspect-[5/3]">
            {image ? (
              <Image
                src={image}
                alt={title}
                width={800}
                height={480}
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-hover:scale-[1.06]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-3xl" dangerouslySetInnerHTML={{ __html: emoji ?? "" }} />
              </div>
            )}
          </div>
          {/* Content */}
          <div className="p-4 flex flex-col flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-mono tracking-[0.15em] text-[#a8305f]">{String(index + 1).padStart(2, "0")}</span>
              <div className="relative flex-1 h-px bg-zinc-200">
                <span aria-hidden className="absolute inset-0 bg-[#a8305f] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]" />
              </div>
              <span className={`text-xs ${isWork ? "text-[#a8305f]" : "text-zinc-500"}`}>
                {isWork ? m.projects.workLabel : m.projects.personalLabel}
              </span>
            </div>
            <h3 className="text-sm font-bold tracking-tight text-zinc-900 leading-snug group-hover:text-[#a8305f] transition-colors duration-200">
              {title}
              {count && <span className="ml-2 text-sm font-normal text-zinc-500">{count}</span>}
            </h3>
            {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
            <div className="flex flex-wrap gap-1 mt-auto pt-3">
              {tags.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded-full text-xs font-mono bg-black/[0.03] border border-black/[0.06] text-zinc-500"
                >
                  {t}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-black/[0.03] border border-black/[0.06] text-zinc-500">
                  +{tags.length - 3}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/* ─── Section header ─── */

function SectionHeader({ num, title, delay = 0 }: { num: string; title: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -150px 0px" }}
      transition={{ duration: 0.5, delay }}
      className="flex items-center gap-4 mb-6"
    >
      <h3 className="text-lg font-mono uppercase tracking-widest text-zinc-500 flex items-baseline gap-3 shrink-0">
        <span>{num}</span>
        {title}
      </h3>
      <div className="flex-1 h-px bg-gradient-to-r from-zinc-200 to-transparent" />
    </motion.div>
  );
}

/* ─── Main ─── */

export default function Projects() {
  const { m, locale } = useLocale();

  return (
    <section id="projects" className="py-8 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -150px 0px" }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h2 className="section-title text-5xl md:text-6xl font-black mb-2 pr-2">
            <span className="gradient-text">My Works</span>
          </h2>
          <p className="text-zinc-500 text-base max-w-xl mt-2">
            {m.projects.tagline}
          </p>
        </motion.div>

        {groups.map((group) => (
          <div key={group.type} className="mb-12">
            <SectionHeader num={group.num} title={group.title} />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {projects
                .filter((p) => p.type === group.type)
                .map((p) => localize(p, locale))
                .map((project, index) => (
                  <GridCard
                    key={project.id}
                    href={localePath(locale, `/projects/${project.slug}`)}
                    image={project.thumbnail}
                    emoji={project.emoji}
                    title={project.title}
                    subtitle={project.role}
                    isWork={project.category === "work"}
                    tags={project.tech}
                    index={index}
                  />
                ))}
            </div>
          </div>
        ))}

        {/* ── Graphic ── */}
        <SectionHeader num="03" title="Graphic" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {graphicCategories.map((cat, index) => (
            <GridCard
              key={cat.key}
              href={localePath(locale, `/design/${cat.key}`)}
              image={cat.cover}
              title={m.projects.graphicCategories[cat.key]}
              count={m.projects.graphicCount.replace("{n}", String(graphicWorkCount(cat)))}
              isWork
              tags={cat.tools}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
