import type { Metadata } from "next";
import type { Language } from "@/lib/translations";
import type { IlganGuide } from "./types";
import { gapmok, eulmok, byeonghwa, jeonghwa } from "./data-mok";
import { muto, gito } from "./data-to";
import { gyeonggeum, singeum } from "./data-geum";
import { imsu, gyesu } from "./data-su";

export type { IlganGuide, IlganSection, IlganFact } from "./types";

const SITE_URL = "https://sajuopen.com";
const OG_IMAGE = "https://sajuopen.com/og-welcome.png";
const PUBLISHED = "2026-12-05";

/**
 * 「2027 정미년 10일간별 운세」 시리즈. /guide 목록, /fortune 하단 링크,
 * sitemap, 각 글의 관련 링크가 모두 이 배열 하나를 바라봅니다.
 * 순서는 오행의 상생 순서(목→화→토→금→수)를 따릅니다.
 */
export const ILGAN_2027: IlganGuide[] = [
  gapmok,
  eulmok,
  byeonghwa,
  jeonghwa,
  muto,
  gito,
  gyeonggeum,
  singeum,
  imsu,
  gyesu,
];

export const ILGAN_2027_SERIES = {
  key: "ilgan-2027",
  title: "2027 정미년 일간별 운세",
  caption:
    "내 사주 일간과 정화·미토가 만드는 관계를 열 가지로 나누어 읽습니다.",
  tag: { ko: "일간별 운세", en: "Day master" } as Record<Language, string>,
};

export function findIlganGuide(slug: string): IlganGuide | undefined {
  return ILGAN_2027.find((guide) => guide.slug === slug);
}

/** 페이지 파일에서 쓰는 조회. 슬러그가 틀리면 빌드 단계에서 바로 드러납니다. */
export function getIlganGuide(slug: string): IlganGuide {
  const guide = findIlganGuide(slug);
  if (!guide) {
    throw new Error(`Unknown ilgan guide slug: ${slug}`);
  }
  return guide;
}

export function ilganHref(guide: IlganGuide): string {
  return `/guide/${guide.slug}`;
}

/** 다음·이전 글. 시리즈 끝에서 처음으로 돌아갑니다. */
export function ilganNeighbors(slug: string): {
  prev: IlganGuide;
  next: IlganGuide;
} {
  const index = ILGAN_2027.findIndex((guide) => guide.slug === slug);
  const safeIndex = index < 0 ? 0 : index;
  return {
    prev: ILGAN_2027[(safeIndex - 1 + ILGAN_2027.length) % ILGAN_2027.length],
    next: ILGAN_2027[(safeIndex + 1) % ILGAN_2027.length],
  };
}

/** 기존 가이드 글과 같은 형태의 페이지 메타데이터. */
export function ilganMetadata(guide: IlganGuide): Metadata {
  const url = `${SITE_URL}${ilganHref(guide)}`;
  return {
    title: guide.metaTitle,
    description: guide.metaDescription,
    keywords: guide.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: guide.ogTitle,
      description: guide.ogDescription,
      url,
      siteName: "sajuopen.com",
      images: [OG_IMAGE],
      locale: "ko_KR",
      type: "article",
    },
  };
}

/** 각 글에 넣는 Article 구조화 데이터. */
export function ilganArticleJsonLd(guide: IlganGuide) {
  const url = `${SITE_URL}${ilganHref(guide)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${guide.ilgan}(${guide.hanja}) 일간의 2027년 정미년 운세`,
    description: guide.metaDescription,
    inLanguage: "ko-KR",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    articleSection: "2027 정미년 일간별 운세",
    keywords: guide.keywords.join(", "),
    author: { "@type": "Organization", name: "sajuopen.com" },
    publisher: {
      "@type": "Organization",
      name: "sajuopen.com",
      url: SITE_URL,
    },
    mainEntityOfPage: url,
  };
}
