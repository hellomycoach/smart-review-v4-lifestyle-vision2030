'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X, ArrowUpRight } from 'lucide-react';
import {
  buildWhatsAppDemoMessage,
  LandingCopy,
  Locale,
  WHATSAPP_SALES_NUMBER,
} from '@/lib/i18n/landing';

interface Props {
  open: boolean;
  onClose: () => void;
  copy: LandingCopy['modal'];
  locale: Locale;
}

export function WhatsAppDemoModal({ open, onClose, copy, locale }: Props) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [venueType, setVenueType] = useState(copy.types[0]);

  const openWhatsApp = (skipFields = false) => {
    const msg = skipFields
      ? buildWhatsAppDemoMessage(locale, '', '', '')
      : buildWhatsAppDemoMessage(locale, name.trim(), city.trim(), venueType);
    const url = `https://wa.me/${WHATSAPP_SALES_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="wa-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            key="wa-modal-card"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-[#E6E0D4] bg-white p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeBtn}
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E0D4] text-[#57534E] transition hover:border-[#171614] hover:text-[#171614]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#14532D]/10 text-[#14532D]">
              <MessageCircle className="h-5 w-5" />
            </div>

            <h3 className="font-serif-display text-3xl font-normal tracking-tight text-[#171614]">
              {copy.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{copy.subtitle}</p>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171614]">
                  {copy.nameLabel}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={copy.namePlaceholder}
                  className="w-full rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#171614] outline-none transition focus:border-[#14532D] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171614]">
                  {copy.cityLabel}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={copy.cityPlaceholder}
                  className="w-full rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#171614] outline-none transition focus:border-[#14532D] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#171614]">
                  {copy.typeLabel}
                </label>
                <select
                  value={venueType}
                  onChange={(e) => setVenueType(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#171614] outline-none transition focus:border-[#14532D] focus:bg-white"
                >
                  {copy.types.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => openWhatsApp(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#14532D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0F3F22]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{copy.submitBtn}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => openWhatsApp(true)}
                className="text-center text-xs font-medium text-[#57534E] underline decoration-[#E6E0D4] underline-offset-4 transition hover:text-[#171614]"
              >
                {copy.directLink}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
