'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  ChefHat,
  Clock,
  CreditCard,
  Heart,
  Lock,
  QrCode,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { BenefitTile, LandingCopy } from '@/lib/i18n/landing';

const ICON_MAP: Record<BenefitTile['icon'], React.ComponentType<{ className?: string }>> = {
  'credit-card': CreditCard,
  'shield-check': ShieldCheck,
  users: Users,
  'chef-hat': ChefHat,
  clock: Clock,
  lock: Lock,
  star: Star,
  'trending-up': TrendingUp,
  sparkles: Sparkles,
  award: Award,
  'qr-code': QrCode,
  heart: Heart,
};

interface Props {
  copy: LandingCopy['showcase'];
}

export function FeatureShowcase({ copy }: Props) {
  return (
    <section id="avantages" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B45309]">
            {copy.eyebrow}
          </p>
          <h2 className="font-serif-display mt-3 text-4xl font-normal leading-[1.08] tracking-tight text-[#171614] sm:text-5xl">
            {copy.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#57534E] sm:text-lg">
            {copy.subtitle}
          </p>
        </motion.div>

        {/* Clickable Loop Bar — 2x2 crisp grid on mobile, inline loop with arrows on desktop */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mx-auto mt-10 max-w-5xl rounded-2xl border border-[#E6E0D4] bg-white p-3 shadow-[0_14px_36px_-24px_rgba(23,22,20,0.16)] md:rounded-full md:px-4 md:py-3"
        >
          {/* Mobile: clean 2x2 symmetric grid + full-width return strip */}
          <div className="grid grid-cols-2 gap-2 md:hidden">
            {copy.steps.map((step) => (
              <a
                key={step.id}
                href={`#${step.id}`}
                className="flex items-center gap-2 rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] px-3 py-2.5 text-xs font-bold text-[#171614] active:scale-[0.98]"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white ${
                    step.accent === 'gold' ? 'bg-[#B45309]' : 'bg-[#14532D]'
                  }`}
                >
                  {step.num}
                </span>
                <span className="truncate">{step.pillLabel}</span>
              </a>
            ))}
            <div className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl bg-[#14532D]/10 py-2 text-xs font-bold text-[#14532D]">
              <RotateCw className="h-3.5 w-3.5" />
              <span>{copy.loopReturn}</span>
            </div>
          </div>

          {/* Desktop: single horizontal loop with arrows */}
          <div className="hidden items-center justify-center gap-2.5 md:flex">
            {copy.steps.map((step, i) => (
              <React.Fragment key={step.id}>
                <a
                  href={`#${step.id}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#E6E0D4] bg-[#FAF8F4] px-3.5 py-2 text-sm font-bold text-[#171614] transition hover:border-[#14532D] hover:bg-[#14532D]/5 hover:text-[#14532D]"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold text-white ${
                      step.accent === 'gold' ? 'bg-[#B45309]' : 'bg-[#14532D]'
                    }`}
                  >
                    {step.num}
                  </span>
                  <span>{step.pillLabel}</span>
                </a>
                {i < copy.steps.length - 1 && (
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#B45309]" />
                )}
              </React.Fragment>
            ))}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#14532D]/10 px-3 py-1.5 text-xs font-bold text-[#14532D]">
              <RotateCw className="h-3.5 w-3.5" />
              {copy.loopReturn}
            </span>
          </div>
        </motion.div>

        {/* 4 Alternating Editorial Blocks with Pictogram Benefit Tiles + Real Screenshots */}
        <div className="mt-14 space-y-10">
          {copy.steps.map((step, index) => {
            const isReversed = index % 2 === 1;
            const isGold = step.accent === 'gold';

            return (
              <motion.article
                key={step.id}
                id={step.id}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="scroll-mt-24 grid grid-cols-1 items-center gap-8 rounded-[28px] border border-[#E6E0D4] bg-white p-6 shadow-[0_24px_54px_-34px_rgba(23,22,20,0.16)] sm:p-10 lg:grid-cols-12 lg:gap-12"
              >
                {/* Copy + Pictogram Tiles */}
                <div className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : ''}`}>
                  <div className="inline-flex items-center gap-2.5">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold tracking-wider text-white ${
                        isGold ? 'bg-[#B45309]' : 'bg-[#14532D]'
                      }`}
                    >
                      {step.num}
                    </span>
                    <span
                      className={`text-xs font-extrabold uppercase tracking-[0.14em] ${
                        isGold ? 'text-[#B45309]' : 'text-[#14532D]'
                      }`}
                    >
                      {step.kicker}
                    </span>
                  </div>

                  <h3 className="font-serif-display mt-4 text-3xl font-normal leading-[1.1] tracking-tight text-[#171614] sm:text-4xl">
                    {step.headline}
                  </h3>

                  {/* Visual Pictogram Benefit Tiles (scannable, zero wall of text) */}
                  <div className="mt-6 grid grid-cols-1 gap-3">
                    {step.tiles.map((tile) => {
                      const Icon = ICON_MAP[tile.icon];
                      return (
                        <motion.div
                          key={tile.title}
                          whileHover={{ y: -2 }}
                          transition={{ duration: 0.18 }}
                          className="flex items-start gap-3.5 rounded-2xl border border-[#E6E0D4] bg-[#FAF8F4] p-3.5 transition-colors hover:border-[#14532D]/40"
                        >
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              isGold
                                ? 'bg-[#FEF3C7] text-[#B45309]'
                                : 'bg-[#14532D]/10 text-[#14532D]'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-[#171614]">
                              {tile.title}
                            </h4>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#57534E] sm:text-sm">
                              {tile.subtitle}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Real Product Screenshot */}
                <div className={`lg:col-span-6 ${isReversed ? 'lg:order-1' : ''}`}>
                  <motion.div
                    whileHover={{ scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    className={`overflow-hidden rounded-2xl border p-4 sm:p-5 ${
                      step.darkFrame
                        ? 'border-[#292524] bg-[#171614]'
                        : 'border-[#E6E0D4] bg-[#F2EFE9]'
                    }`}
                  >
                    <img
                      src={step.image}
                      alt={step.imageAlt}
                      loading="lazy"
                      style={{ maxHeight: '420px' }}
                      className="mx-auto w-full rounded-xl object-contain shadow-lg"
                    />
                  </motion.div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
