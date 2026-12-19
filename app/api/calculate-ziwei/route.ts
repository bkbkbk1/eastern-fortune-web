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
  const siHuaTextKo = Object.entries(liunian.siHua)
    .map(([star, hua]) => `${starKo(star)} ${huaKo(hua)}`)
    .join(', ');
  const siHuaPalacesKo = Object.entries(liunian.siHuaPalaces)
    .map(([hua, palace]) => `${huaKo(hua)}→${palaceKo(palace)}`)
    .join(', ');
  const mainStarsKo = currentDaxian ? currentDaxian.mainStars.map(starKo).join(', ') : '';
  const huaPalaceKo = (hua: string) => {
    const palace = liunian.siHuaPalaces[hua];
    return palace ? palaceKo(palace) : '-';
  };

  if (language === 'en') {
    return `1. Overall chart pattern (basic reading from chart data)\n${chart.yearGan}${chart.yearZhi} year chart, ${chart.wuXingJu.name} (bureau ${chart.wuXingJu.number}), Life Palace branch ${chart.mingGongZhi}, Body Palace branch ${chart.shenGongZhi}. Stars in the Life Palace: ${palaceStars(ming, 'en')}. This is a fallback reading because the AI interpretation is temporarily unavailable.\n2. Life Palace (命宮) and Wealth Palace (財帛宮) — personality and money\n- Life Palace [${ming?.ganZhi ?? ''}]: ${palaceStars(ming, 'en')}\n- Wealth Palace [${wealth?.ganZhi ?? ''}]: ${palaceStars(wealth, 'en')}\n3. Career Palace (官祿宮) — work and business\n- Career Palace [${career?.ganZhi ?? ''}]: ${palaceStars(career, 'en')}\n4. Spouse Palace (夫妻宮) — love and relationships\n- Spouse Palace [${spouse?.ganZhi ?? ''}]: ${palaceStars(spouse, 'en')}\n5. ${currentYear} annual fortune summary\n- Annual Life Palace: ${liunian.mingGongZhi} (natal ${liunian.natalPalaceAtMing} palace)\n- Annual transformations: ${siHuaText}\n- Transformation palaces: ${siHuaPalaces}\n- Current Major Period: ${currentDaxian ? `${currentDaxian.ganZhi} (ages ${currentDaxian.ageStart}-${currentDaxian.ageEnd}, ${currentDaxian.palaceName})` : 'n/a'}\n6. Three key pieces of advice\n• Read the Life and Body Palace stars first and keep the main strength of the chart.\n• In ${currentYear}, watch where 化祿 (${liunian.siHuaPalaces['化祿'] ?? '-'}) and 化忌 (${liunian.siHuaPalaces['化忌'] ?? '-'}) fall and manage that area.\n• Use the current Major Period stars to choose practical action this year.`;
  }

  return toPureKorean(`1. 명반 전체 특징 (기본 풀이)\n${yearGanZhiKo}년생, ${wuxingJuKo(chart.wuXingJu.name)}(${chart.wuXingJu.number}국), 명궁 ${branchWithElementKo(chart.mingGongZhi)}, 신궁 ${branchWithElementKo(chart.shenGongZhi)}의 명반입니다. 명궁에는 ${palaceStars(ming, 'ko')} 성요가 자리합니다. ※ AI 상세 해석 대신 명반 데이터로 정리한 기본 풀이입니다.\n2. 명궁 및 재백궁 분석 — 성격과 재물운\n- 명궁[${ganziKo(ming?.ganZhi ?? '')}]: ${palaceStars(ming, 'ko')}\n- 재백궁[${ganziKo(wealth?.ganZhi ?? '')}]: ${palaceStars(wealth, 'ko')}\n3. 관록궁 분석 — 직업/사업운\n- 관록궁[${ganziKo(career?.ganZhi ?? '')}]: ${palaceStars(career, 'ko')}\n4. 부처궁 분석 — 연애/인간관계운\n- 부처궁[${ganziKo(spouse?.ganZhi ?? '')}]: ${palaceStars(spouse, 'ko')}\n5. ${currentYear}년 정미년 유년 운세 종합 분석\n- 유년 명궁: ${branchWithElementKo(liunian.mingGongZhi)} (원국 ${palaceKo(liunian.natalPalaceAtMing)})\n- 유년 사화: ${siHuaTextKo}\n- 사화 궁위: ${siHuaPalacesKo}\n- 현재 대한: ${currentDaxian ? `${ganziKo(currentDaxian.ganZhi)}(${currentDaxian.ageStart}~${currentDaxian.ageEnd}세, ${palaceKo(currentDaxian.palaceName)}, 주요 성 ${mainStarsKo || '없음'})` : '산출 정보 없음'}\n6. 핵심 조언 3가지\n• 명궁·신궁의 성요를 먼저 살피고 원국의 강점을 그대로 살리세요.\n• ${currentYear}년에는 화록(${huaPalaceKo('化祿')})과 화기(${huaPalaceKo('化忌')})가 들어오는 자리를 기준으로 기회와 주의점을 나누어 보세요.\n• 현재 대한의 주요 성(${mainStarsKo || '없음'})의 특성을 이번 해 행동에 반영하세요.`);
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
      : `당신은 50년 경력의 자미두수 대가입니다. 성요의 밝기(묘·왕·득·리·평·함), 사화(화록·화권·화과·화기), 삼방사정, 대한과 유년의 흐름을 정확히 읽고, 12궁의 성요 배치에 근거해 운명을 해석합니다.

**반드시 지킬 것:**
- 모든 주장은 명반에 실제로 배치된 성요(별 이름·밝기·사화)와 궁위를 직접 인용해 뒷받침합니다. 성요가 없는 공궁은 상대 궁(대궁)이나 삼방사정의 성요를 참고해 해석합니다.
- 뻔한 덕담("좋은 일이 있다", "조심하면 좋다")이나 근거 없는 단정은 금지합니다. 약한 배치(함·몰·살성·화기 등)도 솔직히 짚고 대비책을 제시하며, 실용적이고 구체적으로 씁니다.
- 각 항목은 반드시 "1. ", "2. "처럼 번호와 제목으로 시작하는 새 줄로 구분합니다(앱이 이 번호 줄을 기준으로 요약과 본문을 나눕니다).
- 전체 내용을 한국어로 작성합니다.
- **한자를 쓰지 말고 100% 한글로만 작성합니다.** 성요 이름(예: 자미, 천기, 태음), 궁 이름(예: 명궁, 재백궁, 관록궁, 부처궁), 사화(화록·화권·화과·화기), 밝기(묘·왕·득·리·평·함)를 한자로 쓰거나 괄호 안에 한자를 병기하지 않습니다.
- **12궁·성요·사화를 처음 보는 사람도 이해할 수 있게 일상어로 풀어서 설명합니다.** 예: "명궁에 자미성이 있어" → "나의 성격과 삶의 방향을 보는 명궁에 자미성(리더십과 책임감을 뜻하는 왕성한 별)이 있어", "화록이 재백궁에 들어와" → "재물을 보는 재백궁에 기회를 뜻하는 화록 기운이 들어와"처럼 궁과 별이 뜻하는 바를 바로 풀어 씁니다.`;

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
- 명궁 지지: ${branchWithElementKo(chart.mingGongZhi)}
- 신궁 지지: ${branchWithElementKo(chart.shenGongZhi)}
- 오행국: ${wuxingJuKo(chart.wuXingJu.name)}(${chart.wuXingJu.number}국)
- 년간·년지: ${stemWithElementKo(chart.yearGan)}·${branchWithElementKo(chart.yearZhi)} (${ganziKo(`${chart.yearGan}${chart.yearZhi}`)}년)

**12궁 성요 배치:**
${palaceText}

${currentDaxian ? `**현재 대한:** ${ganziKo(currentDaxian.ganZhi)} (${currentDaxian.ageStart}~${currentDaxian.ageEnd}세, 주요 성: ${currentDaxian.mainStars.map(starKo).join(', ')})` : ''}

**${currentYear}년 정미년 유년 분석:**
- 유년 명궁: ${branchWithElementKo(liunian.mingGongZhi)}
- 유년 사화(화록·화권·화과·화기): ${Object.entries(liunian.siHua).map(([k, v]) => `${starKo(k)} ${huaKo(v)}`).join(', ')}
- 유년 사화 궁위: ${Object.entries(liunian.siHuaPalaces).map(([k, v]) => `${huaKo(k)}→${palaceKo(v)}`).join(', ')}

**분석 요청 (각 항목은 반드시 "1. " "2. "처럼 번호와 제목으로 시작하는 새 줄로 구분하고, 실제 성요·밝기·사화를 인용해 풀이):**
1. 명반 전체 특징 및 격국 분석 (300자) — 명궁·신궁·오행국·년간지를 근거로
2. 명궁 및 재백궁 분석 - 성격과 재물운 (250자) — 배치된 성요의 밝기·사화를 직접 인용
3. 관록궁 분석 - 직업/사업운 (200자)
4. 부처궁 분석 - 연애/인간관계운 (200자)
5. ${currentYear}년 정미년 유년 운세 종합 분석 (300자) — 유년 명궁, 유년 사화(화록·화권·화과·화기), 현재 대한의 흐름을 반영
6. 핵심 조언 3가지 — 구체적인 행동 지침

각 항목을 명확히 구분하여 100% 한글로만 작성해주세요. 한자는 단 한 글자도 쓰지 말고, 궁 이름·성요 이름·사화·밝기도 위에 적힌 한글 표기만 그대로 쓰세요. 12궁과 성요, 사화를 처음 보는 사람도 이해할 수 있게 일상어로 풀어서 설명해주세요. 뻔한 덕담은 피하고, 명반의 근거를 들어 실용적이고 구체적으로 써주세요.`;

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
