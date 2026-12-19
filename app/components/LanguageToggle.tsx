'use client';

import { useLanguage } from '@/lib/LanguageContext';

/**
 * 한국어/영어 전환 버튼.
 *
 * 예전에는 `fixed top-4 right-4 z-50` 플로팅 버튼이라 모바일에서 제목과
 * 가이드 섹션 제목을 가렸다. 이제는 페이지 카드 안의 일반 흐름(flow)에
 * 놓여(`flex justify-end` 행) 어떤 글자도 덮지 않는다.
 * 사용처: /, /fortune, /ziwei 메인 카드 최상단.
 */
export default function LanguageToggle({ className = '' }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  const nextLabel = language === 'ko' ? 'Switch to English' : '한국어로 전환';

  return (
    <div className={`flex justify-end ${className}`}>
      <button
        type="button"
        onClick={() => setLanguage(language === 'ko' ? 'en' : 'ko')}
        aria-label={nextLabel}
        className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:border-purple-400 hover:bg-purple-50"
      >
        {language === 'ko' ? '🇺🇸 EN' : '🇰🇷 KO'}
      </button>
    </div>
  );
}
