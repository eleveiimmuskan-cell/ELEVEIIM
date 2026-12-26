/** Festival icon from `GET /home-slider/active-festival-icons`. */
export interface ApiHomeSliderItem {
  id: string;
  name: string;
  sliderType: "slider" | "festival_ico" | "poster";
  image: string;
  mobileImage?: string | null;
  tabletImage?: string | null;
  text?: string | null;
  position?: string | null;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const FESTIVAL_ICON_POSITIONS = [
  "top_left",
  "top_right",
  "bottom_left",
  "bottom_right",
] as const;

export type FestivalIconPosition = (typeof FESTIVAL_ICON_POSITIONS)[number];

export function readFestivalIconPosition(
  value: unknown
): FestivalIconPosition {
  return FESTIVAL_ICON_POSITIONS.includes(value as FestivalIconPosition)
    ? (value as FestivalIconPosition)
    : "top_right";
}

export interface FestivalIconData {
  name: string;
  iconUrl: string;
  position: FestivalIconPosition;
}

/** Active homepage photo slide from `GET /home-slider?sliderType=slider&isActive=true`. */
export interface HomeSliderSlide {
  id: string;
  name: string;
  imageUrl: string;
  mobileImageUrl: string;
  tabletImageUrl: string;
  text: string;
}

/** Active homepage poster from `GET /home-slider/active-posters`. */
export interface HomePosterData {
  id: string;
  name: string;
  imageUrl: string;
}

/** Snow belongs with Christmas / Santa / New Year icons, not every festival. */
export function isWinterFestivalIcon(name: string): boolean {
  return /christmas|chrismi|crishmash|chrismas|santa|xmas|new\s*year|winter/i.test(
    name
  );
}
