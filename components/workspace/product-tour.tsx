"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles, X } from "lucide-react";

export interface TourStep {
  target: string; // matches [data-tour="..."]
  title: string;
  badge: string;
  description: string;
}

interface ProductTourProps {
  open: boolean;
  tourName: string;
  steps: TourStep[];
  onClose: () => void;
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function ProductTour({
  open,
  tourName,
  steps,
  onClose,
}: ProductTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1200, height: 800 });

  const currentStep = steps[stepIndex] ?? steps[0];

  const measureTarget = useCallback(() => {
    if (!open || !currentStep) return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const el = document.querySelector<HTMLElement>(
      `[data-tour="${currentStep.target}"]`
    );
    if (!el) {
      setRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const pad = 8;
    setRect({
      top: Math.max(8, r.top - pad),
      left: Math.max(8, r.left - pad),
      width: Math.min(window.innerWidth - 16, r.width + pad * 2),
      height: r.height + pad * 2,
    });
  }, [open, currentStep]);

  useEffect(() => {
    if (!open || !currentStep) return;
    const el = document.querySelector<HTMLElement>(
      `[data-tour="${currentStep.target}"]`
    );
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const timer = window.setTimeout(measureTarget, 180);
    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [open, currentStep, measureTarget]);

  const handleNext = useCallback(() => {
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
      onClose();
    } else {
      setStepIndex((prev) => prev + 1);
    }
  }, [stepIndex, steps.length, onClose]);

  const handleBack = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleSkip = useCallback(() => {
    setStepIndex(0);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleSkip();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handleBack();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, handleSkip, handleNext, handleBack]);

  if (!open || !currentStep) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  // Smart popover positioning relative to target rect
  const cardWidth = Math.min(380, viewport.width - 24);
  let cardTop = Math.max(16, viewport.height / 2 - 120);
  let cardLeft = Math.max(12, (viewport.width - cardWidth) / 2);

  if (rect) {
    const spaceBelow = viewport.height - (rect.top + rect.height);
    const spaceAbove = rect.top;
    const estimatedCardHeight = 230;

    if (spaceBelow >= estimatedCardHeight + 16) {
      cardTop = rect.top + rect.height + 14;
    } else if (spaceAbove >= estimatedCardHeight + 16) {
      cardTop = Math.max(12, rect.top - estimatedCardHeight - 14);
    } else {
      cardTop = Math.max(12, viewport.height - estimatedCardHeight - 16);
    }

    cardLeft = Math.min(
      Math.max(12, rect.left),
      Math.max(12, viewport.width - cardWidth - 12)
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${tourName} — Step ${stepIndex + 1} of ${steps.length}`}
      className="fixed inset-0 z-50"
    >
      {/* Clickable backdrop when no rect cutout or outside spotlight */}
      <div
        onClick={handleSkip}
        className="fixed inset-0 bg-transparent"
        aria-hidden="true"
      />

      {rect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[14px] border-2 border-muhurat-border transition-all duration-200"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 9999px rgba(41, 35, 45, 0.56)",
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-foreground/55"
        />
      )}

      <div
        className="fixed z-10 flex flex-col gap-3 rounded-[16px] border border-muhurat-border bg-card p-5 shadow-[var(--shadow-card)] transition-all duration-200"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-muhurat px-2.5 py-0.5 text-[11px] font-semibold text-muhurat-foreground tabular-nums">
              <Sparkles className="size-3" />
              <span>
                Step {stepIndex + 1} of {steps.length}
              </span>
            </span>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-primary">
              {currentStep.badge}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            aria-label="Close product tour"
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div>
          <h3 className="font-heading text-[19px] font-semibold leading-snug text-foreground">
            {currentStep.title}
          </h3>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {currentStep.description}
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex items-center gap-1.5 pt-0.5">
          {steps.map((s, idx) => (
            <button
              key={s.target}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`Go to step ${idx + 1}: ${s.title}`}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                idx === stepIndex
                  ? "w-5 bg-primary"
                  : "w-1.5 bg-border-strong hover:bg-primary/50"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <button
            type="button"
            onClick={handleSkip}
            className="cursor-pointer text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-border bg-background px-3 py-1.5 text-[12px] font-medium text-primary transition-colors hover:bg-secondary"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] bg-primary px-3.5 py-1.5 text-[12px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <span>{isLast ? "Finish tour" : "Next"}</span>
              {!isLast && <ArrowRight className="size-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
