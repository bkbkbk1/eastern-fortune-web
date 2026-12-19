'use client';

import { useLanguage } from '@/lib/LanguageContext';
import {
  FORTUNE_INFO,
  GUIDE_ARTICLES,
  ZIWEI_INFO,
  type PageInfo,
} from '@/lib/site-content';
import { ILGAN_2027, ilganHref } from '@/lib/ilgan-2027';

/**
 * 계산 페이지(/fortune, /ziwei) 입력 폼 아래에 붙는 해설 블록.
 *
 * 폼·API·결제 흐름과는 완전히 분리되어 있어, 방문자가 계산을 하지 않고
 * 페이지에 들어오기만 해도 읽을 거리(계산 원리·입력 요령·2027 정미년
 * 포인트·FAQ·관련 가이드)가 남습니다. 화면 언어에 맞춰 ko/en 이 통째로
 * 바뀌고, FAQ 는 구조화 데이터(FAQPage)로도 함께 내보냅니다.
 */
export default function PageInfoSections({
  variant,
}: {
  variant: 'fortune' | 'ziwei';
}) {
  const { language } = useLanguage();
  const info: PageInfo = variant === 'fortune' ? FORTUNE_INFO[language] : ZIWEI_INFO[language];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: language === 'ko' ? 'ko-KR' : 'en',
    mainEntity: info.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  const related = info.relatedHrefs
    .map((href) => GUIDE_ARTICLES.find((article) => article.href === href))
    .filter((article): article is (typeof GUIDE_ARTICLES)[number] => Boolean(article));

  return (
    <section aria-labelledby={`${variant}-info-title`} className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="rounded-3xl bg-white p-4 shadow-2xl sm:p-7 md:p-10 overflow-x-hidden">
        <p className="text-xs font-semibold tracking-wide text-purple-600">
          {info.kicker}
        </p>
        <h2
          id={`${variant}-info-title`}
          className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-gray-900 md:text-3xl leading-tight text-balance"
        >
          {info.title}
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-gray-700 sm:text-base sm:leading-8">{info.lead}</p>

        {info.sections.map((section) => (
          <div key={section.heading} className="mt-9">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 md:text-xl">
              {section.heading}
            </h3>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="mt-3 text-[15px] leading-relaxed text-gray-700 sm:text-base sm:leading-8">
                {paragraph}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-4 space-y-2.5">
                {section.bullets.map((bullet) => (
                  <li
                    key={bullet.label}
                    className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3 sm:p-3.5 text-[15px] leading-relaxed text-gray-700 sm:leading-7"
                  >
                    <span aria-hidden="true" className="mt-1 text-purple-500">
                      &#x2022;
                    </span>
                    <span>
                      <strong className="text-gray-900">{bullet.label}</strong>
                      {' — '}
                      {bullet.text}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        <div className="mt-10 rounded-2xl border border-purple-100 bg-purple-50/70 p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 md:text-xl">{info.faqTitle}</h3>
          <dl className="mt-4 space-y-4">
            {info.faq.map((item) => (
              <div key={item.q}>
                <dt className="text-[15px] font-semibold text-gray-900">Q. {item.q}</dt>
                <dd className="mt-1 text-[15px] leading-relaxed text-gray-700 sm:text-base sm:leading-8">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>

        {related.length > 0 && (
          <div className="mt-9">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 md:text-xl">{info.relatedTitle}</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((article) => (
                <a
                  key={article.href}
                  href={article.href}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 transition-shadow hover:border-purple-300 hover:shadow-md"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-purple-700">
                    <span aria-hidden="true" className="text-base">
                      {article.icon}
                    </span>
                    <span>{article.tag[language]}</span>
                  </div>
                  <p className="mt-1.5 text-[15px] font-semibold text-gray-900">
                    {article.title[language]}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-gray-600">
                    {article.summary[language]}
                  </p>
                </a>
              ))}
            </div>
            <p className="mt-4 text-sm">
              <a
                href="/guide"
                className="font-semibold text-purple-700 underline underline-offset-2 hover:text-purple-900"
              >
                {language === 'ko'
                  ? '가이드 열아홉 편 전체 보기 →'
                  : 'See all nineteen guides →'}
              </a>
            </p>
          </div>
        )}

        {variant === 'fortune' && (
          <div className="mt-9">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 md:text-xl">
              {language === 'ko'
                ? '2027 정미년, 일간별 운세 10편'
                : '2027 by day master (10 guides)'}
            </h3>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              {language === 'ko'
                ? '내 일간과 정화·미토가 만드는 십신 관계를 갈래별로 정리한 글입니다. 결과 화면에서 일간을 확인한 뒤 해당 편을 읽어 보세요.'
                : 'Each guide reads the 2027 Fire Sheep year through one day master and its Ten Gods relation to the Fire stem and Earth branch.'}
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {ILGAN_2027.map((guide) => (
                <a
                  key={guide.slug}
                  href={ilganHref(guide)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 transition-shadow hover:border-purple-300 hover:shadow-md"
                >
                  <span aria-hidden="true" className="text-base">
                    {guide.icon}
                  </span>
                  <span className="text-[15px] font-semibold text-gray-900">
                    {guide.ilgan}({guide.hanja})
                  </span>
                  <span className="ml-auto text-xs text-slate-400">
                    {language === 'ko' ? guide.stemRelation : guide.hanja}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        <p className="mt-8 border-t border-gray-100 pt-5 text-xs leading-6 text-gray-500">
          {info.disclaimer}
        </p>
      </div>
    </section>
  );
}
