import * as React from 'react';

import {
  clamp,
  distance,
  DRAG_THRESHOLD,
  middle,
  move,
  positionOf,
  toCenter,
  zoomAt,
} from './utils';

import type { Point, View } from './type';

const ORIGIN: View = { x: 0, y: 0, scale: 1 };

export const useMapView = (
  viewportRef: React.RefObject<HTMLDivElement>,
  stars: Point[],
  focus: Point,
) => {
  const [view, setView] = React.useState(ORIGIN);
  const [home, setHome] = React.useState(ORIGIN);

  React.useEffect(() => {
    const box = viewportRef.current?.getBoundingClientRect();
    if (!box) return;
    const fits = stars.every((star) => Math.abs(star.x) + 60 <= box.width / 2);
    const first = fits ? ORIGIN : { x: -focus.x, y: -focus.y, scale: 1 };
    setHome(first);
    setView(first);
  }, []);

  const pan = (dx: number, dy: number) =>
    setView((v) => clamp(move(v, dx, dy), stars));

  /** anchor를 기준으로 확대·축소한 뒤, shift만큼 옮깁니다. */
  const zoom = (factor: number, anchor: Point, shift: Point = { x: 0, y: 0 }) =>
    setView((v) =>
      clamp(move(zoomAt(v, factor, anchor), shift.x, shift.y), stars),
    );

  /** 확대 비율을 step만큼 더합니다. (+, − 버튼) */
  const zoomStep = (step: number) =>
    setView((v) =>
      clamp(zoomAt(v, (v.scale + step) / v.scale, { x: 0, y: 0 }), stars),
    );

  const reset = () => setView(home);

  // 키보드로 이동하다가 화면 밖의 별에 도착하면, 보이도록 지도를 옮겨요.
  const reveal = (event: React.FocusEvent) => {
    const target = event.target as HTMLElement;

    const box = viewportRef.current?.getBoundingClientRect();
    if (!box || !target.matches(':focus-visible')) return;

    const rect = target.getBoundingClientRect();

    const shift = (a: number, b: number, min: number, max: number) => {
      if (a < min) return min - a + 16;
      if (b > max) return max - b - 16;
      return 0;
    };

    const dx = shift(rect.left, rect.right, box.left, box.right);
    const dy = shift(rect.top, rect.bottom, box.top, box.bottom - 150);

    if (dx || dy) setView((v) => move(v, dx, dy));
  };

  const isHome =
    view.x === home.x && view.y === home.y && view.scale === home.scale;

  return { view, isHome, pan, zoom, zoomStep, reset, reveal };
};

type Handlers = {
  onPan: (dx: number, dy: number) => void;
  onPinch: (factor: number, anchor: Point, shift: Point) => void;
};

/** "손가락(마우스)이 어떻게 움직였나"를 해석합니다. 지도는 몰라도 됩니다. */
export const useDragGesture = ({ onPan, onPinch }: Handlers) => {
  const pointers = React.useRef(new Map<number, Point>());
  const start = React.useRef<Point>({ x: 0, y: 0 });

  const dragged = React.useRef(false);

  const [dragging, setDragging] = React.useState(false);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return; // 마우스 좌클릭이 아닐 경우

    if (e.isPrimary) {
      // 손가락 드래그 시 첫번째 클릭 이벤트 개체
      pointers.current.clear();
      dragged.current = false;
      start.current = positionOf(e);
    }
    pointers.current.set(e.pointerId, positionOf(e));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) setDragging(false);
  };

  const isDrag = (e: React.PointerEvent) => {
    if (dragged.current) return true;

    const oneFinger = pointers.current.size < 2;
    if (oneFinger && distance(positionOf(e), start.current) < DRAG_THRESHOLD) {
      return false;
    }

    dragged.current = true;
    // 드래그가 시작된 뒤에만 포인터를 붙잡아야 별 클릭이 정상 동작해요.
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    return true;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const before = pointers.current.get(e.pointerId);
    if (!before) return; // 누르지 않은 상태

    if (e.pointerType === 'mouse' && e.buttons === 0) return onPointerUp(e); // 마우스 좌클릭이 아닌 경우
    if (!isDrag(e)) return;

    const now = positionOf(e);

    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1]; // 여러 포인트에서 클릭하고 있는 경우 찾기
    pointers.current.set(e.pointerId, now);

    // 한 손가락일 경우
    if (!other) {
      onPan(now.x - before.x, now.y - before.y); // 이동
      return;
    }

    // 두 손가락일 경우 확대
    const from = toCenter(middle(before, other), e.currentTarget);
    const to = toCenter(middle(now, other), e.currentTarget);
    const factor = distance(now, other) / (distance(before, other) || 1);

    onPinch(factor, from, { x: to.x - from.x, y: to.y - from.y });
  };

  // 드래그를 끝낸 직후의 클릭은 무시합니다.
  const onClickCapture = (e: React.MouseEvent) => {
    // e.detail === 0 은 키보드로 누른 경우
    if (dragged.current && e.detail !== 0) {
      e.preventDefault();
      e.stopPropagation();
    }
    dragged.current = false;
  };

  return {
    dragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onClickCapture,
    },
  };
};
