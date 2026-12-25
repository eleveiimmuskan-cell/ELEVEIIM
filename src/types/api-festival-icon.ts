/** Festival icon from `GET /home-slider/active-festival-icons`. */
export interface ApiHomeSliderItem {
  id: string;
  name: string;
  sliderType: "slider" | "festival_ico";
  image: string;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FestivalIconData {
  name: string;
  iconUrl: string;
}

/** Snow belongs with Christmas / Santa / New Year icons, not every festival. */
export function isWinterFestivalIcon(name: string): boolean {
  return /christmas|chrismi|santa|xmas|new\s*year|winter/i.test(name);
}
