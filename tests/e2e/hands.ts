/**
 * A reader's hands: tap on a touch screen, click with a mouse, drag and lift, type one key at a time.
 *
 * What the input really is:
 * - Chromium with a touch screen: a finger sent through the browser's own input pipeline (Input.dispatchTouchEvent).
 *   Pointer events, touch-action, page scrolling and native range thumbs all behave as for a touch screen. It is still
 *   an emulator.
 * - WebKit with a touch screen (the phone and tablet projects): taps are the engine's own (touchscreen.tap), but it
 *   leaves a mouse behind where the finger was, which Safari on iOS does not; `hit` puts that mouse in the corner.
 *   Playwright has no touch drag for WebKit, so a drag here is SYNTHETIC: PointerEvents made in the page and sent to the
 *   element under the start point. That runs our handlers and nothing else. It cannot prove touch-action, page
 *   scrolling, when iOS cancels a gesture, or that a native range thumb follows a finger. Sliders are therefore dragged
 *   with the engine's mouse there, which is not a finger either. Only a finger on a device or a simulator proves those.
 * - Without a touch screen: the engine's mouse.
 * - A list (`select`) opens the system's own picker, which no test can drive: `choose` proves the list takes the tap or
 *   click, then sets the choice.
 * - Keys are the engine's keys; no on-screen keyboard is shown, so nothing here proves what one covers.
 */
import { expect, test, type CDPSession, type Locator, type Page } from "@playwright/test";

export type Point = { x: number; y: number };

export const touching = () => !!test.info().project.use.hasTouch;
const engine = (page: Page) => page.context().browser()!.browserType().name();
export const synthetic = (page: Page) => touching() && engine(page) === "webkit";

export interface Pointer {
  down(at: Point): Promise<void>;
  move(at: Point): Promise<void>;
  up(): Promise<void>;
}

const sessions = new WeakMap<Page, CDPSession>();
async function cdp(page: Page) {
  if (!sessions.has(page)) sessions.set(page, await page.context().newCDPSession(page));
  return sessions.get(page)!;
}

/** The events a touch screen sends, in order. `end` is how the gesture ends: the finger lifts, or the browser takes it. */
export const send = (page: Page, type: "down" | "move" | "up" | "cancel", at: Point) =>
  page.evaluate(([type, x, y]) => {
    const w = window as unknown as { finger?: Element[] };
    if (type === "down") {
      w.finger = [];
      for (let e: Element | null = document.elementFromPoint(x, y); e; e = e.parentElement) w.finger.push(e);
    }
    // A touch stays with the element it began on. Where that is redrawn away under the finger (a chart's end label), a browser hands
    // the captured pointer to the chart around it; so does this.
    const target = w.finger!.find((e) => e.isConnected)!;
    const event = (name: string, bubbles = true) =>
      target.dispatchEvent(new PointerEvent(name, { bubbles, cancelable: true, composed: true, pointerId: 7, pointerType: "touch", isPrimary: true, clientX: x, clientY: y, buttons: name === "pointerup" ? 0 : 1 }));
    if (type === "down") { event("pointerover"); event("pointerenter", false); event("pointerdown"); }
    else if (type === "move") event("pointermove");
    else {
      event(type === "up" ? "pointerup" : "pointercancel");
      event("lostpointercapture");
      // React reads leaving from pointerout; a real touch sends both.
      event("pointerout");
      event("pointerleave", false);
    }
  }, [type, at.x, at.y] as const);

export async function pointer(page: Page, { native = false } = {}): Promise<Pointer> {
  if (!touching() || (synthetic(page) && native)) {
    return {
      down: async (at) => { await page.mouse.move(at.x, at.y); await page.mouse.down(); },
      move: (at) => page.mouse.move(at.x, at.y),
      up: () => page.mouse.up(),
    };
  }
  if (synthetic(page)) {
    let last = { x: 0, y: 0 };
    return {
      down: (at) => send(page, "down", (last = at)),
      move: (at) => send(page, "move", (last = at)),
      up: () => send(page, "up", last),
    };
  }
  const session = await cdp(page);
  return {
    down: async (at) => { await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] }); },
    move: async (at) => { await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [at] }); },
    up: async () => { await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); },
  };
}

/** Waits until something stands still and any fade between views (220ms, which takes no presses) is over: nobody aims faster. */
export const still = (control: Locator) => control.evaluate((e) => new Promise<void>((done) => {
  let last = "", same = 0;
  const look = () => {
    const r = e.getBoundingClientRect(), now = `${r.x} ${r.y} ${r.width} ${r.height}`;
    same = now === last && !("swap" in document.documentElement.dataset) ? same + 1 : 0;
    last = now;
    if (same >= 5) done();
    else requestAnimationFrame(look);
  };
  look();
}));

/** A point `share` of the way along something, at mid height. */
export async function along(control: Locator, share: number): Promise<Point> {
  const box = (await control.boundingBox())!;
  return { x: box.x + box.width * share, y: box.y + box.height / 2 };
}

/** Slides from one share of the width to others, calling `at` while the finger is still down. */
export async function slide(page: Page, control: Locator, from: number, to: number[], at: (i: number) => Promise<void>, { native = false } = {}) {
  await still(control);
  await control.evaluate((e) => e.scrollIntoView({ block: "center" }));
  await still(control);
  const hand = await pointer(page, { native });
  let here = from;
  await hand.down(await along(control, from));
  for (const [i, share] of to.entries()) {
    for (let step = 1; step <= 4; step++) await hand.move(await along(control, here + ((share - here) * step) / 4));
    here = share;
    await at(i);
  }
  await hand.up();
}

/** A tap, or a click with the mouse, at a point. */
export async function press(page: Page, at: Point) {
  if (touching()) await page.touchscreen.tap(at.x, at.y);
  else await page.mouse.click(at.x, at.y); // setup only: this IS the mouse of the desktop projects
}

/** A tap on a control, or a click with the mouse. It fails if something else lies on top of the control. */
export async function hit(control: Locator) {
  if (!touching()) return control.click(); // setup only: this IS the mouse of the desktop projects
  await control.tap();
  if (synthetic(control.page())) await control.page().mouse.move(1, 1);
}

/** Taps or clicks a list, then takes a choice from it (see the note above on the system's picker). */
export async function choose(list: Locator, value: string | { label: string }) {
  await hit(list);
  await list.selectOption(value);
}

/** Types as a person does: tap the box, take out what is there, then one key at a time. An empty text empties the box. */
export async function typeIn(box: Locator, text: string) {
  const page = box.page();
  await hit(box);
  await expect(box, "a tap or click puts the cursor in the box").toBeFocused();
  if (await box.inputValue()) {
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.press("Backspace");
    await expect(box).toHaveValue("");
  }
  for (const key of text) await page.keyboard.type(key);
}

/** Long enough for a reset that comes late (past the 220ms view swap). */
export const settle = (page: Page) => page.waitForTimeout(350);

/**
 * Does `act`, and asks that what `read` shows changes and is still so after the finger has lifted and time has passed.
 * Returns the new reading.
 */
export async function changes(page: Page, read: () => Promise<string>, act: () => Promise<unknown>, what: string) {
  const before = await read();
  await act();
  await expect.poll(read, { message: `${what}: changes` }).not.toBe(before);
  if (!touching()) await page.mouse.move(1, 1);
  await settle(page);
  const after = await read();
  expect(after, `${what}: does not fall back`).not.toBe(before);
  await page.waitForTimeout(150);
  expect(await read(), `${what}: stays`).toBe(after);
  return after;
}
