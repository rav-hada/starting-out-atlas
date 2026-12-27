import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Our own text sizes, so a size and a colour ("text-row text-worse") are not taken for the same thing.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["title", "result", "row", "note", "foot"] } },
});

/** Merge Tailwind class names. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
