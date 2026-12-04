import type { Metadata } from "next";
import { getRequestLanguage } from "@/lib/request-language";
import { adsenseMetaValue } from "@/lib/adsense";

const SITE_URL = "https://sajuopen.com";

const META = {
  ko: {
    title: "2027 자미두수 명반 무료 풀이 | sajuopen.com",
    description:
      "생년월일시를 입력하면 12궁 명반과 대한(大限)·유년 운세, AI 상세 해석까지 무료로 확인할 수 있습니다. 명반 계산 원리, 시각·윤달 입력 요령, 2027 정미년 유년에서 볼 지점과 자주 묻는 질문도 함께 정리했습니다.",
    ogTitle: "2027 자미두수 명반 무료 풀이",
    ogDescription:
      "12궁 명반과 대한·유년 운세, AI 상세 해석을 무료로 확인하세요.",
    keywords: [
      "자미두수",
      "자미두수 명반",
      "무료 자미두수",
      "12궁",
      "14주성",
      "대한 유년",
      "2027 정미년 자미두수",
    ],
    locale: "ko_KR",
  },
  en: {
    title: "Free Zi Wei Dou Shu Chart | 2027 Twelve Palaces Reading",
    description:
      "Enter your birth date and time to see a free Zi Wei Dou Shu chart with its twelve palaces, ten-year and yearly periods, and an AI reading. Includes how the chart is built, birth-hour and leap-month tips, and what to check in the 2027 yearly period.",
    ogTitle: "Free Zi Wei Dou Shu Chart for 2027",
    ogDescription:
      "Twelve palaces, major and yearly periods, and an AI reading — free.",
    keywords: [
      "zi wei dou shu",
      "purple star astrology",
      "free zi wei chart",
      "twelve palaces",
      "fourteen main stars",
      "2027 fortune",
    ],
    locale: "en_US",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const meta = META[language];

  return {
    title: meta.title,
    description: meta.description,
    keywords: [...meta.keywords],
    alternates: {
      canonical: `${SITE_URL}/ziwei`,
    },
    openGraph: {
      title: meta.ogTitle,
      description: meta.ogDescription,
      url: `${SITE_URL}/ziwei`,
      siteName: "sajuopen.com",
      images: [`${SITE_URL}/og-welcome.png`],
      locale: meta.locale,
      type: "website",
    },
    ...(adsenseMetaValue()
      ? { other: { "google-adsense-account": adsenseMetaValue()! } }
      : {}),
  };
}

export default function ZiweiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
