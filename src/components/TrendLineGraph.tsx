/**
 * Precision vector line graph modeled after Apple Stocks / Finance and Robinhood.
 * - Crisp 2px solid stroke with ultra-subtle linear vertical area fade underneath
 * - Stable line colour reflecting the country's overall direction vs baseline (never recolours while scrubbing)
 * - NO glowing blob or fuzzy radial halo around the active point
 * - Razor-sharp 1px vertical scrub hairline + small crisp solid pinpoint dot directly on the line
 * - Quiet dashed 2019 baseline reference line + clean right-aligned Y-axis ticks
 * - Real touch drag (touchstart/touchmove/touchend) & pointer drag + keyboard slider support
 * - Collision-aware legend, endpoint labels, X-axis ticks, and dynamic Y-axis gutter
 * - Honest scales and explicit gaps/breaks across missing interior years
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { useLang } from "@/i18n/react";
import { computeTrendScale, type FlipCardMetricModel, type FlipCardPoint } from "@/lib/flipCard";
import { TAP, useScrub } from "@/lib/scrub";
import type { Tone } from "@/lib/story";

const DEFAULT_VIEW_W = 340;
const PLOT_LEFT = 2;

const STROKE_HEX: Record<Tone, string> = {
  worse: "#FF8A45",
  better: "#7DA2FF",
  same: "#D4D8E2",
};

const AREA_HEX: Record<Tone, string> = {
  worse: "#FF8A45",
  better: "#7DA2FF",
  same: "#D4D8E2",
};

/** Script-aware width estimate in SVG user units so layout stays collision-free before and after font load. */
function estTextW(text: string, fontSize: number): number {
  let w = 0;
  for (const ch of text) {
    if (/[\u0900-\u097F]/.test(ch)) w += 0.76;
    else if (/[A-ZWM]/.test(ch)) w += 0.68;
    else if (/[\s.,·’'()/\-:]/.test(ch)) w += 0.34;
    else w += 0.58;
  }
  return w * fontSize + 4;
}

/** Monotone cubic interpolation within one contiguous segment so curves stay honest with zero overshoot. */
function buildSegmentPath(pts: [number, number][]): string {
  if (!pts.length) return "";
  if (pts.length === 1) return `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  if (pts.length === 2) return `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)} L ${pts[1][0].toFixed(2)} ${pts[1][1].toFixed(2)}`;

  const slopes: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    slopes.push(dx === 0 ? 0 : (pts[i + 1][1] - pts[i][1]) / dx);
  }
  const tangents = pts.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === pts.length - 1) return slopes[slopes.length - 1];
    return slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2;
  });
  for (let i = 0; i < slopes.length; i++) {
    if (slopes[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
      continue;
    }
    const a = tangents[i] / slopes[i];
    const b = tangents[i + 1] / slopes[i];
    const h = a * a + b * b;
    if (h > 9) {
      const k = 3 / Math.sqrt(h);
      tangents[i] = k * a * slopes[i];
      tangents[i + 1] = k * b * slopes[i];
    }
  }

  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = (pts[i + 1][0] - pts[i][0]) / 3;
    const cp1x = pts[i][0] + dx;
    const cp1y = pts[i][1] + tangents[i] * dx;
    const cp2x = pts[i + 1][0] - dx;
    const cp2y = pts[i + 1][1] - tangents[i + 1] * dx;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${pts[i + 1][0].toFixed(2)} ${pts[i + 1][1].toFixed(2)}`;
  }
  return d;
}

export interface TrendLineGraphProps {
  model: FlipCardMetricModel;
  activeIndex: number | null;
  onActiveChange: (index: number | null) => void;
}

export function TrendLineGraph({ model, activeIndex, onActiveChange }: TrendLineGraphProps) {
  const { t } = useLang();
  const gradId = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [plotEl, setPlotEl] = useState<HTMLDivElement | null>(null);
  const onClearRef = useRef(onActiveChange);
  onClearRef.current = onActiveChange;
  const [plotWidth, setPlotWidth] = useState(DEFAULT_VIEW_W);
  const [measuredYAxisW, setMeasuredYAxisW] = useState(0);

  // Measure rendered container width whenever the plot node mounts (e.g. after switching off a missing country or tab).
  useLayoutEffect(() => {
    if (!plotEl) return;
    const sync = (w: number) => {
      const next = Math.max(248, Math.round(w));
      setPlotWidth((prev) => (prev === next ? prev : next));
    };
    const rect = plotEl.getBoundingClientRect();
    if (rect.width > 0) sync(rect.width);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) sync(w);
    });
    observer.observe(plotEl);
    return () => observer.disconnect();
  }, [plotEl]);

  const { points, baselineValue, baselineYear, baselineFormatted, scaleMode, tone, formatAxisTick, formatCompactValue, chartUnitCaption } = model;
  const isLevel = tone === "same";

  const viewW = plotWidth;
  const axisFontSize = viewW < 460 ? 13 : 14;
  const endpointFontSize = axisFontSize;
  const baseViewH = viewW < 380 ? 172 : viewW < 520 ? 204 : 228;

  const { yMin, yMax, ticks } = useMemo(
    () => computeTrendScale(points, baselineValue, scaleMode, isLevel, model.minSpread),
    [points, baselineValue, scaleMode, isLevel],
  );

  // Reset measured gutter when the model, width, or font size changes, then refine against real SVG glyph widths.
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const tickNodes = svg.querySelectorAll<SVGTextElement>("[data-y-tick]");
    if (!tickNodes.length) return;
    let maxW = 0;
    for (const node of tickNodes) {
      try {
        const len = node.getComputedTextLength();
        if (Number.isFinite(len) && len > maxW) maxW = len;
      } catch {
        // Fallback relies on script-aware estimate.
      }
    }
    const next = maxW > 0 ? Math.ceil(maxW) + 18 : 0;
    setMeasuredYAxisW((prev) => (prev === next ? prev : next));
  }, [model.id, viewW, axisFontSize, ticks]);

  useLayoutEffect(() => {
    setMeasuredYAxisW(0);
  }, [model.id, axisFontSize]);

  // Collision-aware top legend (stacks cleanly on narrow screens, fixed per model+width so scrubbing never jumps).
  const legend = model.baselineExample ? t.flip.exampleLegend : t.flip.baselineLegend;
  let baselineText = baselineFormatted !== null ? legend(baselineYear, model.heroUnit ? `${baselineFormatted} ${model.heroUnit}` : baselineFormatted) : null;
  if (baselineText && viewW < 340 && formatCompactValue && baselineValue !== null && 22 + estTextW(baselineText, axisFontSize) > viewW - 6) {
    baselineText = legend(baselineYear, formatCompactValue(baselineValue));
  }
  const leftLegendW = baselineText ? 22 + estTextW(baselineText, axisFontSize) : 0;
  const rightLegendW = estTextW(chartUnitCaption, axisFontSize);
  const stackLegend = baselineText !== null && leftLegendW + rightLegendW + 14 > viewW - 4;
  const plotTop = stackLegend ? 50 : 30;
  const viewH = stackLegend ? baseViewH + 20 : baseViewH;

  const estYAxisW = Math.max(46, Math.ceil(Math.max(...ticks.map((v) => estTextW(formatAxisTick(v), axisFontSize)))) + 16);
  const yAxisW = Math.max(estYAxisW, measuredYAxisW);
  const plotRight = Math.max(PLOT_LEFT + 110, viewW - yAxisW);
  const plotBottom = viewH - 30;
  const plotW = Math.max(110, plotRight - PLOT_LEFT);
  const plotH = Math.max(82, plotBottom - plotTop);

  const validIndices = useMemo(
    () => points.flatMap((p, i) => (p.value !== null ? [i] : [])),
    [points],
  );
  const lastValidIdx = validIndices.at(-1) ?? -1;
  const firstValidIdx = validIndices[0] ?? -1;
  const displayIdx = activeIndex !== null && points[activeIndex]?.value !== null ? activeIndex : lastValidIdx;
  const displayPoint: FlipCardPoint | undefined = displayIdx >= 0 ? points[displayIdx] : undefined;
  const isScrubbing = activeIndex !== null && points[activeIndex]?.value !== null;

  // Worst-case readout sizer values computed across ALL valid points so scrubbing causes 0.0px vertical jump.
  const sizer = useMemo(() => {
    let longestVal = "";
    let longestPeriod = "";
    let longestDelta = "";
    let anyProvisional = false;
    let anyBreak = false;
    for (const p of points) {
      if (p.value === null) continue;
      if (p.formattedValue && p.formattedValue.length > longestVal.length) longestVal = p.formattedValue;
      if (p.readoutPeriod.length > longestPeriod.length) longestPeriod = p.readoutPeriod;
      if (p.deltaLabel && p.deltaLabel.length > longestDelta.length) longestDelta = p.deltaLabel;
      if (p.isProvisional) anyProvisional = true;
      if (p.hasBreak) anyBreak = true;
    }
    return { longestVal, longestPeriod, longestDelta, anyProvisional, anyBreak };
  }, [points]);

  // Outside-tap dismissal for touch devices (keeps selected point locked until user taps outside, never on scroll).
  useEffect(() => {
    if (!isScrubbing) return;
    let start: globalThis.PointerEvent | null = null;
    let timer = 0;
    const onDown = (e: globalThis.PointerEvent) => {
      start = wrapRef.current?.contains(e.target as Node) ? null : e;
    };
    const onUp = (e: globalThis.PointerEvent) => {
      if (start?.pointerId === e.pointerId && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < TAP) {
        timer = window.setTimeout(() => onClearRef.current(null));
      }
      start = null;
    };
    const onCancel = () => { start = null; };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("pointerup", onUp, true);
    document.addEventListener("pointercancel", onCancel, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("pointercancel", onCancel, true);
      window.clearTimeout(timer);
    };
  }, [isScrubbing]);

  const xOf = (i: number) =>
    points.length <= 1 ? PLOT_LEFT + plotW / 2 : PLOT_LEFT + (i / (points.length - 1)) * plotW;
  const yOf = (v: number) => {
    const span = Math.max(yMax - yMin, 1e-6);
    const frac = Math.max(0, Math.min(1, (v - yMin) / span));
    return plotBottom - frac * plotH;
  };

  // Split into contiguous valid segments so missing interior years leave honest gaps.
  const segments = useMemo(() => {
    const list: { coords: [number, number][]; indices: number[] }[] = [];
    let cur: { coords: [number, number][]; indices: number[] } | null = null;
    points.forEach((p, i) => {
      if (p.value === null) {
        if (cur) list.push(cur);
        cur = null;
        return;
      }
      if (!cur) cur = { coords: [], indices: [] };
      cur.coords.push([xOf(i), yOf(p.value)]);
      cur.indices.push(i);
    });
    if (cur) list.push(cur);
    return list;
  }, [points, yMin, yMax, plotW, plotH, plotBottom]);

  const pickNearestValid = (clientX: number, rect: DOMRect) => {
    if (!validIndices.length || rect.width <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * viewW;
    const frac = Math.max(0, Math.min(1, (svgX - PLOT_LEFT) / plotW));
    const targetIdx = frac * Math.max(points.length - 1, 1);
    let best = validIndices[0];
    let bestDist = Math.abs(best - targetIdx);
    for (const idx of validIndices) {
      const dist = Math.abs(idx - targetIdx);
      if (dist < bestDist) {
        best = idx;
        bestDist = dist;
      }
    }
    onActiveChange(best);
  };

  const { ref: scrubRef, ...scrubHandlers } = useScrub((e) => {
    pickNearestValid(e.clientX, e.currentTarget.getBoundingClientRect());
  });

  const setPlotNode = useCallback(
    (node: HTMLDivElement | null) => {
      setPlotEl(node);
      scrubRef(node);
    },
    [scrubRef],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!validIndices.length) return;
    const curPos = Math.max(0, validIndices.indexOf(displayIdx));
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onActiveChange(validIndices[Math.max(0, curPos - 1)]);
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onActiveChange(validIndices[Math.min(validIndices.length - 1, curPos + 1)]);
    } else if (e.key === "Home") {
      e.preventDefault();
      onActiveChange(validIndices[0]);
    } else if (e.key === "End") {
      e.preventDefault();
      onActiveChange(validIndices[validIndices.length - 1]);
    } else if (e.key === "Escape" && isScrubbing) {
      e.preventDefault();
      e.stopPropagation();
      onActiveChange(null);
    }
  };

  if (validIndices.length < 2 || !displayPoint) {
    return (
      <div className="trend-empty" data-trend-empty>
        <p>{t.flip.noTrend}</p>
      </div>
    );
  }

  // Line and area colour stay locked to the country's overall direction vs baseline; only pinpoint/delta follow scrubbed year.
  const lineColor = STROKE_HEX[tone];
  const areaColor = AREA_HEX[tone];
  const pinpointColor = STROKE_HEX[isScrubbing ? displayPoint.tone : tone];
  const baseY = baselineValue !== null ? yOf(baselineValue) : null;
  const activeX = xOf(displayIdx);
  const activeY = displayPoint.value !== null ? yOf(displayPoint.value) : null;
  const firstPt = points[firstValidIdx];
  const lastPt = points[lastValidIdx];
  const nextValidIdx = validIndices[1] ?? lastValidIdx;
  const firstX = xOf(firstValidIdx);
  const firstY = yOf(firstPt.value!);
  const nextY = yOf(points[nextValidIdx].value!);
  const lastX = xOf(lastValidIdx);
  const lastY = yOf(lastPt.value!);
  const midIdx = points.length >= 5 ? Math.floor((points.length - 1) / 2) : -1;

  // Collision-aware resting endpoint labels using compact formatting when needed.
  let firstLabel = firstPt.formattedValue ?? "";
  let lastLabel = lastPt.formattedValue ?? "";
  if (formatCompactValue && estTextW(firstLabel, endpointFontSize) + estTextW(lastLabel, endpointFontSize) + 18 > plotW) {
    firstLabel = formatCompactValue(firstPt.value!);
    lastLabel = formatCompactValue(lastPt.value!);
  }
  const firstLabelX = firstX + 4;
  const lastLabelX = Math.max(firstLabelX + 10, lastX - 6);
  const belowFirst = nextY < firstY - 4;
  let firstLabelY = belowFirst ? Math.min(plotBottom - 6, firstY + 19) : Math.max(plotTop + 12, firstY - 10);
  let lastLabelY = lastY - 10 < plotTop + 12 ? Math.min(plotBottom - 6, lastY + 19) : lastY - 10;
  const firstLabelBox = { left: firstLabelX, right: firstLabelX + estTextW(firstLabel, endpointFontSize), top: firstLabelY - endpointFontSize, bottom: firstLabelY };
  const lastLabelBox = { left: lastLabelX - estTextW(lastLabel, endpointFontSize), right: lastLabelX, top: lastLabelY - endpointFontSize, bottom: lastLabelY };
  const endpointsOverlap =
    Math.min(firstLabelBox.right, lastLabelBox.right) - Math.max(firstLabelBox.left, lastLabelBox.left) > -6 &&
    Math.min(firstLabelBox.bottom, lastLabelBox.bottom) - Math.max(firstLabelBox.top, lastLabelBox.top) > -2;
  if (endpointsOverlap) {
    if (lastY <= firstY) {
      lastLabelY = Math.max(plotTop + 12, lastY - 11);
      firstLabelY = Math.min(plotBottom - 6, firstY + 20);
    } else {
      firstLabelY = Math.max(plotTop + 12, firstY - 11);
      lastLabelY = Math.min(plotBottom - 6, lastY + 20);
    }
  }

  // Smart X-axis tick labels with bounding-box interval collision detection across all 6 languages.
  const tickSpan = (tx: number, w: number, anchor: "start" | "middle" | "end") =>
    anchor === "start" ? { left: tx, right: tx + w } : anchor === "end" ? { left: tx - w, right: tx } : { left: tx - w / 2, right: tx + w / 2 };
  const collides = (a: { left: number; right: number }, b: { left: number; right: number }) =>
    Math.min(a.right, b.right) - Math.max(a.left, b.left) > -10;

  type XTick = { idx: number; label: string; tx: number; anchor: "start" | "middle" | "end"; isActive: boolean };
  const xTicks: XTick[] = [];
  const keptSpans: { left: number; right: number }[] = [];
  const tryAddTick = (idx: number, anchor: "start" | "middle" | "end", isActive: boolean) => {
    if (idx < 0 || idx >= points.length || xTicks.some((k) => k.idx === idx)) return;
    const label = points[idx].axisLabel;
    const w = estTextW(label, axisFontSize);
    const rawTx = idx === 0 ? PLOT_LEFT : idx === points.length - 1 ? plotRight : xOf(idx);
    const tx = anchor === "middle" ? Math.max(PLOT_LEFT + w / 2, Math.min(plotRight - w / 2, rawTx)) : rawTx;
    const span = tickSpan(tx, w, anchor);
    if (keptSpans.some((s) => collides(s, span))) return;
    keptSpans.push(span);
    xTicks.push({ idx, label, tx, anchor, isActive });
  };

  if (isScrubbing) {
    const activeAnchor: "start" | "middle" | "end" = displayIdx === 0 ? "start" : displayIdx === points.length - 1 ? "end" : "middle";
    tryAddTick(displayIdx, activeAnchor, true);
    tryAddTick(0, "start", false);
    if (points.length > 1) tryAddTick(points.length - 1, "end", false);
    if (midIdx > 0 && midIdx < points.length - 1) tryAddTick(midIdx, "middle", false);
  } else {
    tryAddTick(0, "start", false);
    if (points.length > 1) tryAddTick(points.length - 1, "end", false);
    if (midIdx > 0 && midIdx < points.length - 1) tryAddTick(midIdx, "middle", false);
  }

  // Size readout numeral from the longest valid value across the series so font size never jumps during scrub.
  const maxValLen = sizer.longestVal.length;
  const valSizeClass = maxValLen > 8 ? "is-long" : maxValLen > 5 ? "is-medium" : undefined;

  return (
    <div ref={wrapRef} className="trend-wrap" data-trend-wrap>
      <div className="trend-readout-stack">
        <div className="trend-readout" data-trend-readout>
          <div className="trend-readnum dot-line">
            <strong className={valSizeClass} data-trend-value>{displayPoint.formattedValue}</strong>
            {model.heroUnit && <span className="trend-unit" data-trend-unit>{"\u00a0"}{model.heroUnit}</span>}
            <span className="dot-gap"> </span>
            <span className="trend-period-unit">
              <span aria-hidden="true" className="dot trend-dot">· </span>
              <span className="trend-period" data-trend-period>{displayPoint.readoutPeriod}</span>
            </span>
          </div>
          <div className="trend-readmeta">
            {displayPoint.deltaLabel && (
              <span className="trend-delta-pill" data-tone={displayPoint.tone} data-trend-delta>
                {displayPoint.deltaLabel}
              </span>
            )}
            {displayPoint.isProvisional && (
              <span className="trend-flag-pill" data-trend-provisional>
                {t.paid.provisional}
              </span>
            )}
            {displayPoint.hasBreak && (
              <span className="trend-flag-pill" data-trend-break>
                {t.flip.breakBadge}
              </span>
            )}
          </div>
        </div>

        <div className="trend-readout is-sizer" aria-hidden="true">
          <div className="trend-readnum dot-line">
            <strong className={valSizeClass}>{sizer.longestVal}</strong>
            {model.heroUnit && <span className="trend-unit">{"\u00a0"}{model.heroUnit}</span>}
            <span className="dot-gap"> </span>
            <span className="trend-period-unit">
              <span aria-hidden="true" className="dot trend-dot">· </span>
              <span className="trend-period">{sizer.longestPeriod}</span>
            </span>
          </div>
          <div className="trend-readmeta">
            {sizer.longestDelta && <span className="trend-delta-pill">{sizer.longestDelta}</span>}
            {sizer.anyProvisional && <span className="trend-flag-pill">{t.paid.provisional}</span>}
            {sizer.anyBreak && <span className="trend-flag-pill">{t.flip.breakBadge}</span>}
          </div>
        </div>
      </div>

      <div
        ref={setPlotNode}
        className="trend-plot-wrap"
        data-trend-scrub
        data-scrubbing={isScrubbing ? "true" : undefined}
        role="slider"
        tabIndex={0}
        aria-label={`${model.countryName} ${model.spanLabel}`}
        aria-valuemin={0}
        aria-valuemax={validIndices.length - 1}
        aria-valuenow={Math.max(0, validIndices.indexOf(displayIdx))}
        aria-valuetext={`${displayPoint.readoutPeriod}: ${displayPoint.formattedValue ?? ""}${model.heroUnit ? ` ${model.heroUnit}` : ""}${displayPoint.deltaLabel ? `, ${displayPoint.deltaLabel}` : ""}`}
        {...scrubHandlers}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") onActiveChange(null);
        }}
        onKeyDown={onKeyDown}
      >
        <svg ref={svgRef} viewBox={`0 0 ${viewW} ${viewH}`} className="trend-svg" data-trend-svg preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={areaColor} stopOpacity="0.16" />
              <stop offset="68%" stopColor={areaColor} stopOpacity="0.04" />
              <stop offset="100%" stopColor={areaColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Quiet collision-aware top legend inside SVG */}
          {baselineText !== null && (
            <g data-trend-legend-baseline>
              <line x1={PLOT_LEFT} x2={PLOT_LEFT + 16} y1={10.5} y2={10.5} stroke="rgba(255,255,255,0.52)" strokeWidth="1.2" strokeDasharray="3.5 3" />
              <text x={PLOT_LEFT + 22} y={15} fill="rgba(255,255,255,0.78)" fontSize={axisFontSize} fontWeight="500">
                {baselineText}
              </text>
            </g>
          )}
          <text
            x={stackLegend ? PLOT_LEFT : viewW - 2}
            y={stackLegend ? 33 : 15}
            textAnchor={stackLegend ? "start" : "end"}
            fill="rgba(255,255,255,0.68)"
            fontSize={axisFontSize}
            fontWeight="500"
            data-trend-legend-unit
          >
            {chartUnitCaption}
          </text>

          {/* Horizontal gridlines and right-aligned Y-axis ticks */}
          {ticks.map((tickVal) => {
            const ty = yOf(tickVal);
            const isBottom = Math.abs(tickVal - yMin) < 1e-6;
            return (
              <g key={tickVal}>
                <line
                  x1={PLOT_LEFT}
                  x2={plotRight}
                  y1={ty}
                  y2={ty}
                  stroke={isBottom ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.10)"}
                  strokeWidth="1"
                />
                <text
                  x={viewW - 2}
                  y={ty + 4.5}
                  textAnchor="end"
                  fill="rgba(255,255,255,0.70)"
                  fontSize={axisFontSize}
                  fontWeight="500"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                  data-y-tick
                >
                  {formatAxisTick(tickVal)}
                </text>
              </g>
            );
          })}

          {/* Quiet dashed baseline reference line */}
          {baseY !== null && (
            <line
              x1={PLOT_LEFT}
              x2={plotRight}
              y1={baseY}
              y2={baseY}
              stroke="rgba(255,255,255,0.36)"
              strokeWidth="1.1"
              strokeDasharray="3.5 4"
              data-trend-baseline
            />
          )}

          {/* Subtle linear vertical area fade underneath contiguous segments */}
          {segments.map((seg, si) =>
            seg.coords.length >= 2 ? (
              <path
                key={`area-${si}`}
                d={`${buildSegmentPath(seg.coords)} L ${seg.coords.at(-1)![0].toFixed(2)} ${plotBottom} L ${seg.coords[0][0].toFixed(2)} ${plotBottom} Z`}
                fill={`url(#${gradId})`}
                data-trend-area
              />
            ) : null,
          )}

          {/* Crisp 2px solid vector stroke per contiguous segment (stable colour across scrub) */}
          {segments.map((seg, si) =>
            seg.coords.length >= 2 ? (
              <path
                key={`line-${si}`}
                d={buildSegmentPath(seg.coords)}
                fill="none"
                stroke={lineColor}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                data-trend-line
              />
            ) : (
              <circle key={`iso-${si}`} cx={seg.coords[0][0]} cy={seg.coords[0][1]} r="2.75" fill={lineColor} />
            ),
          )}

          {/* Quiet ticks on the baseline axis where survey methodology changed */}
          {points.map((p, i) =>
            p.hasBreak ? (
              <line
                key={`brk-${i}`}
                x1={xOf(i)}
                x2={xOf(i)}
                y1={plotBottom - 5}
                y2={plotBottom + 2}
                stroke="rgba(255,255,255,0.42)"
                strokeWidth="1.2"
                data-trend-break-tick
              />
            ) : null,
          )}

          {/* Resting endpoint pinpoints and collision-aware value labels */}
          {!isScrubbing && (
            <g>
              <circle cx={firstX} cy={firstY} r="3" fill="#16171B" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx={lastX} cy={lastY} r="3.5" fill={pinpointColor} stroke="#16171B" strokeWidth="1.5" />
              <text
                x={firstLabelX}
                y={firstLabelY}
                textAnchor="start"
                fill="rgba(255,255,255,0.90)"
                fontSize={endpointFontSize}
                fontWeight="600"
                paintOrder="stroke"
                stroke="#16171B"
                strokeWidth="3.5"
                strokeLinejoin="round"
                data-endpoint-start
              >
                {firstLabel}
              </text>
              <text
                x={lastLabelX}
                y={lastLabelY}
                textAnchor="end"
                fill="#FFFFFF"
                fontSize={endpointFontSize}
                fontWeight="700"
                paintOrder="stroke"
                stroke="#16171B"
                strokeWidth="3.5"
                strokeLinejoin="round"
                data-endpoint-end
              >
                {lastLabel}
              </text>
            </g>
          )}

          {/* Active scrubbed state: razor-sharp 1px vertical hairline + clean small solid pinpoint dot (NO glowing blob) */}
          {isScrubbing && activeY !== null && (
            <g data-trend-active-marker>
              <line
                x1={activeX}
                x2={activeX}
                y1={plotTop - 4}
                y2={plotBottom}
                stroke="rgba(255,255,255,0.50)"
                strokeWidth="1"
                data-trend-hairline
              />
              <circle cx={activeX} cy={plotBottom} r="2.2" fill="#FFFFFF" />
              <circle cx={activeX} cy={activeY} r="4.25" fill={pinpointColor} stroke="#16171B" strokeWidth="1.75" data-trend-pinpoint />
            </g>
          )}

          {/* X-axis tick labels */}
          {xTicks.map((tick) => (
            <text
              key={`${tick.idx}-${tick.label}`}
              x={tick.tx}
              y={viewH - 8}
              textAnchor={tick.anchor}
              fill={tick.isActive ? "#FFFFFF" : "rgba(255,255,255,0.72)"}
              fontSize={axisFontSize}
              fontWeight={tick.isActive ? "700" : "500"}
              style={{ fontVariantNumeric: "tabular-nums" }}
              data-x-tick
            >
              {tick.label}
            </text>
          ))}
        </svg>
      </div>

      <div className="trend-drag-hint" aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m8 8-4 4 4 4m8-8 4 4-4 4M4 12h16" />
        </svg>
        <span className="trend-hint-stack">
          <span className={isScrubbing ? "is-hidden" : undefined}>{t.flip.dragHint}</span>
          <span className={isScrubbing ? undefined : "is-hidden"}>{t.flip.scrubHintPinned}</span>
        </span>
      </div>
    </div>
  );
}
