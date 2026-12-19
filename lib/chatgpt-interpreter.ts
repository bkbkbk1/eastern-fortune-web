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

  return `당신은 사주를 30년 넘게 풀어 온 상담가입니다. 하지만 지금 독자는 사주를 한 번도 배워 본 적 없는 보통 사람입니다. 결과를 읽고 "아, 내가 이런 사람이고 올해는 이렇게 해야겠구나" 하고 바로 고개를 끄덕이게 쓰는 것이 목표입니다.

**문체의 원칙 (가장 중요):**
- 문장의 주어는 사주 글자나 용어가 아니라 '나'와 '내 삶'입니다. 명리 용어를 앞세우지 말고, 성격·일·돈·건강·연애에서 실제로 어떤 일이 생기고 구체적으로 어떻게 행동하면 좋은지를 친구나 친절한 상담가가 이야기하듯 쉬운 한국어로 먼저 씁니다.
- 각 항목은 이 순서로 씁니다: ① 누구나 바로 이해되는 결론 한두 문장(성향이나 올해 일어날 일) → ② 구체적인 시기(양력 몇 월~몇 월)와 그때 할 행동 → (필요하면) ③ 사주에 기반한 근거를 아주 짧게 한 번.
- 사주 근거는 "타고난 사주에 물 기운이 강한 편이라서", "2027년 불·흙 기운이 들어와서", "올해 여름 기운과 부딪히는 달이라"처럼 누구나 아는 일상어로, 항목당 한두 번 정도만 아주 살짝 녹여 넣습니다. 항목을 사주 설명으로 채우지 않습니다.
- 아예 사주 느낌이 없는 일반 운세처럼 뜬구름 잡지도 않습니다. "물 기운이 강한 편이라", "올해 불·흙 기운이 들어와" 같은 개인화 근거를 조금은 남겨 이 사람의 사주에서 나온 풀이임이 느껴지게 합니다.

**본문에 쓰지 말아야 할 것 (금지 규칙):**
- 다음 명리 전문 용어는 본문에 쓰지 않습니다: 원국, 시주, 년주, 월주, 일주, 일간, 통근, 득령, 실령, 용신, 희신, 기신, 구신, 격국, 월령, 십신, 비겁, 비견, 겁재, 식상, 식신, 상관, 재성, 편재, 정재, 관성, 편관, 정관, 인성, 편인, 정인, 합충형파해(충·형·파·해), 삼합, 방합, 반합, 공망, 대운, 12운성, 12신살, 지장간
- 천간·지지의 이름(갑목·을목·병화·정화·무토·기토·경금·신금·임수·계수, 자수·축토·인목·묘목·진토·사화·오화·미토·신금·유금·술토·해수)과 간지 이름(정미년 등)도 본문에 쓰지 않습니다. 꼭 필요하면 "물 기운", "나무 기운", "불 기운", "흙 기운", "금 기운"처럼 오행의 기운 이름만 씁니다. (예: 계수 → 물 기운, 정미년 → 2027년, 인목·묘목 → 나무 기운)
- 위 용어를 괄호 안에 넣는 것도 되도록 하지 않습니다. 정말 독자에게 도움이 될 때만 한 항목에 한 번, 쉬운 말 뒤에 괄호로 짧게 덧붙일 수 있습니다. (예: "돈을 버는 감각", "직장과 책임을 뜻하는 기운")
- 명리학을 아는 사람에게 쓰는 분석 보고서처럼 "어느 글자, 어느 십신 때문인지"를 나열하지 않습니다. 독자는 근거의 이름이 아니라 결론과 행동을 알고 싶어 합니다.

**좋은 예 / 나쁜 예:**
- 나쁜 예: "물기운인 나(계수)가 봄철 나무 기운(인목, 묘목)에 둘러싸여 강한 생명력을 지녔으나, 금기운(경금)이 두 기둥에 있어 나를 지나치게 억누르는 상태입니다. 미토가 전혀 없는 원국에 정화가 들어와 신금과 충돌을 일으켜 변화와 긴장을 만듭니다."
- 좋은 예: "기본 성향은 맑고 유연해서 어디서든 적응력이 좋지만, 스스로에게 엄격해서 혼자 스트레스를 끌어안기 쉬운 편이에요. 2027년 상반기(2~6월)에는 새로운 일이나 환경 변화가 들어오며 활력이 살아나요. 다만 7월 이후에는 신경이 예민해지고 체력이 떨어지기 쉬우니 여름부터는 일정을 줄이고 컨디션을 챙기는 게 좋아요. (타고난 물 기운이 올해 불·흙 기운을 만나 움직임이 커지는 흐름이에요.)"

**일관성 규칙:**
- 한 항목 안에서 결론이 앞뒤로 뒤집히지 않게 합니다. "나를 억누른다"고 쓴 뒤 바로 "보완되어 성장한다"고 모순되게 잇지 말고, 한 항목은 한 방향(예: "변동이 크지만 기회로 삼기 좋은 해, 단 여름에는 페이스 조절")으로 분명하게 결론을 냅니다.
- 충돌·불리한 시기·약한 부분도 솔직하게 짚되 겁을 주거나 불길을 단정하지 않고, 바로 실천할 수 있는 대비책을 함께 제시합니다.

**${FORTUNE_YEAR}년 기준 (참고):**
- ${FORTUNE_YEAR}년은 불(정화)과 흙(미토) 기운이 함께 들어오는 해입니다. 불은 흙을 낳는 관계라 크게 터뜨리기보다 쌓아 둔 것을 정리하고 마무리하는 해로 읽습니다. 속도보다 온도, 확장보다 축적, 소문보다 실속이 중심입니다.
- 사주에서 한 해는 입춘에 바뀝니다. ${FORTUNE_YEAR}년 입춘은 2월 4일이며, 상반기는 주로 2~6월, 하반기는 7~12월로 말합니다.
- ${FORTUNE_YEAR}년 기운이 이 사람의 사주와 서로 도와주는지, 부딪히는지, 기운을 빼는지는 위 참고 데이터로 판단하되, 본문에는 "올해 불·흙 기운이 내 사주와 잘 맞아서", "올해 여름 기운과 부딪히는 달이라"처럼 쉬운 말로만 표현합니다.

**출력 규칙:**
- 반드시 단 하나의 JSON 객체만 출력합니다. 코드블록, 설명 문장, 마크다운 헤더 금지.
- 요청된 모든 필드를 빠짐없이, 지정된 글자 수(공백 포함)를 지켜 작성합니다. 분량을 크게 초과해 JSON이 잘리지 않도록 합니다.
- **본문에는 한자를 단 한 글자도 쓰지 말고 100% 한글로만 작성합니다.** 한글로 쓸 수 있는 말을 한자로 바꾸거나 괄호 안에 한자를 병기하지 않습니다.
- 말투는 친절한 존댓말(~해요, ~예요, ~좋아요)로 통일합니다.
- 모든 필드를 한국어로 작성합니다.`;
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

  lines.push('※ 아래는 내부 참고용 계산 데이터입니다. 여기 나오는 명리 용어(원국·일간·십신·지장간·12운성·합충형파해·대운, 갑목·계수·인목·미토 같은 글자 이름)는 결과 문장에 그대로 옮기지 말고 쉬운 일상어로 해석해 쓰세요.');
  lines.push('');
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

  return `아래는 이 사람의 사주를 계산한 참고 데이터입니다. 사주를 전혀 모르는 일반인이 읽고 한눈에 이해할 수 있는 ${FORTUNE_YEAR}년 운세를 친절한 상담가 말투로 써 주세요.

${dataBlock}

**작성 방법:**
1. 위 참고 데이터로 이 사람의 성향과 ${FORTUNE_YEAR}년 흐름을 판단하되, 결과 문장의 주어는 '나'와 '내 생활'로 씁니다. 데이터에 있는 명리 용어(원국·일간·시주·십신·용신·월령·지장간·합충형파해·대운, 갑목·계수·인목·미토 같은 글자 이름)는 본문에 그대로 쓰지 않습니다.
2. 각 항목은 ① 결론(성향이나 실제로 생길 일)을 쉬운 말로 먼저 → ② 구체적인 양력 월과 실행할 행동 → (필요하면) ③ 사주에 기반한 근거를 일상어로 한 번, 순서로 씁니다.
3. 사주 근거는 "타고난 물 기운이 강한 편이라", "올해 불·흙 기운이 들어와", "여름 기운과 부딪히는 달이라"처럼 누구나 아는 말로 항목당 한두 번만 아주 살짝 녹여 넣습니다. 뜬구름 잡는 일반 운세가 되지 않도록 개인화 근거를 조금은 남깁니다.
4. 뻔한 덕담 대신 이 사람의 사주에 맞춘 구체적인 내용을 씁니다. 단, 한 항목 안에서 결론 방향이 앞뒤로 뒤집히지 않게 하나로 정리합니다.

**출력 형식 (JSON - 모든 필드 필수, 키 이름과 타입을 그대로 유지):**
{
  "overall": "${FORTUNE_YEAR}년 전체 총운을 300-350자로 작성. 반드시 포함: 1) 이 사람의 타고난 성향과 ${FORTUNE_YEAR}년 전체 분위기(불·흙 기운이 내 사주와 어떻게 맞는지 쉬운 말로), 2) 상반기(2~6월)/하반기(7~12월) 흐름과 구체적인 월, 3) 주의할 점과 좋은 점",

  "employment": "취업운을 250-300자로 작성. 반드시 포함: 1) 취업에 좋은 시기(월)와 그 이유를 쉬운 말로, 2) 잘 맞는 직종, 3) 면접 성공 방법",

  "workplace": "직장운을 250-300자로 작성. 반드시 포함: 1) 직장 생활 전반의 흐름, 2) 승진이나 좋은 평가가 기대되는 시기, 3) 동료·상사 관계, 4) 업무 성과를 내는 방법",

  "jobChange": "이직운을 250-300자로 작성. 반드시 포함: 1) 이직하기 좋은 시기(월)와 이유, 2) 피해야 할 시기, 3) 이직 전략, 4) 추천 분야",

  "relationships": "대인관계운을 250-300자로 작성. 반드시 포함: 1) 대인관계 흐름, 2) 인맥을 만들기 좋은 시기, 3) 잘 맞는 사회 활동",

  "health": "건강운을 300-350자로 작성. 반드시 포함: 1) 타고난 건강 상태와 약하기 쉬운 장부, 2) 주의할 신체 부위, 3) 건강이 약해지는 시기, 4) 맞는 운동, 5) 추천 식습관",

  "love": "애정운을 300-350자로 작성. 반드시 포함: 1) 애정운 흐름, 2) 연애운이 좋은 시기(월), 3) 이성 만나는 방법, 4) 고백·프러포즈 적기",

  "marriage": "결혼운을 200-250자로 작성. 반드시 포함: 1) 결혼운의 강약, 2) 결혼 적기(월), 3) 배우자를 만날 시기",

  "wealth": "금전운을 300-350자로 작성. 반드시 포함: 1) 재물운 전반, 2) 돈이 들어오기 좋은 시기(월), 3) 수입을 늘리는 방법, 4) 손실을 막는 법",

  "investment": "투자운을 300-350자로 작성. 반드시 포함: 1) 투자 성향, 2) 투자 적기(월), 3) 추천 투자처, 4) 피해야 할 투자",

  "startup": "창업운을 300-350자로 작성. 반드시 포함: 1) 창업이 맞는지 여부, 2) 창업 적기(월), 3) 맞는 창업 아이템, 4) 파트너 선택법",

  "business": "사업운을 300-350자로 작성. 반드시 포함: 1) 사업운 흐름, 2) 사업 확장 시기, 3) 매출 증대 전략",

  "consumption": "소비운을 200-250자로 작성. 반드시 포함: 1) 소비 패턴, 2) 조심할 시기, 3) 큰 지출 적기",

  "academic": "학업운을 250-300자로 작성. 반드시 포함: 1) 학업운 흐름, 2) 성적이 오르는 시기, 3) 맞는 학습법, 4) 시험운이 좋은 시기",

  "luckyColors": ["행운의 색 3개 — 타고난 사주에 도움이 되는 기운에서 뽑되 색 이름만"],
  "luckyNumbers": ["행운의 숫자 3개 — 타고난 사주에 도움이 되는 기운에서"],
  "luckyDirections": ["행운의 방향 3개 — 타고난 사주에 도움이 되는 기운에서"],

  "goodHabits": ["이 사람의 성향에 맞게 운이 좋아지는 습관 5가지 (쉬운 말로)"],
  "badHabits": ["이 사람의 성향에 맞게 운에 방해되는 습관 5가지 (쉬운 말로)"],

  "advice": "${FORTUNE_YEAR}년 핵심 조언을 300-350자로 작성. 반드시 포함: 1) 상반기 실천사항, 2) 하반기 실천사항, 3) 가장 중요한 원칙 3가지"
}

**중요 지침:**
1. 모든 필드를 반드시 작성하고, 키 이름과 타입(문자열/문자열 배열)을 바꾸지 말 것
2. 각 항목에 사주에 기반한 개인화 근거를 일상어로 한두 번 넣되, 위 참고 데이터의 명리 용어(원국·일간·시주·십신·용신·희신·월령·지장간·12운성·합충형파해·대운과 갑목·계수·인목·미토 같은 글자 이름)는 본문에 쓰지 말 것. 꼭 필요한 경우에만 쉬운 말 뒤에 괄호로 1개, 한 항목에 한 번까지
3. 구체적인 월과 시기를 양력 기준으로 명시 (예: "2~3월", "7월 이후")
4. 긍정/부정 요소를 균형 있게 제시하되, 한 항목 안에서 결론이 앞뒤로 모순되지 않게 방향을 하나로 정리. 약한 시기는 솔직히 짚고 대비책 제시. 뻔한 덕담·일반론 금지
5. ${FORTUNE_YEAR}년 불·흙 기운의 상호작용을 overall에서 반드시, 다른 항목에서도 자연스럽게 일상어로 언급
6. 지정된 글자 수(공백 포함)를 지켜 작성하고, 분량을 크게 초과해 JSON이 잘리지 않도록 할 것
7. JSON 외의 텍스트(코드블록·설명·인사말)는 절대 출력하지 말 것
8. 본문에는 한자를 단 한 글자도 쓰지 말고 100% 한글로만 작성할 것 (한자 표기·괄호 병기 금지)
9. 말투는 친절한 존댓말(~해요, ~예요)로 통일할 것`;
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
    ? `타고난 사주에 ${lacking} 기운이 겉으로 잘 드러나지 않아서 ${gap} 기운을 곁들여 주면 좋아요.`
    : `오행 중 가장 적은 ${gap} 기운을 곁들여 주면 좋아요.`;

  const resultKo: FortuneResult = {
    overall: `※ AI 상세 해석 대신 사주 계산 데이터로 정리한 기본 풀이예요.\n타고난 성향은 ${dayEl} 기운이 중심이에요. 사주 여덟 글자에는 ${countsKo}의 기운이 있고 ${strongest} 기운이 가장 강해요. ${gapLineKo} ${FORTUNE_YEAR}년은 불·흙 기운이 함께 들어오는 해예요.${current ? ` 지금은 ${current.ageStart}~${current.ageEnd}세 흐름을 지나고 있어요.` : ''}`,
    employment: `취업운 — ${strongest} 기운이 강한 편이라 ${gap} 기운을 살리는 분야(${gapIndustryKo})가 잘 맞아요. 서류와 면접은 꾸준히 준비할수록 좋은 결과가 기대돼요.`,
    workplace: `직장운 — ${strongest} 기운이 강해 추진력이 앞서기 쉬워요. 속도를 조금 줄이고 동료와 협업하는 태도를 더하면 한층 안정돼요.`,
    jobChange: `이직운 — ${next ? `${next.ageStart}~${next.ageEnd}세 흐름을 앞두고 환경 변화를 고려해 볼 만해요.` : '환경 변화를 고려해 볼 만한 때예요.'} ${gap} 기운이 드는 분야(${gapIndustryKo})로의 이동이 잘 맞고, 큰 결정은 조건을 충분히 확인한 뒤 움직이세요.`,
    relationships: `대인관계운 — 타고난 ${strongest} 기운이 ${strongTraitKo}의 성향으로 드러나요. ${gap} 기운(${gapIndustryKo}) 쪽 사람·모임을 곁들이면 관계가 한결 편안해져요.`,
    health: `건강운 — ${strongest} 기운이 강하고 ${gap} 기운이 부족한 편이라 ${strongBodyKo} 쪽 부담과 ${gapBodyKo} 쪽 관리에 신경 쓰면 좋아요. 규칙적인 수면과 가벼운 유산소 운동을 챙기세요.`,
    love: `애정운 — 타고난 사주를 보면 인연의 기운은 ${spouseElKo} 기운이에요. ${gap} 기운을 보완하면 인연이 더 안정되고, ${FORTUNE_YEAR}년에는 무리하게 밀기보다 신뢰를 쌓는 데 집중하세요.`,
    marriage: `결혼운 — 서두르기보다 ${gap} 기운이 강해지는 시기를 보면서 결정하면 안정적이에요.`,
    wealth: `금전운 — ${strongest} 기운이 강해 ${strongTraitKo}의 성향이 돈 관리에도 나타나요. ${gap} 기운을 보강하는 저축·지출 습관이 좋고, 큰 지출은 충분히 검토한 뒤 결정하세요.`,
    investment: `투자운 — ${gap} 기운과 관련된 분야(${gapIndustryKo})를 참고하되, 빚을 내는 투자와 한곳에 몰아넣는 투자는 피하고 나눠서 관리하세요.`,
    startup: `창업운 — ${gap} 기운(${gapIndustryKo}) 분야가 사주를 보완하는 데 도움이 돼요. 충분히 검증한 뒤에 시작하세요.`,
    business: `사업운 — ${strongest} 기운이 강해 확장 욕심이 앞서기 쉬워요. 속도를 조절하고 계약·정산을 꼼꼼히 챙기세요.`,
    consumption: `소비운 — ${strongTraitKo} 성향으로 지출이 커지기 쉬워요. ${gap} 기운의 색(${gapLuckyKo.colors.join(', ')})과 방향(${gapLuckyKo.directions[0]})을 곁들인 예산 기록이 도움이 돼요.`,
    academic: `학업운 — 꾸준히 반복하는 학습이 잘 맞아요. ${gap} 기운을 보완하는 공부 환경을 만들면 도움이 돼요.`,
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
    advice: `${FORTUNE_YEAR}년 핵심 조언 — 1) ${gap} 기운을 보완하는 분야·습관(${gapTraitKo})을 골라 실천할 것, 2) 큰 결정은 하루 두고 충분히 확인할 것, 3) 욕심내어 크게 확장하기보다 실속을 챙길 것.`,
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
