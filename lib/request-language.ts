import { cookies, headers } from 'next/headers';
import { resolveServerLanguage } from './language-detection';
import type { Language } from './translations';

/**
 * 요청의 언어를 서버에서 확정합니다. 화면 본문(LanguageProvider)과
 * `<title>`·`meta description` 이 같은 언어로 나가도록 메타데이터에서도
 * 같은 함수를 씁니다.
 *
 * 우선순위는 화면과 동일합니다.
 *   1) 사용자가 고른 언어 쿠키  2) 검색·광고 크롤러 → 한국어
 *   3) 접속 국가(KR → ko, 그 외 → en)
 * 어느 것도 없으면(로컬 개발 등) 사이트 주 언어인 한국어를 씁니다.
 */
export async function getRequestLanguage(): Promise<Language> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);

  return (
    resolveServerLanguage({
      savedLanguage: cookieStore.get('language')?.value,
      country: headerStore.get('x-vercel-ip-country'),
      userAgent: headerStore.get('user-agent'),
    }) ?? 'ko'
  );
}
