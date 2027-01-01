'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import { LandingCopy, Locale } from '@/lib/i18n/landing';

interface Props {
  copy: LandingCopy['video'];
  locale: Locale;
}

export function VideoShowcase({ copy, locale }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const handleChapterClick = (idx: number, timeSec: number) => {
    setActiveIdx(idx);
    const v = videoRef.current;
    if (v) {
      v.currentTime = timeSec;
      v.play().catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    if (t >= 34) setActiveIdx(2);
    else if (t >= 19) setActiveIdx(1);
    else setActiveIdx(0);
  };

  return (
    <section
      id="video"
      className="border-y border-[#E6E0D4] bg-[#F2EFE9] py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:gap-14">
        {/* Smartphone 9:16 Video Frame — strictly capped at 300px wide on all viewports */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto w-full lg:col-span-5"
          style={{ maxWidth: '300px' }}
        >
          <div
            className="bg-[#171614] p-2.5 shadow-2xl"
            style={{ borderRadius: '38px' }}
          >
            <div
              className="relative w-full overflow-hidden bg-black"
              style={{ aspectRatio: '9 / 16', borderRadius: '28px' }}
            >
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                poster={copy.posterSrc}
                onTimeUpdate={handleTimeUpdate}
                className="h-full w-full object-cover"
              >
                <source src={copy.videoSrc} type="video/mp4" />
              </video>
            </div>
          </div>
          {copy.enFallbackNote && (
            <p className="mt-3 text-center text-xs text-[#57534E]">
              {copy.enFallbackNote}
            </p>
          )}
        </motion.div>

        {/* Right: 3D Character Chapters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            {copy.eyebrow}
          </p>
          <h2 className="font-serif-display mt-3 text-3xl font-normal leading-tight tracking-tight text-[#171614] sm:text-5xl">
            {copy.title}
          </h2>

          <div className="mt-8 space-y-3.5">
            {copy.chapters.map((chapter, idx) => {
              const isActive = activeIdx === idx;
              return (
                <motion.button
                  key={chapter.num}
                  type="button"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleChapterClick(idx, chapter.timeSec)}
                  className={`group relative flex w-full items-center gap-4 rounded-2xl border p-3.5 text-left transition-colors ${
                    isActive
                      ? 'border-[#14532D] bg-white shadow-md'
                      : 'border-[#E6E0D4] bg-white/80 hover:border-[#14532D]/50 hover:bg-white'
                  }`}
                >
                  <div
                    className="relative shrink-0 overflow-hidden rounded-xl border border-[#E6E0D4] bg-[#F2EFE9]"
                    style={{ width: '68px', height: '68px' }}
                  >
                    <img
                      src={chapter.thumb}
                      alt={chapter.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span
                      className={`absolute left-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white ${
                        isActive ? 'bg-[#14532D]' : 'bg-[#171614]/80'
                      }`}
                    >
                      {chapter.num}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#171614] sm:text-base">
                      {chapter.title}
                    </h3>
                    <p className="mt-1 text-xs leading-snug text-[#57534E] sm:text-sm">
                      {chapter.description}
                    </p>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#92400E]">
                    <Play className="h-3 w-3 fill-current" />
                    {chapter.timeLabel}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-8">
            <Link
              href={`/${locale}/demo`}
              className="inline-flex items-center gap-2 rounded-full bg-[#14532D] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0F3F22]"
            >
              <span>{copy.ctaDemo}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
