import { Point, View } from './type';

export const MIN_SCALE = 0.4;
export const MAX_SCALE = 2;

const DRAG_MARGIN = 100;

export const DRAG_THRESHOLD = 6;

const between = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const move = (view: View, dx: number, dy: number): View => ({
  ...view,
  x: view.x + dx,
  y: view.y + dy,
});

export const zoomAt = (view: View, factor: number, anchor: Point): View => {
  const scale = between(view.scale * factor, MIN_SCALE, MAX_SCALE);
  const ratio = scale / view.scale;
  return {
    x: anchor.x - (anchor.x - view.x) * ratio,
    y: anchor.y - (anchor.y - view.y) * ratio,
    scale,
  };
};

export const clamp = ({ x, y, scale }: View, stars: Point[]): View => {
  const xs = stars.map((star) => star.x);
  const ys = stars.map((star) => star.y);
  return {
    x: between(
      x,
      -(Math.max(...xs) + DRAG_MARGIN) * scale,
      -(Math.min(...xs) - DRAG_MARGIN) * scale,
    ),
    y: between(
      y,
      -(Math.max(...ys) + DRAG_MARGIN) * scale,
      -(Math.min(...ys) - DRAG_MARGIN) * scale,
    ),
    scale,
  };
};

export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export const middle = (a: Point, b: Point): Point => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

export const positionOf = (e: React.PointerEvent): Point => ({
  x: e.clientX,
  y: e.clientY,
});

export const toCenter = (point: Point, element: Element): Point => {
  const box = element.getBoundingClientRect();
  return {
    x: point.x - box.left - box.width / 2,
    y: point.y - box.top - box.height / 2,
  };
};

// space background 스타일
const TILE = 320;
const DOTS = [
  [23, 41],
  [97, 12],
  [171, 77],
  [262, 33],
  [301, 118],
  [58, 139],
  [137, 168],
  [226, 151],
  [14, 228],
  [101, 261],
  [189, 233],
  [281, 249],
  [239, 301],
  [62, 307],
];

const IMAGE = DOTS.map(
  ([x, y]) =>
    `radial-gradient(circle at ${x}px ${y}px, #4A5262 1.5px, transparent 2px)`,
).join(', ');

export const spaceMapBackgroundStyle = ({
  x,
  y,
  scale,
}: View): React.CSSProperties => ({
  backgroundImage: IMAGE,
  backgroundSize: `${TILE * scale}px ${TILE * scale}px`,
  backgroundPosition: `calc(50% + ${x}px) calc(50% + ${y}px)`,
});
