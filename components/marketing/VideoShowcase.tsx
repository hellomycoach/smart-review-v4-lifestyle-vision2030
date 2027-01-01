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
      className="border-y border-[#E6E0D4] bg-[#F2EFE9] py-20 sm:py-24"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-[360px_1fr] lg:gap-16">
        {/* Smartphone 9:16 Video Frame */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto w-full max-w-[320px] lg:max-w-none"
        >
          <div className="rounded-[40px] bg-[#171614] p-3 shadow-[0_32px_64px_-24px_rgba(23,22,20,0.34)]">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[30px] bg-black">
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
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B45309]">
            {copy.eyebrow}
          </p>
          <h2 className="font-serif-display mt-3 text-3xl font-normal leading-[1.1] tracking-tight text-[#171614] sm:text-5xl">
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
                  className={`group relative grid w-full grid-cols-[72px_1fr_auto] items-center gap-4 rounded-2xl border p-3.5 text-left transition-colors ${
                    isActive
                      ? 'border-[#14532D] bg-white shadow-[0_14px_30px_-20px_rgba(20,83,45,0.45)]'
                      : 'border-[#E6E0D4] bg-white/80 hover:border-[#14532D]/50 hover:bg-white'
                  }`}
                >
                  <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl border border-[#E6E0D4] bg-[#F2EFE9]">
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

                  <div>
                    <h3 className="text-base font-bold text-[#171614]">
                      {chapter.title}
                    </h3>
                    <p className="mt-1 text-sm leading-snug text-[#57534E]">
                      {chapter.description}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 self-start rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#92400E]">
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
