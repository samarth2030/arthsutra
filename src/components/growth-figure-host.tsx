"use client";

import { useEffect, useRef, useState } from "react";
import { mountGrowth } from "./growth-figure";
import HL from "./hairline-kernel";

type HairlineKernel = { inject?: (doc: Document) => void };

export function GrowthFigure({ onRead }: { onRead: (msg: string) => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!stageRef.current || !svgRef.current) return;
    let destroy: (() => void) | undefined;
    try {
      const kernel = HL as unknown as HairlineKernel;
      if (typeof kernel.inject === "function") {
        kernel.inject(document);
      }
      destroy = mountGrowth({
        stage: stageRef.current,
        svg: svgRef.current,
        read: (msg: string) => {
          if (liveRef.current) liveRef.current.textContent = msg;
          onRead(msg);
        },
      });
    } catch (err) {
      console.error("[GrowthFigure] failed to mount", err);
      // Defer to avoid synchronous setState-in-effect lint; also safe if unmounted.
      queueMicrotask(() => setFailed(true));
    }
    return () => {
      try {
        destroy?.();
      } catch {
        /* ignore cleanup errors */
      }
    };
  }, [onRead]);

  if (failed) {
    return (
      <div
        data-hairline-fallback
        role="img"
        aria-label="Growth projection illustration"
        style={{
          minHeight: 260,
          display: "grid",
          placeItems: "center",
          border: "1px solid #494C4F",
          background: "transparent",
          color: "#55585B",
          padding: 16,
          textAlign: "center",
        }}
      >
        Growth projection visual unavailable on this device.
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      data-hairline
      aria-label="Growth figure: six yearly milestones, pick one by moving over it"
      style={{ width: "100%", minHeight: 260, touchAction: "pan-y" }}
    >
      <svg ref={svgRef} aria-label="Growth projection chart" role="img" style={{ width: "100%", height: "100%", display: "block" }} />
      <div ref={liveRef} data-hairline-live />
    </div>
  );
}
