/**
 * The " · " between two parts of a line. Where the second part drops to the next line, the dot is left outside the line's
 * edge and cut off there (`.dot-line` in global.css), so no line ever starts or ends with one.
 */
import { Fragment, type ReactNode } from "react";

export function Dot({ children }: { children: ReactNode }) {
  return <><span className="dot-gap"> </span><span><span className="dot">· </span>{children}</span></>;
}

/** A sentence whose parts are already joined by " · ". */
export const dotted = (text: string): ReactNode => text.split(" · ").map((part, i) => (i ? <Dot key={i}>{part}</Dot> : <Fragment key={i}>{part}</Fragment>));
