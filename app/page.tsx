'use client';

import { useLanguage } from '@/lib/LanguageContext';
import LanguageToggle from './components/LanguageToggle';
import HomeGuideList from './components/HomeGuideList';
import KakaoAdFit from './components/KakaoAdFit';
import CoupangPartnersBanner from './components/CoupangPartnersBanner';

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center p-2 sm:p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl sm:rounded-3xl shadow-2xl px-4 py-6 sm:p-8 md:p-12 overflow-x-hidden">
        <LanguageToggle className="mb-2 sm:mb-0" />
        <div className="text-center">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-3 sm:mb-4 leading-tight tracking-tight text-balance">
            {t.home.title}
          </h1>
          <p className="text-base sm:text-xl leading-relaxed text-gray-600 mb-6 sm:mb-8 text-balance">
            {t.home.subtitle}
          </p>

          <div className="bg-gradient-to-r from-purple-100 to-indigo-100 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8">
            <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
              {t.home.description}
            </p>
          </div>

          {/* What is Saju section */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 text-left">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 text-center text-balance leading-tight">{t.home.sajuIntro.title}</h2>
            <p className="text-[15px] sm:text-base text-gray-700 leading-relaxed mb-4">{t.home.sajuIntro.description}</p>
            <div className="space-y-2">
              {t.home.sajuIntro.pillars.map((pillar: string, i: number) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold mt-0.5">&#x2022;</span>
                  <span className="text-[15px] sm:text-base text-gray-700 leading-relaxed">{pillar}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 text-left">
            <div className="flex items-start gap-3">
              <span className="text-2xl">💰</span>
              <div>
                <h3 className="font-semibold text-gray-800">{t.home.wealth.title}</h3>
                <p className="text-[15px] sm:text-base text-gray-600 leading-relaxed">{t.home.wealth.desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">🏆</span>
              <div>
                <h3 className="font-semibold text-gray-800">{t.home.career.title}</h3>
                <p className="text-[15px] sm:text-base text-gray-600 leading-relaxed">{t.home.career.desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">💚</span>
              <div>
                <h3 className="font-semibold text-gray-800">{t.home.health.title}</h3>
                <p className="text-[15px] sm:text-base text-gray-600 leading-relaxed">{t.home.health.desc}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 sm:mt-10 p-4 sm:p-6 bg-gray-50 rounded-xl">
            <p className="text-sm text-gray-500 mb-3">
              {t.home.cta}
            </p>
            <a
              href="/fortune"
              className="inline-block w-full sm:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold px-6 sm:px-8 py-3 rounded-full hover:shadow-lg transition-all"
            >
              {t.home.button}
            </a>
          </div>

          {/* 광고: '운세 보러 가기' 버튼 바로 아래 — 쿠팡 파트너스 추천 상품 배너 */}
          <div className="mt-6 sm:mt-8 overflow-hidden">
            <CoupangPartnersBanner />
          </div>

{/* Ziwei section */}
          <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-gradient-to-r from-violet-50 to-indigo-50 border-2 border-violet-200 rounded-2xl">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-2xl sm:text-3xl">⭐</span>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 leading-tight text-balance">{t.home.ziwei.title}</h2>
            </div>
            <p className="text-[15px] sm:text-base text-center text-gray-700 leading-relaxed mb-4">{t.home.ziwei.desc}</p>
            <div className="flex justify-center">
              <a
                href="/ziwei"
                className="inline-block w-full sm:w-auto bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-semibold px-6 sm:px-8 py-3 rounded-full hover:shadow-lg transition-all"
              >
                {t.home.ziwei.button}
              </a>
            </div>
          </div>

          {/* Guide section */}
          <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-2xl sm:text-3xl">📚</span>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 leading-tight text-balance">{t.home.guide.title}</h2>
            </div>
            <p className="text-[15px] sm:text-base text-center text-gray-700 leading-relaxed mb-4">{t.home.guide.desc}</p>
            <HomeGuideList />
            <div className="mt-6 flex justify-center">
              <a
                href="/guide"
                className="inline-block w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold px-6 sm:px-8 py-3 rounded-full hover:shadow-lg transition-all"
              >
                {t.home.guide.button}
              </a>
            </div>
          </div>

          {/* 광고: 카카오 애드핏 (쿠팡 파트너스 배너는 상단 '운세 보러 가기' 버튼 바로 아래에 배치) */}
          <div className="mt-6 sm:mt-8 overflow-hidden">
            <KakaoAdFit />
          </div>

          {/* Footer Links */}
          <div className="mt-6 sm:mt-8 pt-6 border-t border-gray-200 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-gray-400">
            <a href="/guide" className="hover:text-purple-600 transition-colors">{t.footer.guide}</a>
            <span>|</span>
            <a href="/about" className="hover:text-purple-600 transition-colors">{t.footer.about}</a>
            <span>|</span>
            <a href="/privacy" className="hover:text-purple-600 transition-colors">{t.footer.privacy}</a>
            <span>|</span>
            <a href="/terms" className="hover:text-purple-600 transition-colors">{t.footer.terms}</a>
          </div>

          <p className="mt-3 text-[11px] text-gray-400">
            {t.footer.contactBefore}
            <a href="mailto:person.bk.scholarship@gmail.com" className="underline hover:text-purple-600 transition-colors">
              person.bk.scholarship@gmail.com
            </a>
          </p>

          {/* Open source credit */}
          <p className="mt-3 text-[11px] text-gray-400">
            {t.footer.creditBefore}
            <a
              href="https://github.com/rath/orrery"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-purple-600 transition-colors"
            >
              @orrery/core
            </a>
            {t.footer.creditAfter}
          </p>
        </div>
      </div>
    </div>
  );
}
