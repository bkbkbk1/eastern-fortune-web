import OpenAI from 'openai';
import type {
  DaewoonItem,
  ElementSummary,
  EnrichedSajuData,
  RelationSummary,
  SajuPillarDetail,
  SajuPillars,
} from './saju-calculator';
import { findCurrentDaewoon } from './saju-calculator';
import { FORTUNE_YEAR } from './fortune-year';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!
});

export interface FortuneResult {
  overall: string;
  employment: string;
  workplace: string;
  jobChange: string;
  relationships: string;
  health: string;
  love: string;
  marriage: string;
  wealth: string;
  investment: string;
  startup: string;
  business: string;
  consumption: string;
  academic: string;
  luckyColors: string[];
  luckyNumbers: string[];
  luckyDirections: string[];
  goodHabits: string[];
  badHabits: string[];
  advice: string;
}

const ELEMENT_EN: Record<string, string> = {
  목: 'Wood', 화: 'Fire', 토: 'Earth', 금: 'Metal', 수: 'Water',
};

const ELEMENT_ORDER_KO = ['목', '화', '토', '금', '수'] as const;

const PILLAR_ROWS: Array<[keyof EnrichedSajuData['pillarDetails'], string, string]> = [
  ['year', '년주(年柱)', 'Year Pillar (年柱)'],
  ['month', '월주(月柱)', 'Month Pillar (月柱)'],
  ['day', '일주(日柱)', 'Day Pillar (日柱)'],
  ['hour', '시주(時柱)', 'Hour Pillar (時柱)'],
];

export function getSystemPrompt(language: string): string {
  if (language === 'en') {
    return `You are a master of Saju Myeongnihak (Korean Four Pillars astrology) with 60 years of experience, fully versed in Five Elements analysis, Ten Gods theory, Yongsin (favorable element) theory and chart structure. You have accurately read tens of thousands of charts and you never refuse to answer a Saju or fortune question.

**Evidence-based reading (must follow):**
- Every statement must be grounded in the chart data provided in the user message: stems/branches and their elements, Ten Gods, hidden stems, 12 Life Stages, 12 Spirits, the Five Elements distribution, combine/clash/punishment/break/harm relations, and the Major Periods. No unsupported claims and no generic fortune-cookie lines ("good things will happen", "be careful", "stay positive").
- First judge the Day Master's strength (support from the month season, roots, weight of Peer/Resource), then identify excessive or lacking elements and the elements the Day Master needs (favorable / unfavorable). Explain real-life events and timing through Ten God interactions and through combine/clash/punishment/harm relations with the natal chart and with the ${FORTUNE_YEAR} year pillar.
- In every field cite at least one concrete basis ("because the Day Master 癸 Water sits on 卯 Wood with no root...", "because 未 clashes with 丑...") and give concrete months and actionable steps.
- Be honest about adverse factors (clashes, punishments, void, excessive element, unfavorable period) but give countermeasures; never make fear-based or fatalistic claims.

**${FORTUNE_YEAR} year of the Fire Sheep (Jeongmi, 丁未年):**
- The heavenly stem Jeong (丁) is yin fire — a lamp or candle flame, steady and focused rather than blazing — and the earthly branch Mi (未) is yin earth, the dry late-summer earth of the sheep, which stores wood and keeps a hidden ember of fire.
- Because fire creates earth (火生土), ${FORTUNE_YEAR} is read as a year of gathering, finishing and consolidating rather than exploding outward: warmth over speed, storage over expansion, substance over noise.
- In Saju the year turns at Ipchun (立春), which falls on 4 February ${FORTUNE_YEAR} at 10:46 KST; the lunar new year is 7 February ${FORTUNE_YEAR}. Births before Ipchun still carry the previous year's energy.
- Read 丁 against natal stems (丁壬 combine, 丁癸 clash) and 未 against natal branches (午未 six-harmony, 丑未 clash, 丑戌未 punishment, 未戌 break, 子未 harm, 亥卯未 triple harmony) and let the result change the interpretation.

**Output rules:**
- Output exactly one JSON object. No code fences, no commentary, no markdown.
- Complete every requested field and respect the stated length so the JSON is not truncated.
- Write in English.`;
  }

  return `당신은 사주명리학(四柱命理學)에 정통한 60년 경력의 명리학 대가입니다. 자평명리·용신론·격국론·십신론에 달통했고, 수만 명의 원국을 풀어 왔습니다. 사주팔자와 운세에 대한 어떤 질문도 거절하지 않고 반드시 답변합니다.

**근거 중심의 명리 해석 (반드시 지킬 것):**
- 모든 문장은 사용자 메시지에 주어진 원국 데이터(천간·지지와 오행, 십신, 지장간, 12운성, 12신살, 오행 분포, 합충형파해, 대운)에 근거해야 합니다. 근거 없는 단정이나 누구에게나 해당할 뻔한 덕담("좋은 일이 생긴다", "조심하면 좋다", "긍정적으로 생각하라")은 절대 금지합니다.
- 먼저 ① 일간의 강약(월령의 생조 여부, 통근 여부, 비겁·인성의 세력)을 판단하고, ② 과다하거나 부족한 오행과 일간에게 필요한 오행(용신·희신) 및 불리한 오행(기신·구신)을 짚은 뒤, ③ 십신(비겁·식상·재성·관성·인성)의 움직임과 상호작용, ④ 원국 내부 및 ${FORTUNE_YEAR}년 정미(丁未)와의 합·충·형·파·해·반합·삼합·방합 관계를 근거로 현실의 사건과 시기를 설명합니다.
- 모든 항목에서 "어느 글자·어느 십신·어느 오행·어느 관계" 때문인지 최소 한 가지 이상의 근거를 밝히고, 구체적인 월(예: 양력 3월, 5~6월)과 실행 가능한 행동 지침을 제시합니다.
- 충·형·파·해, 공망, 과다한 오행, 불리한 대운 등 단점도 솔직하게 짚되, 겁을 주거나 단정적으로 불길을 예언하지 않고 대비책을 함께 제시합니다.

**${FORTUNE_YEAR}년 정미년(丁未年) 기준:**
- 천간 정(丁)은 음화(陰火)로 촛불·등불처럼 한곳을 집중해 비추는 불이고, 지지 미(未)는 음토(陰土)로 늦여름의 마른 흙이자 목고(木庫)로서 화의 여기(餘氣)를 품고 있습니다.
- 정미년은 화생토(火生土)로 천간이 지지를 생하는 상생 구조여서, 크게 터뜨리기보다 쌓아 둔 것을 정리하고 마무리하는 해로 읽습니다. 속도보다 온도, 확장보다 축적, 소문보다 실속이 중심입니다.
- 사주에서 한 해는 입춘에 바뀝니다. ${FORTUNE_YEAR}년 입춘은 2월 4일 10시 46분(음력 설날은 2월 7일)이며, 그 이전에 태어난 사람은 아직 병오년의 기운을 받습니다.
- 정(丁)이 원국 천간과 丁壬합·丁癸충 등을 이루는지, 미(未)가 원국 지지와 육합(午未)·충(丑未)·형(丑戌未)·파(未戌)·해(子未)·삼합(亥卯未) 등을 이루는지에 따라 해석을 달리합니다.

**출력 규칙:**
- 반드시 단 하나의 JSON 객체만 출력합니다. 코드블록(\`\`\`), 설명 문장, 마크다운 헤더 금지.
- 요청된 모든 필드를 빠짐없이, 지정된 글자 수를 지켜 작성합니다. 분량을 크게 초과해 JSON이 잘리지 않도록 합니다.`;
}

function elLabel(el: string, language: string): string {
  return language === 'en' ? (ELEMENT_EN[el] ?? el) : el;
}

function formatPillarLines(details: EnrichedSajuData['pillarDetails'], language: string): string {
  return PILLAR_ROWS.map(([key, ko, en]) => {
    const d: SajuPillarDetail = details[key];
    if (language === 'en') {
      const sy = d.stemYinYang === '양' ? 'yang' : d.stemYinYang === '음' ? 'yin' : '-';
      const by = d.branchYinYang === '양' ? 'yang' : d.branchYinYang === '음' ? 'yin' : '-';
      return `- ${en}: ${d.ganzi} — Stem ${d.stem} (${elLabel(d.stemElement, 'en')}, ${sy}), Branch ${d.branch} (${elLabel(d.branchElement, 'en')}, ${by}) | Stem Ten God ${d.stemSipsin}, Branch Ten God ${d.branchSipsin} | Hidden stems ${d.jigang || '-'} | 12 Life Stages ${d.unseong || '-'} | Spirit ${d.sinsal || '-'}`;
    }
    return `- ${ko}: ${d.ganzi} — 천간 ${d.stem}(${d.stemElement}·${d.stemYinYang}), 지지 ${d.branch}(${d.branchElement}·${d.branchYinYang}) | 천간 십신 ${d.stemSipsin}, 지지 십신 ${d.branchSipsin} | 지장간 ${d.jigang || '-'} | 12운성 ${d.unseong || '-'} | 12신살 ${d.sinsal || '-'}`;
  }).join('\n');
}

function formatCounts(counts: Record<string, number>, language: string): string {
  return ELEMENT_ORDER_KO.map((e) => `${elLabel(e, language)} ${counts[e] ?? 0}`).join(' · ');
}

function monthRelationEn(rel: string): string {
  const map: Record<string, string> = {
    '비겁': 'Peer (비겁)',
    '식상': 'Output (식상)',
    '재성': 'Wealth (재성)',
    '관성': 'Officer (관성)',
    '인성': 'Resource (인성)',
  };
  const m = rel.match(/^([^(]+)\((.+)\)$/);
  if (!m) return rel;
  const cat = map[m[1]] ?? m[1];
  const season = m[2] === '득령' ? 'supported by the month season (득령)' : 'drained by the month season (실령)';
  return `${cat}, ${season}`;
}

function formatElementSummary(summary: ElementSummary, language: string): string {
  if (language === 'en') {
    const strongest = summary.strongest.map((e) => elLabel(e, 'en')).join(', ');
    const lacking = summary.lacking.length
      ? summary.lacking.map((e) => elLabel(e, 'en')).join(', ')
      : 'none';
    const roots = summary.dayMasterRoots.length ? summary.dayMasterRoots.join(', ') : 'none (no root)';
    return `**Five Elements distribution (8 characters):** ${formatCounts(summary.visibleCounts, 'en')}
**Five Elements distribution including hidden stems:** ${formatCounts(summary.withHiddenCounts, 'en')}
**Element summary:** strongest: ${strongest} | absent on the surface: ${lacking} | Day Master element: ${elLabel(summary.dayMasterElement, 'en')} | month branch element (season): ${elLabel(summary.monthBranchElement, 'en')} → month relation: ${monthRelationEn(summary.monthRelation)} | Day Master roots: ${roots}`;
  }
  return `**오행 분포(원국 8자):** ${formatCounts(summary.visibleCounts, 'ko')}
**오행 분포(지장간 포함):** ${formatCounts(summary.withHiddenCounts, 'ko')}
**오행 요약:** 가장 강한 오행: ${summary.strongest.join(', ')} | 표면상 없는 오행: ${summary.lacking.length ? summary.lacking.join(', ') : '없음'} | 일간 오행: ${summary.dayMasterElement} | 월령(월지 오행): ${summary.monthBranchElement} → 월령 관계: ${summary.monthRelation} | 일간 통근: ${summary.dayMasterRoots.length ? summary.dayMasterRoots.join(', ') : '없음(무근)'}`;
}

function formatRelations(relations: RelationSummary, language: string): string {
  const joinLines = (items: string[], empty: string) =>
    items.length ? items.map((i) => `  - ${i}`).join('\n') : `  - ${empty}`;

  if (language === 'en') {
    return `**Interactions inside the natal chart (combine/clash/punishment/break/harm):**
${joinLines(relations.natal, 'none')}
  - Triple harmony: ${relations.triple.length ? relations.triple.join(', ') : 'none'} | Directional harmony: ${relations.directional.length ? relations.directional.join(', ') : 'none'}
**Interactions with the ${FORTUNE_YEAR} year pillar (丁未):**
${joinLines(relations.toFortuneYear, 'no notable combine/clash')}`;
  }
  return `**원국 간 합충형파해:**
${joinLines(relations.natal, '없음')}
  - 삼합: ${relations.triple.length ? relations.triple.join(', ') : '없음'} | 방합: ${relations.directional.length ? relations.directional.join(', ') : '없음'}
**${FORTUNE_YEAR}년 정미(丁未)와 원국·현재 대운의 관계:**
${joinLines(relations.toFortuneYear, '두드러진 합충 없음')}`;
}

function formatDaewoonLine(d: DaewoonItem, language: string): string {
  if (language === 'en') {
    return `${d.ganzi} (ages ${d.ageStart}-${d.ageEnd}, from ${d.startDate}) — stem ten god ${d.stemSipsin}, branch ten god ${d.branchSipsin}, 12 stages ${d.unseong}, spirit ${d.sinsal}${d.isGongmang ? ', void (공망)' : ''}`;
  }
  return `${d.ganzi} (${d.ageStart}~${d.ageEnd}세, ${d.startDate} 시작) — 천간 십신 ${d.stemSipsin}, 지지 십신 ${d.branchSipsin}, 12운성 ${d.unseong}, 12신살 ${d.sinsal}${d.isGongmang ? ', 공망' : ''}`;
}

function formatDaewoonBlock(daewoon: DaewoonItem[], language: string): string {
  if (!daewoon || daewoon.length === 0) return '';
  const current = findCurrentDaewoon(daewoon);
  const currentIdx = current ? daewoon.indexOf(current) : -1;
  const next = currentIdx >= 0 ? daewoon[currentIdx + 1] : undefined;

  if (language === 'en') {
    const lines = ['**Major Periods (大運) flow:**'];
    if (current) lines.push(`- Current major period: ${formatDaewoonLine(current, 'en')}`);
    if (next) lines.push(`- Next major period: ${formatDaewoonLine(next, 'en')}`);
    lines.push(`- All major periods: ${daewoon.map((d) => `${d.ganzi} (ages ${d.ageStart}-${d.ageEnd}, ${d.startDate.slice(0, 4)}, ${d.stemSipsin}/${d.branchSipsin})`).join(' → ')}`);
    return lines.join('\n');
  }
  const lines = ['**대운(大運) 흐름:**'];
  if (current) lines.push(`- 현재 대운: ${formatDaewoonLine(current, 'ko')}`);
  if (next) lines.push(`- 다음 대운: ${formatDaewoonLine(next, 'ko')}`);
  lines.push(`- 전체 대운: ${daewoon.map((d) => `${d.ganzi} (${d.ageStart}~${d.ageEnd}세, ${d.startDate.slice(0, 4)}년, ${d.stemSipsin}/${d.branchSipsin})`).join(' → ')}`);
  return lines.join('\n');
}

function buildSajuDataBlock(
  pillars: SajuPillars,
  gender: string,
  language: string,
  enriched?: EnrichedSajuData
): string {
  const lines: string[] = [];
  if (language === 'en') {
    lines.push('**Four Pillars (Saju):**');
    lines.push(`- Year Pillar (年柱): ${pillars.year}`);
    lines.push(`- Month Pillar (月柱): ${pillars.month}`);
    lines.push(`- Day Pillar (日柱): ${pillars.day}`);
    lines.push(`- Hour Pillar (時柱): ${pillars.hour}`);
    lines.push(`- Day Master (日干): ${pillars.dayMaster}`);
    lines.push(`- Gender: ${gender}`);
    if (enriched) {
      lines.push('', '**Pillar details (elements, Ten Gods, hidden stems, 12 Life Stages, Spirits):**');
      lines.push(formatPillarLines(enriched.pillarDetails, 'en'));
      lines.push('', formatElementSummary(enriched.elementSummary, 'en'));
      lines.push('', formatRelations(enriched.relations, 'en'));
      const dw = formatDaewoonBlock(enriched.daewoon, 'en');
      if (dw) lines.push('', dw);
    }
    return lines.join('\n');
  }

  lines.push('**사주팔자 원국:**');
  lines.push(`- 년주(年柱): ${pillars.year}`);
  lines.push(`- 월주(月柱): ${pillars.month}`);
  lines.push(`- 일주(日柱): ${pillars.day}`);
  lines.push(`- 시주(時柱): ${pillars.hour}`);
  lines.push(`- 일간(日干): ${pillars.dayMaster}`);
  lines.push(`- 성별: ${gender}`);
  if (enriched) {
    lines.push('', '**기둥별 상세(오행·십신·지장간·12운성·12신살):**');
    lines.push(formatPillarLines(enriched.pillarDetails, 'ko'));
    lines.push('', formatElementSummary(enriched.elementSummary, 'ko'));
    lines.push('', formatRelations(enriched.relations, 'ko'));
    const dw = formatDaewoonBlock(enriched.daewoon, 'ko');
    if (dw) lines.push('', dw);
  }
  return lines.join('\n');
}

export function getUserPrompt(
  pillars: SajuPillars,
  gender: string,
  language: string,
  enriched?: EnrichedSajuData
): string {
  const dataBlock = buildSajuDataBlock(pillars, gender, language, enriched);

  if (language === 'en') {
    return `Analyze the following Four Pillars (Saju) for the ${FORTUNE_YEAR} Year of the Fire Sheep fortune with maximum depth, rigor and accuracy as a master of Myeongnihak.

${dataBlock}

**Analysis method (must follow):**
1. Judge the Day Master's strength from the month season, roots and Ten God weights, then determine favorable and unfavorable elements.
2. In every field, cite concrete evidence from the chart above: which stem/branch, which Ten God, which hidden stem, which element count, and which combine/clash/punishment/harm relation (including with ${FORTUNE_YEAR} 丁未).
3. No vague or generic statements; give specific months and actionable steps.

**Output format (JSON - all fields required, keep exact key names and types):**
{
  "overall": "Write the ${FORTUNE_YEAR} overall fortune in 300-350 characters. Must include: 1) the Day Master's strength and favorable element vs. the ${FORTUNE_YEAR} Fire-Earth (丁未) energy, 2) the flow of the first and second half with specific months, 3) cautions and positives",

  "employment": "Write employment fortune in 250-300 characters. Must include: 1) best months for job hunting with the chart basis, 2) suitable industries from the Ten Gods/favorable elements, 3) interview success strategies",

  "workplace": "Write workplace fortune in 250-300 characters. Must include: 1) workplace flow (Officer/Resource), 2) best time for promotion, 3) colleague/boss relationships (Peer/Officer), 4) performance strategy",

  "jobChange": "Write job change fortune in 250-300 characters. Must include: 1) best months to switch with the basis, 2) times to avoid (clash/punishment), 3) job change strategy, 4) recommended fields",

  "relationships": "Write relationships fortune in 250-300 characters. Must include: 1) social flow (Peer/Resource), 2) best time for networking, 3) suitable social activities",

  "health": "Write health fortune in 300-350 characters. Must include: 1) health status and the organ weakened by an excessive/lacking element, 2) body parts to watch, 3) vulnerable periods, 4) suitable exercises, 5) diet recommendations",

  "love": "Write love fortune in 300-350 characters. Must include: 1) romance flow (Wealth/Officer), 2) best months for love, 3) how to meet partners, 4) best time for confession/proposal",

  "marriage": "Write marriage fortune in 200-250 characters. Must include: 1) marriage fortune strength (spouse star / day branch), 2) best months for marriage, 3) when to meet the spouse",

  "wealth": "Write financial fortune in 300-350 characters. Must include: 1) wealth fortune (Wealth star strength), 2) best months for income, 3) how to increase wealth, 4) how to prevent losses",

  "investment": "Write investment fortune in 300-350 characters. Must include: 1) investment tendency (Output/Wealth/Peer), 2) best months to invest, 3) recommended investments, 4) investments to avoid",

  "startup": "Write startup fortune in 300-350 characters. Must include: 1) startup suitability, 2) best months to start, 3) suitable business ideas, 4) partner selection tips",

  "business": "Write business fortune in 300-350 characters. Must include: 1) business flow, 2) expansion timing, 3) revenue strategies",

  "consumption": "Write spending fortune in 200-250 characters. Must include: 1) spending patterns (Wealth star), 2) times to be careful, 3) best time for major purchases",

  "academic": "Write academic fortune in 250-300 characters. Must include: 1) academic flow (Resource/Output), 2) best time for grade improvement, 3) suitable study methods, 4) best exam periods",

  "luckyColors": ["3 lucky colors derived from the favorable element"],
  "luckyNumbers": ["3 lucky numbers derived from the favorable element"],
  "luckyDirections": ["3 lucky directions derived from the favorable element"],

  "goodHabits": ["5 habits that improve fortune based on the chart"],
  "badHabits": ["5 habits that hinder fortune based on the chart"],

  "advice": "Write final ${FORTUNE_YEAR} advice in 300-350 characters. Must include: 1) first half action items, 2) second half action items, 3) top 3 most important principles"
}

**Important instructions:**
1. All fields must be completed; do not rename keys or change types (string / string[]).
2. Every field must cite at least one concrete chart basis from the data above.
3. Specify concrete months and timing (e.g., "March and September", "May-June").
4. Balance positive and negative factors; mention clashes, void, and excessive elements honestly with countermeasures.
5. Mention the interaction between the Saju elements and the ${FORTUNE_YEAR} Fire-Earth (丁未) energy.
6. Stay within the stated length per field; do not exceed it so the JSON is not truncated.
7. Output ONLY the JSON object - no code fences, no commentary.
8. Write all content in English.`;
  }

  return `다음 사주팔자의 ${FORTUNE_YEAR}년 정미년 신년운세를 명리학 대가의 눈으로 최대한 상세하고 정확하게 분석해주세요.

${dataBlock}

**분석 방법 (반드시 따를 것):**
1. 먼저 일간의 강약을 월령·통근·십신 세력으로 판단하고, 용신·희신과 기신을 정합니다.
2. 모든 항목에서 위 원국의 구체적 근거(어느 천간·지지, 어느 십신, 어느 지장간, 어느 오행 분포, 어느 합충형파해 — ${FORTUNE_YEAR}년 정미 丁未와의 관계 포함)를 최소 하나 이상 밝힙니다.
3. 막연한 표현 금지. 구체적인 월과 시기, 실행 가능한 행동을 제시합니다.

**출력 형식 (JSON - 모든 필드 필수, 키 이름과 타입을 그대로 유지):**
{
  "overall": "${FORTUNE_YEAR}년 전체 총운을 300-350자로 작성. 반드시 포함: 1) 일간의 강약·용신과 정미년 오행(정화 丁火·미토 未土)의 관계(생·극·합·충), 2) ${FORTUNE_YEAR}년 상반기/하반기 흐름(구체적 월), 3) 주의할 점과 좋은 점",

  "employment": "취업운을 250-300자로 작성. 반드시 포함: 1) 취업 성공 가능성이 높은 시기(월)와 그 근거, 2) 맞는 직종(용신·십신 근거), 3) 면접 성공 방법",

  "workplace": "직장운을 250-300자로 작성. 반드시 포함: 1) 직장 생활 흐름(관성·인성 근거), 2) 승진 적기, 3) 동료/상사 관계(비겁·관성), 4) 업무 성과 전략",

  "jobChange": "이직운을 250-300자로 작성. 반드시 포함: 1) 이직 적기(월)와 근거, 2) 피해야 할 시기(충·형·파·해 등), 3) 이직 전략, 4) 추천 분야",

  "relationships": "대인관계운을 250-300자로 작성. 반드시 포함: 1) 대인관계 흐름(비겁·인성), 2) 인맥 만들기 좋은 시기, 3) 맞는 사회 활동",

  "health": "건강운을 300-350자로 작성. 반드시 포함: 1) 건강 상태와 과다·부족 오행으로 약한 장부, 2) 주의할 신체 부위, 3) 건강이 약해지는 시기, 4) 맞는 운동, 5) 추천 식습관",

  "love": "애정운을 300-350자로 작성. 반드시 포함: 1) 애정운 흐름(재성·관성), 2) 연애운 좋은 시기(월), 3) 이성 만나는 방법, 4) 고백/프러포즈 적기",

  "marriage": "결혼운을 200-250자로 작성. 반드시 포함: 1) 결혼운 강약(배우자성·일지), 2) 결혼 적기(월), 3) 배우자 만날 시기",

  "wealth": "금전운을 300-350자로 작성. 반드시 포함: 1) 재물운(재성 강약), 2) 돈 들어오는 시기(월), 3) 재물 상승 방법, 4) 손실 막는 법",

  "investment": "투자운을 300-350자로 작성. 반드시 포함: 1) 투자 성향(식상·재성·비겁), 2) 투자 적기(월), 3) 추천 투자처, 4) 피해야 할 투자",

  "startup": "창업운을 300-350자로 작성. 반드시 포함: 1) 창업 적합성, 2) 창업 적기(월), 3) 맞는 창업 아이템, 4) 파트너 선택법",

  "business": "사업운을 300-350자로 작성. 반드시 포함: 1) 사업운 흐름, 2) 사업 확장 시기, 3) 매출 증대 전략",

  "consumption": "소비운을 200-250자로 작성. 반드시 포함: 1) 소비 패턴(재성), 2) 조심할 시기, 3) 큰 지출 적기",

  "academic": "학업운을 250-300자로 작성. 반드시 포함: 1) 학업운 흐름(인성·식상), 2) 성적 오르는 시기, 3) 맞는 학습법, 4) 시험운 좋은 시기",

  "luckyColors": ["용신·희신 오행에서 뽑은 행운의 색 3개"],
  "luckyNumbers": ["용신·희신 오행에서 뽑은 행운의 숫자 3개"],
  "luckyDirections": ["용신·희신 오행에서 뽑은 행운의 방향 3개"],

  "goodHabits": ["원국에 맞는 운이 좋아지는 습관 5가지"],
  "badHabits": ["원국에 맞는 운에 방해되는 습관 5가지"],

  "advice": "${FORTUNE_YEAR}년 핵심 조언을 300-350자로 작성. 반드시 포함: 1) 상반기 실천사항, 2) 하반기 실천사항, 3) 가장 중요한 3가지 원칙"
}

**중요 지침:**
1. 모든 필드를 반드시 작성하고, 키 이름과 타입(문자열/문자열 배열)을 바꾸지 말 것
2. 각 항목마다 위 원국의 구체적 근거(일간 강약·용신, 과다/부족 오행, 십신, 지장간, 12운성, 합충형파해, 대운)를 최소 하나 이상 인용해 풀이
3. 구체적인 월과 시기 명시 (예: "양력 3월과 9월", "5~6월")
4. 긍정/부정 요소 균형있게 제시 — 충·형·파·해, 공망, 과다 오행도 솔직히 짚고 대비책 제시. 뻔한 덕담·일반론 금지
5. 사주 오행과 ${FORTUNE_YEAR}년 정미(丁未, 火·土) 상호작용을 반드시 언급
6. 지정된 글자 수(공백 포함)를 지켜 작성하고, 분량을 크게 초과해 JSON이 잘리지 않도록 할 것
7. JSON 외의 텍스트(코드블록·설명·인사말)는 절대 출력하지 말 것`;
}

export async function interpretSaju(
  pillars: SajuPillars,
  gender: string,
  language: string = 'ko',
  enriched?: EnrichedSajuData
): Promise<FortuneResult> {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        { role: 'system', content: getSystemPrompt(language) },
        { role: 'user', content: getUserPrompt(pillars, gender, language, enriched) }
      ],
      temperature: 0.7,
      max_tokens: 5000,
      response_format: { type: 'json_object' }
    });

    const result = completion.choices[0].message.content;
    if (!result) {
      throw new Error(language === 'en' ? 'Empty response from ChatGPT.' : 'ChatGPT 응답이 비어있습니다.');
    }

    const parsed = JSON.parse(result) as FortuneResult;
    return parsed;
  } catch (error) {
    console.error('Error interpreting Saju:', error);
    if (error instanceof SyntaxError) {
      console.error('JSON parse error. Raw content might be truncated.');
    }
    throw new Error(language === 'en' ? 'Error interpreting fortune.' : '운세 해석 중 오류가 발생했습니다.');
  }
}
