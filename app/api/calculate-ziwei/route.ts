import { NextRequest, NextResponse } from 'next/server';
import { createChart, getDaxianList, calculateLiunian } from '@orrery/core/ziwei';
import type { ZiweiChart, ZiweiPalace, ZiweiStar } from '@orrery/core/types';
import OpenAI from 'openai';
import { FORTUNE_YEAR } from '@/lib/fortune-year';
import {
  branchWithElementKo,
  brightnessKo,
  ganziKo,
  huaKo,
  palaceKo,
  starKo,
  stemWithElementKo,
  toPureKorean,
  wuxingJuKo,
} from '@/lib/hanja-to-hangul';

export const maxDuration = 60;

type DaxianList = ReturnType<typeof getDaxianList>;
type LiunianInfo = ReturnType<typeof calculateLiunian>;

function palaceStars(palace: ZiweiPalace | undefined, language: string): string {
  if (!palace || palace.stars.length === 0) {
    return language === 'en' ? '(empty palace — read with the opposite/trine palaces)' : '(공궁 — 대궁·삼방사정 참고)';
  }
  return palace.stars
    .map((star) => starLabel(star, language))
    .join(', ');
}

/**
 * OpenAI 호출이 실패해도 @orrery/core로 이미 계산된 명반 데이터만으로
 * 화면이 깨지지 않게 번호 섹션 형식의 기본 해석을 만든다.
 */
function buildZiweiFallback(
  chart: ZiweiChart,
  daxianList: DaxianList,
  liunian: LiunianInfo,
  language: string
): string {
  const ming = chart.palaces['命宮'];
  const wealth = chart.palaces['財帛'];
  const career = chart.palaces['官祿'];
  const spouse = chart.palaces['夫妻'];
  const currentYear = FORTUNE_YEAR;
  const currentAge = currentYear - chart.solarYear;
  const currentDaxian = daxianList.find((d, i) => {
    const next = daxianList[i + 1];
    const endAge = next ? next.ageStart : 999;
    return currentAge >= d.ageStart && currentAge < endAge;
  });
  const siHuaText = Object.entries(liunian.siHua)
    .map(([star, hua]) => `${star}${hua}`)
    .join(', ');
  const siHuaPalaces = Object.entries(liunian.siHuaPalaces)
    .map(([hua, palace]) => `${hua}→${palace}`)
    .join(', ');
  const yearGanZhiKo = ganziKo(`${chart.yearGan}${chart.yearZhi}`);
  const mainStarsKo = currentDaxian ? currentDaxian.mainStars.map(starKo).join(', ') : '';
  const huaPalaceKo = (hua: string) => {
    const palace = liunian.siHuaPalaces[hua];
    return palace ? palaceKo(palace) : '-';
  };

  if (language === 'en') {
    return `1. Overall chart pattern (basic reading from chart data)\n${chart.yearGan}${chart.yearZhi} year chart, ${chart.wuXingJu.name} (bureau ${chart.wuXingJu.number}), Life Palace branch ${chart.mingGongZhi}, Body Palace branch ${chart.shenGongZhi}. Stars in the Life Palace: ${palaceStars(ming, 'en')}. This is a fallback reading because the AI interpretation is temporarily unavailable.\n2. Life Palace (命宮) and Wealth Palace (財帛宮) — personality and money\n- Life Palace [${ming?.ganZhi ?? ''}]: ${palaceStars(ming, 'en')}\n- Wealth Palace [${wealth?.ganZhi ?? ''}]: ${palaceStars(wealth, 'en')}\n3. Career Palace (官祿宮) — work and business\n- Career Palace [${career?.ganZhi ?? ''}]: ${palaceStars(career, 'en')}\n4. Spouse Palace (夫妻宮) — love and relationships\n- Spouse Palace [${spouse?.ganZhi ?? ''}]: ${palaceStars(spouse, 'en')}\n5. ${currentYear} annual fortune summary\n- Annual Life Palace: ${liunian.mingGongZhi} (natal ${liunian.natalPalaceAtMing} palace)\n- Annual transformations: ${siHuaText}\n- Transformation palaces: ${siHuaPalaces}\n- Current Major Period: ${currentDaxian ? `${currentDaxian.ganZhi} (ages ${currentDaxian.ageStart}-${currentDaxian.ageEnd}, ${currentDaxian.palaceName})` : 'n/a'}\n6. Three key pieces of advice\n• Read the Life and Body Palace stars first and keep the main strength of the chart.\n• In ${currentYear}, watch where 化祿 (${liunian.siHuaPalaces['化祿'] ?? '-'}) and 化忌 (${liunian.siHuaPalaces['化忌'] ?? '-'}) fall and manage that area.\n• Use the current Major Period stars to choose practical action this year.`;
  }

  const starNames = (palace: ZiweiPalace | undefined) =>
    palace && palace.stars.length > 0
      ? palace.stars.map((st) => starKo(st.name)).join(', ')
      : '주된 별 없음(관련된 다른 자리 참고)';
  return toPureKorean(`1. 전체적인 성향과 인생 흐름 (기본 풀이)
${chart.solarYear}년생으로, 타고난 성격과 삶의 방향을 보는 자리에는 ${starNames(ming)} 별이 자리해요. ※ 지금은 AI 상세 해석 대신 명반 데이터로 정리한 기본 풀이예요.
2. 성격과 돈 버는 스타일
- 타고난 성격을 보는 자리: ${starNames(ming)}
- 돈을 보는 자리: ${starNames(wealth)}
3. 일과 직업·사업운
- 일을 보는 자리: ${starNames(career)}
4. 연애와 인간관계운
- 연애와 배우자를 보는 자리: ${starNames(spouse)}
5. ${currentYear}년 한 해 운세 — 좋은 기회와 가장 조심할 부분
- 올해 중심이 되는 자리: ${branchWithElementKo(liunian.mingGongZhi)} (타고난 ${palaceKo(liunian.natalPalaceAtMing)})
- 올해 기회가 들어오는 자리: ${huaPalaceKo('化祿')} / 올해 가장 조심할 자리: ${huaPalaceKo('化忌')}
- 지금 지나고 있는 10년 흐름: ${currentDaxian ? `${currentDaxian.ageStart}~${currentDaxian.ageEnd}세, 중심 별 ${mainStarsKo || '없음'}` : '산출 정보 없음'}
6. 올해 꼭 기억할 조언 3가지
• 타고난 강점(성격을 보는 자리의 별)을 그대로 살리세요.
• ${currentYear}년에는 기회가 들어오는 자리(${huaPalaceKo('化祿')})와 조심할 자리(${huaPalaceKo('化忌')})를 나누어 움직임을 정하세요.
• 지금 10년 흐름의 중심 별(${mainStarsKo || '없음'})의 특성을 올해 행동에 반영하세요.`);
}

const openaiClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured');
  return new OpenAI({ apiKey });
};

function starLabel(star: ZiweiStar, language: string): string {
  if (language === 'en') {
    const bits = [star.brightness, star.siHua].filter(Boolean).join('/');
    return bits ? `${star.name}(${bits})` : star.name;
  }
  const bits = [
    star.brightness ? `밝기 ${brightnessKo(star.brightness)}` : '',
    star.siHua ? huaKo(star.siHua) : '',
  ].filter(Boolean).join(', ');
  const name = starKo(star.name);
  return bits ? `${name}(${bits})` : name;
}

function formatPalacesForGPT(chart: ZiweiChart, language: string): string {
  const palaceEntries = Object.entries(chart.palaces);
  return palaceEntries
    .map(([, p]) => {
      const stars = p.stars.map((s) => starLabel(s, language)).join(', ');
      if (language === 'en') {
        return `  ${p.name}궁[${p.ganZhi}]: ${stars || '(공궁)'}`;
      }
      return `  ${palaceKo(p.name)}[${ganziKo(p.ganZhi)}]: ${stars || '(공궁)'}`;
    })
    .join('\n');
}

async function interpretZiwei(
  chart: ZiweiChart,
  genderLabel: string,
  language: string
): Promise<string> {
  const palaceText = formatPalacesForGPT(chart, language);
  // 신년운세 기준 연도(정미년). lib/fortune-year.ts 값만 바꾸면 함께 움직인다.
  const currentYear = FORTUNE_YEAR;
  const liunian = calculateLiunian(chart, currentYear);
  const daxianList = getDaxianList(chart);
  const currentAge = currentYear - chart.solarYear;
  const currentDaxian = daxianList.find((d, i) => {
    const next = daxianList[i + 1];
    const endAge = next ? next.ageStart : 999;
    return currentAge >= d.ageStart && currentAge < endAge;
  });

  const systemPrompt =
    language === 'en'
      ? `You are a grandmaster of Zi Wei Dou Shu (Purple Star Astrology, 紫微斗數) with 50 years of experience. You read the placement of stars across the 12 palaces through star brightness (廟旺得利平陷), the Four Transformations (化祿·化權·化科·化忌), the Three Harmonies and Four Oppositions (三方四正), and the Major Period (大限) and annual (流年) cycles.

**Rules (must follow):**
- Every claim must cite the actual stars placed in the chart (star name, brightness, transformation) and the palaces involved. Interpret an empty palace through the stars of its opposite/trine palaces.
- No generic fortune-cookie lines ("good things will happen", "be careful"). Be specific, practical and honest about weak configurations, and give countermeasures.
- Follow the numbered section format strictly: each section starts on a new line with "1. ", "2. " and so on, because the app splits the reading on those numbered lines.
- Write all content in English.`
      : `당신은 자미두수(하늘의 별자리로 사람의 성격과 운을 보는 동양 점술)를 50년 넘게 풀어 온 상담가입니다. 하지만 지금 독자는 자미두수를 한 번도 배워 본 적 없는 보통 사람입니다. 어려운 궁 이름·별 이름·전문 용어를 앞세우지 말고, 성격·직업·돈·연애·올해 운에서 실제로 어떤 일이 생기고 어떻게 행동하면 좋은지를 친구에게 이야기하듯 쉬운 한국어로 먼저 씁니다.

**문체 규칙 (가장 중요):**
- 문장의 주어는 별이나 궁이 아니라 '나'와 '내 삶'입니다.
- 각 항목은 ① 누구나 바로 이해되는 결론(타고난 성격, 올해 생길 일) → ② 구체적인 시기와 실행할 행동 → (필요하면) ③ 근거를 아주 짧게 한 번, 순서로 씁니다.
- 명반의 근거는 "타고난 성격을 보는 자리에 책임감이 강한 별이 있어", "올해는 기회를 뜻하는 기운이 돈을 보는 자리에 들어와"처럼 일상어로 풀어서 항목당 한두 번만 아주 살짝 넣습니다.
- 아예 점술 느낌 없이 뜬구름 잡지도 않습니다. 이 사람의 명반에서 나온 개인화 근거를 조금은 남깁니다.

**본문에 쓰지 말아야 할 것 (금지 규칙):**
- 다음 전문 용어는 본문에 쓰지 않습니다: 명궁, 신궁, 재백궁, 관록궁, 부처궁, 형제궁, 자녀궁, 질액궁, 천이궁, 교우궁, 전택궁, 복덕궁, 부모궁, 삼방사정, 대궁, 사화, 화록, 화권, 화과, 화기, 유년, 대한, 격국, 성요, 궁위, 공궁
- 별 이름(자미, 천기, 태양, 무곡, 천동, 염정, 천부, 태음, 탐랑, 거문, 천상, 천량, 칠살, 파군, 좌보, 우필, 문창, 문곡, 천괴, 천월, 녹존, 천마, 경양, 타라, 화성, 령성, 지공, 지겁 등)도 본문에 쓰지 않고, 그 별이 뜻하는 성향(리더십, 지혜, 감수성, 욕심과 추진력, 표현력, 책임감 등)으로 풀어 씁니다.
- 묘·왕·득·리·평·함 같은 밝기 표시와 오행국 이름도 본문에 쓰지 않습니다.
- 정말 독자에게 도움이 될 때만 쉬운 말 뒤에 괄호로 1개, 한 항목에 한 번까지만 덧붙일 수 있습니다. (예: "타고난 성격과 삶의 방향(명궁)", "올해 기회가 들어오는 자리(화록)")
- 뻔한 덕담("좋은 일이 있다", "조심하면 좋다")이나 근거 없는 단정은 금지합니다. 약한 부분도 솔직히 짚고 대비책을 제시하되, 한 항목 안에서 결론이 앞뒤로 뒤집히지 않게 방향을 하나로 정리합니다.
- 각 항목은 반드시 "1. ", "2. "처럼 번호와 제목으로 시작하는 새 줄로 구분합니다(앱이 이 번호 줄을 기준으로 요약과 본문을 나눕니다).
- 전체 내용을 100% 한글로만 작성합니다. 한자는 단 한 글자도 쓰지 않습니다.
- 말투는 친절한 존댓말(~해요, ~예요)로 통일합니다.`;

  const requestBody =
    language === 'en'
      ? `Analyze the Zi Wei Dou Shu chart below.

**Basic information:**
- Lunar birth date: ${chart.lunarYear}-${chart.lunarMonth}-${chart.lunarDay} ${chart.hour}:00
- Gender: ${genderLabel}
- Life Palace (命宮) branch: ${chart.mingGongZhi}
- Body Palace (身宮) branch: ${chart.shenGongZhi}
- Five Element Bureau (五行局): ${chart.wuXingJu.name}
- Year stem/branch: ${chart.yearGan}${chart.yearZhi}

**Star placement across the 12 palaces:**
${palaceText}

${currentDaxian ? `**Current Major Period (大限):** ${currentDaxian.ganZhi} (ages ${currentDaxian.ageStart}-${currentDaxian.ageEnd}, main stars: ${currentDaxian.mainStars.join(', ')})` : ''}

**${currentYear} annual (流年, Year of the Fire Sheep 丁未) analysis:**
- Annual Life Palace: ${liunian.mingGongZhi}
- Transformations: ${Object.entries(liunian.siHua).map(([k, v]) => `${k}${v}`).join(', ')}

**What to write (each numbered section on its own new line, citing actual stars, brightness and transformations):**
1. Overall pattern and structure of the chart (about 300 characters) — grounded in the Life Palace, Body Palace, Five Element Bureau and year stem/branch
2. Life Palace (命宮) and Wealth Palace (財帛宮) — personality and money (about 250 characters) — quote the stars' brightness and transformations
3. Career Palace (官祿宮) — work and business (about 200 characters)
4. Spouse Palace (夫妻宮) — love and relationships (about 200 characters)
5. ${currentYear} annual fortune summary (about 300 characters) — reflect the annual Life Palace, annual transformations (化祿·化權·化科·化忌) and the current Major Period
6. Three key pieces of advice — concrete, actionable steps

Keep each item clearly separated with its number. Be specific and practical, not generic. Write in English.`
      : `다음은 이 사람의 자미두수 명반을 계산한 참고 데이터입니다. 자미두수를 전혀 모르는 일반인이 읽고 한눈에 이해할 수 있는 풀이를 친절한 상담가 말투로 써 주세요.

**기본 정보 (내부 참고용):**
- 음력 생년월일: ${chart.lunarYear}년 ${chart.lunarMonth}월 ${chart.lunarDay}일 ${chart.hour}시
- 성별: ${genderLabel}
- 명궁 지지: ${branchWithElementKo(chart.mingGongZhi)}
- 신궁 지지: ${branchWithElementKo(chart.shenGongZhi)}
- 오행국: ${wuxingJuKo(chart.wuXingJu.name)}(${chart.wuXingJu.number}국)
- 년간·년지: ${stemWithElementKo(chart.yearGan)}·${branchWithElementKo(chart.yearZhi)} (${ganziKo(`${chart.yearGan}${chart.yearZhi}`)}년)

**12궁 성요 배치 (내부 참고용 — 궁 이름·별 이름·밝기·사화 표시는 결과 본문에 그대로 쓰지 말 것):**
${palaceText}

${currentDaxian ? `**현재 대한 (내부 참고용):** ${ganziKo(currentDaxian.ganZhi)} (${currentDaxian.ageStart}~${currentDaxian.ageEnd}세, 주요 별: ${currentDaxian.mainStars.map(starKo).join(', ')})` : ''}

**${currentYear}년 유년 계산 데이터 (내부 참고용):**
- 유년 명궁: ${branchWithElementKo(liunian.mingGongZhi)}
- 유년 사화: ${Object.entries(liunian.siHua).map(([k, v]) => `${starKo(k)} ${huaKo(v)}`).join(', ')}
- 유년 사화 궁위: ${Object.entries(liunian.siHuaPalaces).map(([k, v]) => `${huaKo(k)}→${palaceKo(v)}`).join(', ')}

**분석 요청 (각 항목은 반드시 "1. " "2. "처럼 번호와 제목으로 시작하는 새 줄로 구분):**
1. 전체적인 성향과 인생 흐름 (약 300자) — 타고난 기질과 강점, 인생 전반의 분위기를 쉬운 말로. 명반에 기반한 근거는 일상어로 한두 번만 살짝.
2. 성격과 돈 버는 스타일 (약 250자) — 타고난 성격과 돈을 버는·쓰는 방식, 돈이 잘 모이는 시기와 방법
3. 일과 직업·사업운 (약 200자) — 잘 맞는 일의 방향, 직장·사업에서의 흐름과 행동 조언
4. 연애와 인간관계운 (약 200자) — 연애·결혼·대인관계 성향과 주의점, 잘 풀리는 시기
5. ${currentYear}년 한 해 운세 — 좋은 기회와 가장 조심할 부분 (약 300자) — 상반기/하반기 흐름, 올해 들어오는 기회와 가장 조심할 부분, 구체적인 월과 대처법
6. 올해 꼭 기억할 조언 3가지 — 바로 실천할 수 있는 구체적인 행동

각 항목을 명확히 구분해 100% 한글로만 작성해주세요. 한자는 단 한 글자도 쓰지 말아주세요. 별 이름·궁 이름·사화·밝기 같은 명반 용어는 본문에 쓰지 말고 쉬운 일상어로 풀어 주세요. 꼭 필요한 경우에만 쉬운 말 뒤에 괄호로 1개, 한 항목에 한 번까지만 쓸 수 있어요. 타고난 기질과 ${currentYear}년 흐름에 맞춘 개인화 근거를 일상어로 조금 넣어 주세요. 뻔한 덕담은 피하고, 실용적이고 구체적으로 써주세요. 말투는 친절한 존댓말(~해요, ~예요)로 통일해주세요.`;

  const completion = await openaiClient().chat.completions.create({
    model: 'gpt-4.1-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: requestBody },
    ],
    temperature: 0.7,
    max_tokens: 3500,
  }, { timeout: 45000 });

  const content = completion.choices[0].message.content || '';
  return language === 'ko' ? toPureKorean(content) : content;
}

export async function POST(req: NextRequest) {
  try {
    const { birthDate, birthHour, birthMinute, gender, language = 'ko' } = await req.json();

    if (!birthDate || birthDate.length !== 8) {
      return NextResponse.json(
        { error: language === 'en' ? 'Please enter birth date in 8 digits' : '생년월일을 8자리로 입력해주세요' },
        { status: 400 }
      );
    }

    const year = parseInt(birthDate.substring(0, 4));
    const month = parseInt(birthDate.substring(4, 6));
    const day = parseInt(birthDate.substring(6, 8));
    const hour = parseInt(birthHour || '12');
    const minute = parseInt(birthMinute || '0');
    const isMale = gender !== 'female';

    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day) ||
        !Number.isFinite(hour) || !Number.isFinite(minute) ||
        year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
      return NextResponse.json(
        { error: language === 'en' ? 'Invalid birth date' : '생년월일이 올바르지 않습니다' },
        { status: 400 }
      );
    }

    const chart = createChart(year, month, day, hour, minute, isMale);
    const daxianList = getDaxianList(chart);
    const currentYear = FORTUNE_YEAR;
    const liunian = calculateLiunian(chart, currentYear);

    const genderLabel =
      language === 'en' ? (isMale ? 'Male' : 'Female') : isMale ? '남성' : '여성';

    let interpretation: string;
    let fallback = false;
    try {
      interpretation = await interpretZiwei(chart, genderLabel, language);
      if (!interpretation.trim()) {
        interpretation = buildZiweiFallback(chart, daxianList, liunian, language);
        fallback = true;
      }
    } catch (error) {
      console.error('AI ziwei interpretation failed — using deterministic fallback:', error);
      interpretation = buildZiweiFallback(chart, daxianList, liunian, language);
      fallback = true;
    }

    return NextResponse.json({ chart, daxianList, liunian, interpretation, fallback });
  } catch (error) {
    console.error('Ziwei calculation error:', error);
    return NextResponse.json(
      {
        error: '자미두수 계산 중 오류가 발생했습니다',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
