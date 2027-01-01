'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChefHat,
  CreditCard,
  Gift,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { LandingCopy, Locale } from '@/lib/i18n/landing';
import { WhatsAppDemoModal } from './WhatsAppDemoModal';

type DemoTab = 'order' | 'wheel' | 'loyalty';

interface Props {
  copy: LandingCopy;
}

export function InteractiveDemo({ copy }: Props) {
  const locale: Locale = copy.locale;
  const d = copy.demo;

  const [tab, setTab] = useState<DemoTab>('order');
  const [modalOpen, setModalOpen] = useState(false);

  // Step 1: Order & Pay -> KDS
  const [cart, setCart] = useState<Record<string, number>>({ burger: 1, latte: 1 });
  const [orderPaid, setOrderPaid] = useState(false);
  const kdsPreviewRef = useRef<HTMLDivElement | null>(null);

  // Step 2: Spin Wheel & Google Review
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState<string | null>(null);
  const [prizeModalOpen, setPrizeModalOpen] = useState(false);
  const [reviewPosted, setReviewPosted] = useState(false);

  // Step 3: VIP Loyalty Card
  const [stamps, setStamps] = useState(3);

  const updateQty = (id: string, delta: number) => {
    setOrderPaid(false);
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      const copyCart = { ...prev };
      if (next === 0) delete copyCart[id];
      else copyCart[id] = next;
      return copyCart;
    });
  };

  const cartItems = d.orderStep.items
    .filter((item) => (cart[item.id] || 0) > 0)
    .map((item) => ({ ...item, qty: cart[item.id] }));

  const total = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setWonPrize(null);
    setReviewPosted(false);
    const prizes = d.wheelStep.prizes;
    const prizeIndex = Math.floor(Math.random() * prizes.length);
    const sliceAngle = 360 / prizes.length;
    const targetAngle = 360 * 5 + (360 - prizeIndex * sliceAngle - sliceAngle / 2);
    setRotation((prev) => prev + targetAngle);

    window.setTimeout(() => {
      setSpinning(false);
      setWonPrize(prizes[prizeIndex]);
      setPrizeModalOpen(true);
    }, 2600);
  };

  const handlePayAndSend = () => {
    setOrderPaid(true);
    window.setTimeout(() => {
      kdsPreviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  };

  const setLangCookie = (target: Locale) => {
    document.cookie = `sr_lang=${target}; path=/; max-age=31536000; SameSite=Lax`;
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#171614] antialiased">
      {/* Sandbox Banner */}
      <div className="bg-[#171614] px-4 py-2 text-center text-xs font-medium text-[#FAF8F4]">
        {d.banner}
      </div>

      {/* Top Bar — single clean compact row on mobile */}
      <header className="sticky top-0 z-30 border-b border-[#E6E0D4] bg-[#FAF8F4]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
          <Link
            href={`/${locale}`}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#57534E] transition hover:text-[#171614] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sm:hidden">{locale === 'fr' ? 'Accueil' : 'Home'}</span>
            <span className="hidden sm:inline">{d.backHome}</span>
          </Link>

          <div className="hidden items-center gap-2 text-sm font-bold text-[#171614] md:flex">
            <span className="h-2 w-2 rounded-full bg-[#14532D]" />
            <span>{d.restaurantName}</span>
            <span className="rounded-full bg-[#E6E0D4]/80 px-2.5 py-0.5 text-xs font-semibold text-[#57534E]">
              {d.tableLabel}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-[#E6E0D4] bg-white p-0.5 text-[11px] font-bold">
              <Link
                href="/fr/demo"
                onClick={() => setLangCookie('fr')}
                className={`rounded-full px-2 py-1 transition ${
                  locale === 'fr' ? 'bg-[#171614] text-white' : 'text-[#57534E]'
                }`}
              >
                FR
              </Link>
              <Link
                href="/en/demo"
                onClick={() => setLangCookie('en')}
                className={`rounded-full px-2 py-1 transition ${
                  locale === 'en' ? 'bg-[#171614] text-white' : 'text-[#57534E]'
                }`}
              >
                EN
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#14532D] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0F3F22] sm:px-4 sm:text-sm"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">{locale === 'fr' ? 'Installer' : 'Get it'}</span>
              <span className="hidden sm:inline">{d.installCta}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Sandbox Container */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12">
        {/* 3-Step Segmented Control (always 1 clean horizontal bar, mobile & desktop) */}
        <div className="mx-auto mb-7 grid max-w-2xl grid-cols-3 gap-1 rounded-full border border-[#E6E0D4] bg-white p-1 shadow-sm sm:mb-10 sm:p-1.5">
          {(
            [
              { key: 'order', label: d.tabs.order, short: locale === 'fr' ? '1. Menu' : '1. Order' },
              { key: 'wheel', label: d.tabs.wheel, short: locale === 'fr' ? '2. Roue' : '2. Wheel' },
              { key: 'loyalty', label: d.tabs.loyalty, short: locale === 'fr' ? '3. Fidélité' : '3. Loyalty' },
            ] as const
          ).map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`relative whitespace-nowrap rounded-full px-2 py-2 text-center text-xs font-bold transition sm:px-4 sm:py-2.5 sm:text-sm ${
                  active ? 'text-white' : 'text-[#57534E] hover:text-[#171614]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="demo-tab-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#14532D]"
                  />
                )}
                <span className="relative z-10 sm:hidden">{item.short}</span>
                <span className="relative z-10 hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: ORDER & PAY -> KDS */}
          {tab === 'order' && (
            <motion.div
              key="step-order"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 gap-8 lg:grid-cols-12"
            >
              {/* Left: Interactive Menu */}
              <div className="rounded-3xl border border-[#E6E0D4] bg-white p-6 shadow-sm lg:col-span-7">
                <h1 className="font-serif-display text-3xl font-normal text-[#171614]">
                  {d.orderStep.title}
                </h1>
                <p className="mt-1.5 text-sm text-[#57534E]">{d.orderStep.subtitle}</p>

                <div className="mt-6 space-y-3">
                  {d.orderStep.items.map((item) => {
                    const qty = cart[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6E0D4] bg-[#FAF8F4] p-3.5 sm:p-4"
                      >
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold leading-snug text-[#171614]">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-xs leading-snug text-[#57534E]">{item.desc}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#14532D]">
                              {item.price.toFixed(2)} {d.orderStep.currency}
                            </span>
                            {item.tag && (
                              <span className="whitespace-nowrap rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                                {item.tag}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="shrink-0">
                          {qty > 0 ? (
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#E6E0D4] bg-white px-2 py-1">
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, -1)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF8F4] text-[#171614] hover:bg-[#E6E0D4]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[18px] text-center text-sm font-bold">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, 1)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14532D] text-white"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              className="rounded-full border border-[#14532D] px-4 py-1.5 text-xs font-bold text-[#14532D] transition hover:bg-[#14532D] hover:text-white"
                            >
                              + {d.orderStep.addBtn}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Cart Payment + Live KDS Preview */}
              <div className="space-y-6 lg:col-span-5">
                <div className="rounded-3xl border border-[#E6E0D4] bg-white p-6 shadow-sm">
                  <h2 className="text-base font-bold text-[#171614]">{d.orderStep.cartTitle}</h2>
                  {cartItems.length === 0 ? (
                    <p className="mt-3 text-sm text-[#57534E]">{d.orderStep.emptyCart}</p>
                  ) : (
                    <>
                      <div className="mt-4 space-y-2 border-b border-[#E6E0D4] pb-4 text-sm">
                        {cartItems.map((ci) => (
                          <div key={ci.id} className="flex justify-between">
                            <span>
                              {ci.qty} × {ci.name}
                            </span>
                            <span className="font-semibold">
                              {(ci.price * ci.qty).toFixed(2)} {d.orderStep.currency}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-base font-bold">
                        <span>Total</span>
                        <span className="text-[#14532D]">
                          {total.toFixed(2)} {d.orderStep.currency}
                        </span>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePayAndSend}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#14532D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0F3F22]"
                      >
                        <CreditCard className="h-4 w-4" />
                        <span>{d.orderStep.payAndSendBtn}</span>
                      </motion.button>
                    </>
                  )}

                  {orderPaid && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-4 space-y-3 rounded-2xl bg-[#14532D]/10 p-4"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-[#14532D]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{d.orderStep.paidBadge}</span>
                      </div>
                      {/* Live Guest Order Progress Tracker */}
                      <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-bold">
                        {(locale === 'fr'
                          ? ['Reçue', 'En cuisine', 'Prête', 'Servie']
                          : ['Received', 'Cooking', 'Ready', 'Served']
                        ).map((stage, i) => (
                          <div
                            key={stage}
                            className={`rounded-lg px-1.5 py-1.5 ${
                              i === 0
                                ? 'bg-[#14532D] text-white'
                                : i === 1
                                ? 'bg-[#FEF3C7] text-[#92400E]'
                                : 'bg-white/70 text-[#78716C]'
                            }`}
                          >
                            {stage}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Live KDS Preview */}
                <div
                  ref={kdsPreviewRef}
                  className="scroll-mt-24 rounded-3xl border border-[#292524] bg-[#171614] p-6 text-[#FAF8F4]"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                    <ChefHat className="h-4 w-4" />
                    <span>{d.orderStep.kdsTitle}</span>
                  </div>

                  {!orderPaid ? (
                    <p className="mt-4 text-sm text-[#A8A29E]">{d.orderStep.kdsWaiting}</p>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 rounded-2xl border border-[#F59E0B]/40 bg-[#262320] p-4"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[#FBBF24]">
                        <span>{d.orderStep.kdsReceived}</span>
                        <span>#SR-0742</span>
                      </div>
                      <ul className="mt-3 space-y-1.5 text-sm text-white">
                        {cartItems.map((ci) => (
                          <li key={ci.id}>
                            <strong>{ci.qty}×</strong> {ci.name}
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => setTab('wheel')}
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FAF8F4] px-4 py-2.5 text-xs font-bold text-[#171614] transition hover:bg-white"
                      >
                        <span>{d.orderStep.nextStepBtn}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: SPIN WHEEL & GOOGLE REVIEW */}
          {tab === 'wheel' && (
            <motion.div
              key="step-wheel"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="mx-auto max-w-4xl rounded-3xl border border-[#E6E0D4] bg-white p-6 shadow-sm sm:p-10"
            >
              <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
                {/* Animated SVG Wheel */}
                <div className="flex flex-col items-center">
                  <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                    {/* Pointer */}
                    <div className="absolute -top-2 z-20 h-0 w-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent border-t-[#14532D]" />
                    <motion.svg
                      viewBox="0 0 200 200"
                      animate={{ rotate: rotation }}
                      transition={{ duration: 2.6, ease: [0.17, 0.85, 0.25, 1] }}
                      className="h-full w-full drop-shadow-md"
                    >
                      {d.wheelStep.prizes.map((label, idx) => {
                        const totalSlices = d.wheelStep.prizes.length;
                        const angle = 360 / totalSlices;
                        const start = (idx * angle - 90) * (Math.PI / 180);
                        const end = ((idx + 1) * angle - 90) * (Math.PI / 180);
                        const x1 = 100 + 96 * Math.cos(start);
                        const y1 = 100 + 96 * Math.sin(start);
                        const x2 = 100 + 96 * Math.cos(end);
                        const y2 = 100 + 96 * Math.sin(end);
                        const fill =
                          idx % 3 === 0 ? '#14532D' : idx % 3 === 1 ? '#B45309' : '#171614';
                        const midAngle = idx * angle + angle / 2;
                        return (
                          <g key={label}>
                            <path
                              d={`M100,100 L${x1},${y1} A96,96 0 0,1 ${x2},${y2} Z`}
                              fill={fill}
                              stroke="#FAF8F4"
                              strokeWidth="2"
                            />
                            <text
                              x="100"
                              y="100"
                              fill="#FAF8F4"
                              fontSize="8.5"
                              fontWeight="700"
                              textAnchor="middle"
                              transform={`rotate(${midAngle}, 100, 100) translate(0, -58)`}
                            >
                              {label.slice(0, 14)}
                            </text>
                          </g>
                        );
                      })}
                      <circle cx="100" cy="100" r="18" fill="#FAF8F4" stroke="#14532D" strokeWidth="3" />
                    </motion.svg>
                  </div>

                  <button
                    type="button"
                    disabled={spinning}
                    onClick={handleSpin}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#14532D] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#0F3F22] disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{spinning ? d.wheelStep.spinningBtn : d.wheelStep.spinBtn}</span>
                  </button>
                </div>

                {/* Right: Result & Simulated Google Review */}
                <div>
                  <h2 className="font-serif-display text-3xl font-normal text-[#171614]">
                    {d.wheelStep.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                    {d.wheelStep.subtitle}
                  </p>

                  {wonPrize && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 rounded-2xl border border-[#F59E0B]/40 bg-[#FEF3C7]/60 p-5"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#92400E]">
                        <Gift className="h-4 w-4" />
                        <span>{d.wheelStep.wonPrefix}</span>
                      </div>
                      <p className="font-serif-display mt-1 text-3xl text-[#171614]">
                        {wonPrize}
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#57534E]">
                        {d.wheelStep.couponLabel} :{' '}
                        <span className="rounded bg-white px-2 py-0.5 font-mono text-[#171614]">
                          SOLENE-VIP07
                        </span>
                      </p>

                      <div className="mt-4 border-t border-[#F59E0B]/30 pt-4">
                        <p className="text-xs text-[#57534E]">{d.wheelStep.googleNote}</p>
                        {!reviewPosted ? (
                          <button
                            type="button"
                            onClick={() => setReviewPosted(true)}
                            className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#171614] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#14532D]"
                          >
                            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            <span>{d.wheelStep.googleBtn}</span>
                          </button>
                        ) : (
                          <div className="mt-3 space-y-3">
                            <p className="flex items-center gap-2 text-xs font-bold text-[#14532D]">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>{d.wheelStep.googleDone}</span>
                            </p>
                            <button
                              type="button"
                              onClick={() => setTab('loyalty')}
                              className="inline-flex items-center gap-2 rounded-full bg-[#14532D] px-5 py-2.5 text-xs font-bold text-white"
                            >
                              <span>{d.wheelStep.nextStepBtn}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: VIP LOYALTY CARD */}
          {tab === 'loyalty' && (
            <motion.div
              key="step-loyalty"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="mx-auto max-w-4xl rounded-3xl border border-[#E6E0D4] bg-white p-6 shadow-sm sm:p-10"
            >
              <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
                {/* Digital Card */}
                <div className="rounded-3xl border border-[#292524] bg-[#171614] p-6 text-[#FAF8F4] shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/15 px-3 py-1 text-[11px] font-bold text-[#FBBF24]">
                      <Award className="h-3.5 w-3.5" />
                      {d.loyaltyStep.memberBadge}
                    </span>
                    <span className="text-xs font-bold text-[#FBBF24]">
                      {stamps} / 10
                    </span>
                  </div>

                  <p className="font-serif-display mt-4 text-2xl text-white">
                    {d.restaurantName}
                  </p>
                  <p className="mt-1 text-xs text-[#A8A29E]">{d.loyaltyStep.stampsLabel}</p>

                  <div className="mt-5 grid grid-cols-5 gap-2.5">
                    {Array.from({ length: 10 }).map((_, idx) => {
                      const filled = idx < stamps;
                      return (
                        <motion.div
                          key={idx}
                          animate={{ scale: filled ? 1 : 0.94 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                          className={`flex h-11 items-center justify-center rounded-xl border text-xs font-bold ${
                            filled
                              ? 'border-[#F59E0B] bg-[#F59E0B] text-[#171614]'
                              : 'border-[#3F3A36] bg-[#262320] text-[#78716C]'
                          }`}
                        >
                          {filled ? <Check className="h-4 w-4 stroke-[3]" /> : idx + 1}
                        </motion.div>
                      );
                    })}
                  </div>

                  {stamps >= 10 && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-5 rounded-xl bg-[#14532D] px-4 py-3 text-center text-xs font-bold text-white"
                    >
                      {d.loyaltyStep.rewardUnlocked}
                    </motion.div>
                  )}
                </div>

                {/* Controls */}
                <div>
                  <h2 className="font-serif-display text-3xl font-normal text-[#171614]">
                    {d.loyaltyStep.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                    {d.loyaltyStep.subtitle}
                  </p>

                  <div className="mt-6 flex flex-col gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      disabled={stamps >= 10}
                      onClick={() => setStamps((s) => Math.min(10, s + 1))}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#14532D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0F3F22] disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{d.loyaltyStep.simulateStampBtn}</span>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => setStamps(3)}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E6E0D4] px-6 py-2.5 text-xs font-semibold text-[#57534E] transition hover:border-[#171614] hover:text-[#171614]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{d.loyaltyStep.resetBtn}</span>
                    </button>
                  </div>

                  <p className="mt-5 text-xs font-medium text-[#57534E]">
                    {d.loyaltyStep.benefitNote}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile-First Instant Prize Celebration Modal (no scrolling needed after spin!) */}
      <AnimatePresence>
        {prizeModalOpen && wonPrize && (
          <motion.div
            key="prize-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPrizeModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#171614]/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              key="prize-modal-card"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl border border-[#F59E0B]/40 bg-[#FAF8F4] p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPrizeModalOpen(false)}
                aria-label={copy.modal.closeBtn}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#E6E0D4] bg-white text-[#57534E]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#B45309]">
                <Gift className="h-6 w-6" />
              </div>

              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#92400E]">
                {d.wheelStep.wonPrefix}
              </p>
              <p className="font-serif-display mt-1 text-4xl text-[#171614]">
                {wonPrize}
              </p>
              <p className="mt-2 text-xs font-semibold text-[#57534E]">
                {d.wheelStep.couponLabel} :{' '}
                <span className="rounded bg-white px-2 py-0.5 font-mono text-[#171614] border border-[#E6E0D4]">
                  SOLENE-VIP07
                </span>
              </p>

              <div className="mt-5 border-t border-[#E6E0D4] pt-4">
                <p className="text-xs leading-relaxed text-[#57534E]">
                  {locale === 'fr'
                    ? 'Envoyez un avis vocal ou texte sur WhatsApp : notre IA prépare votre avis Google et active votre carte fidélité instantanément.'
                    : 'Send a quick voice or text review on WhatsApp: our AI prepares your Google review link and activates your loyalty card.'}
                </p>
                {!reviewPosted ? (
                  <button
                    type="button"
                    onClick={() => setReviewPosted(true)}
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-bold text-[#0F291A] shadow-sm transition hover:bg-[#1EBE5D]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>
                      {locale === 'fr'
                        ? 'Simuler l’envoi WhatsApp (vocal / texte)'
                        : 'Simulate WhatsApp review (voice / text)'}
                    </span>
                  </button>
                ) : (
                  <div className="mt-3.5 space-y-3 text-left">
                    {/* Simulated WhatsApp auto-reply bubble */}
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl border border-[#25D366]/35 bg-[#ECFDF5] p-3 text-xs text-[#14532D]"
                    >
                      <p className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                        <span>
                          {locale === 'fr'
                            ? 'Réponse WhatsApp reçue automatiquement'
                            : 'Automated WhatsApp reply received'}
                        </span>
                      </p>
                      <p className="mt-1.5 leading-relaxed text-[#166534]">
                        {locale === 'fr'
                          ? '« Merci ! Publiez votre avis sur Google en 1 clic et profitez de votre récompense en caisse. Votre Carte Fidélité VIP est activée ! »'
                          : '"Thank you! Post your Google review in 1 tap and claim your treat at the counter. Your VIP Loyalty Card is now active!"'}
                      </p>
                    </motion.div>

                    <button
                      type="button"
                      onClick={() => {
                        setPrizeModalOpen(false);
                        setTab('loyalty');
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#14532D] px-5 py-3 text-xs font-bold text-white"
                    >
                      <span>{d.wheelStep.nextStepBtn}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <WhatsAppDemoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        copy={copy.modal}
        locale={locale}
      />
    </div>
  );
}
