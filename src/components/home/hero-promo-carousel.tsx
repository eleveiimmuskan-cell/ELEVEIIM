"use client";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import {
  HERO_PROMO_AUTO_ADVANCE_MS,
  HERO_PROMO_SLIDES,
  type HeroPromoSlide,
} from "@/data/hero-promo-slides";
import { isRemoteMediaUrl } from "@/lib/media-url";
import type { HeroCampaignSlide } from "@/types/api-hero-banner";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const SWIPE_THRESHOLD_PX = 48;

type CarouselDensity = "feature" | "compact";

const SLIDE_CTA_CLASS =
  "relative z-20 inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-300 hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#071a33]";

type CarouselEntry =
  | { kind: "campaign"; id: string; campaign: HeroCampaignSlide }
  | { kind: "promo"; id: string; promo: HeroPromoSlide };

function buildEntries(campaigns: HeroCampaignSlide[]): CarouselEntry[] {
  return [
    ...campaigns.map((campaign) => ({
      kind: "campaign" as const,
      id: `campaign-${campaign.id}`,
      campaign,
    })),
    ...HERO_PROMO_SLIDES.map((promo) => ({
      kind: "promo" as const,
      id: `promo-${promo.id}`,
      promo,
    })),
  ];
}

function slideLabel(entry: CarouselEntry): string {
  return entry.kind === "campaign" ? entry.campaign.heading : entry.promo.ctaLabel;
}

function PromoTitle({
  slide,
  eyebrowClassName,
  highlightClassName,
  plainClassName,
}: {
  slide: HeroPromoSlide;
  eyebrowClassName: string;
  highlightClassName: string;
  plainClassName: string;
}) {
  if (slide.focalHighlight) {
    return (
      <>
        <h2 className={eyebrowClassName}>
          {slide.title.map((part, index) => (
            <span key={`${slide.id}-title-${index}`}>{part.text}</span>
          ))}
        </h2>
        <p className={highlightClassName}>{slide.focalHighlight}</p>
      </>
    );
  }

  return (
    <h2 className={plainClassName}>
      {slide.title.map((part, index) => (
        <span
          key={`${slide.id}-title-${index}`}
          className={part.highlight ? "text-brand-accent" : undefined}
        >
          {part.text}
        </span>
      ))}
    </h2>
  );
}

function CompactPromoSlide({ slide }: { slide: HeroPromoSlide }) {
  const Icon = slide.icon;

  return (
    <div className="flex h-full flex-col justify-center gap-3">
      <div className="flex items-start gap-3">
        <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-brand-accent">
          <Icon className="size-5" aria-hidden />
        </div>
        <div className="min-w-0 space-y-1">
          <PromoTitle
            slide={slide}
            eyebrowClassName="text-[11px] font-bold uppercase tracking-[0.18em] text-white/85"
            highlightClassName="bg-gradient-to-r from-brand-accent via-[#ff8533] to-brand-accent bg-clip-text text-3xl font-black leading-none tracking-tight text-transparent sm:text-4xl"
            plainClassName="text-balance text-lg font-black leading-tight text-white sm:text-xl"
          />
          <p className="line-clamp-2 text-sm leading-relaxed text-white/75">
            {slide.description}
          </p>
        </div>
      </div>
      <Link href={slide.ctaHref} className={cn(SLIDE_CTA_CLASS, "w-fit")}>
        {slide.ctaLabel}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
      {slide.footnote ? (
        <p className="line-clamp-2 text-[10px] leading-relaxed text-white/55">
          {slide.footnote}
        </p>
      ) : null}
    </div>
  );
}

function SlideContent({ slide }: { slide: HeroPromoSlide }) {
  const Icon = slide.icon;
  const isFocal = Boolean(slide.focalHighlight);

  return (
    <div
      className={cn(
        "flex h-full flex-col items-center justify-center text-center lg:items-end lg:text-right",
        isFocal ? "gap-3.5 sm:gap-4" : "gap-5"
      )}
    >
      <div className="inline-flex size-12 items-center justify-center rounded-2xl border border-white/25 bg-white/10 text-brand-accent shadow-[0_8px_28px_rgba(0,0,0,0.12)] backdrop-blur-md sm:size-14">
        <Icon className="size-6 sm:size-7" aria-hidden />
      </div>

      {isFocal ? (
        <>
          <h2 className="max-w-md text-balance text-xs font-bold uppercase tracking-[0.22em] text-white/85 sm:text-sm">
            {slide.title.map((part, index) => (
              <span key={`${slide.id}-title-${index}`}>{part.text}</span>
            ))}
          </h2>
          <p
            className={cn(
              "relative max-w-full text-[2.75rem] font-black leading-none tracking-tighter sm:text-5xl xl:text-6xl",
              "bg-gradient-to-r from-brand-accent via-[#ff8533] to-brand-accent bg-clip-text text-transparent",
              "drop-shadow-[0_0_28px_rgba(255,103,0,0.45)]"
            )}
          >
            <span
              className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-10 w-[70%] -translate-y-1/2 rounded-full bg-brand-accent/25 blur-2xl sm:h-12"
              aria-hidden
            />
            {slide.focalHighlight}
          </p>
        </>
      ) : (
        <h2 className="max-w-md text-balance text-2xl font-black leading-[1.15] tracking-tight text-white sm:text-3xl xl:text-4xl">
          {slide.title.map((part, index) => (
            <span
              key={`${slide.id}-title-${index}`}
              className={part.highlight ? "text-brand-accent" : undefined}
            >
              {part.text}
            </span>
          ))}
        </h2>
      )}

      <p className="max-w-sm text-pretty text-sm leading-relaxed text-white/75 sm:text-[15px]">
        {slide.description}
      </p>

      <Link
        href={slide.ctaHref}
        className="relative z-20 inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-300 hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
      >
        {slide.ctaLabel}
        <ArrowRight className="size-4" aria-hidden />
      </Link>

      {slide.footnote ? (
        <p className="max-w-xs text-pretty text-[10px] leading-relaxed text-white/55 sm:max-w-sm sm:text-[11px]">
          {slide.footnote}
        </p>
      ) : null}
    </div>
  );
}

function CampaignCta({ slide }: { slide: HeroCampaignSlide }) {
  if (!slide.buttonText || !slide.buttonUrl) return null;
  const className = cn(SLIDE_CTA_CLASS, "w-fit");
  if (slide.buttonUrl.startsWith("/")) {
    return (
      <Link href={slide.buttonUrl} className={className}>
        {slide.buttonText}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    );
  }
  return (
    <a href={slide.buttonUrl} className={className}>
      {slide.buttonText}
      <ArrowRight className="size-4" aria-hidden />
    </a>
  );
}

function CampaignSlide({
  slide,
  priority,
  density = "feature",
}: {
  slide: HeroCampaignSlide;
  priority: boolean;
  density?: CarouselDensity;
}) {
  if (density === "compact") {
    return (
      <div className="flex h-full items-center gap-3">
        <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-white/10">
          <Image
            src={slide.imageUrl}
            alt={slide.imageAlt}
            fill
            priority={priority}
            sizes="7rem"
            className="object-contain p-1.5"
            unoptimized={isRemoteMediaUrl(slide.imageUrl)}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 text-left">
          {slide.eyebrow ? (
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
              {slide.eyebrow}
            </p>
          ) : null}
          <h2 className="line-clamp-2 text-base font-bold leading-tight text-white sm:text-lg">
            {slide.heading}
          </h2>
          <p className="line-clamp-2 text-sm leading-relaxed text-white/75">
            {slide.description}
          </p>
          <CampaignCta slide={slide} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-white/20 bg-white/10">
      <div className="relative min-h-0 flex-1 bg-white/[0.06]">
        <div className="absolute inset-3 sm:inset-4">
          <Image
            src={slide.imageUrl}
            alt={slide.imageAlt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 36rem, 100vw"
            className="object-contain"
            unoptimized={isRemoteMediaUrl(slide.imageUrl)}
          />
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-center gap-2 px-4 py-3.5 text-center sm:px-5 lg:items-end lg:text-right">
        {slide.eyebrow ? (
          <p className="max-w-md truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-accent">
            {slide.eyebrow}
          </p>
        ) : null}
        <h2 className="line-clamp-2 max-w-md text-balance text-xl font-bold leading-tight text-white sm:text-2xl">
          {slide.heading}
        </h2>
        {slide.subHeading ? (
          <p className="line-clamp-2 max-w-md text-sm font-medium text-white/85">
            {slide.subHeading}
          </p>
        ) : null}
        <p className="line-clamp-3 max-w-md text-pretty text-sm leading-relaxed text-white/75">
          {slide.description}
        </p>
        <CampaignCta slide={slide} />
      </div>
    </div>
  );
}

export function HeroPromoCarousel({
  className,
  campaigns = [],
  prioritizeFirstPhoto = false,
  startIndex = 0,
  label = "ELEVEIIM highlights carousel",
  density = "feature",
  autoplayOffsetMs = 0,
}: {
  className?: string;
  campaigns?: HeroCampaignSlide[];
  /** True only when this photo is the likely LCP image. */
  prioritizeFirstPhoto?: boolean;
  /** First slide to show. Both homepage carousels share one slide list. */
  startIndex?: number;
  label?: string;
  density?: CarouselDensity;
  /** Shortens the first autoplay tick so a second carousel stays on a different slide. */
  autoplayOffsetMs?: number;
}) {
  const slides = buildEntries(campaigns);
  const slideCount = slides.length;
  const isCompact = density === "compact";
  const reducedMotion = useReducedMotion();
  const labelId = useId();
  const regionRef = useRef<HTMLDivElement>(null);
  const pointerStartX = useRef<number | null>(null);
  const primed = useRef(false);
  const [index, setIndex] = useState(() => {
    if (slideCount === 0) return 0;
    return ((startIndex % slideCount) + slideCount) % slideCount;
  });
  const [direction, setDirection] = useState(1);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== "undefined" && document.visibilityState === "hidden"
  );
  const paused = userPaused || hoverPaused || pageHidden || Boolean(reducedMotion);

  const goTo = useCallback(
    (next: number, dir?: number) => {
      const normalized = ((next % slideCount) + slideCount) % slideCount;
      setDirection(dir ?? (normalized > index ? 1 : -1));
      setIndex(normalized);
    },
    [index, slideCount]
  );

  const goNext = useCallback(() => goTo(index + 1, 1), [goTo, index]);
  const goPrev = useCallback(() => goTo(index - 1, -1), [goTo, index]);

  const onAutoAdvance = useEffectEvent(() => {
    goNext();
  });

  useEffect(() => {
    const onChange = () => setPageHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || slideCount < 2) return;

    const delay = primed.current
      ? HERO_PROMO_AUTO_ADVANCE_MS
      : Math.max(0, HERO_PROMO_AUTO_ADVANCE_MS - autoplayOffsetMs);
    const timer = window.setTimeout(() => {
      primed.current = true;
      onAutoAdvance();
    }, delay);

    return () => window.clearTimeout(timer);
  }, [paused, reducedMotion, slideCount, index, autoplayOffsetMs]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === " ") {
      event.preventDefault();
      setUserPaused((value) => !value);
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = event.clientX;
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current == null) return;
    const delta = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  const active = slides[index] ?? slides[0];
  if (!active) return null;
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: EASE };

  return (
    <div
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={(event) => {
        if (!regionRef.current?.contains(event.relatedTarget as Node | null)) {
          setHoverPaused(false);
        }
      }}
      className={cn(
        "relative z-10 flex min-w-0 flex-col outline-none",
        isCompact
          ? "rounded-3xl border border-white/25 bg-[#0b2a52]/80 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.22)] backdrop-blur-md sm:p-5"
          : "rounded-3xl border border-white/20 bg-white/10 p-5 shadow-[0_16px_48px_rgba(0,0,0,0.12)] backdrop-blur-md sm:p-7 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none lg:border-0",
        className
      )}
    >
      <p id={labelId} className="sr-only">
        {label}
      </p>

      <div
        className={
          isCompact
            ? "relative min-h-[220px]"
            : campaigns.length > 0
              ? "relative min-h-[360px] sm:min-h-[400px] lg:min-h-[440px]"
              : "relative min-h-[320px] sm:min-h-[340px] lg:min-h-[360px]"
        }
      >
        <motion.div
          key={active.id}
          initial={
            reducedMotion
              ? { opacity: 1, x: 0 }
              : { opacity: 0, x: direction > 0 ? 28 : -28 }
          }
          animate={{ opacity: 1, x: 0 }}
          transition={transition}
          className="absolute inset-0"
        >
            {active.kind === "campaign" ? (
              <CampaignSlide
                slide={active.campaign}
                priority={prioritizeFirstPhoto && index === 0}
                density={density}
              />
            ) : isCompact ? (
              <CompactPromoSlide slide={active.promo} />
            ) : (
              <SlideContent slide={active.promo} />
            )}
        </motion.div>
      </div>

      <div
        className={cn(
          "flex items-center justify-between gap-3",
          isCompact
            ? "mt-3 max-sm:justify-start max-sm:gap-4"
            : "mt-4 lg:mt-5 lg:justify-end"
        )}
      >
        <div className="flex items-center gap-2">
          <p className="text-xs font-medium tabular-nums text-white/70" aria-hidden>
            {index + 1} / {slideCount}
          </p>
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label={`${label} slides`}
          >
            {slides.map((slide, i) => {
              const isActive = i === index;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to slide ${i + 1}: ${slideLabel(slide)}`}
                  onClick={() => goTo(i, i > index ? 1 : -1)}
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                    isActive
                      ? "w-7 bg-brand-accent"
                      : "w-2.5 bg-white/40 hover:bg-white/65"
                  )}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:size-9"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setUserPaused((value) => !value)}
            aria-label={userPaused ? "Play carousel" : "Pause carousel"}
            aria-pressed={userPaused}
            className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:size-9"
          >
            {userPaused || reducedMotion ? (
              <Play className="size-3.5" aria-hidden />
            ) : (
              <Pause className="size-3.5" aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:size-9"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {slideLabel(active)}. Slide {index + 1} of {slideCount}
      </p>
    </div>
  );
}
