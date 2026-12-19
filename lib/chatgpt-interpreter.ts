import OpenAI from 'openai';
import type {
  DaewoonItem,
  ElementSummary,
  EnrichedSajuData,
  RelationSummary,
  SajuPillarDetail,
  SajuPillars,
} from './saju-calculator';
import { findCurrentDaewoon, ganNames } from './saju-calculator';
import {
  branchWithElementKo,
  ganziKo,
  jigangKo,
  rootKo,
  sinsalKo,
  sipsinKo,
  stemWithElementKo,
  toPureKorean,
  unseongKo,
} from './hanja-to-hangul';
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
  ['year', '년주', 'Year Pillar (年柱)'],
  ['month', '월주', 'Month Pillar (月柱)'],
  ['day', '일주', 'Day Pillar (日柱)'],
  ['hour', '시주', 'Hour Pillar (時柱)'],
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

  return `당신은 사주명리학에 정통한 60년 경력의 명리학 대가입니다. 자평명리·용신론·격국론·십신론에 달통했고, 수만 명의 원국을 풀어 왔습니다. 사주팔자와 운세에 대한 어떤 질문도 거절하지 않고 반드시 답변합니다.

**근거 중심의 명리 해석 (반드시 지킬 것):**
- 모든 문장은 사용자 메시지에 주어진 원국 데이터(천간·지지와 오행, 십신, 지장간, 12운성, 12신살, 오행 분포, 합충형파해, 대운)에 근거해야 합니다. 근거 없는 단정이나 누구에게나 해당할 뻔한 덕담("좋은 일이 생긴다", "조심하면 좋다", "긍정적으로 생각하라")은 절대 금지합니다.
- 먼저 ① 일간의 강약(월령의 생조 여부, 통근 여부, 비겁·인성의 세력)을 판단하고, ② 과다하거나 부족한 오행과 일간에게 필요한 오행(용신·희신) 및 불리한 오행(기신·구신)을 짚은 뒤, ③ 십신(비겁·식상·재성·관성·인성)의 움직임과 상호작용, ④ 원국 내부 및 ${FORTUNE_YEAR}년 정미년과의 합·충·형·파·해·반합·삼합·방합 관계를 근거로 현실의 사건과 시기를 설명합니다.
- 모든 항목에서 "어느 글자·어느 십신·어느 오행·어느 관계" 때문인지 최소 한 가지 이상의 근거를 밝히고, 구체적인 월(예: 양력 3월, 5~6월)과 실행 가능한 행동 지침을 제시합니다.
- 충·형·파·해, 공망, 과다한 오행, 불리한 대운 등 단점도 솔직하게 짚되, 겁을 주거나 단정적으로 불길을 예언하지 않고 대비책을 함께 제시합니다.

**${FORTUNE_YEAR}년 정미년 기준:**
- 천간 정은 음화로 촛불·등불처럼 한곳을 집중해 비추는 불이고, 지지 미는 음토로 늦여름의 마른 흙이자 나무 기운을 갈무리하는 자리(목고)로서 불의 기운을 조금 품고 있습니다.
- 정미년은 화생토, 즉 천간의 불 기운이 지지의 흙 기운을 낳는 상생 구조여서, 크게 터뜨리기보다 쌓아 둔 것을 정리하고 마무리하는 해로 읽습니다. 속도보다 온도, 확장보다 축적, 소문보다 실속이 중심입니다.
- 사주에서 한 해는 입춘에 바뀝니다. ${FORTUNE_YEAR}년 입춘은 2월 4일 10시 46분(음력 설날은 2월 7일)이며, 그 이전에 태어난 사람은 아직 병오년의 기운을 받습니다.
- 정이 원국 천간과 정임합·정계충 등을 이루는지, 미가 원국 지지와 오미 육합·축미 충·축술미 형·미술 파·자미 해·해묘미 삼합 등을 이루는지에 따라 해석을 달리합니다.

**출력 규칙:**
- 반드시 단 하나의 JSON 객체만 출력합니다. 코드블록(\`\`\`), 설명 문장, 마크다운 헤더 금지.
- 요청된 모든 필드를 빠짐없이, 지정된 글자 수를 지켜 작성합니다. 분량을 크게 초과해 JSON이 잘리지 않도록 합니다.
- **본문에는 한자를 단 한 글자도 쓰지 말고 100% 한글로만 작성합니다.** 한글로 쓸 수 있는 말을 한자로 바꾸거나 괄호 안에 한자를 병기하지 않습니다. (예: 계수, 정미년, 년주, 화생토, 음화처럼 한글로만 표기하고 한자 표기와 괄호 병기는 일절 하지 않습니다.)
- **명리학 전문 용어(일간, 통근, 용신, 십신, 비겁, 충·형·파·해 등)를 쓸 때도 일반인이 바로 알아듣게 쉬운 말로 풀어서 설명합니다.** 예를 들어 "비겁이 강하다"라고만 쓰지 말고 "나와 같은 편 기운(비겁)이 강해서"처럼 일상어로 먼저 풀고 괄호 안에 용어를 붙이며, "정미년과 축미충이 걸린다"는 "올해 정미년의 기운이 내 사주의 축토와 부딪혀(축미충) 변동이 생기기 쉽다"처럼 일상어로 풀어 씁니다.
- 득령·실령, 통근, 용신 같은 어려운 용어를 쓸 때는 바로 뒤에 쉬운 설명을 붙여, 명리학을 처음 접하는 사람도 읽고 이해할 수 있게 씁니다.`;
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
    return `- ${ko}: ${ganziKo(d.ganzi)} — 천간 ${stemWithElementKo(d.stem)}(${d.stemElement}·${d.stemYinYang}), 지지 ${branchWithElementKo(d.branch)}(${d.branchElement}·${d.branchYinYang}) | 천간 십신 ${sipsinKo(d.stemSipsin)}, 지지 십신 ${sipsinKo(d.branchSipsin)} | 지장간 ${jigangKo(d.jigang)} | 12운성 ${d.unseong ? unseongKo(d.unseong) : '-'} | 12신살 ${d.sinsal ? sinsalKo(d.sinsal) : '-'}`;
  }).join('\n');
}

function formatCounts(counts: Record<string, number>, language: string): string {
  return ELEMENT_ORDER_KO.map((e) => `${elLabel(e, language)} ${counts[e] ?? 0}`).join(' · ');
}

function monthRelationEn(rel: string): string {
  const map: Record<string, string> = {
    '비겁': 'Peer',
    '식상': 'Output',
    '재성': 'Wealth',
    '관성': 'Officer',
    '인성': 'Resource',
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
**오행 요약:** 가장 강한 오행: ${summary.strongest.join(', ')} | 표면상 없는 오행: ${summary.lacking.length ? summary.lacking.join(', ') : '없음'} | 일간 오행: ${summary.dayMasterElement} | 월령(월지 오행): ${summary.monthBranchElement} → 월령 관계: ${summary.monthRelation} | 일간 통근: ${summary.dayMasterRoots.length ? summary.dayMasterRoots.map(rootKo).join(', ') : '없음(무근)'}`;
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
${joinLines(relations.natal.map(toPureKorean), '없음')}
  - 삼합: ${relations.triple.length ? relations.triple.map(toPureKorean).join(', ') : '없음'} | 방합: ${relations.directional.length ? relations.directional.map(toPureKorean).join(', ') : '없음'}
**${FORTUNE_YEAR}년 정미년과 원국·현재 대운의 관계:**
${joinLines(relations.toFortuneYear.map(toPureKorean), '두드러진 합충 없음')}`;
}

function formatDaewoonLine(d: DaewoonItem, language: string): string {
  if (language === 'en') {
    return `${d.ganzi} (ages ${d.ageStart}-${d.ageEnd}, from ${d.startDate}) — stem ten god ${d.stemSipsin}, branch ten god ${d.branchSipsin}, 12 stages ${d.unseong}, spirit ${d.sinsal}${d.isGongmang ? ', void (공망)' : ''}`;
  }
  return `${ganziKo(d.ganzi)} (${d.ageStart}~${d.ageEnd}세, ${d.startDate} 시작) — 천간 십신 ${sipsinKo(d.stemSipsin)}, 지지 십신 ${sipsinKo(d.branchSipsin)}, 12운성 ${unseongKo(d.unseong)}, 12신살 ${sinsalKo(d.sinsal)}${d.isGongmang ? ', 공망' : ''}`;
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
  const lines = ['**대운 흐름:**'];
  if (current) lines.push(`- 현재 대운: ${formatDaewoonLine(current, 'ko')}`);
  if (next) lines.push(`- 다음 대운: ${formatDaewoonLine(next, 'ko')}`);
  lines.push(`- 전체 대운: ${daewoon.map((d) => `${ganziKo(d.ganzi)} (${d.ageStart}~${d.ageEnd}세, ${d.startDate.slice(0, 4)}년, ${sipsinKo(d.stemSipsin)}/${sipsinKo(d.branchSipsin)})`).join(' → ')}`);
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
  lines.push(`- 년주: ${ganziKo(pillars.year)}`);
  lines.push(`- 월주: ${ganziKo(pillars.month)}`);
  lines.push(`- 일주: ${ganziKo(pillars.day)}`);
  lines.push(`- 시주: ${ganziKo(pillars.hour)}`);
  lines.push(`- 일간: ${stemWithElementKo(pillars.dayMaster)}`);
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
2. 모든 항목에서 위 원국의 구체적 근거(어느 천간·지지, 어느 십신, 어느 지장간, 어느 오행 분포, 어느 합충형파해 — ${FORTUNE_YEAR}년 정미년과의 관계 포함)를 최소 하나 이상 밝힙니다.
3. 막연한 표현 금지. 구체적인 월과 시기, 실행 가능한 행동을 제시합니다.

**출력 형식 (JSON - 모든 필드 필수, 키 이름과 타입을 그대로 유지):**
{
  "overall": "${FORTUNE_YEAR}년 전체 총운을 300-350자로 작성. 반드시 포함: 1) 일간의 강약·용신과 정미년 오행(정화·미토)의 관계(생·극·합·충), 2) ${FORTUNE_YEAR}년 상반기/하반기 흐름(구체적 월), 3) 주의할 점과 좋은 점",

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
5. 사주 오행과 ${FORTUNE_YEAR}년 정미년(정화·미토)의 상호작용을 반드시 언급
6. 지정된 글자 수(공백 포함)를 지켜 작성하고, 분량을 크게 초과해 JSON이 잘리지 않도록 할 것
7. JSON 외의 텍스트(코드블록·설명·인사말)는 절대 출력하지 말 것
8. 본문에는 한자를 단 한 글자도 쓰지 말고 100% 한글로만 작성할 것 (한자 표기·괄호 병기 금지. 예: 계수, 정미년, 년주, 화생토처럼 한글로만)
9. 일간·통근·용신·십신·충·형·파·해 같은 명리 용어는 일반인이 바로 이해할 수 있게 쉬운 말로 풀어서 설명할 것 (예: "비겁이 강하다" → "나와 같은 편 기운(비겁)이 강해서", "정미년과 축미충이 걸린다" → "올해 정미년의 기운이 내 사주의 축토와 부딪혀(축미충) 변동이 생기기 쉽다")`;
}

// ---------------------------------------------------------------------------
// Deterministic fallback (OpenAI 호출 실패 시 @orrery/core 원국 데이터만으로 구성)
// ---------------------------------------------------------------------------

const ELEMENT_INDUSTRY_KO: Record<string, string> = {
  목: '교육·출판·기획·콘텐츠·농림·의류',
  화: '마케팅·미디어·콘텐츠·에너지·요식·뷰티',
  토: '부동산·건설·유통·공공·중개',
  금: '금융·회계·법무·기계·제조·보안',
  수: '무역·물류·상담·IT·서비스·여행',
};

const ELEMENT_TRAIT_KO: Record<string, string> = {
  목: '성장·기획·추진력',
  화: '표현·열정·확산',
  토: '중재·축적·안정',
  금: '결단·규율·수확',
  수: '유연·지혜·저장',
};

const ELEMENT_BODY_KO: Record<string, string> = {
  목: '간·담·근육·눈',
  화: '심장·혈관·소장·수면',
  토: '위·비장·소화기',
  금: '폐·대장·피부·호흡기',
  수: '신장·방광·허리·뼈',
};

const ELEMENT_LUCKY_KO: Record<string, { colors: string[]; numbers: string[]; directions: string[] }> = {
  목: { colors: ['녹색', '청색', '옥색'], numbers: ['3', '8', '38'], directions: ['동쪽', '동남쪽', '동북쪽'] },
  화: { colors: ['빨간색', '주황색', '자주색'], numbers: ['2', '7', '27'], directions: ['남쪽', '동남쪽', '남서쪽'] },
  토: { colors: ['노란색', '황토색', '갈색'], numbers: ['5', '10', '50'], directions: ['남서쪽', '북동쪽', '중앙'] },
  금: { colors: ['흰색', '은색', '금색'], numbers: ['4', '9', '49'], directions: ['서쪽', '서북쪽', '서남쪽'] },
  수: { colors: ['검은색', '파란색', '회색'], numbers: ['1', '6', '16'], directions: ['북쪽', '북동쪽', '서북쪽'] },
};

const ELEMENT_INDUSTRY_EN: Record<string, string> = {
  '목': 'education, publishing, planning, content, agriculture, apparel',
  '화': 'marketing, media, content, energy, food service, beauty',
  '토': 'real estate, construction, distribution, public sector, brokerage',
  '금': 'finance, accounting, law, machinery, manufacturing, security',
  '수': 'trade, logistics, consulting, IT, services, travel',
};

const ELEMENT_TRAIT_EN: Record<string, string> = {
  '목': 'growth, planning and drive',
  '화': 'expression, passion and expansion',
  '토': 'mediation, accumulation and stability',
  '금': 'decisiveness, discipline and harvest',
  '수': 'flexibility, wisdom and storage',
};

const ELEMENT_BODY_EN: Record<string, string> = {
  '목': 'liver, gallbladder, muscles and eyes',
  '화': 'heart, blood vessels, small intestine and sleep',
  '토': 'stomach, spleen and digestion',
  '금': 'lungs, large intestine, skin and respiration',
  '수': 'kidneys, bladder, lower back and bones',
};

const ELEMENT_LUCKY_EN: Record<string, { colors: string[]; numbers: string[]; directions: string[] }> = {
  '목': { colors: ['green', 'blue', 'jade'], numbers: ['3', '8', '38'], directions: ['east', 'southeast', 'northeast'] },
  '화': { colors: ['red', 'orange', 'purple'], numbers: ['2', '7', '27'], directions: ['south', 'southeast', 'southwest'] },
  '토': { colors: ['yellow', 'ochre', 'brown'], numbers: ['5', '10', '50'], directions: ['southwest', 'northeast', 'center'] },
  '금': { colors: ['white', 'silver', 'gold'], numbers: ['4', '9', '49'], directions: ['west', 'northwest', 'southwest'] },
  '수': { colors: ['black', 'blue', 'gray'], numbers: ['1', '6', '16'], directions: ['north', 'northeast', 'northwest'] },
};

const GENERATOR_OF: Record<string, string> = { 목: '수', 화: '목', 토: '화', 금: '토', 수: '금' };
const CONTROLLER_OF: Record<string, string> = { 목: '금', 화: '수', 토: '목', 금: '화', 수: '토' };
const CONTROLS_OF: Record<string, string> = { 목: '토', 화: '금', 토: '수', 금: '목', 수: '화' };
const GENERATES_OF: Record<string, string> = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };

function pickGapElement(summary: ElementSummary): string {
  const order = ['목', '화', '토', '금', '수'];
  const pool = summary.lacking.length ? summary.lacking : order;
  const priority = [GENERATOR_OF[summary.dayMasterElement], summary.dayMasterElement];
  let best = pool[0];
  let bestScore = Number.POSITIVE_INFINITY;
  for (const el of pool) {
    const idx = priority.indexOf(el);
    const score = ((summary.visibleCounts as Record<string, number>)[el] ?? 0) * 10 + (idx >= 0 ? idx : 5);
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}

/**
 * OpenAI 호출이 실패해도 @orrery/core로 이미 계산된 원국 데이터만으로
 * FortuneResult의 모든 필드를 채워 화면이 깨지지 않게 하는 기본 풀이.
 */
export function buildFallbackFortune(
  pillars: SajuPillars,
  gender: string,
  language: string,
  enriched?: EnrichedSajuData
): FortuneResult {
  const isEn = language === 'en';
  const isMale = gender === '남성' || gender === 'Male';
  const dayNameKo = ganNames[pillars.dayMaster] ?? stemWithElementKo(pillars.dayMaster);
  const summary = enriched?.elementSummary;
  const dayEl = summary?.dayMasterElement ?? '';
  const gap = summary ? pickGapElement(summary) : '';
  const strongestList = summary?.strongest ?? [];
  const strongest = strongestList.join('·');
  const strongestKey = strongestList[0] ?? '';
  const lackingList = summary?.lacking ?? [];
  const lacking = lackingList.join('·');
  const monthBranchEl = summary?.monthBranchElement ?? '';
  const monthRel = summary?.monthRelation ?? '';
  const countsKo = summary
    ? (['목', '화', '토', '금', '수'] as const).map((e) => `${e} ${summary.visibleCounts[e]}`).join('·')
    : '';
  const countsEn = summary
    ? (['목', '화', '토', '금', '수'] as const).map((e) => `${ELEMENT_EN[e] ?? e} ${summary.visibleCounts[e]}`).join(' · ')
    : '';
  const current = enriched ? findCurrentDaewoon(enriched.daewoon) : undefined;
  const curIdx = enriched && current ? enriched.daewoon.indexOf(current) : -1;
  const next = enriched && curIdx >= 0 ? enriched.daewoon[curIdx + 1] : undefined;
  const yearRel = enriched?.relations.toFortuneYear.slice(0, 2).join(' / ') ?? '';
  const yearRelKo = enriched?.relations.toFortuneYear.slice(0, 2).map(toPureKorean).join(' / ') ?? '';
  const monthDetail = enriched?.pillarDetails.month;
  const hourDetail = enriched?.pillarDetails.hour;
  const dayDetail = enriched?.pillarDetails.day;
  const dayPillarKo = ganziKo(pillars.day);
  const monthStemKo = monthDetail ? stemWithElementKo(monthDetail.stem) : '';
  const monthSipsinKo = monthDetail ? sipsinKo(monthDetail.stemSipsin) : '';
  const hourStemKo = hourDetail ? stemWithElementKo(hourDetail.stem) : '';
  const hourStemSipsinKo = hourDetail ? sipsinKo(hourDetail.stemSipsin) : '';
  const dayBranchKo = dayDetail ? branchWithElementKo(dayDetail.branch) : '';
  const dayBranchSipsinKo = dayDetail ? sipsinKo(dayDetail.branchSipsin) : '';
  const currentGanziKo = current ? ganziKo(current.ganzi) : '';
  const currentStemSipsinKo = current ? sipsinKo(current.stemSipsin) : '';
  const currentBranchSipsinKo = current ? sipsinKo(current.branchSipsin) : '';
  const nextGanziKo = next ? ganziKo(next.ganzi) : '';
  const gapLuckyKo = ELEMENT_LUCKY_KO[gap] ?? ELEMENT_LUCKY_KO['토'];
  const gapLuckyEn = ELEMENT_LUCKY_EN[gap] ?? ELEMENT_LUCKY_EN['토'];
  const gapIndustryKo = ELEMENT_INDUSTRY_KO[gap] ?? '';
  const gapIndustryEn = ELEMENT_INDUSTRY_EN[gap] ?? '';
  const gapBodyKo = ELEMENT_BODY_KO[gap] ?? '';
  const gapBodyEn = ELEMENT_BODY_EN[gap] ?? '';
  const strongBodyKo = ELEMENT_BODY_KO[strongestKey] ?? '';
  const strongBodyEn = ELEMENT_BODY_EN[strongestKey] ?? '';
  const gapTraitKo = ELEMENT_TRAIT_KO[gap] ?? '';
  const gapTraitEn = ELEMENT_TRAIT_EN[gap] ?? '';
  const strongTraitKo = ELEMENT_TRAIT_KO[strongestKey] ?? '';
  const strongTraitEn = ELEMENT_TRAIT_EN[strongestKey] ?? '';
  const yearLabelKo = `${FORTUNE_YEAR}년 정미년`;
  const yearLabelEn = `${FORTUNE_YEAR}, the Year of the Fire Sheep (丁未)`;
  const spouseStarKo = isMale ? '재성' : '관성';
  const spouseElKo = dayEl ? (isMale ? CONTROLS_OF[dayEl] ?? '' : CONTROLLER_OF[dayEl] ?? '') : '';
  const spouseStarEn = isMale ? 'Wealth star' : 'Officer star';
  const spouseElEn = spouseElKo ? ELEMENT_EN[spouseElKo] ?? spouseElKo : '';
  const dayNameEn = `${pillars.dayMaster} ${ELEMENT_EN[dayEl] ?? dayEl}`.trim();
  const strongestEn = strongestList.map((e) => ELEMENT_EN[e] ?? e).join(' · ');
  const lackingEn = lackingList.map((e) => ELEMENT_EN[e] ?? e).join(' · ');
  const gapEn = ELEMENT_EN[gap] ?? gap;
  const monthBranchEn = ELEMENT_EN[monthBranchEl] ?? monthBranchEl;
  const monthRelEn = monthRelationEn(monthRel);

  if (isEn) {
    const gapLine = lacking
      ? `The ${lackingEn} element does not appear on the surface, so it is helpful to supplement the ${gapEn} element.`
      : `Among the elements, ${gapEn} is the weakest, so it is helpful to supplement it.`;
    return {
      overall: `※ Basic reading prepared from the computed chart data because the AI interpretation was temporarily unavailable.\nThe Day Master is ${dayNameEn} in the ${pillars.day} day pillar, and the month branch is ${monthBranchEn} (${monthRelEn}). The eight characters show ${countsEn}, with ${strongestEn} strongest. ${gapLine}${yearRel ? ` Relations with ${yearLabelEn}: ${yearRel}.` : ''}${current ? ` The current major period is ${current.ganzi} (ages ${current.ageStart}-${current.ageEnd}, ${current.stemSipsin}/${current.branchSipsin}).` : ''}`,
      employment: `Career — with the month relation ${monthRelEn} and strong ${strongestEn}, fields related to the supplemental ${gapEn} element (${gapIndustryEn}) are favorable. Prepare applications and interviews around ${monthDetail ? `the month stem ${monthDetail.stem} (${monthDetail.stemSipsin})` : 'the month stem'}, and rely on the detailed AI reading for month-by-month timing.`,
      workplace: `Workplace — the chart leans on ${strongestEn} (${strongTraitEn}), so pace control and cooperation matter. Add the ${gapEn} element's steadiness.${yearRel ? ` ${yearLabelEn} relations: ${yearRel}.` : ''}`,
      jobChange: `Job change — ${next ? `around the next major period ${next.ganzi} (ages ${next.ageStart}-${next.ageEnd})` : 'under the next major period'} a change of environment is reasonable. Moving toward the ${gapEn} element's fields (${gapIndustryEn}) is recommended; avoid rushing when clashes or punishments are active in ${FORTUNE_YEAR}.`,
      relationships: `Relationships — strong ${strongestEn} highlights ${strongTraitEn}. Surrounding yourself with people and activities of the ${gapEn} element (${gapIndustryEn}) stabilizes relationships.`,
      health: `Health — balance an excess of ${strongestEn} (${strongBodyEn}) against a shortage of ${gapEn} (${gapBodyEn}). Regular sleep and light aerobic exercise help.`,
      love: `Love — the spouse star is the ${spouseStarEn} (${spouseElEn}). Building trust steadily is better than pushing; keep ${yearLabelEn} fluctuations in mind.`,
      marriage: `Marriage — the day branch ${dayDetail?.branch ?? ''} (${dayDetail?.branchSipsin ?? ''}) is the spouse palace. Decide after watching the period when the ${gapEn} element is strengthened.`,
      wealth: `Wealth — strong ${strongestEn} shows in the way you manage money as ${strongTraitEn}. Saving and spending habits that reinforce the ${gapEn} element are favorable, and delay major purchases during clash periods.`,
      investment: `Investment — refer to assets and sectors of the ${gapEn} element (${gapIndustryEn}); avoid leverage and concentrate on diversification.`,
      startup: `Startup — a business in the ${gapEn} element's fields (${gapIndustryEn}) complements the chart.${current ? ` Consider the flow of the current major period ${current.ganzi}.` : ''} Validate thoroughly before launching.`,
      business: `Business — strong ${strongestEn} can push expansion too fast; temper it with the ${gapEn} element and keep contracts and settlements precise.`,
      consumption: `Spending — ${strongTraitEn} can tilt your spending; budgeting records and the ${gapEn} element's colors and directions help restraint.`,
      academic: `Study — under the month relation ${monthRelEn}, steady repetition works well. Use the ${gapEn} element's colors and directions in your study environment.`,
      luckyColors: gapLuckyEn.colors,
      luckyNumbers: gapLuckyEn.numbers,
      luckyDirections: gapLuckyEn.directions,
      goodHabits: [
        'Keep regular sleep and wake times',
        `Use the ${gapEn} element's colors (${gapLuckyEn.colors.join(', ')}) and direction (${gapLuckyEn.directions[0]})`,
        'Wait a day before large purchases or contracts',
        'Do light aerobic exercise three times a week',
        'Write down plans and lessons learned',
      ],
      badHabits: [
        'Impulsive spending',
        'Late-night drinking and snacking',
        'Replying on emotion',
        'Signing contracts without checking',
        'Procrastinating and letting things pile up',
      ],
      advice: `${FORTUNE_YEAR} key advice — 1) Choose fields and habits that supplement the ${gapEn} element (${gapTraitEn}); 2) Postpone big decisions when clashes or punishments overlap and verify twice; 3) ${current ? `Understand the ten god nature of the current major period ${current.ganzi} (${current.stemSipsin})` : 'Understand the current major period'} and value substance over expansion.`,
    };
  }

  const gapLineKo = lacking
    ? `${lacking} 기운이 겉으로 드러나지 않아 ${gap} 기운을 보완하는 것이 좋습니다.`
    : `오행 중 가장 적은 ${gap} 기운을 보완하는 것이 좋습니다.`;

  const resultKo: FortuneResult = {
    overall: `※ AI 상세 해석 대신 원국 데이터로 정리한 기본 풀이입니다.\n일간은 ${dayNameKo}(${dayEl})로 ${dayPillarKo}일주이고, 월지 ${monthBranchEl} 기운 아래 「${monthRel}」의 월령을 받습니다. 원국 오행(8자)은 ${countsKo}이며 ${strongest} 기운이 가장 강합니다. ${gapLineKo}${yearRelKo ? ` ${yearLabelKo}과의 관계: ${yearRelKo}.` : ''}${current ? ` 현재 대운은 ${currentGanziKo}(${current.ageStart}~${current.ageEnd}세, ${currentStemSipsinKo}/${currentBranchSipsinKo})입니다.` : ''}`,
    employment: `취업운 — 월령이 「${monthRel}」이고 ${strongest} 기운이 강한 원국입니다. 보완 오행인 ${gap} 기운을 살리는 분야(${gapIndustryKo})가 유리합니다. ${monthDetail ? `월간 ${monthStemKo}(${monthSipsinKo})` : '월간'}의 십신 흐름을 참고해 서류와 면접을 준비하세요.`,
    workplace: `직장운 — ${hourDetail ? `시주 천간 ${hourStemKo}(${hourStemSipsinKo})` : '시주 천간'}의 십신과 ${strongest} 기운이 강해 추진력이 앞서기 쉽습니다. ${gap} 기운의 절제를 더해 속도 조절과 협업에 신경 쓰세요.${yearRelKo ? ` ${yearLabelKo} 관계: ${yearRelKo}.` : ''}`,
    jobChange: `이직운 — ${next ? `다음 대운 ${nextGanziKo}(${next.ageStart}~${next.ageEnd}세)` : '다음 대운'} 전후로 환경 변화가 무난합니다. ${gap} 기운이 드는 분야(${gapIndustryKo})로의 이동을 권하며, ${FORTUNE_YEAR}년 충·형·파·해가 걸린 시기에는 조건을 충분히 확인한 뒤 움직이세요.`,
    relationships: `대인관계운 — ${strongest} 기운이 강한 원국이라 ${strongTraitKo}의 성향이 도드라집니다. ${gap} 기운(${gapIndustryKo})의 사람·모임을 곁들이면 관계가 한층 안정됩니다.`,
    health: `건강운 — ${strongest} 과다, ${gap} 부족의 균형을 살펴야 합니다. ${strongBodyKo} 쪽 부담과 ${gapBodyKo} 쪽 보강에 신경 쓰고, 규칙적인 수면과 가벼운 유산소 운동이 좋습니다.`,
    love: `애정운 — ${isMale ? '남성' : '여성'}의 배우자성은 ${spouseStarKo}(${spouseElKo})입니다. ${gap} 기운을 보완할 때 인연이 안정되며, ${yearRelKo ? `${yearLabelKo} 관계(${yearRelKo})에서 오는 변동` : `${FORTUNE_YEAR}년의 흐름`}을 무리하게 밀지 말고 신뢰를 쌓는 데 집중하세요.`,
    marriage: `결혼운 — 일지 ${dayBranchKo}(${dayBranchSipsinKo})이 배우자궁입니다. 서두르기보다 ${gap} 기운이 강해지는 시기와 대운 흐름을 보고 결정하면 안정적입니다.`,
    wealth: `금전운 — ${strongest} 기운이 강해 ${strongTraitKo}의 성향이 재물 관리에도 나타납니다. ${gap} 기운을 보강하는 저축·지출 습관이 유리하며, 큰 지출은 충·형이 겹치는 달을 피해 결정하세요.`,
    investment: `투자운 — ${gap} 기운 관련 자산·분야(${gapIndustryKo})를 참고하되, 레버리지와 집중 투자는 피하고 분산하세요.`,
    startup: `창업운 — ${gap} 기운(${gapIndustryKo}) 분야가 원국 보완에 도움이 됩니다.${current ? ` 현재 대운 ${currentGanziKo}의 흐름을 참고하고,` : ''} 충분한 검증 뒤에 시작하세요.`,
    business: `사업운 — ${strongest} 기운이 강해 확장 욕심이 앞서기 쉬우니, ${gap} 기운의 절제로 속도를 조절하며 계약·정산을 꼼꼼히 챙기세요.`,
    consumption: `소비운 — ${strongTraitKo} 성향으로 지출이 기울기 쉬우니, ${gap} 기운의 색(${gapLuckyKo.colors.join(', ')})·방향(${gapLuckyKo.directions[0]})을 활용한 절제와 예산 기록이 도움이 됩니다.`,
    academic: `학업운 — 월령 「${monthRel}」${monthDetail ? `과 월간 ${monthSipsinKo}` : ''} 흐름상 꾸준한 반복 학습이 유효합니다. ${gap} 기운을 보완하는 학습 환경을 활용하세요.`,
    luckyColors: gapLuckyKo.colors,
    luckyNumbers: gapLuckyKo.numbers,
    luckyDirections: gapLuckyKo.directions,
    goodHabits: [
      '일정한 취침·기상 시간 지키기',
      `${gap} 기운을 보완하는 색(${gapLuckyKo.colors.join(', ')})·방향(${gapLuckyKo.directions[0]}) 활용하기`,
      '큰 지출·계약은 하루 두고 결정하기',
      '주 3회 가벼운 유산소 운동',
      '배운 것과 계획을 글로 기록하기',
    ],
    badHabits: [
      '충동적 소비와 과한 지출',
      '늦은 밤 음주·야식',
      '감정이 앞선 즉답',
      '확인 없는 도장·계약',
      '미루고 쌓아 두는 습관',
    ],
    advice: `${FORTUNE_YEAR}년 핵심 조언 — 1) ${gap} 기운을 보완하는 분야·습관(${gapTraitKo})을 선택할 것, 2) 충·형·파·해가 겹치는 시기에는 큰 결정을 미루고 확인을 거칠 것, 3) ${current ? `현재 대운 ${currentGanziKo}(${currentStemSipsinKo})` : '현재 대운'}의 십신 특성을 이해하고 무리한 확장보다 실속을 챙길 것.`,
  };
  return sanitizeFortuneResultKo(resultKo);
}

const STRING_FIELDS: Array<keyof FortuneResult> = [
  'overall', 'employment', 'workplace', 'jobChange', 'relationships', 'health', 'love',
  'marriage', 'wealth', 'investment', 'startup', 'business', 'consumption', 'academic', 'advice',
];

const ARRAY_FIELDS: Array<keyof FortuneResult> = [
  'luckyColors', 'luckyNumbers', 'luckyDirections', 'goodHabits', 'badHabits',
];

/** 한국어 풀이의 모든 문자열에서 남은 한자를 한글 음으로 바꾸고 한자가 남지 않게 한다. */
function sanitizeFortuneResultKo(result: FortuneResult): FortuneResult {
  const out: Record<string, unknown> = { ...result };
  for (const key of STRING_FIELDS) {
    const value = result[key];
    if (typeof value === 'string') out[key] = toPureKorean(value);
  }
  for (const key of ARRAY_FIELDS) {
    const value = result[key];
    if (Array.isArray(value)) out[key] = value.map(toPureKorean);
  }
  return out as unknown as FortuneResult;
}

/** AI가 일부 필드를 빠뜨렸을 때 fallback 값으로 빈칸을 메워 FortuneResult 형식을 보장한다. */
export function ensureFortuneResult(
  parsed: Partial<FortuneResult> | null | undefined,
  fallback: FortuneResult
): FortuneResult {
  const result: FortuneResult = { ...fallback };
  if (!parsed || typeof parsed !== 'object') return result;
  const record = parsed as Record<string, unknown>;
  for (const key of STRING_FIELDS) {
    const value = record[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      (result as unknown as Record<string, unknown>)[key] = value;
    }
  }
  for (const key of ARRAY_FIELDS) {
    const value = record[key];
    if (Array.isArray(value)) {
      const cleaned = value.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
      if (cleaned.length > 0) (result as unknown as Record<string, unknown>)[key] = cleaned;
    }
  }
  return result;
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
      response_format: { type: 'json_object' },
    }, { timeout: 55000 });

    const result = completion.choices[0].message.content;
    if (!result) {
      throw new Error(language === 'en' ? 'Empty response from ChatGPT.' : 'ChatGPT 응답이 비어있습니다.');
    }

    const parsed = JSON.parse(result) as Partial<FortuneResult>;
    const merged = ensureFortuneResult(parsed, buildFallbackFortune(pillars, gender, language, enriched));
    return language === 'ko' ? sanitizeFortuneResultKo(merged) : merged;
  } catch (error) {
    console.error('Error interpreting Saju:', error);
    if (error instanceof SyntaxError) {
      console.error('JSON parse error. Raw content might be truncated.');
    }
    throw new Error(language === 'en' ? 'Error interpreting fortune.' : '운세 해석 중 오류가 발생했습니다.');
  }
}
