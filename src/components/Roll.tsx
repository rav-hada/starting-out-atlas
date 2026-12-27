/** A figure that counts from its old value to its new one; signs, units and separators stay where they are. */
import { useLayoutEffect, useRef } from "react";

import { lessMotion } from "@/lib/motion";

const TIME = 200;
/** The first number of a text, with the separators inside it: "1,256" in "1,256 euros". */
const NUMBER = /\d(?:[\d.,’'\u00a0\u202f]*\d)?/;

/** `n` written into the shape of `like`, from the right: 984 in the shape of "1,256" is "984". */
function shaped(n: number, like: string): string {
  const digits = String(n).padStart(like.split(/\D+/).at(-1)!.length + 1 > like.length ? 1 : 2, "0").split("");
  let out = "";
  for (let i = like.length - 1; i >= 0 && digits.length; i--) out = (/\d/.test(like[i]) ? digits.pop()! : like[i]) + out;
  return digits.join("") + out;
}

/** What a number is written with: the words and signs around it, and how many decimals it has. */
const unit = (text: string, n: RegExpExecArray) => `${text.slice(0, n.index)}|${text.slice(n.index + n[0].length)}|${/[.,](\d{1,2})$/.exec(n[0])?.[1].length ?? 0}`;

/** `of` names what the figure is about. Between two subjects or two units there is nothing to count through: the new figure simply stands there. */
export function Roll({ text, of = "" }: { text: string; of?: string }) {
  const node = useRef<HTMLSpanElement>(null);
  const last = useRef({ text, of });
  useLayoutEffect(() => {
    const was = last.current;
    last.current = { text, of };
    const el = node.current;
    const [a, b] = [NUMBER.exec(was.text), NUMBER.exec(text)];
    const settle = () => { if (el) el.textContent = text; };
    if (was.text === text || !a || !b || !el || was.of !== of || unit(was.text, a) !== unit(text, b) || lessMotion() || !("ready" in document.documentElement.dataset)) return settle();
    // Digits alone, so "4.8" and "5.3" count in tenths; writes directly to textContent via ref (zero React re-renders).
    const [from, to] = [a, b].map((m) => Number(m[0].replace(/\D/g, "")));
    if (from === to || String(Math.max(from, to)).length > 12) return settle();
    let frame = 0;
    const began = performance.now();
    const draw = (now: number) => {
      const at = Math.min(1, Math.max(0, (now - began) / TIME));
      el.textContent = at === 1 ? text : text.replace(NUMBER, shaped(Math.round(from + (to - from) * (1 - (1 - at) ** 3)), b[0]));
      if (at < 1) frame = requestAnimationFrame(draw);
    };
    draw(began);
    // Only stops: this runs after the next text is drawn, and writing the old one back would leave it standing.
    return () => cancelAnimationFrame(frame);
  }, [text, of]);
  return <span ref={node}>{text}</span>;
}
