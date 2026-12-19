import type { Metadata } from "next";
import { ILGAN_2027, ilganHref } from "@/lib/ilgan-2027";

export const metadata: Metadata = {
  title: "2027년 정미년(丁未年) 붉은 양의 해 | 사주로 보는 정화·미토의 기운",
  description:
    "2027년 정미년은 육십갑자 마흔 네 번째 해로, 천간 정화(丁火)와 지지 미토(未土)가 만난 붉은 양의 해입니다. 등불 같은 불과 늦여름의 마른 흙이 만드는 기운, 재물·직장·건강 흐름을 사주 논리로 읽는 법을 정리했습니다.",
  keywords: [
    "2027년 정미년",
    "정미년 의미",
    "붉은 양의 해",
    "정화 미토",
    "2027 사주",
    "2027 운세",
    "정미년 운세",
    "육십갑자",
  ],
  alternates: {
    canonical: "https://sajuopen.com/guide/jeongmi-2027",
  },
  openGraph: {
    title: "2027년 정미년, 붉은 양의 해 — 정화와 미토의 기운",
    description:
      "등불 같은 불과 늦여름의 마른 흙이 만난 2027년, 재물·직장·건강 흐름을 사주 논리로 읽는 법.",
    url: "https://sajuopen.com/guide/jeongmi-2027",
    siteName: "sajuopen.com",
    images: ["https://sajuopen.com/og-welcome.png"],
    locale: "ko_KR",
    type: "article",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "2027년 정미년, 붉은 양의 해 — 천간 정화와 지지 미토",
  description:
    "2027년 정미년의 의미와 정화·미토의 성질, 재물·직장·건강 흐름을 사주 이론으로 해설한 가이드.",
  inLanguage: "ko-KR",
  datePublished: "2026-11-24",
  dateModified: "2026-11-24",
  author: { "@type": "Organization", name: "sajuopen.com" },
  publisher: { "@type": "Organization", name: "sajuopen.com", url: "https://sajuopen.com" },
  mainEntityOfPage: "https://sajuopen.com/guide/jeongmi-2027",
};

export default function Jeongmi2027Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-5 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <nav aria-label="위치" className="mb-6 text-xs text-slate-400">
        <a href="/" className="hover:text-purple-600">
          홈
        </a>{" "}
        <span aria-hidden="true">/</span>{" "}
        <a href="/guide" className="hover:text-purple-600">
          가이드
        </a>{" "}
        <span aria-hidden="true">/</span>{" "}
        <span className="text-slate-600">2027년 정미년</span>
      </nav>

      <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 md:p-9 overflow-x-hidden">
        <p className="text-xs font-semibold tracking-wide text-purple-600">연운(年運) 해설</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 leading-tight text-balance sm:text-3xl">
          2027년 정미년, 붉은 양의 해
        </h1>
        <p className="mt-3 text-sm text-slate-400">2026년 11월 24일 · 읽는 시간 약 7분</p>

        <div className="mt-6 space-y-8 text-[15px] leading-relaxed text-slate-700 sm:text-base sm:leading-8">
          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">정미년은 어떤 해인가</h2>
            <p>
              2027년은 육십갑자의 마흔 네 번째 해, 정미년(丁未年)입니다. 천간의 정(丁)은 음의
              불, 지지의 미(未)는 양을 뜻하는 흙입니다. 불은 오행에서 붉은색에 짝지어지므로 이 해를
              예로부터 &lsquo;붉은 양의 해&rsquo;라고 불렀습니다. 바로 앞의 2026년이 하늘의
              태양에 비유되는 병오년이었다면, 2027년은 사람이 손에 들고 밝히는 등불의 해입니다.
              같은 불이라도 성질이 다릅니다. 크게 태워 사방을 밝히는 불이 아니라, 한곳을 오래
              비추며 온기를 남기는 불입니다. 정미년의 결을 한마디로 줄이면{" "}
              <strong>데우고, 쌓고, 마무리한다</strong>입니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">해가 바뀌는 기준은 입춘이다</h2>
            <p>
              사주에서 한 해의 경계는 1월 1일도, 설날도 아닙니다. 절기의 첫머리인 입춘(立春)입니다.
              2027년 입춘은 2월 4일 10시 46분이므로, 그 시각 이전에 태어난 사람은 아직 병오년의
              기운을 받고 있습니다. 음력 설날은 2월 7일이라 입춘보다 사흘 늦습니다. 그래서 2월 4일
              입춘부터 설날 전까지 태어난 아이는 사주로는 정미년 양띠, 일상의 관습으로는 말띠가
              되는 흔한 혼동 구간이 생깁니다. 운세를 볼 때 이 기준을 놓치면 년주가 통째로 어긋나
              해석이 엉뚱해집니다. 띠로 말하면 양띠의 해이고, 정미년은 60년마다 돌아오므로
              1907년·1967년·2027년·2087년이 같은 이름의 해입니다. 1967년생에게는 2027년이 환갑의
              해가 됩니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">천간 정화(丁火): 등불과 촛불</h2>
            <p>
              정화는 음양으로는 음화(陰火), 오행으로는 화(火)입니다. 비유하면 어둠 속의 등불,
              촛불, 별빛, 달빛입니다. 스스로 타오르기보다 주변을 비추고, 넓게 번지기보다 가까운
              곳을 오래 밝힙니다. 그래서 정화의 성질은 섬세함, 집중, 지속, 감성, 손끝의 기술로
              정리됩니다. 병화가 소문과 노출로 힘을 얻는다면, 정화는 정확함과 완성도로 신뢰를
              얻습니다. 조명·전자·정밀기기, 조리와 식음료, 디자인과 편집, 글과 음악처럼
              &lsquo;한 곳을 오래 다듬는&rsquo; 일이 이 기운과 잘 맞습니다. 반면 예민함, 걱정이
              많은 성향, 속으로 삭이는 완벽주의, 밤늦도록 잠들지 못하는 생활은 정화의 그림자입니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">지지 미토(未土): 늦여름의 마른 흙</h2>
            <p>
              미(未)는 열두 지지의 여덟 번째로, 음의 토입니다. 절기로는 소서(小暑)에서 입추(立秋)
              전까지, 음력 6월, 하루로는 오후 1시에서 3시, 방위로는 남서쪽에 자리합니다. 동물로는
              양입니다. 한여름의 열기가 아직 남아 있는 흙이어서 미토를 &lsquo;뜨겁고 마른
              흙&rsquo;(조토)이라고 부릅니다. 그 안에는 정(丁)·을(乙)·기(己) 세 천간이 숨어 있어,
              타는 불의 여기와 시든 풀의 기운을 품은 저장고이기도 합니다. 미토는 목(木)이 들어가
              잠드는 창고(木庫)이고, 사오미(巳午未) 화국의 마지막 자리여서 열기가 여기서 매듭지어
              집니다. 그래서 미토의 성질은 저장, 축적, 마무리, 돌봄, 인내입니다. 온순하고 정이
              많으면서도 한번 마음을 굳히면 잘 돌이키지 않는 고집, 지난 일에 대한 미련이 이 자리의
              그림자입니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">화생토: 불이 흙으로 스며드는 해</h2>
            <p>
              정미년의 핵심은 천간의 불이 지지의 흙을 낳는 관계, 곧 화생토(火生土)입니다. 위아래가
              서로 해치지 않고 아래로 흘러내리는 상생 구조여서, 육십갑자 가운데서도 유난히 안정된
              조합으로 봅니다. 2026년 병오년이 불이 겹쳐 크게 벌리고 빠르게 태우는 해였다면,
              2027년 정미년은 그 불씨가 흙으로 스며들어 결과를 굳히는 해입니다. 키워드는 속도가
              아니라 온도, 확장이 아니라 축적, 소문이 아니라 실속입니다. 다만 흙이 뜨겁고 마르기
              때문에, 물을 부어 주지 않으면 아무것도 자라지 않는 땅이 되기도 합니다. 열정을
              키우되 수분을 잃지 않는 것, 시작을 늘리기보다 이미 시작한 일을 마무리하는 것이
              정미년의 전형적인 성공 공식입니다. 흐름을 달로 그려 보면 봄에 씨앗을 고르고, 초여름에
              열이 오르고, 음력 6월(양력 7월)에 결실을 맺고, 가을에 저장하며, 겨울에 내실을
              점검하는 모양이 됩니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">재물 흐름을 보는 법</h2>
            <p>
              사주에서 재물은 대개 &lsquo;내가 극하는 오행&rsquo;입니다. 화(火)에게 재물은
              금(金)이고, 금을 낳는 것은 토(土)입니다. 정미년은 불이 흙을 낳고 그 흙이 다시 금을
              낳는 통로가 열린 구조여서, 병오년보다 재물의 흐름이 한결 안정적입니다. 다만 미토는
              마른 흙이라 금을 품되 마르게 하기도 합니다. 그래서 이 해의 재물 전략은 버는 힘을
              키우는 쪽보다 <strong>남기는 구조를 만드는 쪽</strong>에 있습니다. 자동 저축,
              적립식 상품, 실물과 토지, 원자재처럼 흙과 쇠에 닿아 있는 자산이 정미년의 결에
              맞습니다. 반대로 불의 기운을 자극하는 충동 구매, 감정에 따른 과시 소비, 남의 속도에
              맞춘 단기 투자는 이 해에 특히 손실이 남기 쉽습니다. 묵혀 둔 것 — 잊고 있던 적립금,
              정리하지 않은 구독, 팔지 못한 물건 — 이 드러나 정리되는 해이기도 하니, 상반기에
              한 번 재무 상태를 낱낱이 적어 보는 것이 가장 값싼 대비입니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">직장과 일의 흐름</h2>
            <p>
              화(火)에게 조직과 규율, 곧 관성은 수(水)입니다. 정미년에는 지지의 토가 수를 막아
              세우기 때문에, 조직의 압박이 2026년보다 누그러지고 개인의 재량이 늘어납니다. 대신
              토는 식상(食傷)으로서 기획·표현·실무·서비스로 성과를 내는 통로입니다. 정미년에는
              조용히 참고 버티는 자리보다 손으로 만들어 보여주는 자리가 유리하고, 말로 벌인 일을
              끝까지 마무리하는 사람이 신뢰를 얻습니다. 이직이나 사업 확장은 열기가 오르는
              초여름보다, 결실이 드러나는 음력 6월 전후와 가을에 결정하는 편이 안전합니다. 새
              판을 여는 것보다 이미 하고 있는 일의 완성도를 끌어올릴 때 성과가 남는 해입니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">건강에서 조심할 지점</h2>
            <p>
              미토는 비위(脾胃), 곧 소화기와 근육, 입과 입술에 대응합니다. 뜨겁고 마른 흙이라
              위에 열이 쌓이기 쉬워 구내염, 속쓰림, 변비, 피부 건조가 흔해지고, 늦은 밤의 식사와
              단 음식·기름진 음식이 이 열을 키웁니다. 정화는 눈과 심장, 수면과 신경에 닿아 있어
              화면을 오래 보거나 잠을 미루면 피로가 쉽게 쌓입니다. 화의 여기가 흙 속에 남아 있는
              해이므로 겉으로는 담담해 보여도 몸속의 열은 꺼지지 않는다고 봅니다. 규칙적인 식사
              시간, 물 자주 마시기, 카페인과 야식 줄이기, 잠자기 전 화면 끄기 — 이 네 가지만으로도
              체감이 달라집니다. 소화기와 피부는 이 해에 한 번 더 살펴 두면 좋습니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">내 명식에서 확인할 세 가지</h2>
            <ul className="ml-1 space-y-2">
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-purple-500">
                  &#x2022;
                </span>
                <span>
                  <strong>일간이 정화이거나 병화인가.</strong> 정미년은 천간에 정화가 오는 해라,
                  정화 일간은 세운의 천간과 같은 글자가 겹쳐 장점과 단점이 함께 커집니다. 병화
                  일간은 자기 빛을 나눠 줄 자리를 만나 한결 부드러워집니다.
                </span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-purple-500">
                  &#x2022;
                </span>
                <span>
                  <strong>명식에 토(土), 특히 축(丑)이나 미(未)가 있는가.</strong> 미토는 축토와
                  정면으로 부딪히는 자리(丑未沖)여서, 축이 있는 명식은 이사·이동·창고가 열리는
                  일이 생기기 쉽습니다. 토가 지나치면 고집과 정체로, 토가 없으면 열이 흩어져
                  성과가 남지 않는 것으로 읽습니다.
                </span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-purple-500">
                  &#x2022;
                </span>
                <span>
                  <strong>대운과 세운이 화와 토를 돕는가 누르는가.</strong> 같은 정미년도 대운의
                  방향에 따라 전혀 다른 사건으로 나타납니다. 물의 기운이 강한 대운이라면 마른
                  흙에 물이 들어와 오히려 결실이 커지고, 흙이 이미 넘치는 대운이라면 정체를
                  풀어내는 일이 과제가 됩니다.
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">정리</h2>
            <p>
              정미년은 크게 벌리기보다 데우고 쌓는 해입니다. 그 온기가 나에게 이로운지는 타고난
              오행의 균형이 결정합니다. 불을 키우되 물을 잊지 않고, 새 일을 벌이기보다 손에 쥔
              일을 끝내고, 눈에 띄는 소비의 문을 반쯤 닫아 두는 것 — 이것이 정미년을 사주답게
              건너는 방법입니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">
              일간별로 더 깊게 읽기
            </h2>
            <p>
              같은 정미년도 일간이 무엇이냐에 따라 작용하는 십신이 달라집니다. 내 일간을 골라
              해당 편을 읽으면 천간 정화·지지 미토와의 실제 관계, 지장간, 계절과 신강·신약에
              따른 재물·직장·관계·건강 조언을 더 자세히 볼 수 있습니다.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {ILGAN_2027.map((guide) => (
                <a
                  key={guide.slug}
                  href={ilganHref(guide)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm transition-shadow hover:border-purple-300 hover:shadow-md"
                >
                  <span aria-hidden="true" className="text-base">
                    {guide.icon}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {guide.ilgan}({guide.hanja})
                  </span>
                  <span className="ml-auto text-xs text-slate-400">{guide.stemRelation}</span>
                </a>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6 text-sm">
          <a
            href="/guide/saju-basics"
            className="rounded-full bg-slate-100 px-4 py-2 font-medium text-slate-700 hover:bg-slate-200 transition-colors"
          >
            ← 사주팔자 기초부터 읽기
          </a>
          <a
            href="/guide/ziwei-12palaces"
            className="rounded-full bg-slate-100 px-4 py-2 font-medium text-slate-700 hover:bg-slate-200 transition-colors"
          >
            자미두수 12궁 알아보기 →
          </a>
          <a
            href="/guide/zodiac-2027"
            className="rounded-full bg-slate-100 px-4 py-2 font-medium text-slate-700 hover:bg-slate-200 transition-colors"
          >
            2027년 12띠별 운세 →
          </a>
        </div>
      </article>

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
            href="/ziwei"
            className="rounded-full border border-white/70 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            자미두수 명반 보기
          </a>
        </div>
      </section>
    </main>
  );
}
