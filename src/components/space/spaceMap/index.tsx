import * as React from 'react';

import { spaceMapBackgroundStyle } from './utils';
import { useDragGesture, useMapView } from './hooks';

import ZoomControls from './zoomControls';

import type { Point } from './type';
import SpaceMapTitle from './title';

type Props = {
  points: Point[];
  focus: Point;
  preview: React.ReactNode;
  children: React.ReactNode;
};

/** 고정된 좌표의 지도를 끌어서 옮기고, 버튼이나 두 손가락으로 확대·축소합니다. */
const SpaceMap = ({ children, points, focus, preview }: Props) => {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const { view, isHome, pan, zoom, zoomStep, reset, reveal } = useMapView(
    viewportRef,
    points,
    focus,
  );
  const { dragging, handlers } = useDragGesture({ onPan: pan, onPinch: zoom });

  const smooth = dragging ? 'none' : '0.2s';

  return (
    <div className="relative min-h-0 flex-1 border-y-2 border-surface">
      <div
        ref={viewportRef}
        {...handlers}
        onFocus={reveal}
        className={`absolute inset-0 touch-none select-none overflow-clip ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{
          ...spaceMapBackgroundStyle(view),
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
      </div>

      <div className="pointer-events-none absolute left-2 top-2 z-10 rounded-[20px] bg-bg/90 px-4 py-1 md:left-6 md:top-4 md:px-6 md:py-3 [&_a]:pointer-events-auto">
        <SpaceMapTitle />
      </div>

      <ZoomControls
        scale={view.scale}
        isHome={isHome}
        onZoom={zoomStep}
        onReset={reset}
      />

      <div className="absolute inset-x-3 bottom-3 z-10 md:inset-x-6 md:bottom-6">
        {preview}
      </div>
    </div>
  );
};

export default SpaceMap;
