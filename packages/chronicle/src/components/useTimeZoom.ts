import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Shared time-axis zoom/pan for the survival plot and the timelines under it.
 *
 *  · pinch (trackpad) or ⌘/ctrl + scroll zooms about the pointer
 *  · plain scroll is left to the page, so the page never gets stuck under a plot
 *  · horizontal scroll / shift + scroll pans
 *  · drag pans; a drag shorter than a few px stays a click
 *  · double-click resets
 *
 * Wheel listeners are attached natively with { passive: false } — React's
 * onWheel is passive, so preventDefault there is ignored and the page scrolls
 * underneath the zoom. Updates are coalesced to one per animation frame.
 */

type Range = [number, number];

interface Opts {
  svgRef: React.RefObject<SVGSVGElement | null>;
  view: Range;
  setView: (r: Range | null) => void;
  extent: Range;
  plotX0: number;
  plotW: number;
  minSpan?: number;
}

const DRAG_PX = 4;

export function useTimeZoom({ svgRef, view, setView, extent, plotX0, plotW, minSpan = 30 }: Opts) {
  // latest values for the listeners, which are attached once
  const live = useRef({ view, setView, extent, plotX0, plotW });
  useLayoutEffect(() => {
    live.current = { view, setView, extent, plotX0, plotW };
  });
  const pending = useRef<Range | null>(null);
  const frame = useRef(0);
  const dragged = useRef(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const clamp = (lo: number, hi: number): Range => {
      const [e0, e1] = live.current.extent;
      const full = Math.max(e1 - e0, minSpan);
      const span = Math.min(Math.max(hi - lo, minSpan), full);
      const mid = (lo + hi) / 2;
      let a = mid - span / 2;
      let b = mid + span / 2;
      if (b > e1) [a, b] = [e1 - span, e1];
      if (a < e0) [a, b] = [e0, e0 + span];
      return [a, b];
    };
    const current = () => pending.current ?? live.current.view;
    const push = (r: Range) => {
      pending.current = r;
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        if (pending.current) live.current.setView(pending.current);
        pending.current = null;
      });
    };
    const dayAt = (clientX: number) => {
      const { plotX0: x0, plotW: w } = live.current;
      const [v0, v1] = current();
      const px = clientX - svg.getBoundingClientRect().left;
      return v0 + ((Math.min(Math.max(px, x0), x0 + w) - x0) / w) * (v1 - v0);
    };

    const onWheel = (ev: WheelEvent) => {
      const unit = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 400 : 1;
      const dx = ev.deltaX * unit;
      const dy = ev.deltaY * unit;
      const [v0, v1] = current();
      if (ev.ctrlKey || ev.metaKey) {
        // pinch arrives as ctrl + wheel with small deltas; mouse wheels send ~100 per notch
        ev.preventDefault();
        const day = dayAt(ev.clientX);
        // a wheel notch (|Δ| ≈ 100) is one ~20% step; a pinch streams small deltas and scales with them
        const k =
          Math.abs(dy) >= 50
            ? Math.exp(Math.sign(dy) * 0.18)
            : Math.exp(Math.max(-0.18, Math.min(0.18, dy * 0.006)));
        push(clamp(day - (day - v0) * k, day + (v1 - day) * k));
      } else if (Math.abs(dx) > Math.abs(dy) || ev.shiftKey) {
        ev.preventDefault();
        const d = (Math.abs(dx) > Math.abs(dy) ? dx : dy) * ((v1 - v0) / live.current.plotW);
        push(clamp(v0 + d, v1 + d));
      }
    };

    let drag: { x: number; range: Range; id: number } | null = null;
    const onDown = (ev: PointerEvent) => {
      if (ev.button !== 0) return;
      dragged.current = false;
      drag = { x: ev.clientX, range: current(), id: ev.pointerId };
    };
    const onMove = (ev: PointerEvent) => {
      if (!drag) return;
      const px = ev.clientX - drag.x;
      if (!dragged.current) {
        if (Math.abs(px) < DRAG_PX) return;
        dragged.current = true;
        svg.setPointerCapture(drag.id);
        svg.classList.add('is-panning');
      }
      const per = (drag.range[1] - drag.range[0]) / live.current.plotW;
      push(clamp(drag.range[0] - px * per, drag.range[1] - px * per));
    };
    const onUp = () => {
      drag = null;
      svg.classList.remove('is-panning');
    };
    // a drag ends in a click on whatever is under the pointer; swallow it
    const onClickCapture = (ev: MouseEvent) => {
      if (!dragged.current) return;
      dragged.current = false;
      ev.stopPropagation();
      ev.preventDefault();
    };
    const onDbl = () => live.current.setView(null);

    svg.addEventListener('wheel', onWheel, { passive: false });
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);
    svg.addEventListener('click', onClickCapture, true);
    svg.addEventListener('dblclick', onDbl);
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      svg.removeEventListener('wheel', onWheel);
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerup', onUp);
      svg.removeEventListener('pointercancel', onUp);
      svg.removeEventListener('click', onClickCapture, true);
      svg.removeEventListener('dblclick', onDbl);
    };
  }, [svgRef, minSpan]);
}

/**
 * The domain the hand-drawn (rough.js) layer was last drawn at. It trails the
 * live domain until the gesture rests, so rough shapes are regenerated once
 * per gesture instead of every frame.
 */
export function useSettled(view: Range, ms = 140): Range {
  const [settled, setSettled] = useState(view);
  useEffect(() => {
    if (settled[0] === view[0] && settled[1] === view[1]) return;
    const t = setTimeout(() => setSettled(view), ms);
    return () => clearTimeout(t);
  }, [view[0], view[1], ms]); // eslint-disable-line react-hooks/exhaustive-deps
  return settled;
}

/**
 * SVG transform that carries a layer drawn at `drawn` onto the live `view`:
 * x_live = x0·(1 − k) + x_drawn·k + (drawn0 − view0)·w / span, with k = drawnSpan / viewSpan.
 */
export function stretchTransform(
  drawn: Range,
  view: Range,
  x0: number,
  w: number,
): string | undefined {
  if (drawn[0] === view[0] && drawn[1] === view[1]) return undefined;
  const vs = view[1] - view[0] || 1;
  const k = (drawn[1] - drawn[0]) / vs;
  const tx = x0 * (1 - k) + ((drawn[0] - view[0]) * w) / vs;
  return `translate(${tx} 0) scale(${k} 1)`;
}
