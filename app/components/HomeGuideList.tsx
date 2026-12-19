'use client';

import { useLanguage } from '@/lib/LanguageContext';
import { GUIDE_ARTICLES } from '@/lib/site-content';

/**
 * 메인 페이지의 가이드 섹션에 붙는 아홉 편 목록.
 * 제목·한 줄 요약·개별 링크를 그대로 노출해, 메인에서 /guide 를 거치지
 * 않고도 각 글로 바로 들어갈 수 있게 합니다(내부 링크·콘텐츠 밀도 보강).
 */
export default function HomeGuideList() {
  const { language } = useLanguage();

  return (
    <div className="mt-6 grid gap-3 text-left">
      {GUIDE_ARTICLES.map((article) => (
        <a
          key={article.href}
          href={article.href}
          className="block rounded-xl border border-emerald-200 bg-white p-3.5 sm:p-4 transition-shadow hover:border-emerald-400 hover:shadow-md"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <span aria-hidden="true" className="text-base">
              {article.icon}
            </span>
            <span>{article.tag[language]}</span>
          </div>
          <p className="mt-1 text-[15px] sm:text-base font-semibold leading-snug text-gray-900">
            {article.title[language]}
          </p>
          <p className="mt-1 text-sm sm:text-[15px] leading-relaxed text-gray-600">{article.summary[language]}</p>
        </a>
      ))}
    </div>
  );
}
