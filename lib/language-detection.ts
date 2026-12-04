import type { Language } from './translations';

/** 저장·전달된 값이 지원하는 언어 코드인지 확인합니다. */
export function isLanguage(value: string | null | undefined): value is Language {
  return value === 'ko' || value === 'en';
}

/**
 * 검색엔진·광고 심사·미리보기 크롤러 판별.
 *
 * 크롤러는 대부분 해외(미국) IP에서 접속합니다. 국가만 보고 영어를 내보내면
 * `<title>`·`meta` 는 한국어인데 본문만 영어로 나가 한/영이 어긋나고,
 * 검색 색인과 애드센스 심사가 엉뚱한 언어의 얇은 페이지를 보게 됩니다.
 * 그래서 크롤러에게는 사이트 주 언어(한국어)를 일관되게 보여 줍니다.
 *
 * 주의: `Mediapartners-Google`(애드센스 심사), `APIs-Google`, `Google-Read-Aloud`,
 * `Google Favicon`, `Lighthouse` 처럼 UA에 `bot` 이 들어가지 않는 구글 계열이
 * 있어서 이름을 직접 나열합니다.
 */
const CRAWLER_UA = new RegExp(
  [
    // 이름에 bot/spider 가 없는 구글 계열
    'Mediapartners-Google',
    'AdsBot-Google',
    'Google-InspectionTool',
    'Google-Read-Aloud',
    'Google Favicon',
    'GoogleOther',
    'Google-Site-Verification',
    'APIs-Google',
    'FeedFetcher-Google',
    'Storebot-Google',
    'Lighthouse',
    'PageSpeed Insights',
    // 검색·AI·미리보기 크롤러
    'Googlebot',
    'Googlebot-Image',
    'bingbot',
    'BingPreview',
    'DuckDuckBot',
    'Applebot',
    'Yeti',
    'NaverBot',
    'Daum',
    'Yandex',
    'Baiduspider',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'anthropic-ai',
    'PerplexityBot',
    'CCBot',
    'facebookexternalhit',
    'Twitterbot',
    'LinkedInBot',
    'Pinterest',
    'Slackbot',
    'TelegramBot',
    'Discordbot',
    'AhrefsBot',
    'SemrushBot',
    'MJ12bot',
    'archive.org_bot',
    // 일반 패턴
    'bot',
    'crawler',
    'spider',
    'crawling',
    'slurp',
  ].join('|'),
  'i'
);

export function isCrawler(userAgent: string | null | undefined): boolean {
  return !!userAgent && CRAWLER_UA.test(userAgent);
}

/** Vercel `x-vercel-ip-country` 값으로 언어를 정합니다. */
export function languageFromCountry(
  country: string | null | undefined
): Language | null {
  const code = country?.trim().toUpperCase();
  if (!code) return null;
  // 비어 있지 않은 국가 코드가 있으면 KR 이면 한국어, 그 외는 영어.
  return code === 'KR' ? 'ko' : 'en';
}

/**
 * 서버(SSR)에서 첫 화면 언어를 결정합니다.
 * 1) 사용자가 직접 고른 언어(쿠키)  2) 크롤러 → 한국어
 * 3) 접속 국가 → KR: ko, 그 외: en   4) 판단 불가 → null (클라이언트가 navigator.language 로 결정)
 */
export function resolveServerLanguage({
  savedLanguage,
  country,
  userAgent,
}: {
  savedLanguage?: string | null;
  country?: string | null;
  userAgent?: string | null;
}): Language | null {
  if (isLanguage(savedLanguage)) return savedLanguage;
  if (isCrawler(userAgent)) return 'ko';
  return languageFromCountry(country);
}

/** 쿠키가 없을 때 브라우저 언어로 결정합니다 (로컬 개발 등). */
export function languageFromNavigator(
  navigatorLanguage: string | null | undefined
): Language {
  return navigatorLanguage?.toLowerCase().startsWith('ko') ? 'ko' : 'en';
}
