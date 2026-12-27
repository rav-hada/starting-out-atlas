/** The one slider of the site: a track filled up to the thumb, which grows a little under a finger (global.css). */
import { useCallback, useRef, type ComponentProps, type CSSProperties, type PointerEvent } from "react";

import { SLOP, TAP } from "@/lib/scrub";
import { cn } from "@/lib/utils";

/** The knob's width in global.css: its centre travels the track's width less this. */
const KNOB = 22;

/**
 * A finger or pen on a slider. Phones move a slider only when the drag starts on the knob, so a slide or a tap anywhere
 * else is followed here. Nothing changes until the gesture is sideways or a tap: up and down belongs to the page.
 * `held` is a value the browser offered before that was known.
 */
interface Finger { id: number; x: number; y: number; off: boolean; mode: "wait" | "ours" | "browser"; held: number | null }

export function Range({ label, said, set, min, max, value, className, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, ...rest }: Omit<ComponentProps<"input">, "value" | "min" | "max"> & { label: string; said: string; set: (v: number) => void; min: number; max: number; value: number }) {
  const finger = useRef<Finger | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const touchLock = useCallback((el: HTMLInputElement | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!el) return;
    const onMove = (e: TouchEvent) => {
      const at = finger.current;
      if (!at || !at.off || e.touches.length !== 1) return;
      if (at.mode === "ours") {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (at.mode !== "wait" || at.held !== null) return;
      const t = e.touches[0];
      const dx = Math.abs(t.clientX - at.x);
      const dy = Math.abs(t.clientY - at.y);
      if (dx > SLOP && dx > dy && e.cancelable) e.preventDefault();
    };
    el.addEventListener("touchmove", onMove, { passive: false });
    cleanup.current = () => el.removeEventListener("touchmove", onMove);
  }, []);
  /** The value under a point across the track, on a step and within the ends. */
  const under = (e: PointerEvent<HTMLInputElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const share = Math.max(0, Math.min(1, (e.clientX - box.left - KNOB / 2) / (box.width - KNOB)));
    const step = Number(rest.step ?? 1);
    let v = min + Math.round((share * (max - min)) / step) * step;
    if (v > max) v -= step;
    return Number(v.toFixed(10));
  };
  const move = (v: number) => { if (v !== value) set(v); };
  return (
    <input
      ref={touchLock}
      type="range" min={min} max={max} value={value} aria-label={label} aria-valuetext={said}
      onChange={(e) => {
        const v = Number(e.target.value);
        const at = finger.current;
        if (at?.mode === "wait") { at.held = v; return; }
        // The browser is moving the knob itself: the rest of the gesture is its own.
        if (at) at.mode = "browser";
        set(v);
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (!e.isPrimary) return;
        if (e.pointerType === "mouse") { finger.current = null; return; }
        const box = e.currentTarget.getBoundingClientRect();
        const knob = box.left + KNOB / 2 + ((value - min) / (max - min || 1)) * (box.width - KNOB);
        finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY, off: Math.abs(e.clientX - knob) > KNOB, mode: "wait", held: null };
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        const at = finger.current;
        if (at?.id !== e.pointerId) return;
        if (at.mode === "wait") {
          const across = Math.abs(e.clientX - at.x);
          if (across <= SLOP || across <= Math.abs(e.clientY - at.y)) return;
          at.mode = at.off && at.held === null ? "ours" : "browser";
          if (at.mode === "ours") {
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
          }
          if (at.held !== null) move(at.held);
        }
        if (at.mode === "ours") move(under(e));
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        const at = finger.current;
        if (at?.id !== e.pointerId) return;
        finger.current = null;
        if (at.mode !== "wait" || Math.hypot(e.clientX - at.x, e.clientY - at.y) >= TAP) return;
        if (at.held !== null) move(at.held);
        else if (at.off) move(under(e));
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        finger.current = null;
      }}
      className={cn("block h-[48px] w-full cursor-pointer", className)}
      style={{ "--fill": (value - min) / (max - min || 1) } as CSSProperties}
      {...rest}
    />
  );
}
