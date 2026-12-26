"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { FestivalIconPosition } from "@/types/api-festival-icon";
import { FESTIVAL_ICON_POSITION_CLASS } from "@/lib/festival-icon-position";

type SnowflakeStyle = CSSProperties & {
  "--snow-drift": string;
};

type Snowflake = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
};

function createFlakes(count: number): Snowflake[] {
  return Array.from({ length: count }, (_, id) => ({
    id,
    left: 8 + Math.random() * 84,
    size: 2.5 + Math.random() * 3.5,
    duration: 3.4 + Math.random() * 2.2,
    delay: -Math.random() * 5,
    drift: -10 + Math.random() * 20,
    opacity: 0.55 + Math.random() * 0.4,
  }));
}

export function Snowfall({
  position = "top_right",
}: {
  position?: FestivalIconPosition;
}) {
  const [flakes, setFlakes] = useState<Snowflake[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (reduced.matches) {
        setFlakes([]);
        return;
      }
      setFlakes(createFlakes(window.innerWidth < 640 ? 10 : 14));
    };

    update();
    reduced.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      reduced.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (flakes.length === 0) {
    return null;
  }

  return (
    <div
      className={`snowfall pointer-events-none fixed z-[56] h-[5.75rem] w-[5.75rem] overflow-hidden sm:h-[7.25rem] sm:w-[7.25rem] ${FESTIVAL_ICON_POSITION_CLASS[position]}`}
      aria-hidden="true"
    >
      {flakes.map((flake) => {
        const style: SnowflakeStyle = {
          left: `${flake.left}%`,
          width: flake.size,
          height: flake.size,
          opacity: flake.opacity,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
          "--snow-drift": `${flake.drift}px`,
        };

        return (
          <span
            key={flake.id}
            className="snowflake"
            style={style}
          />
        );
      })}
    </div>
  );
}
