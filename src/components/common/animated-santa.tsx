import type { FestivalIconPosition } from "@/types/api-festival-icon";
import { FESTIVAL_ICON_POSITION_CLASS } from "@/lib/festival-icon-position";

export function AnimatedSanta({
  src,
  name,
  position = "top_right",
}: {
  src: string;
  name: string;
  position?: FestivalIconPosition;
}) {
  return (
    <div
      className={`animated-santa pointer-events-none fixed z-[55] ${FESTIVAL_ICON_POSITION_CLASS[position]}`}
      aria-hidden="true"
    >
      {/* Native img keeps the GIF animation; next/image can freeze GIF frames. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        className="h-[5.75rem] w-auto bg-transparent drop-shadow-[0_8px_16px_rgba(15,23,42,0.22)] sm:h-[7.25rem]"
      />
    </div>
  );
}
