/**
 * Horizontally scrollable Apple Liquid Glass segmented selector.
 * - Translucent frosted glass track with subtle specular rim highlight
 * - GPU-composited sliding active pill (translate3d + scale, zero layout thrash)
 * - Horizontal momentum scroll with dynamic left/right edge fades and hidden scrollbar
 * - Automatically hides itself when a chapter or view has 1 or fewer slices
 * - Full keyboard navigation (ArrowLeft / ArrowRight / Home / End) and 48px tap targets
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

import type { SliceOption } from "@/lib/flipCard";
import { lessMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface LiquidGlassSelectorProps<T extends string> {
  options: readonly SliceOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

export function LiquidGlassSelector<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: LiquidGlassSelectorProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mountedRef = useRef(false);
  const [fades, setFades] = useState({ left: false, right: false });
  const [ready, setReady] = useState(false);

  const updateFades = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    let left = el.scrollLeft > 6;
    let right = el.scrollLeft + el.clientWidth < el.scrollWidth - 6;
    const idx = options.findIndex((o) => o.id === value);
    const active = idx >= 0 ? btnRefs.current[idx] : null;
    if (active && active.offsetWidth) {
      const activeLeft = active.offsetLeft - el.scrollLeft;
      const activeRight = activeLeft + active.offsetWidth;
      // Never fade or obscure the selected pill at either scroll edge (matches 34px fade cue).
      if (activeLeft < 36) left = false;
      if (el.clientWidth - activeRight < 36) right = false;
    }
    setFades((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, [options, value]);

  const placePill = useCallback(() => {
    const track = trackRef.current;
    const pill = pillRef.current;
    if (!track || !pill) return;
    const idx = options.findIndex((o) => o.id === value);
    const active = idx >= 0 ? btnRefs.current[idx] : null;
    if (!active || !active.offsetWidth) return;
    const w = active.offsetWidth;
    const h = active.offsetHeight;
    pill.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0) scale(${(w / 100).toFixed(5)}, ${(h / 40).toFixed(5)})`;
    pill.style.borderRadius = `${((h * 50) / w).toFixed(3)}px / 20px`;
    setReady(true);
  }, [options, value]);

  useLayoutEffect(() => {
    if (options.length <= 1) return;
    placePill();
    updateFades();
    const track = trackRef.current;
    if (!track) return;
    const watch = new ResizeObserver(() => {
      placePill();
      updateFades();
    });
    watch.observe(track);
    for (const btn of btnRefs.current) if (btn) watch.observe(btn);
    void document.fonts?.ready.then(() => {
      placePill();
      updateFades();
    });
    return () => watch.disconnect();
  }, [options.length, placePill, updateFades]);

  useEffect(() => {
    if (options.length <= 1) return;
    const track = trackRef.current;
    const idx = options.findIndex((o) => o.id === value);
    const active = idx >= 0 ? btnRefs.current[idx] : null;
    let timer = 0;
    const onScrollEnd = () => updateFades();
    if (mountedRef.current && track && active) {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const targetLeft =
        idx === 0
          ? 0
          : idx === options.length - 1
            ? maxScroll
            : Math.max(0, Math.min(maxScroll, active.offsetLeft - (track.clientWidth - active.offsetWidth) / 2));
      track.addEventListener("scrollend", onScrollEnd);
      track.scrollTo({ left: targetLeft, behavior: lessMotion() ? "instant" : "smooth" });
      updateFades();
      timer = window.setTimeout(updateFades, 340);
    }
    mountedRef.current = true;
    return () => {
      track?.removeEventListener("scrollend", onScrollEnd);
      window.clearTimeout(timer);
    };
  }, [options, value, updateFades]);

  // Auto-hide when there is only 1 slice (or none).
  if (options.length <= 1) return null;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, at: number) => {
    const nextIdx = {
      ArrowRight: (at + 1) % options.length,
      ArrowLeft: (at - 1 + options.length) % options.length,
      Home: 0,
      End: options.length - 1,
    }[e.key];
    if (nextIdx === undefined) return;
    e.preventDefault();
    const next = options[nextIdx];
    btnRefs.current[nextIdx]?.focus();
    onChange(next.id);
  };

  return (
    <div
      className={cn("lg-selector", className)}
      data-lg-selector
      data-fade-left={fades.left ? "true" : undefined}
      data-fade-right={fades.right ? "true" : undefined}
    >
      <div
        ref={trackRef}
        role="radiogroup"
        aria-label={label}
        className="lg-track"
        data-lg-track
        data-ready={ready ? "true" : undefined}
        onScroll={updateFades}
      >
        <span ref={pillRef} aria-hidden="true" className="lg-indicator" data-lg-indicator />
        {options.map((opt, i) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              ref={(el) => { btnRefs.current[i] = el; }}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={opt.ariaLabel}
              tabIndex={active ? 0 : -1}
              data-active={active ? "true" : undefined}
              data-lg-option={opt.id}
              onClick={() => {
                if (!active) onChange(opt.id);
              }}
              onKeyDown={(e) => onKeyDown(e, i)}
              className="lg-option"
            >
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
