/**
 * The one form a reader can write to us with, in the drawer. Every button carrying `data-report` opens it, filled in from
 * its `data-category`, `data-place` and `data-country`; without a country, the reader's own. Nothing is kept in the browser.
 */
import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";

import { AlertIcon, Drawer, FIELD, LINK, Select } from "@/components/Chart";
import { useLang } from "@/i18n/react";
import { useCountry } from "@/lib/country";
import type { StepFile } from "@/lib/data";
import { CATEGORIES, FEEDBACK_PATH, LEFT_OUT, NOTE_MAX, NOTE_MIN, PLACES, REFUSALS, URL_MAX, type Answer, type Category, type Feedback as Sent, type Place, type Refusal } from "@/lib/feedback";
import { byName, leftOutName, nameOf } from "@/lib/story";
import { WRONG } from "@/lib/tones";
import { cn } from "@/lib/utils";

/** The robot check's public key, written on <main> by the build (PageFrame.astro). Read when the form opens. */
const siteKey = () => document.querySelector<HTMLElement>("[data-turnstile-key]")?.dataset.turnstileKey ?? "";

interface Turnstile {
  render(box: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}

let loading: Promise<Turnstile> | undefined;
/** Cloudflare's script, asked for only once a form with a key is open. */
function turnstile(): Promise<Turnstile> {
  return (loading ??= new Promise((done, fail) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.onload = () => done((window as unknown as { turnstile: Turnstile }).turnstile);
    script.onerror = () => {
      // The next form tries again.
      loading = undefined;
      script.remove();
      fail(new Error("turnstile"));
    };
    document.head.append(script);
  }));
}

const publicLink = (text: string) => text.length <= URL_MAX && URL.canParse(text) && new URL(text).protocol === "https:";

async function post(body: Sent): Promise<Refusal | "sent"> {
  try {
    const response = await fetch(FEEDBACK_PATH, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "omit", signal: AbortSignal.timeout(20_000) });
    const answer = (await response.json().catch(() => null)) as Answer | null;
    if (answer?.ok === true) return "sent";
    // Only the function itself can say a copy is not set up: an error page, like no answer at all, is a send that failed.
    return answer?.ok === false && REFUSALS.includes(answer.reason) ? answer.reason : "failed";
  } catch {
    return "failed";
  }
}

interface Start {
  category: Category;
  country: string;
  chart: Place;
}

/** What outlives a closed form: the typed text, a send still under way, and its answer until a form has said it. */
interface Kept {
  note: string;
  link: string;
  sending?: Promise<Refusal | "sent">;
  said?: Refusal | "sent";
}

function Form({ start, countries, draft }: { start: Start; countries: StepFile["countries"]; draft: Kept }) {
  const L = useLang();
  const words = L.t.feedback;
  const [category, setCategory] = useState(start.category);
  const [country, setCountry] = useState(start.country);
  const [chart, setChart] = useState(start.chart);
  const [note, setNote] = useState(draft.note);
  const [link, setLink] = useState(draft.link);
  const [wrong, setWrong] = useState<{ note?: boolean; link?: boolean; check?: boolean }>({});
  const [result, setResult] = useState(draft.said);
  const [sending, setSending] = useState(!!draft.sending);
  const [copied, setCopied] = useState(false);
  const [key] = useState(siteKey);
  const token = useRef("");
  const unloaded = useRef(false);
  const widget = useRef<{ api: Turnstile; id: string }>(undefined);
  const check = useRef<HTMLDivElement>(null);
  const noteBox = useRef<HTMLTextAreaElement>(null);
  const linkBox = useRef<HTMLInputElement>(null);
  const said = useRef<HTMLDivElement>(null);

  // A tap beside the drawer closes it: what was typed is there again when it opens, until it is sent.
  useEffect(() => { Object.assign(draft, result === "sent" ? { note: "", link: "" } : { note, link }); }, [draft, note, link, result]);

  useEffect(() => {
    if (!key) return;
    let gone = false;
    turnstile().then((api) => {
      if (gone) return;
      const box = check.current!;
      const id = api.render(box, {
        sitekey: key, action: "feedback", language: L.code, theme: "light",
        // The flexible widget is never narrower than 300px.
        size: box.clientWidth < 300 ? "compact" : "flexible",
        callback: (answer: string) => { token.current = answer; },
        "expired-callback": () => { token.current = ""; },
        "error-callback": () => { token.current = ""; },
      });
      widget.current = { api, id };
    }, () => { unloaded.current = true; });
    return () => {
      gone = true;
      widget.current?.api.remove(widget.current.id);
      widget.current = undefined;
    };
  }, [key, L.code]);

  /** Brings the outcome on to the screen. */
  const reveal = (outcome: Refusal | "sent") => {
    if (outcome === "sent") said.current!.querySelector<HTMLElement>("p")!.focus();
    else said.current!.scrollIntoView({ block: "nearest" });
  };
  const say = (outcome: Refusal | "sent") => {
    // A form closed meanwhile leaves the answer for the next one.
    if (!said.current) return;
    draft.said = undefined;
    flushSync(() => { setSending(false); setResult(outcome); });
    reveal(outcome);
  };

  // Opened again during a send, or after one that ended while it was closed.
  useEffect(() => {
    if (draft.sending) void draft.sending.then(say);
    else if (draft.said) {
      reveal(draft.said);
      draft.said = undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (draft.sending) return;
    const url = link.trim();
    const faults = { note: note.trim().length < NOTE_MIN, link: url !== "" && !publicLink(url) };
    flushSync(() => { setWrong(faults); setResult(undefined); setCopied(false); });
    if (faults.note) return noteBox.current!.focus();
    if (faults.link) return linkBox.current!.focus();
    if (!key) return say("not_connected");
    if (!token.current) {
      if (unloaded.current) return say("failed");
      flushSync(() => setWrong({ check: true }));
      return check.current!.focus();
    }
    draft.sending = post({ category, country, chart, note: note.trim(), ...(url && { sourceUrl: url }), token: token.current }).then((outcome) => {
      Object.assign(draft, { sending: undefined, said: outcome }, outcome === "sent" && { note: "", link: "" });
      return outcome;
    });
    setSending(true);
    const outcome = await draft.sending;
    // The robot check's answer is good once.
    token.current = "";
    if (outcome !== "sent" && widget.current) widget.current.api.reset(widget.current.id);
    say(outcome);
  };

  const copy = async () => {
    const text = [note.trim(), link.trim()].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // No clipboard on a plain http address: the browser's older way, from a box inside the dialog. Read-only, so that no
      // phone keyboard comes up over the answer.
      const box = document.createElement("textarea");
      box.value = text;
      box.readOnly = true;
      said.current!.append(box);
      box.focus({ preventScroll: true });
      box.setSelectionRange(0, text.length);
      const done = document.execCommand("copy");
      box.remove();
      if (!done) return;
    }
    setCopied(true);
  };

  const { pages, job, paid } = L.t;
  const at = (chapter: string, tab: string) => `${chapter}${L.f.colon} ${tab}`;
  const places: Record<Place, string> = {
    "job-hunting": at(pages.job, job.tabs.hunting), "open-jobs": at(pages.job, job.tabs.openings), "jobs-your-country": at(pages.job, job.tabs.yourCountry),
    pay: at(pages.pay, paid.tabs.pay), inflation: at(pages.pay, paid.tabs.inflation), renting: at(pages.pay, paid.tabs.renting),
    buying: at(pages.home, paid.tabs.buying), "can-i-buy": at(pages.home, paid.tabs.canIBuy), "pay-your-country": at(pages.pay, paid.tabs.myPay),
    sources: words.places.sources, site: words.places.site,
  };
  const left = NOTE_MAX - note.length;
  const label = "block text-note text-ink-muted";
  const error = cn("mt-1 text-note", WRONG);

  return (
    <form onSubmit={send} noValidate data-feedback>
      {result !== "sent" && (
        <div className="space-y-g2">
          <Select label={words.category} value={category} pick={(v) => setCategory(v as Category)} options={CATEGORIES.map((id) => ({ value: id, label: words.categories[id] }))} id="feedback-category" />
          <label className={label}>
            {words.country}
            <select id="feedback-country" value={country} onChange={(e) => setCountry(e.target.value)} className={FIELD}>
              <option value="">{words.noCountry}</option>
              {byName(L, countries.map((c) => c.iso3)).map((iso) => <option key={iso} value={iso}>{nameOf(L, iso)}</option>)}
              <optgroup label={words.leftOut}>
                {LEFT_OUT.map((iso) => <option key={iso} value={iso}>{leftOutName(L, iso)}</option>)}
              </optgroup>
            </select>
          </label>
          <Select label={words.place} value={chart} pick={(v) => setChart(v as Place)} options={PLACES.map((id) => ({ value: id, label: places[id] }))} id="feedback-place" />
          <div>
            <label htmlFor="feedback-note" className={label}>{words.note}</label>
            <textarea
              ref={noteBox} id="feedback-note" rows={5} maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)}
              aria-invalid={wrong.note || undefined} aria-describedby={cn(wrong.note && "feedback-note-error", left <= 100 && "feedback-left") || undefined}
              className={cn(FIELD, "h-auto resize-y py-2")}
            />
            {left <= 100 && <p id="feedback-left" className="mt-1 text-note">{words.left(L.f.num(left), left)}</p>}
            {wrong.note && <p id="feedback-note-error" className={error}><AlertIcon /><span>{words.tooShort(L.f.num(NOTE_MIN))}</span></p>}
          </div>
          <div>
            <label htmlFor="feedback-link" className={label}>{words.link}</label>
            <input
              ref={linkBox} id="feedback-link" type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} value={link} onChange={(e) => setLink(e.target.value)}
              aria-invalid={wrong.link || undefined} aria-describedby={wrong.link ? "feedback-link-error" : undefined} className={FIELD}
            />
            {wrong.link && <p id="feedback-link-error" className={error}><AlertIcon /><span>{words.badLink(L.f.num(URL_MAX))}</span></p>}
          </div>
          <div data-privacy>
            <p className="text-ink">{words.privacy}</p>
            <p className="text-note text-ink-muted">{words.careful}</p>
          </div>
          {key && <div ref={check} tabIndex={-1} aria-describedby={wrong.check ? "feedback-check-error" : undefined} data-robot-check />}
          {wrong.check && <p id="feedback-check-error" className={error}><AlertIcon /><span>{words.check}</span></p>}
          <button type="submit" aria-disabled={sending || undefined} className="go">{sending ? words.sending : words.send}</button>
        </div>
      )}
      <div ref={said} aria-live="polite" className="text-row text-ink" data-result>
        {result === "sent" ? (
          <p tabIndex={-1} className="font-semibold">{words.thanks}</p>
        ) : result && (
          <>
            <p className="mt-g2">{words.refused[result]}</p>
            {result === "not_connected" && <button type="button" onClick={() => void copy()} className={LINK}>{copied ? words.copied : words.copy}</button>}
          </>
        )}
      </div>
    </form>
  );
}

/** Listens for the presses that open the form. `own` is the place of this page's "your country" tab. */
export default function Feedback({ countries, own }: { countries: StepFile["countries"]; own: Place }) {
  const L = useLang();
  const chosen = useCountry(countries);
  const [start, setStart] = useState<Start>();
  const opener = useRef<HTMLElement>(null);
  const draft = useRef<Kept>({ note: "", link: "" });
  // A reload keeps the open form's history entry, though not the form.
  useEffect(() => { if (history.state?.feedback) history.replaceState(null, ""); }, []);
  useEffect(() => {
    const press = (e: MouseEvent) => {
      const button = (e.target as Element).closest<HTMLElement>("[data-report]");
      if (!button || e.defaultPrevented) return;
      opener.current = button;
      const { category, country, place } = button.dataset;
      // An entry of its own, so that Back closes the form instead of leaving the tab.
      if (!history.state?.feedback) history.pushState({ feedback: true }, "");
      setStart({ category: category as Category, country: country ?? chosen, chart: place === "your-country" ? own : (place as Place) });
    };
    document.addEventListener("click", press);
    return () => document.removeEventListener("click", press);
  }, [chosen, own]);
  const shut = () => {
    setStart(undefined);
    // Safari gives a clicked button no focus, so the dialog has nothing to go back to by itself.
    opener.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!start) return;
    addEventListener("popstate", shut);
    return () => removeEventListener("popstate", shut);
  }, [start]);
  const close = () => {
    shut();
    if (history.state?.feedback) history.back();
  };
  return start ? createPortal(<Drawer title={L.t.feedback.title} close={close}><Form start={start} countries={countries} draft={draft.current} /></Drawer>, document.body) : null;
}
