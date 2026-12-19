import {
  ILGAN_2027,
  ILGAN_2027_SERIES,
  ilganHref,
  ilganNeighbors,
  type IlganGuide,
} from "@/lib/ilgan-2027";

/**
 * 2027 정미년 일간별 운세 글의 공통 본문.
 *
 * 열 편이 같은 뼈대(위치 안내 → 관계 요약 → 본문 → 확인할 세 가지 → 정리 →
 * 이전·다음 글 → 계산 링크)를 쓰되, 안에 들어가는 해석은 일간마다 완전히
 * 다릅니다. 기존 /guide 글과 같은 카드·제목·링크 스타일을 유지합니다.
 */
export default function Ilgan2027Article({ guide }: { guide: IlganGuide }) {
  const { prev, next } = ilganNeighbors(guide.slug);

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-5 sm:py-10">
      <nav aria-label="위치" className="mb-6 text-xs text-slate-400">
        <a href="/" className="hover:text-purple-600">
          홈
        </a>{" "}
        <span aria-hidden="true">/</span>{" "}
        <a href="/guide" className="hover:text-purple-600">
          가이드
        </a>{" "}
        <span aria-hidden="true">/</span>{" "}
        <a href="/guide/jeongmi-2027" className="hover:text-purple-600">
          2027 정미년
        </a>{" "}
        <span aria-hidden="true">/</span>{" "}
        <span className="text-slate-600">{guide.ilgan} 일간</span>
      </nav>

      <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 md:p-9 overflow-x-hidden">
        <p className="text-xs font-semibold tracking-wide text-purple-600">
          2027 정미년 일간별 운세
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 leading-tight text-balance sm:text-3xl">
          {guide.ilgan}({guide.hanja}) 일간의 2027년 정미년
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          2026년 12월 5일 · 읽는 시간 약 {guide.readMinutes}분
        </p>

        <p className="mt-6 text-[15px] leading-relaxed text-slate-700 sm:text-base sm:leading-8">{guide.lead}</p>

        <section className="mt-7 rounded-2xl border border-purple-100 bg-purple-50/60 p-4 sm:p-5">
          <h2 className="text-sm font-bold text-purple-800">
            {guide.ilgan}과 정미년의 관계 한눈에 보기
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            {guide.facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                <dt className="shrink-0 font-semibold text-slate-700 sm:w-40">
                  {fact.label}
                </dt>
                <dd className="leading-7 text-slate-600">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-slate-700 sm:text-base sm:leading-8">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-2 first:mt-0">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-4 space-y-3">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet.label}
                      className="rounded-xl border border-slate-200 p-3.5 sm:p-4"
                    >
                      <p className="text-sm font-bold text-slate-900">
                        {bullet.label}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:leading-7">
                        {bullet.value}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <h2 className="mb-1 text-lg font-bold text-slate-900">
              내 명식에서 확인할 세 가지
            </h2>
            <ul className="mt-2 space-y-3">
              {guide.checklist.map((item) => (
                <li key={item} className="flex gap-2 text-[15px] leading-7">
                  <span aria-hidden="true" className="mt-0.5 text-amber-600">
                    &#x2022;
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">정리</h2>
            <p>{guide.closing}</p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6 text-sm">
          <a
            href={ilganHref(prev)}
            className="rounded-full bg-slate-100 px-4 py-2 font-medium text-slate-700 hover:bg-slate-200 transition-colors"
          >
            ← {prev.ilgan} 일간
          </a>
          <a
            href={ilganHref(next)}
            className="rounded-full bg-slate-100 px-4 py-2 font-medium text-slate-700 hover:bg-slate-200 transition-colors"
          >
            {next.ilgan} 일간 →
          </a>
          <a
            href="/guide/jeongmi-2027"
            className="rounded-full bg-slate-100 px-4 py-2 font-medium text-slate-700 hover:bg-slate-200 transition-colors"
          >
            2027년 정미년 해설
          </a>
          <a
            href="/guide/ten-gods"
            className="rounded-full bg-slate-100 px-4 py-2 font-medium text-slate-700 hover:bg-slate-200 transition-colors"
          >
            십성 기초
          </a>
        </div>
      </article>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">
          {ILGAN_2027_SERIES.title} 열 편
        </h2>
        <p className="mt-1 text-sm text-slate-500">{ILGAN_2027_SERIES.caption}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {ILGAN_2027.map((item) => (
            <a
              key={item.slug}
              href={ilganHref(item)}
              aria-current={item.slug === guide.slug ? "page" : undefined}
              className={
                item.slug === guide.slug
                  ? "rounded-full bg-purple-600 px-3.5 py-1.5 font-semibold text-white"
                  : "rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-medium text-slate-600 hover:border-purple-200 hover:text-purple-700 transition-colors"
              }
            >
              <span aria-hidden="true" className="mr-1">
                {item.icon}
              </span>
              {item.ilgan}
            </a>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 p-5 text-center text-white sm:p-7">
        <h2 className="text-xl font-bold">내 사주로 정미년 확인하기</h2>
        <p className="mt-2 text-sm text-purple-50">
          생년월일시를 입력하면 일간과 오행 분포를 반영한 2027년 정미년 풀이를 무료로 볼 수
          있습니다.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href="/fortune"
            className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-purple-700 hover:bg-purple-50 transition-colors"
          >
            2027 사주 풀이 보기
          </a>
          <a
            href="/guide"
            className="rounded-full border border-white/70 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            가이드 전체 보기
          </a>
        </div>
      </section>
    </main>
  );
}
