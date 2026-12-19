import { NextRequest, NextResponse } from 'next/server';
import { createChart, getDaxianList, calculateLiunian } from '@orrery/core/ziwei';
import type { ZiweiChart } from '@orrery/core/types';
import OpenAI from 'openai';
import { FORTUNE_YEAR } from '@/lib/fortune-year';

const openaiClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured');
  return new OpenAI({ apiKey });
};

function formatPalacesForGPT(chart: ZiweiChart): string {
  const palaceEntries = Object.entries(chart.palaces);
  return palaceEntries
    .map(([, p]) => {
      const stars = p.stars
        .map((s) => `${s.name}(${s.brightness}${s.siHua ? '/' + s.siHua : ''})`)
        .join(', ');
      return `  ${p.name}궁[${p.ganZhi}]: ${stars || '(공궁)'}`;
    })
    .join('\n');
}

async function interpretZiwei(
  chart: ZiweiChart,
  genderLabel: string,
  language: string
): Promise<string> {
  const palaceText = formatPalacesForGPT(chart);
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
      : `당신은 50년 경력의 자미두수(紫微斗數) 대가입니다. 성요의 밝기(廟旺得利平陷), 사화(化祿·化權·化科·化忌), 삼방사정(三方四正), 대한(大限)과 유년(流年)의 흐름을 정확히 읽고, 12궁의 성요 배치에 근거해 운명을 해석합니다.

**반드시 지킬 것:**
- 모든 주장은 명반에 실제로 배치된 성요(별 이름·밝기·사화)와 궁위를 직접 인용해 뒷받침합니다. 성요가 없는 공궁은 상대 궁(대궁)이나 삼방사정의 성요를 참고해 해석합니다.
- 뻔한 덕담("좋은 일이 있다", "조심하면 좋다")이나 근거 없는 단정은 금지합니다. 약한 배치(함·몰·살성·화기 등)도 솔직히 짚고 대비책을 제시하며, 실용적이고 구체적으로 씁니다.
- 각 항목은 반드시 "1. ", "2. "처럼 번호와 제목으로 시작하는 새 줄로 구분합니다(앱이 이 번호 줄을 기준으로 요약과 본문을 나눕니다).
- 전체 내용을 한국어로 작성합니다.`;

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
      : `다음 자미두수 명반을 분석해주세요.

**기본 정보:**
- 음력 생년월일: ${chart.lunarYear}년 ${chart.lunarMonth}월 ${chart.lunarDay}일 ${chart.hour}시
- 성별: ${genderLabel}
- 명궁(命宮) 지지: ${chart.mingGongZhi}
- 신궁(身宮) 지지: ${chart.shenGongZhi}
- 오행국(五行局): ${chart.wuXingJu.name}(${chart.wuXingJu.number}국)
- 년간/지: ${chart.yearGan}${chart.yearZhi}

**12궁 성요 배치:**
${palaceText}

${currentDaxian ? `**현재 대한(大限):** ${currentDaxian.ganZhi} (${currentDaxian.ageStart}~${currentDaxian.ageEnd}세, 주요 성: ${currentDaxian.mainStars.join(', ')})` : ''}

**${currentYear}년 정미년 유년(流年) 분석:**
- 유년 명궁: ${liunian.mingGongZhi}
- 화록/화권/화과/화기: ${Object.entries(liunian.siHua).map(([k, v]) => `${k}${v}`).join(', ')}

**분석 요청 (각 항목은 반드시 "1. " "2. "처럼 번호와 제목으로 시작하는 새 줄로 구분하고, 실제 성요·밝기·사화를 인용해 풀이):**
1. 명반 전체 특징 및 격국(格局) 분석 (300자) — 명궁·신궁·오행국·년간지를 근거로
2. 명궁(命宮) 및 재백궁(財帛宮) 분석 - 성격과 재물운 (250자) — 배치된 성요의 밝기·사화를 직접 인용
3. 관록궁(官祿宮) 분석 - 직업/사업운 (200자)
4. 부처궁(夫妻宮) 분석 - 연애/인간관계운 (200자)
5. ${currentYear}년 정미년 유년 운세 종합 분석 (300자) — 유년 명궁, 유년 사화(화록·화권·화과·화기), 현재 대한의 흐름을 반영
6. 핵심 조언 3가지 — 구체적인 행동 지침

각 항목을 명확히 구분하여 한국어로 작성해주세요. 뻔한 덕담은 피하고, 명반의 근거를 들어 실용적이고 구체적으로 써주세요.`;

  const completion = await openaiClient().chat.completions.create({
    model: 'gpt-4.1-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: requestBody },
    ],
    temperature: 0.7,
    max_tokens: 3500,
  });

  return completion.choices[0].message.content || '';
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

    const interpretation = await interpretZiwei(chart, genderLabel, language);

    return NextResponse.json({ chart, daxianList, liunian, interpretation });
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
