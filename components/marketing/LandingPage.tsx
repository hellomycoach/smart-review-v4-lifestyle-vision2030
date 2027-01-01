'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LandingCopy, Locale } from '@/lib/i18n/landing';
import { VideoShowcase } from './VideoShowcase';
import { FeatureShowcase } from './FeatureShowcase';
import { WhatsAppDemoModal } from './WhatsAppDemoModal';

const HERO_PROOF_ICONS = {
  'credit-card': CreditCard,
  'shield-check': ShieldCheck,
  users: Users,
};

interface Props {
  copy: LandingCopy;
}

export function LandingPage({ copy }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 32, restDelta: 0.001 });

  const locale: Locale = copy.locale;
  const otherLocale: Locale = locale === 'fr' ? 'en' : 'fr';

  const setLangCookie = (target: Locale) => {
    document.cookie = `sr_lang=${target}; path=/; max-age=31536000; SameSite=Lax`;
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#171614] antialiased">
      {/* Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-[#14532D]"
      />

      {/* Sticky Editorial Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E6E0D4] bg-[#FAF8F4]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-6">
          <Link href={`/${locale}`} className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="font-serif-display flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D] text-xl font-normal text-[#FAF8F4]">
              S
            </span>
            <span className="text-base text-[#171614]">Smart Review</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#57534E] md:flex">
            <a href="#video" className="transition hover:text-[#171614]">
              {copy.nav.howItWorks}
            </a>
            <a href="#avantages" className="transition hover:text-[#171614]">
              {copy.nav.benefits}
            </a>
            <a href="#faq" className="transition hover:text-[#171614]">
              {copy.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Language Switcher */}
            <div className="inline-flex items-center rounded-full border border-[#E6E0D4] bg-white p-0.5 text-xs font-bold">
              <Link
                href="/fr"
                onClick={() => setLangCookie('fr')}
                className={`rounded-full px-2.5 py-1 transition ${
                  locale === 'fr'
                    ? 'bg-[#171614] text-white'
                    : 'text-[#57534E] hover:text-[#171614]'
                }`}
              >
                FR
              </Link>
              <Link
                href="/en"
                onClick={() => setLangCookie('en')}
                className={`rounded-full px-2.5 py-1 transition ${
                  locale === 'en'
                    ? 'bg-[#171614] text-white'
                    : 'text-[#57534E] hover:text-[#171614]'
                }`}
              >
                EN
              </Link>
            </div>

            <Link
              href="/login"
              className="hidden px-2.5 py-2 text-sm font-semibold text-[#57534E] transition hover:text-[#171614] sm:inline-block"
            >
              {copy.nav.login}
            </Link>

            <Link
              href={`/${locale}/demo`}
              className="hidden rounded-full border border-[#E6E0D4] bg-white px-4 py-2 text-sm font-semibold text-[#171614] transition hover:border-[#171614] lg:inline-flex"
            >
              {copy.nav.tryDemo}
            </Link>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0F3F22] sm:px-5 sm:py-2.5 sm:text-sm"
            >
              <span>{copy.nav.requestDemo}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pb-16 pt-16 sm:pb-24 sm:pt-24">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center rounded-full bg-[#14532D]/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#14532D]"
          >
            {copy.hero.eyebrow}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="font-serif-display mx-auto mt-6 max-w-4xl text-5xl font-normal leading-[1.03] tracking-tight text-[#171614] sm:text-7xl"
          >
            {copy.hero.titleBefore}
            <em className="italic text-[#14532D]">{copy.hero.titleEmphasis}</em>
            {copy.hero.titleAfter}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#57534E] sm:text-lg"
          >
            {copy.hero.subtitleBefore}
            <strong className="font-semibold text-[#14532D] underline decoration-[#B45309]/45 decoration-2 underline-offset-4">
              {copy.hero.subtitleHighlight1}
            </strong>
            {copy.hero.subtitleMiddle}
            <strong className="font-semibold text-[#14532D] underline decoration-[#B45309]/45 decoration-2 underline-offset-4">
              {copy.hero.subtitleHighlight2}
            </strong>
            {copy.hero.subtitleAfter}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#14532D] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(20,83,45,0.55)] transition hover:bg-[#0F3F22] sm:text-base"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{copy.hero.ctaPrimary}</span>
            </motion.button>

            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href={`/${locale}/demo`}
                className="inline-flex items-center gap-2 rounded-full border border-[#E6E0D4] bg-white px-7 py-3.5 text-sm font-semibold text-[#171614] transition hover:border-[#171614] sm:text-base"
              >
                <span>{copy.hero.ctaSecondary}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </motion.div>

          {/* 3 Visual Proof Tiles */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-3.5 text-left sm:grid-cols-3"
          >
            {copy.hero.proofs.map((proof) => {
              const Icon = HERO_PROOF_ICONS[proof.icon];
              return (
                <div
                  key={proof.label}
                  className="flex items-start gap-3 rounded-2xl border border-[#E6E0D4] bg-white p-4 shadow-[0_10px_28px_-22px_rgba(23,22,20,0.2)]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14532D]/10 text-[#14532D]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#171614]">{proof.label}</p>
                    <p className="mt-0.5 text-xs text-[#57534E]">{proof.detail}</p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Section 2: 9:16 Video + 3D Character Chapters */}
      <VideoShowcase copy={copy.video} locale={locale} />

      {/* Section 3: Loop Bar + 4 Product Showcase Blocks */}
      <FeatureShowcase copy={copy.showcase} />

      {/* Section 4: FAQ */}
      <section id="faq" className="border-t border-[#E6E0D4] bg-[#F2EFE9] py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B45309]">
              {copy.faq.eyebrow}
            </p>
            <h2 className="font-serif-display mt-3 text-3xl font-normal tracking-tight text-[#171614] sm:text-5xl">
              {copy.faq.title}
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {copy.faq.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.question}
                  className="overflow-hidden rounded-2xl border border-[#E6E0D4] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-bold text-[#171614] sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#57534E] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#14532D]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="faq-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-[#E6E0D4]/60 px-6 pb-5 pt-3.5 text-sm leading-relaxed text-[#57534E]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Panel */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col items-start justify-between gap-8 rounded-[30px] bg-[#14532D] p-8 text-[#FAF8F4] sm:p-12 lg:flex-row lg:items-center"
          >
            <div className="max-w-xl">
              <h2 className="font-serif-display text-3xl font-normal leading-tight text-[#FAF8F4] sm:text-5xl">
                {copy.ctaBanner.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#FAF8F4]/80 sm:text-base">
                {copy.ctaBanner.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F4] px-6 py-3.5 text-sm font-bold text-[#14532D] transition hover:bg-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{copy.ctaBanner.primaryBtn}</span>
              </motion.button>

              <Link
                href={`/${locale}/demo`}
                className="inline-flex items-center gap-2 rounded-full border border-[#FAF8F4]/30 px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] transition hover:border-[#FAF8F4]"
              >
                <span>{copy.ctaBanner.secondaryBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Clean Production Footer */}
      <footer className="border-t border-[#E6E0D4] py-9 text-sm text-[#57534E]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
          <p>{copy.footer.copyright}</p>
          <div className="flex items-center gap-6 font-medium">
            <Link href={`/${locale}/demo`} className="transition hover:text-[#171614]">
              {copy.footer.demoLink}
            </Link>
            <Link href="/login" className="transition hover:text-[#171614]">
              {copy.footer.loginLink}
            </Link>
            <Link
              href={`/${otherLocale}`}
              onClick={() => setLangCookie(otherLocale)}
              className="uppercase transition hover:text-[#171614]"
            >
              {otherLocale === 'fr' ? 'Français' : 'English'}
            </Link>
          </div>
        </div>
      </footer>

      <WhatsAppDemoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        copy={copy.modal}
        locale={locale}
      />
    </div>
  );
}
