import * as React from 'react';

const MIN_SCALE = 0.4;
const MAX_SCALE = 2;
const STEP = 0.2;
// 이 거리(px)보다 많이 움직여야 드래그로 봅니다. 그보다 작으면 그냥 클릭이에요.
const DRAG_THRESHOLD = 6;
// 별 바깥으로 더 끌 수 있는 여유(px)
const MARGIN = 100;

const between = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type View = { x: number; y: number; scale: number };
type Point = { x: number; y: number };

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
const BACKGROUND = DOTS.map(
  ([x, y]) =>
    `radial-gradient(circle at ${x}px ${y}px, #4A5262 1.5px, transparent 2px)`,
).join(', ');

interface StarMapProps {
  children: React.ReactNode;
}

const StarMap = ({ children }: StarMapProps) => {
  const viewportRef = React.useRef<HTMLDivElement>(null);

  const [dragging, setDragging] = React.useState(false);

  const [view, setView] = React.useState<View>({ x: 0, y: 0, scale: 1 });

  const smooth = dragging ? 'none' : '0.2s';

  return (
    <div className="relative min-h-0 flex-1 border-y-2 border-surface">
      <div
        ref={viewportRef}
        className={`absolute inset-0 touch-none select-none overflow-clip ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{
          backgroundImage: BACKGROUND,
          backgroundSize: `${TILE * view.scale}px ${TILE * view.scale}px`,
          backgroundPosition: `calc(50% + ${view.x}px) calc(50% + ${view.y}px)`,
          transition: `background-position ${smooth}, background-size ${smooth}`,
        }}
      >
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
            transformOrigin: '0 0',
            transition: `transform ${smooth}`,
          }}
        >
          {children}
        </div>
        <div className="pointer-events-none absolute left-2 top-2 z-10 rounded-[20px] bg-bg/90 px-4 py-1 md:left-6 md:top-4 md:px-6 md:py-3 [&_a]:pointer-events-auto"></div>
      </div>
    </div>
  );
};

export default StarMap;
