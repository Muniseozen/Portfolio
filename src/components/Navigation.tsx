"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import LanguageToggle from "@/components/LanguageToggle";
import SoundToggle from "@/components/SoundToggle";
import { useLocale } from "@/i18n/LocaleContext";
import { localePath, type Locale } from "@/i18n/messages";

function buildNavLinks(homeHref: string, locale: Locale) {
  return [
    { href: `${homeHref}#about`, label: "About" },
    { href: `${homeHref}#skills`, label: "Skills" },
    { href: localePath(locale, "/career"), label: "Career" },
    { href: `${homeHref}#projects`, label: "My Works" },
    { href: `${homeHref}#contact`, label: "Contact" },
  ];
}

// サイトに最初に入ったページ（言語の /en は除いて比べる）。ここと違うページにいれば、サイト内を移動してきたので Back で前のページに戻れる
let firstPath: string | null = null;
const stripLocale = (path: string) => path.replace(/^\/en(?=\/|$)/, "") || "/";

interface NavigationProps {
  variant?: "home" | "detail";
  backHash?: string; // detail の Back で戻るトップページのセクション（例: "projects"）
}

function NavLink({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  const isRoute = href.startsWith("/");
  const cls = "relative text-sm text-zinc-500 hover:text-zinc-900 transition-colors duration-300 group";

  const inner = (
    <>
      {label}
      <span className="absolute -bottom-1 left-0 h-[2px] w-full scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300 bg-gradient-to-r from-[#a8305f] to-[#e88560] rounded-full" />
    </>
  );

  return isRoute ? (
    <Link href={href} onClick={onClick} className={cls}>{inner}</Link>
  ) : (
    <a href={href} onClick={onClick} className={cls}>{inner}</a>
  );
}

export default function Navigation({ variant = "home", backHash }: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { locale } = useLocale();
  const homeHref = locale === "en" ? "/en" : "/";
  const navLinks = buildNavLinks(homeHref, locale);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (firstPath === null) firstPath = stripLocale(pathname);
  }, [pathname]);

  // サイト内から来たときは前のページへ（スクロール位置も戻る）。直接開いたときだけトップの該当セクションへ
  const handleBack = (e: React.MouseEvent) => {
    if (firstPath !== null && firstPath !== stripLocale(pathname)) {
      e.preventDefault();
      router.back();
    }
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        isScrolled
          ? "bg-white/90 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="px-6">
        <div className="mx-auto max-w-5xl py-4 flex items-center justify-between">
          {/* 左上：トップはロゴ、詳細ページは Back */}
          {variant === "detail" ? (
            <Link
              href={backHash ? `${homeHref}#${backHash}` : homeHref}
              onClick={handleBack}
              className="group h-8 flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors duration-300"
            >
              <span aria-hidden className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">&larr;</span>
              <span>Back</span>
            </Link>
          ) : (
          <Link href={homeHref} className="h-8 flex items-center text-sm font-bold text-zinc-900">
            Munise<span className="text-zinc-500 font-normal ml-1.5">/ Portfolio</span>
          </Link>
          )}

          {variant === "home" ? (
            <>
              {/* Desktop nav */}
              <div className="hidden md:flex items-center">
                <div className="flex items-center gap-7 mr-6">
                  {navLinks.map((link) => (
                    <NavLink key={link.href} href={link.href} label={link.label} />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <SoundToggle />
                  <LanguageToggle />
                </div>
              </div>

              {/* Mobile: language toggle + hamburger */}
              <div className="md:hidden flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <SoundToggle />
                  <LanguageToggle />
                </div>
                <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="flex flex-col gap-1.5 p-2" aria-label="Toggle menu">
                  <motion.span animate={isMobileOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }} className="block w-6 h-0.5 bg-zinc-900" />
                  <motion.span animate={isMobileOpen ? { opacity: 0 } : { opacity: 1 }} className="block w-6 h-0.5 bg-zinc-900" />
                  <motion.span animate={isMobileOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }} className="block w-6 h-0.5 bg-zinc-900" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <SoundToggle />
              <LanguageToggle />
            </div>
          )}
        </div>
      </div>

      {/* Bottom accent line (visible on scroll) */}
      <div
        className={`h-px transition-opacity duration-300 ${isScrolled ? "opacity-100" : "opacity-0"}`}
        style={{ background: "linear-gradient(to right, transparent, #d4567e40 30%, #e8856040 70%, transparent)" }}
      />

      {/* Mobile menu */}
      {variant === "home" && (
        <AnimatePresence>
          {isMobileOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="md:hidden bg-white/95 backdrop-blur-xl border-b border-black/5">
              <div className="flex flex-col items-center gap-6 py-8">
                {navLinks.map((link) => (
                  <NavLink key={link.href} href={link.href} label={link.label} onClick={() => setIsMobileOpen(false)} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </nav>
  );
}
