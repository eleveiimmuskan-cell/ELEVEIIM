"use client";

import { useCallback, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { AnimatedCounter } from "@/components/shared/motion-wrapper";
import { GlassButton } from "@/components/shared/glass-card";
import { HeroPromoCarousel } from "@/components/home/hero-promo-carousel";
import type { HeroBannerData, HeroCampaignSlide } from "@/types/api-hero-banner";
import type { HomeSliderSlide } from "@/types/api-festival-icon";

/** Background slides. The first slide is solid brand blue; the rest use photos. */
const HERO_SECTION_ADVANCE_MS = 3000;
const SWIPE_THRESHOLD_PX = 48;

const FALLBACK_PHOTO_SLIDES: HomeSliderSlide[] = [
  {
    id: "hero-slide-award",
    name: "Award",
    imageUrl: "/images/home/hero-slide-award.jpeg",
    mobileImageUrl: "/images/home/award-mobile.jpeg",
    tabletImageUrl: "",
    text: '<p class="text-xl font-extrabold tracking-wide text-white sm:text-3xl">#GBC<span class="text-[#e3b15a]">2026</span>HONOURS</p><p class="mt-0 text-sm font-semibold text-white sm:text-xl">AI & Digital Education Excellence Award – 2026</p>',
  },
  {
    id: "hero-slide-ambassador",
    name: "Brand ambassador",
    imageUrl: "/images/home/brand-%20ambassador.jpg",
    mobileImageUrl: "/images/home/brand-ambassor-mobile.jpeg",
    tabletImageUrl: "/images/home/brand-ambassor-tab.jpeg",
    text: '<p class="text-lg font-black tracking-wide sm:text-2xl"><span class="text-brand-accent">A FACE OF INSPIRATION.</span> <span class="text-white">A VISION FOR THE FUTURE.</span></p><p class="mt-1 text-sm font-semibold text-white sm:text-base">Proudly welcoming Nimrit Pratap Singh as the face of ELEVEIIM.</p>',
  },
];

interface HeroSectionProps {
  banner?: HeroBannerData | null;
  campaigns?: HeroCampaignSlide[];
  slides?: HomeSliderSlide[];
}

interface HeroBackgroundSlide {
  id: string;
  src: string;
  mobileSrc: string;
  tabletSrc: string;
  hideCopy: boolean;
  text: string;
  hideTextOnMobile: boolean;
}

function sanitizeSliderHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function mobileImageAlreadyHasCaption(slide: HomeSliderSlide): boolean {
  return /face of inspiration|nimrit pratap singh/i.test(
    `${slide.name} ${slide.text}`
  );
}

interface HeroStat {
  id: string;
  value: number;
  suffix: string;
  label: string;
}

function HeroSlide({
  data,
  stats,
  active,
  backgroundSrc,
  mobileSrc,
  tabletSrc,
  priority,
  hideCopy,
  text,
  hideTextOnMobile,
}: {
  data: HeroBannerData;
  stats: HeroStat[];
  active: boolean;
  backgroundSrc: string;
  mobileSrc: string;
  tabletSrc: string;
  priority: boolean;
  hideCopy: boolean;
  text: string;
  hideTextOnMobile: boolean;
}) {
  return (
    <div
      className="relative h-[420px] w-full min-w-full shrink-0 overflow-hidden bg-brand sm:h-[480px]"
      aria-hidden={active ? undefined : true}
      inert={active ? undefined : true}
    >
      {backgroundSrc ? (
        <picture className="pointer-events-none absolute inset-0 size-full">
          {mobileSrc ? <source media="(max-width: 639px)" srcSet={mobileSrc} /> : null}
          {tabletSrc ? <source media="(max-width: 1023px)" srcSet={tabletSrc} /> : null}
          <img
            src={backgroundSrc}
            alt=""
            decoding="sync"
            fetchPriority={priority ? "high" : "low"}
            draggable={false}
            className={cn(
              "pointer-events-none size-full object-cover object-center select-none",
              mobileSrc && "max-sm:object-contain"
            )}
          />
        </picture>
      ) : null}

      {text ? (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-1 z-20 px-4 text-center sm:top-2",
            hideTextOnMobile && "max-sm:hidden"
          )}
          dangerouslySetInnerHTML={{ __html: sanitizeSliderHtml(text) }}
        />
      ) : null}

      <div className="absolute inset-0 z-10 mx-auto flex w-full max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8 lg:pb-16">
      <div className="relative z-20 flex min-w-0 max-w-xl flex-col gap-2.5 [text-shadow:0_2px_16px_rgba(0,0,0,0.45)] lg:w-1/2">
        {!hideCopy && data.scholarshipText ? (
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
            <Sparkles className="size-3.5" />
            {data.scholarshipText}
          </div>
        ) : null}

        {hideCopy ? null : (
          <div className="space-y-2">
            {active ? (
              <h1 className="text-4xl font-extrabold tracking-tight text-white">
                {SITE_NAME}
              </h1>
            ) : (
              <p className="text-4xl font-extrabold tracking-tight text-white">
                {SITE_NAME}
              </p>
            )}
            <p className="text-lg font-semibold text-white sm:text-xl">
              {data.mainHeading}
            </p>
            {data.subHeading ? (
              <p className="text-sm font-medium text-white/85 sm:text-base">
                {data.subHeading}
              </p>
            ) : null}
          </div>
        )}

        {hideCopy ? null : (
          <p className="max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
            {data.description}
          </p>
        )}

        {hideCopy ? null : (
          <div className="relative z-20 flex flex-wrap items-center gap-3">
            <GlassButton href={data.buttonUrl} variant="light">
              {data.buttonText}
              <ArrowRight className="size-4" />
            </GlassButton>
          </div>
        )}

        {hideCopy ? null : (
          <div className="flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-3 sm:gap-x-10">
            {stats.map((stat) => (
              <div key={stat.id}>
                <p className="text-xl font-bold tabular-nums text-white sm:text-2xl">
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.value % 1 !== 0 ? 1 : 0}
                  />
                </p>
                <p className="mt-0.5 text-xs font-medium text-white/65">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      </div>
    </div>
  );
}

const FALLBACK_BANNER: HeroBannerData = {
  scholarshipText: "Scholarship seats open — Apply today",
  mainHeading: SITE_TAGLINE,
  subHeading: "",
  description:
    "Industry-ready courses, expert trainers, and placement support to launch your dream career.",
  buttonText: "Explore Courses",
  buttonUrl: "/courses",
  backgroundImage: "",
  liveCourseCount: 25,
  studentRating: 4.9,
  successRate: 98,
};

export function HeroSection({
  banner,
  campaigns = [],
  slides: apiSlides = [],
}: HeroSectionProps) {
  const data = banner ?? FALLBACK_BANNER;
  const photoSlides = apiSlides.length > 0 ? apiSlides : FALLBACK_PHOTO_SLIDES;
  const slides: HeroBackgroundSlide[] = [
    {
      id: "hero-slide-blue",
      src: "",
      mobileSrc: "",
      tabletSrc: "",
      hideCopy: false,
      text: "",
      hideTextOnMobile: false,
    },
    ...photoSlides.map((slide) => ({
      id: slide.id,
      src: slide.imageUrl,
      mobileSrc: slide.mobileImageUrl,
      tabletSrc: slide.tabletImageUrl,
      hideCopy: true,
      text: slide.text,
      hideTextOnMobile: Boolean(
        slide.mobileImageUrl && mobileImageAlreadyHasCaption(slide)
      ),
    })),
  ];
  const stats: HeroStat[] = [
    {
      id: "live-courses",
      value: data.liveCourseCount,
      suffix: "+",
      label: "Live Courses",
    },
    {
      id: "student-rating",
      value: data.studentRating,
      suffix: "",
      label: "Student Rating",
    },
    {
      id: "success-rate",
      value: data.successRate,
      suffix: "%",
      label: "Success Rate",
    },
  ];
  const reducedMotion = useReducedMotion();
  const labelId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pointerStartX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== "undefined" && document.visibilityState === "hidden"
  );
  const paused = userPaused || hoverPaused || pageHidden || Boolean(reducedMotion);

  const goTo = useCallback((next: number) => {
    const count = slides.length;
    setIndex(((next % count) + count) % count);
  }, [slides.length]);
  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);
  const goPrev = useCallback(() => goTo(index - 1), [goTo, index]);
  const onAutoAdvance = useEffectEvent(() => {
    goNext();
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const track = viewport.firstElementChild as HTMLElement | null;
    if (!track) return;

    const sync = (behavior: ScrollBehavior) => {
      const slide = track.children[index] as HTMLElement | undefined;
      if (slide) viewport.style.height = `${slide.offsetHeight}px`;
      viewport.scrollTo({ left: index * viewport.clientWidth, behavior });
    };

    sync(reducedMotion ? "auto" : "smooth");
    const onResize = () => sync("auto");
    const onLoad = () => sync("auto");
    const images = track.querySelectorAll("img");
    images.forEach((img) => img.addEventListener("load", onLoad));
    window.addEventListener("resize", onResize);
    return () => {
      images.forEach((img) => img.removeEventListener("load", onLoad));
      window.removeEventListener("resize", onResize);
    };
  }, [index, reducedMotion]);

  useEffect(() => {
    const onChange = () => setPageHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(onAutoAdvance, HERO_SECTION_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [paused, index]);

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

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative overflow-hidden bg-brand pt-16"
      aria-label="Hero banner"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={(event) => {
        if (!sectionRef.current?.contains(event.relatedTarget as Node | null)) {
          setHoverPaused(false);
        }
      }}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-labelledby={labelId}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="slider-section relative outline-none"
      >
        <p id={labelId} className="sr-only">
          Background and headline slides
        </p>

        <div ref={viewportRef} className="overflow-hidden">
          <div className="flex w-full items-start">
            {slides.map((slide, slideIndex) => (
              <HeroSlide
                key={slide.id}
                data={data}
                stats={stats}
                active={slideIndex === index}
                backgroundSrc={slide.src}
                mobileSrc={slide.mobileSrc}
                tabletSrc={slide.tabletSrc}
                hideCopy={slide.hideCopy}
                text={slide.text}
                hideTextOnMobile={slide.hideTextOnMobile}
                priority={slideIndex === 1}
              />
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 sm:bottom-6">
          <div className="pointer-events-auto mx-auto hidden w-full max-w-7xl items-center justify-start gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium tabular-nums text-white/70" aria-hidden>
                {index + 1} / {slides.length}
              </p>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Background slides">
                {slides.map((slide, slideIndex) => {
                  const isActive = slideIndex === index;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Go to background slide ${slideIndex + 1}`}
                      onClick={() => goTo(slideIndex)}
                      className={cn(
                        "h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                        isActive ? "w-7 bg-brand-accent" : "w-2.5 bg-white/40 hover:bg-white/65"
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
                aria-label="Previous background slide"
                className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:size-9"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setUserPaused((value) => !value)}
                aria-label={userPaused ? "Play background slides" : "Pause background slides"}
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
                aria-label="Next background slide"
                className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:size-9"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            Background slide {index + 1} of {slides.length}
          </p>
        </div>
      </div>

      {slides[index]?.hideCopy ? null : (
      <div className="pointer-events-none relative z-30 mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:absolute lg:inset-y-0 lg:right-0 lg:left-0 lg:flex lg:items-center lg:px-8 lg:pb-0">
        <div className="pointer-events-auto lg:ml-auto lg:w-[calc(50%-2rem)]">
          <HeroPromoCarousel
            campaigns={campaigns}
            prioritizeFirstPhoto={!data.backgroundImage?.trim() && campaigns.length > 0}
          />
        </div>
      </div>
      )}
    </section>
  );
}
