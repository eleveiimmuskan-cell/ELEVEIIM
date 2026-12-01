import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, faqSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/common/json-ld";
import { PageTransition } from "@/animations/page-transition";
import {
  FreeAiFoundationFaqSection,
  FreeAiFoundationFinalCta,
  FreeAiFoundationHero,
  FreeAiFoundationLearnSection,
  FreeAiFoundationStatsBar,
  FreeAiFoundationStickyRegister,
  FreeAiFoundationWhoSection,
} from "@/components/free-ai-foundation-course";
import {
  FREE_AI_FOUNDATION_FAQS,
  FREE_AI_FOUNDATION_META,
  FREE_AI_FOUNDATION_PATH,
  FREE_AI_FOUNDATION_TITLE,
} from "@/data/free-ai-foundation-course";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const courseImage = `${SITE_URL}/images/free-ai-foundation-course-og.jpg`;

export const metadata: Metadata = {
  ...createPageMetadata({
    title: FREE_AI_FOUNDATION_META.title,
    description: FREE_AI_FOUNDATION_META.description,
    path: FREE_AI_FOUNDATION_META.path,
    keywords: [...FREE_AI_FOUNDATION_META.keywords],
  }),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}${FREE_AI_FOUNDATION_PATH}`,
    siteName: SITE_NAME,
    title: FREE_AI_FOUNDATION_TITLE,
    description: FREE_AI_FOUNDATION_META.description,
    images: [
      {
        url: courseImage,
        width: 1200,
        height: 630,
        alt: FREE_AI_FOUNDATION_TITLE,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: FREE_AI_FOUNDATION_TITLE,
    description: FREE_AI_FOUNDATION_META.description,
    images: [courseImage],
  },
};

export default function FreeAiFoundationCoursePage() {
  return (
    <PageTransition>
      <JsonLd
        data={[
          breadcrumbSchema([
            { label: "Home", href: "/" },
            { label: "Free AI Foundation Course" },
          ]),
          faqSchema(FREE_AI_FOUNDATION_FAQS),
          {
            "@context": "https://schema.org",
            "@type": "Course",
            name: FREE_AI_FOUNDATION_META.title,
            description: FREE_AI_FOUNDATION_META.description,
            url: `${SITE_URL}${FREE_AI_FOUNDATION_PATH}`,
            provider: {
              "@type": "Organization",
              name: SITE_NAME,
              sameAs: SITE_URL,
            },
            offers: {
              "@type": "Offer",
              price: "299",
              priceCurrency: "INR",
              description:
                "One-time registration fee. The course itself is free, with no hidden charges.",
            },
            educationalCredentialAwarded: "Certificate of Completion",
          },
        ]}
      />

      <FreeAiFoundationHero />
      <FreeAiFoundationStatsBar />
      <FreeAiFoundationLearnSection />
      <FreeAiFoundationWhoSection />
      <FreeAiFoundationFaqSection />
      <FreeAiFoundationFinalCta />
      <FreeAiFoundationStickyRegister />
    </PageTransition>
  );
}
