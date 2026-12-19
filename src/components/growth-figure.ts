/**
 * Growth: six isometric pillars on a plinth. The pointer picks the nearest
 * pillar by its resting screen-x (single row, so the rest plane is enough).
 * The chosen pillar rises on a spring; the others settle with a spread.
 * A dot rides the chosen lid. Includes a smooth stroke-dashoffset
 * draw-on pass on mount.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import HL from "./hairline-kernel";

const {
  Cam,
  clamp,
  fit,
  proj,
  facing,
  rings,
  prism,
  solid,
  put,
  mk,
  place,
  flatDot,
  pointer,
  register,
  disposer,
  spring,
  stepS,
} = HL;

const N = 6;
const CELL = 24;
const FOOT = 18;
const HMIN = 10;
const HMAX = 62;
const EXT = N * CELL;
const PB = 6;
const LABELS = [
  "start the habit",
  "consistency compounds",
  "momentum shows",
  "gains accelerate",
  "discipline pays off",
  "corpus takes shape",
];

type Col = {
  i: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  ring: any;
  inner: any;
  el: any;
  dot: any;
  sp: any;
  drawn: number;
};

export function mountGrowth(opts: {
  stage: HTMLElement;
  svg: SVGSVGElement;
  read: (msg: string) => void;
}): (() => void) {
  const { stage, svg, read } = opts;
  const bag = disposer();
  const C = Cam(45, 0.5, 1.75);
  fit(
    C,
    [
      [-8, -10, -PB],
      [EXT + 8, -10, -PB],
      [EXT + 8, CELL + 10, -PB],
      [-8, CELL + 10, -PB],
      [0, 0, HMAX + 10],
    ],
    200,
    166
  );
  const P = proj(C);
  const front = facing(C);

  const g = mk("g", {}, svg);
  svg.setAttribute("viewBox", "0 0 400 320");
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.setAttribute("role", "img");

  // Plinth
  const [pr, pi] = rings(-8, -10, EXT + 8, CELL + 10, 8, 2.0);
  const plinth = solid(g);
  put(plinth, prism(P, front, pr, pi, -PB, 0));

  const baseH = (i: number) => HMIN + (HMAX - HMIN) * Math.pow(i / (N - 1), 1.15);
  const state = { over: 2 };

  function targetH(i: number): number {
    if (i === state.over) return Math.min(HMAX + 14, baseH(i) + 10);
    return Math.max(HMIN, baseH(i) - Math.abs(i - state.over) * 2.4);
  }

  const cols: Col[] = [];
  for (let i = 0; i < N; i++) {
    const x0 = i * CELL + (CELL - FOOT) / 2;
    const y0 = (CELL - FOOT) / 2;
    const x1 = x0 + FOOT;
    const y1 = y0 + FOOT;
    const ring = rings(x0, y0, x1, y1, 2.4, 0.9);
    const el = solid(g);
    const dot = flatDot(g, C, 1.1, "dot");
    cols.push({
      i,
      x0,
      y0,
      x1,
      y1,
      ring: ring[0],
      inner: ring[1],
      el,
      dot,
      sp: spring(baseH(i), { eps: 0.03 }),
      drawn: NaN,
    });
  }

  function drawCol(c: Col) {
    const h = clamp(c.sp.x, HMIN, HMAX + 14);
    if (Math.abs(h - c.drawn) < 0.01) return;
    c.drawn = h;
    put(c.el, prism(P, front, c.ring, c.inner, 0, h));
    const cx = (c.x0 + c.x1) / 2;
    const cy = (c.y0 + c.y1) / 2;
    place(c.dot, P(cx, cy, h + 1.6));
  }

  function setTargets() {
    for (const c of cols) c.sp.t = targetH(c.i);
  }

  function pickByX(sx: number) {
    let best = 0;
    let bd = Infinity;
    for (const c of cols) {
      const cx = (c.x0 + c.x1) / 2;
      const cy = (c.y0 + c.y1) / 2;
      const d = Math.abs(sx - P(cx, cy, 0)[0]);
      if (d < bd) {
        bd = d;
        best = c.i;
      }
    }
    return best;
  }

  function syncRead() {
    read(`${LABELS[state.over].toUpperCase()} · YEAR ${state.over + 1} OF ${N}`);
  }

  // initial positions
  for (const c of cols) drawCol(c);
  setTargets();
  syncRead();

  const B = register(stage, (dt: number) => {
    let moving = false;
    for (const c of cols) {
      if (stepS(c.sp, dt)) moving = true;
      drawCol(c);
    }
    return moving;
  });
  bag.add(() => {
    try {
      B.unregister();
    } catch {
      /* already gone */
    }
  });

  const offPointer = pointer(stage, {
    move: (pt: number[]) => {
      const next = pickByX(pt[0]);
      if (next !== state.over) {
        state.over = next;
        setTargets();
        syncRead();
        B.wake();
      }
    },
    leave: () => {
      /* keep selection */
    },
  });
  bag.add(offPointer);

  // stroke draw-on pass
  const drawEls: any[] = [];
  for (const el of Array.from(
    svg.querySelectorAll("path,line,polyline,polygon,ellipse")
  ) as any[]) {
    try {
      const len = typeof el.getTotalLength === "function" ? el.getTotalLength() : 0;
      if (len > 0) {
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len}`;
        el.style.transition = "stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)";
      }
      drawEls.push(el);
    } catch {
      /* geometry not measurable yet */
    }
  }
  requestAnimationFrame(() => {
    for (const el of drawEls) el.style.strokeDashoffset = "0";
  });

  return () => bag.dispose();
}
