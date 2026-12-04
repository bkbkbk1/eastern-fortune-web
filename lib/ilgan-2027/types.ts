/**
 * 2027 정미년 일간별 운세 시리즈의 데이터 타입.
 *
 * 기존 /guide 글과 같은 메타데이터·OG·JSON-LD 구조를 쓰기 위해, 글마다
 * 제목·설명·키워드와 본문 섹션을 한 곳에 모아 두고 페이지에서는 렌더링만
 * 합니다. 본문은 일간마다 십신·지장간·계절·신강신약 해석이 모두 달라
 * 복사·치환이 아니라 각각 따로 작성했습니다.
 */

export interface IlganFact {
  label: string;
  value: string;
}

export interface IlganSection {
  heading: string;
  paragraphs: string[];
  bullets?: IlganFact[];
}

export interface IlganGuide {
  /** URL 슬러그. /guide/{slug} 로 노출됩니다. */
  slug: string;
  /** 한글 일간 이름. 예: 갑목 */
  ilgan: string;
  /** 한자. 예: 甲木 */
  hanja: string;
  /** 카드에 쓰는 짧은 성질. 예: 양의 나무 */
  nature: string;
  icon: string;
  /** 천간 정화와의 십신. 예: 상관(傷官) */
  stemRelation: string;
  /** 지지 미토와의 십신. 예: 정재(正財) */
  branchRelation: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  /** /guide 목록과 /fortune 하단 링크에 쓰는 한 줄 요약. */
  cardSummary: string;
  /** /fortune 영문 화면용 요약. */
  cardSummaryEn: string;
  titleEn: string;
  /** 본문 첫머리의 도입 문단. */
  lead: string;
  /** 관계 요약 표. */
  facts: IlganFact[];
  sections: IlganSection[];
  /** 내 명식에서 확인할 세 가지. */
  checklist: string[];
  closing: string;
  readMinutes: number;
}
