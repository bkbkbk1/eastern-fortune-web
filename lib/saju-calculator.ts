// Four Pillars (사주팔자) calculation built on the MIT-licensed @orrery/core engine.
// Provides pillar details (천간·지지 오행, 십신, 지장간, 12운성, 12신살), element distribution,
// natal / fortune-year interactions (합충형파해) and the full daewoon list.

import { calculateSaju as calculateOrrerySaju } from '@orrery/core/saju';
import { analyzePillarRelations, getYearGanzi } from '@orrery/core/pillars';
import type { PairRelation, PillarDetail, RelationResult, SajuResult } from '@orrery/core/types';
import { FORTUNE_YEAR, FORTUNE_YEAR_GANZHI } from './fortune-year';

export interface SajuPillars {
  year: string;
  month: string;
  day: string;
  hour: string;
  dayMaster: string;
}

export interface SajuPillarDetail {
  ganzi: string;
  stem: string;
  branch: string;
  stemElement: string;
  branchElement: string;
  stemYinYang: string;
  branchYinYang: string;
  stemSipsin: string;
  branchSipsin: string;
  unseong: string;
  sinsal: string;
  jigang: string;
}

export interface DaewoonItem {
  ganzi: string;
  age: number;
  startDate: string;
  stemSipsin: string;
  branchSipsin: string;
  ageStart: number;
  ageEnd: number;
  unseong: string;
  sinsal: string;
  isGongmang: boolean;
}

export type FiveElementKo = '목' | '화' | '토' | '금' | '수';

export interface ElementSummary {
  /** 원국 8자(천간 4 + 지지 4) 표면 오행 분포 */
  visibleCounts: Record<FiveElementKo, number>;
  /** 원국 8자 + 지장간 전체를 포함한 오행 분포 */
  withHiddenCounts: Record<FiveElementKo, number>;
  strongest: FiveElementKo[];
  lacking: FiveElementKo[];
  dayMasterElement: FiveElementKo;
  monthBranchElement: FiveElementKo;
  /** 월지(월령)가 일간에게 어떤 십신 계열인지 — 예: '재성(실령)' */
  monthRelation: string;
  /** 일간과 같은 오행의 지장간을 품은 지지 — 통근 근거 */
  dayMasterRoots: string[];
}

export interface RelationSummary {
  /** 원국 기둥 간 합충형파해 — 예: '일주 癸卯 ↔ 월주 庚寅: 천간 …' */
  natal: string[];
  /** 정미년(丁未)과 원국·현재 대운의 관계 */
  toFortuneYear: string[];
  triple: string[];
  directional: string[];
}

export interface EnrichedSajuData {
  pillars: SajuPillars;
  pillarDetails: {
    year: SajuPillarDetail;
    month: SajuPillarDetail;
    day: SajuPillarDetail;
    hour: SajuPillarDetail;
  };
  daewoon: DaewoonItem[];
  elementSummary: ElementSummary;
  relations: RelationSummary;
  /** 정미년 간지(丁未) */
  fortuneYearGanzi: string;
  fortuneYearLabel: string;
}

export const ganNames: Record<string, string> = {
  '甲': '갑목', '乙': '을목', '丙': '병화', '丁': '정화', '戊': '무토',
  '己': '기토', '庚': '경금', '辛': '신금', '壬': '임수', '癸': '계수',
};

const ELEMENT_ORDER: FiveElementKo[] = ['목', '화', '토', '금', '수'];

const STEM_INFO_KO: Record<string, { element: FiveElementKo; yinYang: '양' | '음' }> = {
  '甲': { element: '목', yinYang: '양' }, '乙': { element: '목', yinYang: '음' },
  '丙': { element: '화', yinYang: '양' }, '丁': { element: '화', yinYang: '음' },
  '戊': { element: '토', yinYang: '양' }, '己': { element: '토', yinYang: '음' },
  '庚': { element: '금', yinYang: '양' }, '辛': { element: '금', yinYang: '음' },
  '壬': { element: '수', yinYang: '양' }, '癸': { element: '수', yinYang: '음' },
};

const BRANCH_INFO_KO: Record<string, { element: FiveElementKo; yinYang: '양' | '음' }> = {
  '子': { element: '수', yinYang: '양' }, '丑': { element: '토', yinYang: '음' },
  '寅': { element: '목', yinYang: '양' }, '卯': { element: '목', yinYang: '음' },
  '辰': { element: '토', yinYang: '양' }, '巳': { element: '화', yinYang: '음' },
  '午': { element: '화', yinYang: '양' }, '未': { element: '토', yinYang: '음' },
  '申': { element: '금', yinYang: '양' }, '酉': { element: '금', yinYang: '음' },
  '戌': { element: '토', yinYang: '양' }, '亥': { element: '수', yinYang: '음' },
};

const ELEMENT_FROM_KEY: Record<string, FiveElementKo> = {
  tree: '목', fire: '화', earth: '토', metal: '금', water: '수',
};

const GENERATES: Record<FiveElementKo, FiveElementKo> = {
  목: '화', 화: '토', 토: '금', 금: '수', 수: '목',
};

const CONTROLS: Record<FiveElementKo, FiveElementKo> = {
  목: '토', 토: '수', 수: '화', 화: '금', 금: '목',
};

const RELATION_TYPE_STEM: Record<string, string> = {
  '合': '천간 합', '沖': '천간 충',
};

const RELATION_TYPE_BRANCH: Record<string, string> = {
  '合': '육합', '半合': '반합', '三合': '삼합', '方合': '방합',
  '沖': '충', '破': '파', '害': '해', '刑': '형', '怨嗔': '원진', '鬼門': '귀문',
};

const RELATION_DETAIL_KO: Record<string, string> = {
  tree: '목', fire: '화', earth: '토', metal: '금', water: '수',
  '無恩': '무은지형', '無禮': '무례지형', '相刑': '상형', '自刑': '자형',
};

const DETAIL_ORDER: Array<['year' | 'month' | 'day' | 'hour', string]> = [
  ['year', '년지'], ['month', '월지'], ['day', '일지'], ['hour', '시지'],
];

function emptyCounts(): Record<FiveElementKo, number> {
  return { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
}

function toPillarDetail(p: PillarDetail): SajuPillarDetail {
  const stem = p.pillar.stem;
  const branch = p.pillar.branch;
  const sInfo = STEM_INFO_KO[stem];
  const bInfo = BRANCH_INFO_KO[branch];
  return {
    ganzi: p.pillar.ganzi,
    stem,
    branch,
    stemElement: sInfo?.element ?? '',
    branchElement: bInfo?.element ?? '',
    stemYinYang: sInfo?.yinYang ?? '',
    branchYinYang: bInfo?.yinYang ?? '',
    stemSipsin: p.stemSipsin,
    branchSipsin: p.branchSipsin,
    unseong: p.unseong,
    sinsal: p.sinsal,
    jigang: p.jigang,
  };
}

function toPillars(result: SajuResult): SajuPillars {
  // @orrery/core returns pillars in [hour, day, month, year] order.
  const [hour, day, month, year] = result.pillars;
  return {
    year: year.pillar.ganzi,
    month: month.pillar.ganzi,
    day: day.pillar.ganzi,
    hour: hour.pillar.ganzi,
    dayMaster: day.pillar.stem,
  };
}

function toDateString(date: Date): string {
  // A daewoon startDate stores the wall-clock date in its UTC fields.
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toDaewoonList(result: SajuResult): DaewoonItem[] {
  return result.daewoon.map((d, i) => {
    const next = result.daewoon[i + 1];
    return {
      ganzi: d.ganzi,
      age: d.age,
      startDate: toDateString(d.startDate),
      stemSipsin: d.stemSipsin,
      branchSipsin: d.branchSipsin,
      ageStart: d.age,
      ageEnd: next ? next.age - 1 : d.age + 9,
      unseong: d.unseong,
      sinsal: d.sinsal,
      isGongmang: d.isGongmang,
    };
  });
}

function tenGodCategory(dayElement: FiveElementKo, targetElement: FiveElementKo): string {
  if (targetElement === dayElement) return '비겁';
  if (GENERATES[dayElement] === targetElement) return '식상';
  if (CONTROLS[dayElement] === targetElement) return '재성';
  if (CONTROLS[targetElement] === dayElement) return '관성';
  return '인성'; // target generates day
}

function buildElementSummary(
  pillarDetails: EnrichedSajuData['pillarDetails']
): ElementSummary {
  const visibleCounts = emptyCounts();
  const withHiddenCounts = emptyCounts();

  for (const [key] of DETAIL_ORDER) {
    const d = pillarDetails[key];
    if (d.stemElement in visibleCounts) {
      visibleCounts[d.stemElement as FiveElementKo]++;
      withHiddenCounts[d.stemElement as FiveElementKo]++;
    }
    if (d.branchElement in visibleCounts) {
      visibleCounts[d.branchElement as FiveElementKo]++;
      withHiddenCounts[d.branchElement as FiveElementKo]++;
    }
    for (const ch of d.jigang.replace(/\s/g, '')) {
      const info = STEM_INFO_KO[ch];
      if (info) withHiddenCounts[info.element]++;
    }
  }

  const maxVisible = Math.max(...ELEMENT_ORDER.map((e) => visibleCounts[e]));
  const strongest = ELEMENT_ORDER.filter((e) => visibleCounts[e] === maxVisible);
  const lacking = ELEMENT_ORDER.filter((e) => visibleCounts[e] === 0);

  const dayMasterElement = (pillarDetails.day.stemElement || '목') as FiveElementKo;
  const monthBranchElement = (pillarDetails.month.branchElement || '목') as FiveElementKo;
  const category = tenGodCategory(dayMasterElement, monthBranchElement);
  const deukryeong = category === '비겁' || category === '인성';
  const monthRelation = `${category}(${deukryeong ? '득령' : '실령'})`;

  const dayMasterRoots: string[] = [];
  for (const [key, label] of DETAIL_ORDER) {
    const d = pillarDetails[key];
    for (const ch of d.jigang.replace(/\s/g, '')) {
      const info = STEM_INFO_KO[ch];
      if (info && info.element === dayMasterElement) {
        dayMasterRoots.push(`${label} ${d.branch}(${ch})`);
        break;
      }
    }
  }

  return {
    visibleCounts,
    withHiddenCounts,
    strongest,
    lacking,
    dayMasterElement,
    monthBranchElement,
    monthRelation,
    dayMasterRoots,
  };
}

function formatRelationResult(r: RelationResult, isStem: boolean): string {
  const table = isStem ? RELATION_TYPE_STEM : RELATION_TYPE_BRANCH;
  const typeKo = table[r.type] ?? r.type;
  if (!r.detail) return typeKo;
  const detailKo = RELATION_DETAIL_KO[r.detail] ?? r.detail;
  if (r.detail in ELEMENT_FROM_KEY) return `${typeKo}(${detailKo})`;
  return `${typeKo}:${detailKo}`;
}

function formatPair(
  aLabel: string,
  aGanzi: string,
  bLabel: string,
  bGanzi: string,
  pair: PairRelation
): string | null {
  const parts = [
    ...pair.stem.map((r) => formatRelationResult(r, true)),
    ...pair.branch.map((r) => formatRelationResult(r, false)),
  ];
  if (parts.length === 0) return null;
  return `${aLabel} ${aGanzi} ↔ ${bLabel}${bGanzi ? ` ${bGanzi}` : ''}: ${parts.join(', ')}`;
}

function formatGroupRelation(r: RelationResult): string {
  const typeKo = RELATION_TYPE_BRANCH[r.type] ?? r.type;
  if (!r.detail) return typeKo;
  const el = ELEMENT_FROM_KEY[r.detail] ?? r.detail;
  return `${typeKo}(${el}국)`;
}

export function findCurrentDaewoon(daewoon: DaewoonItem[], now: Date = new Date()): DaewoonItem | undefined {
  if (!daewoon || daewoon.length === 0) return undefined;
  const today = now.getTime();
  return daewoon.find((d, i) => {
    const next = daewoon[i + 1];
    const start = new Date(`${d.startDate}T00:00:00+09:00`).getTime();
    const end = next ? new Date(`${next.startDate}T00:00:00+09:00`).getTime() : Infinity;
    return today >= start && today < end;
  });
}

function buildRelations(
  pillars: SajuPillars,
  daewoon: DaewoonItem[],
  result: SajuResult,
  fortuneYearGanzi: string,
  fortuneYearLabel: string
): RelationSummary {
  // @orrery/core relation pair indices follow [hour, day, month, year] order.
  const indexed = [
    { label: '시주', ganzi: pillars.hour },
    { label: '일주', ganzi: pillars.day },
    { label: '월주', ganzi: pillars.month },
    { label: '년주', ganzi: pillars.year },
  ];

  const natal: string[] = [];
  result.relations.pairs.forEach((pair, key) => {
    const [i, j] = key.split(',').map(Number);
    const a = indexed[i];
    const b = indexed[j];
    if (!a || !b) return;
    const line = formatPair(a.label, a.ganzi, b.label, b.ganzi, pair);
    if (line) natal.push(line);
  });

  const triple = result.relations.triple.map(formatGroupRelation);
  const directional = result.relations.directional.map(formatGroupRelation);

  const toFortuneYear: string[] = [];
  const natalOrder: Array<[string, string]> = [
    ['년주', pillars.year],
    ['월주', pillars.month],
    ['일주', pillars.day],
    ['시주', pillars.hour],
  ];
  for (const [label, gz] of natalOrder) {
    const line = formatPair(label, gz, fortuneYearLabel, '', analyzePillarRelations(gz, fortuneYearGanzi));
    if (line) toFortuneYear.push(line);
  }

  const current = findCurrentDaewoon(daewoon);
  if (current) {
    const line = formatPair(
      '현재 대운',
      current.ganzi,
      fortuneYearLabel,
      '',
      analyzePillarRelations(current.ganzi, fortuneYearGanzi)
    );
    if (line) toFortuneYear.push(line);
  }

  return { natal, toFortuneYear, triple, directional };
}

/** Simple pillars only (used by lightweight callers such as the Farcaster frame). */
export function calculateSaju(
  year: number, month: number, day: number,
  hour: number, minute = 0, gender: 'M' | 'F' = 'M'
): SajuPillars {
  return toPillars(calculateOrrerySaju({ year, month, day, hour, minute, gender, timezone: 'Asia/Seoul' }));
}

export function calculateSajuEnriched(
  year: number, month: number, day: number,
  hour: number, minute = 0, gender: 'M' | 'F' = 'M'
): EnrichedSajuData {
  const result = calculateOrrerySaju({ year, month, day, hour, minute, gender, timezone: 'Asia/Seoul' });
  const [hourP, dayP, monthP, yearP] = result.pillars;

  const pillars = toPillars(result);
  const pillarDetails = {
    year: toPillarDetail(yearP),
    month: toPillarDetail(monthP),
    day: toPillarDetail(dayP),
    hour: toPillarDetail(hourP),
  };
  const daewoon = toDaewoonList(result);
  const elementSummary = buildElementSummary(pillarDetails);
  const fortuneYearGanzi = getYearGanzi(FORTUNE_YEAR);
  const fortuneYearLabel = `${FORTUNE_YEAR}년 ${FORTUNE_YEAR_GANZHI}`;
  const relations = buildRelations(pillars, daewoon, result, fortuneYearGanzi, fortuneYearLabel);

  return {
    pillars,
    pillarDetails,
    daewoon,
    elementSummary,
    relations,
    fortuneYearGanzi,
    fortuneYearLabel,
  };
}
