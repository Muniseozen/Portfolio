"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { careerProjects, type CareerItem, type CareerProject, type ConcurrentProject } from "@/data/career";
import NumberRain from "@/components/NumberRain";
import { useLocale } from "@/i18n/LocaleContext";
import { localize, localePath } from "@/i18n/messages";

/* ─── Date dot on the timeline ─── */

function DateDot({ date, isCurrent }: { date: string; isCurrent?: boolean }) {
  return (
    <motion.div
      initial={{ scale: 0 }}
      whileInView={{ scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -150px 0px" }}
      transition={{ duration: 0.3 }}
      className="relative z-10 flex items-center justify-center"
    >
      <div
        className={`w-4 h-4 rounded-full border-[3px] ${isCurrent
          ? "border-emerald-500 bg-emerald-100"
          : "border-[#d4567e] bg-white"
          }`}
      />
      <span
        className={`absolute left-1/2 -translate-x-1/2 -top-5 text-xs font-mono font-semibold whitespace-nowrap ${isCurrent ? "text-emerald-700" : "text-[#a8305f]"
          }`}
      >
        {date}
      </span>
    </motion.div>
  );
}

/* ─── 箇条書きの1行（作品があればその詳細ページへのリンク） ─── */

function ItemText({ item }: { item: CareerItem }) {
  const { locale } = useLocale();
  if (typeof item === "string") return <span>{item}</span>;
  return (
    <Link
      href={localePath(locale, item.href)}
      className="underline decoration-[#a8305f]/30 underline-offset-4 transition-colors duration-200 hover:text-[#a8305f] hover:decoration-[#a8305f]"
    >
      {item.text}
      <span aria-hidden className="ml-1 text-[#a8305f]">→</span>
    </Link>
  );
}

const itemKey = (item: CareerItem) => (typeof item === "string" ? item : item.text);

/* ─── Project card ─── */

function ProjectCard({ project }: { project: CareerProject }) {
  const { m, locale } = useLocale();
  const isHero = project.type === "hero";
  const isCurrent = project.type === "current";

  return (
    <div
      className={`card-dark rounded-xl relative overflow-hidden ${isHero ? "p-3 border-l-4 border-l-[#d4567e]" : "p-3"
        }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-bold text-zinc-900 text-sm">{project.title}</h3>
        {isCurrent && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
            </span>
            Now
          </span>
        )}
      </div>
      <p className="text-sm text-[#a8305f] font-medium">{project.role}</p>
      {Array.isArray(project.description) ? (
        <ul className="mt-1 space-y-0.5">
          {project.description.map((item) => (
            <li key={itemKey(item)} className="text-sm text-zinc-600 flex items-start gap-1.5">
              <span className="gradient-text mt-0.5 shrink-0">▸</span>
              <ItemText item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-zinc-600 leading-relaxed mt-1">{project.description}</p>
      )}
      <div className="mt-2 flex flex-wrap gap-1">
        {project.tech.map((t) => (
          <span key={t} className="text-xs px-2 py-0.5 rounded-full font-mono bg-[#a8305f]/5 text-[#a8305f] border border-[#a8305f]/10">
            {t}
          </span>
        ))}
      </div>
      {project.href && (
        <Link
          href={localePath(locale, project.href)}
          className="group mt-2 inline-flex items-center gap-1 text-sm font-medium text-[#a8305f] hover:underline underline-offset-4"
        >
          {m.career.viewWork}
          <span aria-hidden className="transition-transform duration-200 ease-out group-hover:translate-x-0.5">→</span>
        </Link>
      )}
    </div>
  );
}

/* ─── Concurrent card (left side) ─── */

function ConcurrentCard({ project }: { project: ConcurrentProject }) {
  return (
    <div className="card-dark rounded-xl p-3 border-r-4 border-r-[#e88560]">
      <h3 className="font-bold text-zinc-900 text-sm">{project.title}</h3>
      {Array.isArray(project.description) ? (
        <ul className="mt-1 space-y-0.5">
          {project.description.map((item) => (
            <li key={itemKey(item)} className="text-sm text-zinc-600 flex items-start gap-1.5">
              <span className="text-[#e88560] mt-0.5 shrink-0">▸</span>
              <ItemText item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-zinc-600 leading-relaxed mt-1">{project.description}</p>
      )}
      <div className="mt-2 flex flex-wrap gap-1">
        {project.tech.map((t) => (
          <span key={t} className="text-xs px-2 py-0.5 rounded-full font-mono bg-[#e88560]/5 text-[#a8305f] border border-[#e88560]/20">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── Desktop timeline item ─── */

function DesktopTimelineItem({ project, index }: { project: CareerProject; index: number }) {
  const isCurrent = project.type === "current";
  const { m } = useLocale();

  return (
    <>
      {/* Period row */}
      <div className="grid grid-cols-[1fr_48px_1fr] items-center pt-6">
        <div />
        <div className="flex justify-center">
          <DateDot date={project.period} isCurrent={isCurrent} />
        </div>
        <div />
      </div>

      {/* Content row */}
      <div className="grid grid-cols-[1fr_48px_1fr] gap-x-4">
        {/* Left column */}
        <div className="flex justify-end items-start pt-10">
          {project.concurrent && (
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px 0px -150px 0px" }}
              transition={{ duration: 0.5, delay: index * 0.15 + 0.2 }}
              className="w-full"
            >
              <p className="text-xs font-mono text-zinc-500 text-right mb-1 italic">{m.career.concurrent}</p>
              <ConcurrentCard project={project.concurrent} />
            </motion.div>
          )}
        </div>
        {/* Center line */}
        <div className="flex justify-center">
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: "0px 0px -150px 0px" }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="w-0.5 h-full bg-gradient-to-b from-[#d4567e]/25 to-[#e88560]/15"
            style={{ transformOrigin: "top" }}
          />
        </div>
        {/* Card */}
        <div className="pt-1 pb-1">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "0px 0px -150px 0px" }}
            transition={{ duration: 0.5, delay: index * 0.15 }}
          >
            <ProjectCard project={project} />
          </motion.div>
        </div>
      </div>

    </>
  );
}

/* ─── Mobile timeline item ─── */

function MobileTimelineItem({ project, index }: { project: CareerProject; index: number }) {
  const isCurrent = project.type === "current";
  const { m } = useLocale();

  return (
    <>
      {/* Period */}
      <div className="grid grid-cols-[32px_1fr] items-center">
        <div className="flex justify-center">
          <div className={`w-3 h-3 rounded-full border-2 ${isCurrent ? "border-emerald-500 bg-emerald-100" : "border-[#d4567e] bg-white"} z-10`} />
        </div>
        <span className={`text-xs font-mono font-semibold ${isCurrent ? "text-emerald-700" : "text-[#a8305f]"}`}>
          {project.period}
        </span>
      </div>

      {/* Content */}
      <div className="grid grid-cols-[32px_1fr] gap-x-3">
        <div className="flex justify-center">
          <div className="w-0.5 h-full bg-gradient-to-b from-[#d4567e]/20 to-[#e88560]/10" />
        </div>
        <div className="pb-3 space-y-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -150px 0px" }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <ProjectCard project={project} />
          </motion.div>
          {project.concurrent && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -150px 0px" }}
              transition={{ duration: 0.4, delay: index * 0.1 + 0.15 }}
            >
              <p className="text-xs font-mono text-zinc-500 italic mb-1">{m.career.concurrent}</p>
              <ConcurrentCard project={project.concurrent} />
            </motion.div>
          )}
        </div>
      </div>

    </>
  );
}

/* ─── Main component ─── */

export default function Career() {
  const { m, locale } = useLocale();
  // 新しい順に並べる
  const items = careerProjects.map((p) => localize(p, locale)).reverse();

  return (
    <section id="career" className="py-6 px-6 relative overflow-hidden">
      <NumberRain />
      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -150px 0px" }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h2 className="section-title text-5xl md:text-6xl font-black mb-2 pr-2">
            <span className="gradient-text">Career</span>
          </h2>
          <p className="text-zinc-500 text-base max-w-xl mt-2">
            {m.career.tagline}
          </p>
          <p className="text-sm text-zinc-600 leading-relaxed mt-4 max-w-3xl">
            {m.career.description}
          </p>
        </motion.div>

        {/* Desktop Timeline */}
        <div className="hidden md:block max-w-4xl mx-auto">
          {items.map((project, index) => (
            <DesktopTimelineItem
              key={project.period}
              project={project}
              index={index}
            />
          ))}
        </div>

        {/* Mobile Timeline */}
        <div className="md:hidden">
          {items.map((project, index) => (
            <MobileTimelineItem
              key={project.period}
              project={project}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
