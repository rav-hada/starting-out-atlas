/** Sliding along a chart. A mouse picks as it hovers; a finger or pen picks by tapping or by moving sideways. */
import { useCallback, useRef, type PointerEvent } from "react";

/** Sideways movement that makes a touch a slide, and the most a tap may wander, in px. */
export const SLOP = 6;
export const TAP = 10;

export function useScrub(pick: (e: PointerEvent<HTMLElement>) => void) {
  const finger = useRef<{ id: number; x: number; y: number; sliding: boolean } | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const ref = useCallback((el: HTMLElement | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!el) return;
    let touch: { x: number; y: number; mode: "wait" | "slide" | "scroll" } | null = null;
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) { touch = null; return; }
      const t = e.touches[0];
      touch = { x: t.clientX, y: t.clientY, mode: "wait" };
    };
    const onMove = (e: TouchEvent) => {
      if (!touch || e.touches.length !== 1) return;
      const t = e.touches[0];
      if (touch.mode === "wait") {
        const dx = Math.abs(t.clientX - touch.x);
        const dy = Math.abs(t.clientY - touch.y);
        if (dx <= SLOP && dy <= SLOP) return;
        touch.mode = dx > dy ? "slide" : "scroll";
      }
      if (touch.mode === "slide" && e.cancelable) e.preventDefault();
    };
    const onEnd = () => { touch = null; };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });
    cleanup.current = () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, []);
  return {
    ref,
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse") return pick(e);
      // Nothing is picked yet: this may be the start of a scroll.
      if (e.isPrimary) finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY, sliding: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse") return pick(e);
      const at = finger.current;
      if (at?.id !== e.pointerId) return;
      if (!at.sliding) {
        const across = Math.abs(e.clientX - at.x);
        if (across <= SLOP || across <= Math.abs(e.clientY - at.y)) return;
        at.sliding = true;
        // Keeps the slide when the finger strays off the chart.
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      }
      pick(e);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const at = finger.current;
      if (at?.id !== e.pointerId) return;
      finger.current = null;
      if (!at.sliding && Math.hypot(e.clientX - at.x, e.clientY - at.y) < TAP) pick(e);
    },
    // The browser took the gesture to scroll the page: what was picked before stays as it was.
    onPointerCancel: () => { finger.current = null; },
  };
}
