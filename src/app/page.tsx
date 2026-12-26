import { HeroSection } from "@/components/home/hero-section";
import { HomePosterPopup } from "@/components/home/home-poster-popup";
import { TrustedPartnersSection } from "@/components/home/trusted-partners";
import { FeaturedCoursesSection } from "@/components/home/featured-courses";
import { PlacementHighlightsSection } from "@/components/home/placement-highlights";
import { ScholarshipHighlightSection } from "@/components/home/scholarship-highlight";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { WhoCanJoinSection } from "@/components/home/who-can-join-section";
import { BenefitsSection } from "@/components/home/benefits-section";
import { IndustrialTrainingPreview } from "@/components/home/industrial-training-preview";
import { PageCta } from "@/components/common/page-cta";
import { PageTransition } from "@/animations/page-transition";
import { getActiveIndustryPartners } from "@/services/industry-partners.service";
import { getFeaturedCourses } from "@/services/courses.service";
import { getFeaturedPlacements } from "@/services/placements.service";
import { getActiveTestimonials } from "@/services/testimonials.service";
import {
  getWhoCanJoinSection,
  getFooterCtaSection,
  getBenefitsSection,
  getHeroBannerSection,
  getActiveHomeSliders,
  getActiveHomePoster,
} from "@/services/homepage.service";
import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/data/page-seo";

export const metadata: Metadata = createPageMetadata({
  title: PAGE_SEO.home.title,
  description: PAGE_SEO.home.description,
  path: "/",
  absoluteTitle: true,
});

/** Homepage ISR — extend Promise.all below as more sections go dynamic. */
export const revalidate = 60;

export default async function HomePage() {
  const [
    partners,
    featuredCourses,
    featuredPlacements,
    testimonials,
    whoCanJoin,
    footerCta,
    benefits,
    heroBanner,
    homeSliders,
    homePoster,
  ] = await Promise.all([
    getActiveIndustryPartners(),
    getFeaturedCourses(3),
    getFeaturedPlacements(3),
    getActiveTestimonials(20),
    getWhoCanJoinSection(),
    getFooterCtaSection(),
    getBenefitsSection(),
    getHeroBannerSection(),
    getActiveHomeSliders(),
    getActiveHomePoster(),
  ]);

  return (
    <PageTransition>
      {homePoster ? <HomePosterPopup poster={homePoster} /> : null}
      <HeroSection
        banner={heroBanner.primary}
        campaigns={heroBanner.campaigns}
        slides={homeSliders}
      />
      <TrustedPartnersSection partners={partners} />
      <FeaturedCoursesSection courses={featuredCourses} />
      <PlacementHighlightsSection stories={featuredPlacements} />
      <ScholarshipHighlightSection />
      <TestimonialsSection testimonials={testimonials} />
      {whoCanJoin && <WhoCanJoinSection section={whoCanJoin} />}
      <BenefitsSection section={benefits} />
      <IndustrialTrainingPreview />
      {footerCta ? (
        <PageCta
          title={footerCta.title}
          description={footerCta.description}
          primaryLabel={footerCta.button1Text}
          primaryHref={footerCta.button1Url}
          secondaryLabel={footerCta.button2Text}
          secondaryHref={footerCta.button2Url}
        />
      ) : (
        <PageCta />
      )}
    </PageTransition>
  );
}
