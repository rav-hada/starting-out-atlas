/**
 * One Share ticket button, for the cards and Can I buy?: busy while the picture is drawn (and closed to a second tap), then a
 * short word on what happened. Closing the share sheet says nothing.
 */
import { useEffect, useRef, useState } from "react";

import { useLang } from "@/i18n/react";
import { warmTicket, type Delivery } from "@/lib/shareTicket";

let warmed = false;

export function useTicketShare() {
  const { t } = useLang();
  const [state, setState] = useState<"idle" | "busy" | Delivery>("idle");
  const timer = useRef<number>(undefined);
  useEffect(() => {
    if (!warmed) {
      warmed = true;
      warmTicket();
    }
    return () => window.clearTimeout(timer.current);
  }, []);
  const run = async (make: () => Promise<Delivery | void>) => {
    if (state === "busy") return;
    window.clearTimeout(timer.current);
    setState("busy");
    let done: Delivery | void = "cancelled";
    try {
      done = await make();
    } finally {
      setState(done && done !== "cancelled" ? done : "idle");
      if (done && done !== "cancelled") timer.current = window.setTimeout(() => setState("idle"), done === "shared" ? 2200 : 4000);
    }
  };
  const label = (idle: string) =>
    state === "busy" ? t.passport.making : state === "shared" ? t.passport.sharedDone : state === "saved-copied" ? t.passport.savedCopied : state === "saved" ? t.passport.savedOnly : idle;
  return { busy: state === "busy", run, label };
}
