/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Check, Copy, Gift } from 'lucide-react';
import { useEffect, useState } from 'react';
import { generateUniqueRewardCode, recordIssuedCode } from './utils/rewardCode';

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below if clipboard permission is blocked in embedded frames
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export default function App() {
  const [rewardCode] = useState<string>(() => generateUniqueRewardCode());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    recordIssuedCode(rewardCode);
  }, [rewardCode]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(rewardCode);
    if (ok) {
      setCopied(true);
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#090B10] text-[#F4F5F7] flex flex-col items-center justify-center px-5 py-8 overflow-x-hidden">
      {/* Subtle overhead ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_70%)]"
      />

      <main className="relative z-10 w-full max-w-[400px]">
        <section className="rounded-3xl bg-[#121620] border border-white/[0.08] p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)]">
          {/* Crest & Title */}
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/25 flex items-center justify-center text-[#E5C158] mb-5">
              <Gift className="w-6 h-6" strokeWidth={1.75} />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC] text-balance">
              مكافأة اليوم جاهزة
            </h1>

            <p className="mt-3 text-[15px] leading-relaxed text-[#A1AAB8] max-w-[32ch]">
              للحصول على المكافأة، كل ما عليك قم بنسخ هذا الرمز وقم بوضعه داخل اللعبة وسوف تحصل على المكافأة.
            </p>
          </div>

          {/* Focal Reward Code Slot */}
          <div className="mt-7 border-y border-white/[0.08]">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="نسخ رمز المكافأة"
              className="w-full py-6 px-2 flex flex-col items-center justify-center transition-opacity duration-150 hover:opacity-85 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158] rounded-xl cursor-pointer"
            >
              <span className="text-xs font-semibold text-[#8A94A6] mb-2">
                رمز المكافأة الخاص بك
              </span>
              <span
                dir="ltr"
                className="font-mono text-[clamp(1.85rem,7vw,2.35rem)] font-bold tracking-[0.14em] text-[#F8FAFC] tabular-nums select-all"
              >
                {rewardCode}
              </span>
            </button>
          </div>

          {/* Primary Thumb-Friendly Copy CTA */}
          <div className="mt-4">
            <button
              type="button"
              onClick={handleCopy}
              className={`w-full min-h-[52px] rounded-2xl px-6 py-3.5 text-[15px] font-bold flex items-center justify-center gap-2.5 transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#121620] focus-visible:ring-[#E5C158] cursor-pointer whitespace-nowrap ${
                copied
                  ? 'bg-[#1D3B2A] text-[#6EE7B7] border border-[#34D399]/30'
                  : 'bg-[#D4AF37] hover:bg-[#E2BE48] text-[#090B10]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5 shrink-0" strokeWidth={2.25} />
                  <span>تم النسخ بنجاح</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5 shrink-0" strokeWidth={2} />
                  <span>نسخ الرمز</span>
                </>
              )}
            </button>
          </div>

          {/* Accessibility live announcement */}
          <div className="sr-only" aria-live="polite">
            {copied ? 'تم نسخ رمز المكافأة إلى الحافظة' : ''}
          </div>

          {/* Clean Hairline Divider & Reward Rule */}
          <div className="mt-7 pt-5 border-t border-white/[0.07] space-y-3 text-center">
            <p className="text-[13px] font-semibold text-[#E5C158]">
              تُمنح المكافأة مرة واحدة كل 24 ساعة
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-[#8A94A6]">
              <span>انسخ الرمز</span>
              <span aria-hidden="true">·</span>
              <span>افتح اللعبة</span>
              <span aria-hidden="true">·</span>
              <span>استلم مكافأتك</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
