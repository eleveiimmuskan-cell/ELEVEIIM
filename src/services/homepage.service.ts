import { cache } from "react";
import { apiFetch } from "@/lib/api/client";
import { SITE_TAGLINE } from "@/lib/constants";
import { resolveMediaUrl } from "@/lib/media-url";
import type { ApiWhoCanJoinSection } from "@/types/api-who-can-join";
import type { ApiFooterCtaSection } from "@/types/api-footer-cta";
import type {
  ApiBenefitsSection,
  BenefitsSectionData,
} from "@/types/api-benefits";
import type {
  ApiHeroBannerItem,
  ApiHeroBannerSection,
  HeroBannerData,
  HeroCampaignSlide,
  HeroHomepageContent,
} from "@/types/api-hero-banner";
import {
  readFestivalIconPosition,
  type ApiHomeSliderItem,
  type FestivalIconData,
  type HomePosterData,
  type HomeSliderSlide,
} from "@/types/api-festival-icon";

const DEFAULT_REVALIDATE_SECONDS = 60;

const DEFAULT_LIVE_COURSE_COUNT = 25;
const LEGACY_LIVE_COURSE_COUNTS = new Set([120, 125]);

function publicLiveCourseCount(value: unknown): number {
  if (
    typeof value === "number" &&
    Number.isFinite(value) &&
    !LEGACY_LIVE_COURSE_COUNTS.has(value)
  ) {
    return value;
  }
  return DEFAULT_LIVE_COURSE_COUNT;
}

/** Correct known CMS typos / reversed brand tagline. */
function normalizeMainHeading(value: string): string {
  const heading = value.trim();
  if (
    /^elevate\s+to\s+educate$/i.test(heading) ||
    /^educate\s+to\s+elevtae$/i.test(heading)
  ) {
    return SITE_TAGLINE;
  }
  return heading;
}

/**
 * Active Who Can Join homepage section (active cards only from the public API).
 * Cached per-request via React `cache` and revalidated via Next ISR.
 */
export const getWhoCanJoinSection = cache(
  async (): Promise<ApiWhoCanJoinSection | null> => {
    try {
      const { data } = await apiFetch<ApiWhoCanJoinSection>(
        "/homepage/who-can-join",
        {
          next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
        }
      );

      if (!data || data.isActive === false) return null;

      const cards = (Array.isArray(data.cards) ? data.cards : [])
        .filter((card) => card.isActive !== false)
        .sort((a, b) => a.displayOrder - b.displayOrder);

      if (cards.length === 0) return null;

      return { ...data, cards };
    } catch (error) {
      console.error("[homepage] Failed to load Who Can Join section:", error);
      return null;
    }
  }
);

/**
 * Active Footer CTA homepage section.
 * Cached per-request via React `cache` and revalidated via Next ISR.
 */
export const getFooterCtaSection = cache(
  async (): Promise<ApiFooterCtaSection | null> => {
    try {
      const { data } = await apiFetch<ApiFooterCtaSection>(
        "/homepage/footer-cta",
        {
          next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
        }
      );

      if (!data || data.isActive === false) return null;
      if (!data.title?.trim() || !data.description?.trim()) return null;
      if (!data.button1Text?.trim() || !data.button1Url?.trim()) return null;
      if (!data.button2Text?.trim() || !data.button2Url?.trim()) return null;

      return data;
    } catch (error) {
      console.error("[homepage] Failed to load Footer CTA section:", error);
      return null;
    }
  }
);

/**
 * Active Benefits homepage section (features + certificates; statistics skipped for public UI).
 * Cached per-request via React `cache` and revalidated via Next ISR.
 */
export const getBenefitsSection = cache(
  async (): Promise<BenefitsSectionData | null> => {
    try {
      const { data } = await apiFetch<ApiBenefitsSection>("/homepage/benefits", {
        next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
      });

      if (!data || data.isActive === false) return null;

      const heading = data.heading?.trim() || "";
      const description = data.description?.trim() || "";
      if (!heading || !description) return null;

      const features = (Array.isArray(data.features) ? data.features : [])
        .filter((feature) => feature.isActive !== false && feature.title?.trim())
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((feature) => ({
          id: feature.id,
          title: feature.title.trim(),
        }));

      if (features.length === 0) return null;

      const certificates = (Array.isArray(data.certificates)
        ? data.certificates
        : []
      )
        .filter((cert) => cert.imageUrl?.trim())
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((cert, index) => {
          const imageUrl = resolveMediaUrl(cert.imageUrl.trim());
          return {
            id: cert.id,
            imageUrl,
            alt: `ELEVEIIM certificate sample ${index + 1}`,
          };
        })
        .filter((cert) => Boolean(cert.imageUrl));

      return {
        heading,
        description,
        features,
        certificates,
      };
    } catch (error) {
      console.error("[homepage] Failed to load Benefits section:", error);
      return null;
    }
  }
);

function isPlaceholderLogo(url: string): boolean {
  return url.endsWith("/eleveiim-logo.png");
}

/** Real uploaded artwork. The seed logo stays a left-column decoration, not a slide. */
function usableCampaignImage(raw: string | undefined): string {
  const resolved = resolveMediaUrl(raw?.trim() || "");
  if (!resolved || isPlaceholderLogo(resolved)) return "";
  return resolved;
}

function toPrimaryBanner(banner: ApiHeroBannerItem): HeroBannerData {
  const resolvedBackground = usableCampaignImage(banner.backgroundImage);
  return {
    scholarshipText: banner.scholarshipText?.trim() || "",
    mainHeading: normalizeMainHeading(banner.mainHeading),
    subHeading: banner.subHeading?.trim() || "",
    description: banner.description.trim(),
    buttonText: banner.buttonText.trim(),
    buttonUrl: banner.buttonUrl.trim(),
    backgroundImage: resolvedBackground,
    liveCourseCount: publicLiveCourseCount(banner.liveCourseCount),
    studentRating:
      typeof banner.studentRating === "number" ? banner.studentRating : 4.9,
    successRate:
      typeof banner.successRate === "number" ? banner.successRate : 98,
  };
}

function isPrimaryCandidate(banner: ApiHeroBannerItem): boolean {
  return Boolean(
    banner.mainHeading?.trim() &&
      banner.description?.trim() &&
      banner.buttonText?.trim() &&
      banner.buttonUrl?.trim()
  );
}

function toCampaignSlide(banner: ApiHeroBannerItem): HeroCampaignSlide | null {
  const imageUrl = usableCampaignImage(banner.backgroundImage);
  const heading = banner.mainHeading?.trim() || "";
  const description = banner.description?.trim() || "";
  if (!imageUrl || !heading || !description) return null;
  const imageAlt = banner.imageAlt?.trim() || heading;
  return {
    id: banner.id,
    eyebrow: banner.scholarshipText?.trim() || "",
    heading: normalizeMainHeading(heading),
    subHeading: banner.subHeading?.trim() || "",
    description,
    imageUrl,
    imageAlt,
    buttonText: banner.buttonText?.trim() || "",
    buttonUrl: banner.buttonUrl?.trim() || "",
  };
}

/**
 * Primary left-column banner, plus later photographic campaigns.
 * Hardcoded promo slides stay in the carousel component.
 */
export const getHeroBannerSection = cache(
  async (): Promise<HeroHomepageContent> => {
    try {
      const { data } = await apiFetch<ApiHeroBannerSection>(
        "/homepage/hero-banner",
        {
          next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
        }
      );

      if (!data || data.isActive === false) {
        return { primary: null, campaigns: [] };
      }

      const active = (Array.isArray(data.banners) ? data.banners : [])
        .filter((item) => item.isActive !== false)
        .sort((a, b) => a.displayOrder - b.displayOrder);

      const primaryItem = active.find(isPrimaryCandidate) ?? null;
      const primary = primaryItem ? toPrimaryBanner(primaryItem) : null;
      const campaigns = active
        .filter((item) => item.id !== primaryItem?.id)
        .map(toCampaignSlide)
        .filter((slide): slide is HeroCampaignSlide => slide !== null);

      return { primary, campaigns };
    } catch (error) {
      console.error("[homepage] Failed to load Hero Banner section:", error);
      return { primary: null, campaigns: [] };
    }
  }
);

function toFestivalIcon(
  item: ApiHomeSliderItem | null | undefined
): FestivalIconData | null {
  if (!item || item.isActive === false) return null;
  const image = item.image?.trim();
  if (!image) return null;
  const iconUrl = resolveMediaUrl(image);
  if (!iconUrl) return null;
  return {
    name: item.name?.trim() || "Festival",
    iconUrl,
    position: readFestivalIconPosition(item.position),
  };
}

function toHomeSliderSlide(item: ApiHomeSliderItem): HomeSliderSlide | null {
  if (item.isActive === false || item.sliderType !== "slider") return null;
  const imageUrl = resolveMediaUrl(item.image?.trim());
  if (!imageUrl) return null;
  return {
    id: item.id,
    name: item.name?.trim() || "Slide",
    imageUrl,
    mobileImageUrl: resolveMediaUrl(item.mobileImage?.trim() || ""),
    tabletImageUrl: resolveMediaUrl(item.tabletImage?.trim() || ""),
    text: item.text?.trim() || "",
  };
}

function toHomePoster(item: ApiHomeSliderItem): HomePosterData | null {
  if (item.isActive === false || item.sliderType !== "poster") return null;
  const imageUrl = resolveMediaUrl(item.image?.trim());
  if (!imageUrl) return null;
  return {
    id: item.id,
    name: item.name?.trim() || "Poster",
    imageUrl,
  };
}

/** Active homepage photo slides from `GET /home-slider?sliderType=slider&isActive=true`. */
export const getActiveHomeSliders = cache(
  async (): Promise<HomeSliderSlide[]> => {
    try {
      const { data } = await apiFetch<ApiHomeSliderItem[]>("/home-slider", {
        query: {
          sliderType: "slider",
          isActive: true,
          limit: 100,
        },
        next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
      });

      const rows = Array.isArray(data) ? data : [];
      return rows
        .slice()
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
        .map(toHomeSliderSlide)
        .filter((slide): slide is HomeSliderSlide => slide !== null);
    } catch (error) {
      console.error("[homepage] Failed to load home slider:", error);
      return [];
    }
  }
);

function pickActiveHomePoster(rows: ApiHomeSliderItem[]): HomePosterData | null {
  const posters = rows
    .slice()
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .map(toHomePoster)
    .filter((poster): poster is HomePosterData => poster !== null);

  return posters[0] ?? null;
}

async function fetchActivePosterRows(
  endpoint: string,
  query?: Record<string, string | number | boolean>
): Promise<ApiHomeSliderItem[]> {
  const { data } = await apiFetch<ApiHomeSliderItem[]>(endpoint, {
    query,
    next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
  });
  return Array.isArray(data) ? data : [];
}

/** Active homepage poster from `GET /home-slider/active-posters?limit=100`. */
export const getActiveHomePoster = cache(
  async (): Promise<HomePosterData | null> => {
    try {
      const rows = await fetchActivePosterRows("/home-slider/active-posters", {
        limit: 100,
      });
      return pickActiveHomePoster(rows);
    } catch (error) {
      // Live API may not have `active-posters` yet (`:id` then 404s).
      try {
        const rows = await fetchActivePosterRows("/home-slider", {
          sliderType: "poster",
          isActive: true,
          limit: 100,
        });
        return pickActiveHomePoster(rows);
      } catch (fallbackError) {
        console.error("[homepage] Failed to load home poster:", error);
        console.error(
          "[homepage] Failed to load home poster fallback:",
          fallbackError
        );
        return null;
      }
    }
  }
);

/** Active festival icon from `GET /home-slider/active-festival-icons`. */
export const getFestivalIconSection = cache(
  async (): Promise<FestivalIconData | null> => {
    try {
      const { data } = await apiFetch<ApiHomeSliderItem | ApiHomeSliderItem[]>(
        "/home-slider/active-festival-icons",
        {
          next: { revalidate: DEFAULT_REVALIDATE_SECONDS },
        }
      );

      const item = Array.isArray(data) ? data[0] : data;
      return toFestivalIcon(item);
    } catch (error) {
      console.error("[homepage] Failed to load festival icon:", error);
      return null;
    }
  }
);
