import type { Metadata } from "next";
import { getRequestLanguage } from "@/lib/request-language";
import { adsenseMetaValue } from "@/lib/adsense";

const SITE_URL = "https://sajuopen.com";

const META = {
  ko: {
    title: "2027년 정미년 운세 | 사주·자미두수 무료 풀이",
    description:
      "생년월일시와 성별을 입력하면 2027년 정미년 사주팔자와 열세 가지 항목의 상세 풀이를 무료로 볼 수 있습니다. 계산 원리, 태어난 시간·음력 입력 요령, 정미년 핵심 포인트와 자주 묻는 질문도 함께 정리했습니다.",
    ogDescription:
      "AI가 풀어주는 2027년 정미년 사주 풀이. 재물운·직업운·건강운·애정운 열세 항목을 무료로 확인하세요.",
    keywords: [
      "2027년 운세",
      "정미년 운세",
      "무료 사주",
      "사주풀이",
      "사주 계산 원리",
      "태어난 시간 모를 때",
      "양력 음력 사주",
      "재물운",
      "직업운",
      "이직운",
    ],
    locale: "ko_KR",
  },
  en: {
    title: "2027 Fire Sheep Fortune Reading | Free Saju Calculator",
    description:
      "Enter your birth date, time, and gender to read your 2027 four pillars and thirteen detailed fortune sections for free. Includes how the calculation works, birth-time and calendar tips, and the key points of the 2027 Fire Sheep year.",
    ogDescription:
      "A free 2027 Saju reading in thirteen sections, with the calculation explained.",
    keywords: [
      "2027 fortune",
      "Fire Sheep year",
      "free saju",
      "four pillars of destiny",
      "saju calculator",
      "birth time",
      "solar lunar calendar",
    ],
    locale: "en_US",
  },
} as const;

/**
 * 페이지 언어와 `<title>`·`meta` 를 일치시킵니다.
 * 화면 본문은 LanguageProvider 가 결정하고, 여기서는 같은 기준
 * (쿠키 → 크롤러는 한국어 → 접속 국가)으로 메타데이터를 고릅니다.
 */
export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const meta = META[language];

  return {
    title: meta.title,
    description: meta.description,
    keywords: [...meta.keywords],
    alternates: {
      canonical: `${SITE_URL}/fortune`,
    },
    openGraph: {
      title: meta.title,
      description: meta.ogDescription,
      url: `${SITE_URL}/fortune`,
      siteName: "sajuopen.com",
      images: [`${SITE_URL}/og-welcome.png`],
      locale: meta.locale,
      type: "website",
    },
    other: {
      ...(adsenseMetaValue() ? { "google-adsense-account": adsenseMetaValue()! } : {}),
      "fc:miniapp": JSON.stringify({
        version: "1",
        imageUrl: `${SITE_URL}/og-welcome.png`,
        button: {
          title: language === "ko" ? "운세 보기" : "See my reading",
          action: {
            type: "launch_miniapp",
          },
        },
      }),
    },
  };
}

export default function FortuneLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
