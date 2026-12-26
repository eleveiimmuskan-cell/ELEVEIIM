import type { FestivalIconPosition } from "@/types/api-festival-icon";

/** Corner classes shared by the festival icon and its snowfall. */
export const FESTIVAL_ICON_POSITION_CLASS: Record<FestivalIconPosition, string> =
  {
    top_left: "top-0 left-1 sm:left-3",
    top_right: "top-0 right-1 sm:right-3",
    bottom_left: "bottom-1 left-1 sm:bottom-3 sm:left-3",
    // Sit above the call + WhatsApp buttons so the icon stays in the corner.
    bottom_right:
      "bottom-[calc(6.75rem+3.5rem+0.75rem+env(safe-area-inset-bottom,0px))] right-1 sm:right-3",
  };
