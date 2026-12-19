"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useRef } from "react";
import { mountGrowth } from "./growth-figure";
import HL from "./hairline-kernel";

export function GrowthFigure({ onRead }: { onRead: (msg: string) => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!stageRef.current || !svgRef.current) return;
    if (typeof (HL as any).inject === "function") {
      (HL as any).inject(document);
    }
    const destroy = mountGrowth({
      stage: stageRef.current,
      svg: svgRef.current,
      read: (msg: string) => {
        if (liveRef.current) liveRef.current.textContent = msg;
        onRead(msg);
      },
    });
    return () => {
      destroy();
    };
  }, [onRead]);

  return (
    <div ref={stageRef} data-hairline aria-label="Growth figure: six yearly milestones, pick one by moving over it">
      <svg ref={svgRef} />
      <div ref={liveRef} data-hairline-live />
    </div>
  );
}
