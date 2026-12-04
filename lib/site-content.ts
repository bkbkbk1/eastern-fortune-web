import type { Language } from './translations';

/**
 * 사이트의 해설 텍스트 모음.
 *
 * - `GUIDE_ARTICLES`: /guide 아래 아홉 편의 제목·요약. 메인과 계산 페이지에서
 *   같은 문구로 내부 링크를 걸기 위해 한 곳에서 관리합니다.
 * - `FORTUNE_INFO` / `ZIWEI_INFO`: /fortune, /ziwei 입력 폼 아래에 붙는 해설
 *   (계산 원리, 입력 팁, 2027 정미년 포인트, FAQ, 관련 가이드). 방문자와
 *   검색·광고 심사 봇 모두가 읽을 수 있도록 화면 언어에 맞춰 통째로 바뀝니다.
 */

export interface GuideArticle {
  href: string;
  icon: string;
  tag: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    href: '/guide/saju-basics',
    icon: '🧭',
    tag: { ko: '기초 이론', en: 'Basics' },
    title: {
      ko: '사주팔자 기초: 네 기둥과 다섯 기운',
      en: 'Saju Basics: Four Pillars and Five Elements',
    },
    summary: {
      ko: '년주·월주·일주·시주가 각각 무엇을 뜻하는지, 음양오행의 상생·상극과 십신 다섯 묶음을 처음부터 설명합니다.',
      en: 'What each of the four pillars stands for, how the five elements generate and control one another, and the five Ten Gods groups.',
    },
  },
  {
    href: '/guide/five-elements',
    icon: '🌱',
    tag: { ko: '기초 이론', en: 'Basics' },
    title: {
      ko: '오행 상생·상극과 용신 이해하기',
      en: 'Five Elements, Cycles, and the Useful God',
    },
    summary: {
      ko: '목·화·토·금·수는 물질이 아니라 움직임입니다. 두 순환과 왕상휴수사, 억부·조후·병약·통관 용신을 정리했습니다.',
      en: 'The two cycles of the five elements, seasonal strength, and the four ways of choosing a useful god.',
    },
  },
  {
    href: '/guide/ten-gods',
    icon: '🔟',
    tag: { ko: '기초 이론', en: 'Basics' },
    title: {
      ko: '사주 십성(十神) 완벽 정리',
      en: 'The Ten Gods (Sipsin) Explained',
    },
    summary: {
      ko: '비견·겁재부터 정인·편인까지 열 가지 십성의 성질과 강약 판단, 식상생재·관인상생 같은 조합을 풀었습니다.',
      en: 'The character of all ten gods, how to judge their strength, and classic combinations such as output generating wealth.',
    },
  },
  {
    href: '/guide/jeongmi-2027',
    icon: '🐑',
    tag: { ko: '연운(年運)', en: 'Yearly fortune' },
    title: {
      ko: '2027년 정미년, 붉은 양의 해',
      en: '2027, the Year of the Fire Sheep (Jeongmi)',
    },
    summary: {
      ko: '천간 정화와 지지 미토가 만드는 기운, 입춘 기준, 재물·직장·건강에서 확인할 지점을 사주 논리로 읽습니다.',
      en: 'The energy of the Fire Sheep year, why the year turns at Ipchun, and what to check in wealth, work, and health.',
    },
  },
  {
    href: '/guide/daewoon-saewoon',
    icon: '⏳',
    tag: { ko: '시간과 운', en: 'Timing' },
    title: {
      ko: '대운(大運)과 세운(歲運) 보는 법',
      en: 'Reading Major and Yearly Cycles',
    },
    summary: {
      ko: '3일=1년으로 대운수를 계산하는 원리, 순행·역행, 대운과 세운을 겹쳐 읽는 순서, 교운기의 변화를 다룹니다.',
      en: 'How ten-year cycles are calculated, forward and reverse order, and how to layer a yearly cycle over a decade.',
    },
  },
  {
    href: '/guide/zodiac-2027',
    icon: '🐇',
    tag: { ko: '띠별 운세', en: 'Zodiac' },
    title: {
      ko: '2027년 정미년 12띠별 운세 총정리',
      en: '2027 Fortune for the Twelve Zodiac Signs',
    },
    summary: {
      ko: '열두 띠가 미토와 맺는 합·충·형·해를 표로 정리하고, 띠별로 살릴 지점과 조심할 지점을 짚었습니다.',
      en: 'How each of the twelve animals meets the Sheep year, with the relations table and practical notes by sign.',
    },
  },
  {
    href: '/guide/saju-compatibility',
    icon: '💞',
    tag: { ko: '관계 분석', en: 'Relationships' },
    title: {
      ko: '사주 궁합 보는 핵심 기준',
      en: 'How to Read Saju Compatibility',
    },
    summary: {
      ko: '궁합은 점수가 아니라 결을 읽는 일입니다. 천간합과 일지의 육합·충, 오행 보완, 궁합을 보는 다섯 단계를 정리했습니다.',
      en: 'Compatibility is about reading a relationship, not scoring it: stem combinations, branch clashes, and five practical steps.',
    },
  },
  {
    href: '/guide/ziwei-12palaces',
    icon: '✨',
    tag: { ko: '자미두수', en: 'Zi Wei' },
    title: {
      ko: '자미두수 12궁과 대한·유년',
      en: 'The Twelve Palaces, Major and Yearly Periods',
    },
    summary: {
      ko: '명궁·신궁의 역할, 12궁이 나누어 보여주는 삶의 영역, 대한과 유년이 겹치는 방식, 사주와의 차이를 풀었습니다.',
      en: 'The roles of the Life and Body palaces, the twelve life areas, and how ten-year and yearly periods combine.',
    },
  },
  {
    href: '/guide/ziwei-stars',
    icon: '🌟',
    tag: { ko: '자미두수', en: 'Zi Wei' },
    title: {
      ko: '자미두수 14주성 입문',
      en: 'Introduction to the Fourteen Main Stars',
    },
    summary: {
      ko: '열네 주성의 오행과 성질, 명궁에 앉았을 때의 해석, 록·권·과·기 사화와 삼방사정으로 궁을 읽는 법을 담았습니다.',
      en: 'The fourteen main stars, their character in the Life Palace, the four transformations, and reading the three directions.',
    },
  },
];

export interface InfoBullet {
  label: string;
  text: string;
}

export interface InfoSection {
  heading: string;
  paragraphs: string[];
  bullets?: InfoBullet[];
}

export interface InfoFaq {
  q: string;
  a: string;
}

export interface PageInfo {
  kicker: string;
  title: string;
  lead: string;
  sections: InfoSection[];
  faqTitle: string;
  faq: InfoFaq[];
  relatedTitle: string;
  relatedHrefs: string[];
  disclaimer: string;
}

export const FORTUNE_INFO: Record<Language, PageInfo> = {
  ko: {
    kicker: '사주 풀이 안내',
    title: '사주팔자는 어떻게 세우고, 2027년 운세는 무엇을 보는가',
    lead:
      '이 페이지는 생년월일시로 사주팔자 네 기둥을 세우고, 그 위에 2027년 정미년의 기운을 얹어 열세 가지 항목으로 풀어 주는 도구입니다. 결과를 보기 전에 어떤 입력이 계산을 바꾸고 어떤 원리로 해석이 만들어지는지 아래에서 먼저 확인하시면, 같은 풀이도 훨씬 정확하게 읽을 수 있습니다.',
    sections: [
      {
        heading: '사주 여덟 글자를 세우는 순서',
        paragraphs: [
          '사주는 태어난 해·달·날·시각을 각각 천간 하나와 지지 하나로 바꿔 여덟 글자를 만듭니다. 천간은 갑(甲)에서 계(癸)까지 열 개, 지지는 자(子)에서 해(亥)까지 열둘입니다. 천간과 지지가 짝을 이룰 때마다 60가지 조합이 생기므로 이 순환을 육십갑자라고 부릅니다.',
          '년주는 입춘(立春)에 바뀝니다. 1월 1일도, 설날도 아닙니다. 2027년 입춘은 2월 4일 10시 46분이라 그 시각 이전에 태어난 사람은 아직 2026년 병오년의 기운을 받습니다. 월주도 달력의 1일부터 말일까지가 아니라 절기로 나눕니다. 입춘부터 경칩 전까지를 인월(寅月)로 삼는 식으로 24절기 사이 구간을 한 달로 쓰기 때문에, 2월 3일생과 2월 5일생은 달이 같아도 월주가 완전히 달라질 수 있습니다.',
          '일주는 만세력의 육십갑자 순환표로 정하고, 시주는 하루를 두 시간씩 열두 시진으로 나눠 정합니다. 이 사이트는 자정 0시에 날짜를 넘기는 조자시(早子時) 방식을 씁니다. 23시 30분에 태어났다면 일주는 그날의 일진, 시주는 자시(子時)가 됩니다.',
          '여덟 글자가 정해지면 태어난 날의 천간인 일간을 기준으로 나머지 일곱 글자와의 관계를 열 가지로 나눈 십성을 붙입니다. 이어 오행의 개수와 계절의 힘을 따져 어느 기운이 넘치고 어느 기운이 모자란지 보고, 3일을 1년으로 환산해 10년 단위의 대운을 놓습니다. 화면에 나오는 열세 가지 해석은 이 계산 결과 위에 AI가 문장을 얹은 것입니다.',
        ],
      },
      {
        heading: '입력 한 글자로 결과가 갈리는 지점',
        paragraphs: [
          '사주는 계산이 단순해서 입력이 틀리면 해석 전체가 어긋납니다. 아래 여섯 가지만 확인하고 넣으시면 충분합니다.',
        ],
        bullets: [
          {
            label: '생일은 양력으로',
            text: '이 페이지는 양력 생년월일을 받습니다. 주민등록상 생일이 양력이면 그대로 넣고, 음력 생일만 알고 있다면 음양력 변환으로 양력 날짜를 확인해 넣으십시오.',
          },
          {
            label: '시간을 모르면 12시',
            text: '태어난 시각을 모르면 정오 12시로 두고 보십시오. 년·월·일주와 2027년 흐름은 그대로 읽을 수 있고, 시주와 말년·자녀 관련 해석만 정확도가 떨어집니다.',
          },
          {
            label: '시각은 기록으로 확인',
            text: '출생신고서, 산모수첩, 병원 분만기록, 가족의 기억 순서로 확인해 보십시오. 30분 차이로 시진이 바뀌면 시주가 통째로 달라집니다.',
          },
          {
            label: '서머타임 보정',
            text: '1987~1988년과 1948~1960년 여름에는 서머타임이 있었습니다. 그 기간에 태어났다면 실제 시계 시각에서 1시간을 빼고 넣는 편이 맞습니다.',
          },
          {
            label: '절기 경계일',
            text: '2월 4일처럼 절입일(節入日)에 태어났다면 날짜만으로는 연주·월주가 갈립니다. 시각까지 확인해 넣으십시오.',
          },
          {
            label: '성별은 대운의 방향',
            text: '성별은 대운이 순행할지 역행할지를 가르는 값입니다. 같은 사주라도 성별과 해의 음양에 따라 10년 흐름이 반대가 됩니다.',
          },
        ],
      },
      {
        heading: '2027년 정미년에서 확인할 세 가지',
        paragraphs: [
          '2027년은 육십갑자의 마흔네 번째 해인 정미년(丁未年)입니다. 천간 정화(丁火)는 촛불·등불처럼 한곳을 오래 비추는 음의 불이고, 지지 미토(未土)는 한여름 열기가 남은 마른 흙입니다. 불이 흙을 낳는 화생토(火生土) 구조라 이 해는 크게 태우기보다 데우고 쌓고 마무리하는 쪽으로 읽습니다. 미토는 양(羊)에 해당해 2027년은 양띠의 해이고, 60년마다 돌아오므로 1967년생에게는 환갑이 되는 해입니다.',
          '내 사주에서 볼 지점은 세 가지입니다. 첫째, 일간이 화·토와 어떤 관계인지(재성과 인성이 어떻게 작용하는지), 둘째, 원국에 화가 넘치는지 모자란지, 셋째, 현재 대운이 정미년과 합이나 충을 만드는지입니다. 이 세 가지가 같다면 생일이 달라도 2027년의 결은 비슷하게 나타납니다.',
        ],
        bullets: [
          {
            label: '화가 많은 사주',
            text: '정미년의 불이 더해져 벌리고 태우는 힘이 강해집니다. 확장보다 마무리, 소비보다 적립이 유리합니다.',
          },
          {
            label: '토가 많은 사주',
            text: '흙이 두꺼워지는 해입니다. 안정과 축적에는 좋지만 답답함과 정체로 느껴질 수 있어 움직임을 일부러 만들어 두는 편이 좋습니다.',
          },
          {
            label: '물·금이 중심인 사주',
            text: '정화의 등불이 반사되어 드러나는 해입니다. 그동안 쌓아 둔 것이 평가받거나 문서·계약으로 남기 좋은 시기입니다.',
          },
        ],
      },
      {
        heading: '결과를 읽는 방법',
        paragraphs: [
          '풀이는 총운에서 시작해 취업·직장·이직·대인관계·건강·애정·결혼·금전·투자·창업·사업·소비·학업까지 열세 항목으로 이어집니다. 각 항목은 결론 한 줄과 근거 문장으로 되어 있으니, 결론보다 근거를 먼저 읽으면 내 상황에 맞는 부분을 골라 쓰기 쉽습니다.',
          '모든 해석은 오락과 자기 성찰을 위한 자료입니다. 의료·법률·투자·진로 같은 전문적 판단을 대신하지 않으니, 중요한 결정은 실제 정보와 전문가의 조언을 함께 놓고 내리시길 권합니다.',
        ],
      },
    ],
    faqTitle: '자주 묻는 질문',
    faq: [
      {
        q: '사주 풀이는 무료인가요?',
        a: '웹에서는 무료입니다. 생년월일시와 성별만 넣으면 사주팔자, 총운, 행운의 색·숫자·방향, 열세 항목 전체 해설까지 비용 없이 볼 수 있습니다.',
      },
      {
        q: '태어난 시간을 모르면 어떻게 하나요?',
        a: '정오 12시로 두고 보십시오. 시주를 쓰지 못해 말년·자녀 관련 해석의 정확도는 떨어지지만, 년·월·일주로 보는 성격과 2027년 흐름은 충분히 읽을 수 있습니다. 나중에 정확한 시각을 알게 되면 다시 넣어 비교해 보시길 권합니다.',
      },
      {
        q: '양력과 음력 중 무엇을 넣어야 하나요?',
        a: '양력입니다. 이 페이지는 양력 여덟 자리만 받습니다. 음력 생일만 알고 있다면 음양력 변환으로 양력 날짜를 먼저 확인하십시오. 윤달에 태어난 경우 변환 결과가 한 달 어긋나기 쉬우니 꼭 다시 확인해야 합니다.',
      },
      {
        q: '띠가 사주와 다르게 나오는데요?',
        a: '사주는 입춘을 기준으로 해가 바뀌고, 일상의 띠는 설날을 기준으로 바뀝니다. 그래서 1월과 2월 초에 태어난 사람은 두 기준이 갈립니다. 운세 풀이는 입춘 기준을 씁니다.',
      },
      {
        q: '같은 생일인데 결과 문장이 달라질 수 있나요?',
        a: '계산된 사주팔자와 대운은 같습니다. 다만 해석 문장은 계산 결과를 바탕으로 AI가 새로 쓰기 때문에 표현이 조금씩 달라질 수 있습니다. 태어난 시각이나 성별이 다르면 시주와 대운 자체가 달라져 해석도 달라집니다.',
      },
    ],
    relatedTitle: '더 읽어 보기',
    relatedHrefs: [
      '/guide/saju-basics',
      '/guide/jeongmi-2027',
      '/guide/daewoon-saewoon',
      '/guide/ten-gods',
    ],
    disclaimer:
      '이 페이지의 계산과 해석은 전통 명리학 이론과 AI 문장 생성을 바탕으로 한 오락 목적의 콘텐츠입니다. 의료·법률·투자 판단을 대신하지 않습니다.',
  },
  en: {
    kicker: 'About this reading',
    title: 'How the four pillars are built and what the 2027 reading looks at',
    lead:
      'This page turns your birth date and time into the four pillars of Saju and layers the energy of 2027, the Year of the Fire Sheep, on top in thirteen sections. Before you run it, the notes below explain which inputs change the calculation and how the interpretation is produced, so you can read the result with more precision.',
    sections: [
      {
        heading: 'Building the eight characters',
        paragraphs: [
          'Saju converts the year, month, day, and hour of birth into one heavenly stem and one earthly branch each, giving eight characters. There are ten stems (Gab to Gye) and twelve branches (Ja to Hae). Stem and branch pair up in a cycle of sixty combinations, the sexagenary cycle.',
          'The year pillar changes at Ipchun (the start of spring), not on January 1 or Lunar New Year. In 2027 Ipchun falls on February 4 at 10:46, so anyone born before that moment still carries the energy of the 2026 year. The month pillar also follows the 24 solar terms rather than calendar months: the month of In begins at Ipchun and runs to Gyeongchip. Two people born on February 3 and February 5 of the same year can therefore have completely different month pillars.',
          'The day pillar comes from the sexagenary table of the perpetual calendar, and the hour pillar divides the day into twelve two-hour branches. This site changes the day at midnight. If you were born at 23:30, the day pillar is that calendar day and the hour pillar is the first branch (Ja).',
          'Once the eight characters are set, the day master — the stem of the birth day — becomes the reference for the Ten Gods, which describe the other seven characters in ten relationship types. The distribution of the five elements and the strength of the season then show which element is excessive or lacking, and ten-year cycles are laid out by counting three days as one year. The thirteen sections on screen are AI prose written on top of that calculation.',
        ],
      },
      {
        heading: 'Where a single wrong input changes everything',
        paragraphs: [
          'Saju is a precise calculation, so a wrong input shifts the whole reading. Check these six points before you enter your details.',
        ],
        bullets: [
          {
            label: 'Use the solar date',
            text: 'This page accepts a solar (Gregorian) birth date. If you only know the lunar date, convert it first and enter the solar date.',
          },
          {
            label: 'No birth time? Use noon',
            text: 'Enter 12:00 if you do not know the hour. The year, month, and day pillars and the 2027 outlook still hold; only the hour pillar and the later-life reading lose precision.',
          },
          {
            label: 'Check the time in records',
            text: 'Look at the birth registration, the mother’s handbook, hospital delivery records, then family memory. A thirty-minute gap can move you into the next two-hour branch.',
          },
          {
            label: 'Daylight saving time',
            text: 'Korea observed daylight saving time in the summers of 1987–1988 and 1948–1960. If you were born in those windows, subtract one hour before entering the time.',
          },
          {
            label: 'Solar-term boundary days',
            text: 'If you were born on a term boundary such as February 4, the year and month pillars depend on the exact time, so enter the hour as well.',
          },
          {
            label: 'Gender sets the cycle direction',
            text: 'Gender decides whether the ten-year cycles run forward or backward, together with the yin-yang polarity of the birth year.',
          },
        ],
      },
      {
        heading: 'Three things to check in 2027',
        paragraphs: [
          '2027 is the forty-fourth year of the sexagenary cycle, Jeongmi (丁未). The stem Jeong is yin fire, a lamp or candle that lights one place for a long time; the branch Mi is dry late-summer earth. Fire gives birth to earth, so the year reads as warming, accumulating, and finishing rather than burning wide. Mi corresponds to the sheep, which makes 2027 the Year of the Sheep and the return of the same year name every sixty years — for those born in 1967, it is their sixtieth-year cycle.',
          'Three points matter in your own chart: how your day master relates to fire and earth (the wealth and resource stars), whether fire is excessive or lacking in the natal chart, and whether your current ten-year cycle combines with or clashes against the Sheep year. When those three are similar, the tone of 2027 repeats even across different birthdays.',
        ],
        bullets: [
          {
            label: 'Fire-heavy charts',
            text: 'The year adds fire, strengthening the urge to expand and spend. Finishing and saving work better than opening something new.',
          },
          {
            label: 'Earth-heavy charts',
            text: 'The ground thickens. Good for stability and accumulation, but it can feel stagnant, so build deliberate movement into the year.',
          },
          {
            label: 'Water- and metal-centred charts',
            text: 'The lamp reflects off water and metal, bringing what you have built into view. A good year to be assessed, or to put agreements in writing.',
          },
        ],
      },
      {
        heading: 'How to read the result',
        paragraphs: [
          'The reading runs from the overall outlook through employment, workplace, job change, relationships, health, love, marriage, money, investment, startup, business, spending, and study. Each section gives a conclusion line followed by the reasoning; reading the reasoning first makes it easier to pick the parts that fit your situation.',
          'Everything here is for entertainment and self-reflection. It does not replace medical, legal, investment, or career advice, and important decisions deserve real information and a professional opinion alongside it.',
        ],
      },
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      {
        q: 'Is the Saju reading free?',
        a: 'Yes, on the web. With only your birth date, time, and gender you can see the four pillars, the overall outlook, lucky colours, numbers and directions, and all thirteen sections at no cost.',
      },
      {
        q: 'What if I do not know my birth time?',
        a: 'Enter 12:00. Without an hour pillar the later-life and children sections are less precise, but the year, month, and day pillars still describe your character and the 2027 outlook. If you later find the exact time, run it again and compare.',
      },
      {
        q: 'Solar or lunar date?',
        a: 'Solar. This page accepts an eight-digit solar date only. If you know only the lunar birthday, convert it first, and double-check the result when you were born in a leap lunar month.',
      },
      {
        q: 'My zodiac sign does not match the reading.',
        a: 'Saju changes the year at Ipchun while everyday zodiac signs change at Lunar New Year, so births in January and early February fall on different sides of the two rules. This reading uses the Ipchun standard.',
      },
      {
        q: 'Can the same birthday give different wording?',
        a: 'The calculated pillars and cycles are identical. The sentences are written anew from that calculation, so wording can vary slightly. A different birth time or gender changes the hour pillar and the cycles themselves, which does change the reading.',
      },
    ],
    relatedTitle: 'Read more',
    relatedHrefs: [
      '/guide/saju-basics',
      '/guide/jeongmi-2027',
      '/guide/daewoon-saewoon',
      '/guide/ten-gods',
    ],
    disclaimer:
      'The calculations and interpretations on this page are entertainment content built on traditional East Asian astrology and AI-generated text. They do not replace medical, legal, or investment advice.',
  },
};

export const ZIWEI_INFO: Record<Language, PageInfo> = {
  ko: {
    kicker: '자미두수 안내',
    title: '자미두수 명반은 어떻게 만들고, 12궁은 무엇을 보는가',
    lead:
      '이 페이지는 생년월일시로 자미두수 명반을 세우고, 12궁에 배치된 주성과 사화(四化), 대한(大限)과 유년(流年)을 계산해 2027년 정미년의 흐름까지 보여 줍니다. 명반은 사주와 달리 음력과 태어난 시각을 기준으로 삼기 때문에, 아래 입력 요령을 먼저 확인하시면 결과가 훨씬 정확해집니다.',
    sections: [
      {
        heading: '명반이 만들어지는 순서',
        paragraphs: [
          '자미두수는 양력 생일을 음력으로 바꾸는 데서 시작합니다. 음력 생년의 간지, 생월, 생시로 명궁(命宮)과 신궁(身宮)이 앉을 지지를 정하고, 생년 간지와 명궁의 조합으로 오행국(水二局·木三局·金四局·土五局·火六局)을 정합니다. 오행국은 자미성이 어느 궁에 자리하는지를 결정하는 값이라, 같은 날 태어나도 시각이 다르면 국이 달라지고 명반 전체가 달라집니다.',
          '자미성의 자리가 정해지면 나머지 열세 주성이 일정한 순서로 배치되고, 그 위에 길성과 살성, 그리고 사화가 얹힙니다. 사화는 그 해 천간에 따라 네 개의 성에 록(祿)·권(權)·과(科)·기(忌)가 붙는 것으로, 2027년 정(丁)년에는 태음화록, 천동화권, 천기화과, 거문화기가 됩니다. 같은 성이라도 사화가 붙으면 재물·권한·명예·구설 중 어느 쪽으로 작용하는지가 달라집니다.',
          '12궁은 명궁·형제·부부·자녀·재백·질액·천이·노복·관록·전택·복덕·부모로 나뉘고, 각 궁은 자기 자리와 마주 보는 궁, 그리고 삼방(三方)의 궁과 함께 읽습니다. 이 세 방향을 삼방사정(三方四正)이라고 하며, 한 궁의 성만 보지 않고 관계로 해석하는 것이 자미두수의 기본입니다. 대한은 10년, 유년은 한 해의 흐름을 맡습니다.',
        ],
      },
      {
        heading: '입력에서 갈리는 지점',
        paragraphs: [
          '명반은 시각에 민감합니다. 사주보다 입력 오차가 크게 드러나는 계산이므로 아래 네 가지를 확인하십시오.',
        ],
        bullets: [
          {
            label: '생일은 양력으로',
            text: '이 페이지는 양력 여덟 자리를 받아 내부에서 음력으로 변환합니다. 음력 생일만 알고 있다면 양력으로 바꿔 넣으십시오.',
          },
          {
            label: '시각은 두 시간 단위',
            text: '하루를 열두 시진으로 나누므로 1시간 차이보다 시진 경계를 넘는지가 중요합니다. 12시 59분과 13시 1분은 다른 시진입니다.',
          },
          {
            label: '윤달 출생',
            text: '음력 윤달에 태어났다면 변환 결과가 한 달 어긋나기 쉽습니다. 가족이 기억하는 음력 생일과 변환된 양력 날짜를 함께 대조해 보십시오.',
          },
          {
            label: '지방시 보정',
            text: '한국 표준시는 동경 135도 기준이라 서울·대구의 실제 태양시보다 약 30분 빠릅니다. 시진 경계에 걸쳐 태어났다면 30분 정도를 빼고 보는 해석도 함께 참고하십시오.',
          },
        ],
      },
      {
        heading: '2027년 정미년 유년에서 볼 것',
        paragraphs: [
          '2027년 정미년은 천간 정(丁)이 해의 기준이므로 태음화록, 천동화권, 천기화과, 거문화기가 걸립니다. 태음은 재물과 문서, 여성과의 인연을 맡고, 천동은 복과 생활의 안정, 천기는 학문과 명예, 거문은 말과 구설을 맡습니다. 이 네 별이 내 명반의 유년궁과 삼방에 어떻게 놓이는지가 2027년의 실제 체감을 가릅니다.',
          '명반을 볼 때는 먼저 명궁과 신궁으로 성향과 생활의 중심을 잡고, 이어 대한이 어느 궁에 들어와 있는지 보고, 마지막에 유년을 얹는 순서가 편합니다. 유년만 따로 보면 그해의 사건은 보여도 그것이 10년 흐름의 어느 지점인지는 알 수 없습니다.',
        ],
      },
      {
        heading: '사주와 자미두수는 무엇이 다른가',
        paragraphs: [
          '사주는 절기와 일간을 중심으로 여덟 글자의 관계를 읽고, 자미두수는 음력 생일과 시각으로 12개의 방을 나눠 성요의 배치를 읽습니다. 사주가 기운의 강약과 십성의 관계를 다룬다면, 자미두수는 삶의 영역별로 별이 앉은 자리를 봅니다. 서로 대체하는 관계가 아니라 같은 사람을 다른 각도에서 비추는 두 지도이므로, 두 결과가 다르게 느껴질 때는 어느 쪽이 맞다는 문제가 아니라 어느 영역을 말하는지 비교해 보시면 좋습니다.',
          '모든 해석은 오락과 자기 성찰을 위한 자료입니다. 의료·법률·투자 같은 전문적 판단을 대신하지 않습니다.',
        ],
      },
    ],
    faqTitle: '자주 묻는 질문',
    faq: [
      {
        q: '자미두수 명반도 무료인가요?',
        a: '웹에서는 무료입니다. 생년월일시와 성별을 넣으면 12궁 명반, 대한표, 유년 흐름, AI 총론과 궁별 해석까지 비용 없이 볼 수 있습니다.',
      },
      {
        q: '태어난 시간을 모르면 볼 수 없나요?',
        a: '볼 수는 있지만 정확도가 크게 떨어집니다. 시각이 명궁과 오행국을 정하기 때문에 시간을 모르면 명반 자체가 달라집니다. 모르면 12시로 두고 보되, 결과는 참고용으로만 읽으시길 권합니다.',
      },
      {
        q: '음력 생일만 알고 있는데요?',
        a: '음양력 변환으로 양력 날짜를 확인해 넣으십시오. 윤달 출생이라면 변환이 한 달 어긋날 수 있으니 변환 결과를 한 번 더 확인해야 합니다.',
      },
      {
        q: '사주 결과와 자미두수 결과가 다릅니다.',
        a: '두 학문의 기준이 다릅니다. 사주는 절기와 일간을, 자미두수는 음력과 12궁을 봅니다. 한쪽이 틀린 것이 아니라 서로 다른 영역을 비추는 것이므로, 겹치는 부분과 엇갈리는 부분을 함께 읽어 보시면 좋습니다.',
      },
      {
        q: '2027년 유년은 어떻게 읽나요?',
        a: '먼저 명궁과 신궁으로 성향과 중심을 잡고, 현재 대한이 어느 궁에 있는지 확인한 뒤, 유년궁에 얹히는 성과 사화를 봅니다. 2027년은 정(丁)년이라 태음화록·천동화권·천기화과·거문화기가 걸립니다.',
      },
    ],
    relatedTitle: '더 읽어 보기',
    relatedHrefs: [
      '/guide/ziwei-12palaces',
      '/guide/ziwei-stars',
      '/guide/jeongmi-2027',
      '/guide/saju-basics',
    ],
    disclaimer:
      '이 페이지의 계산과 해석은 전통 자미두수 이론과 AI 문장 생성을 바탕으로 한 오락 목적의 콘텐츠입니다. 의료·법률·투자 판단을 대신하지 않습니다.',
  },
  en: {
    kicker: 'About this chart',
    title: 'How a Zi Wei chart is built and what the twelve palaces show',
    lead:
      'This page builds a Zi Wei Dou Shu chart from your birth date and time, places the main stars and the four transformations across the twelve palaces, and calculates the ten-year and yearly periods up to 2027, the Year of the Fire Sheep. Because Zi Wei works from the lunar date and the birth hour, the notes below matter more than they do for Saju.',
    sections: [
      {
        heading: 'How the chart is assembled',
        paragraphs: [
          'Zi Wei starts by converting the solar birth date into the lunar calendar. The lunar year’s stem and branch, the birth month, and the birth hour determine the branches of the Life Palace and the Body Palace, and the birth year with the Life Palace fixes the five-element bureau (water two, wood three, metal four, earth five, fire six). The bureau decides where the Zi Wei star sits, so a different hour can move the whole chart.',
          'Once Zi Wei is placed, the other thirteen main stars follow in a fixed order, and the auspicious stars, the malefic stars, and the four transformations are added. The transformations follow the stem of the year: in 2027, a Jeong (丁) year, Taeum carries wealth, Cheondong carries authority, Cheongi carries merit, and Geomun carries obstruction. The same star behaves differently depending on which transformation it carries.',
          'The twelve palaces cover life, siblings, spouse, children, wealth, health, travel, servants, career, property, happiness, and parents. Each palace is read together with the palace opposite and the two trine palaces — the three directions and four fronts — which is why Zi Wei interprets relationships between stars rather than single placements. Major periods run ten years and yearly periods one year.',
        ],
      },
      {
        heading: 'Where an input changes the chart',
        paragraphs: [
          'A Zi Wei chart is more sensitive to the birth hour than a Saju chart. Check these four points before you enter your details.',
        ],
        bullets: [
          {
            label: 'Use the solar date',
            text: 'This page accepts an eight-digit solar date and converts it internally. If you know only the lunar birthday, convert it first.',
          },
          {
            label: 'The hour moves in two-hour steps',
            text: 'The day is divided into twelve branches, so crossing a boundary matters more than an hour of difference: 12:59 and 13:01 fall in different branches.',
          },
          {
            label: 'Leap lunar months',
            text: 'If you were born in a leap lunar month, conversion often lands a month off. Compare the lunar date your family remembers with the converted solar date.',
          },
          {
            label: 'Local solar time',
            text: 'Korean standard time follows the 135°E meridian and runs about thirty minutes ahead of the actual sun time in Seoul and Daegu. If your birth sits on a branch boundary, some readers subtract those thirty minutes.',
          },
        ],
      },
      {
        heading: 'What to look at in the 2027 yearly period',
        paragraphs: [
          'In 2027 the stem is Jeong, so Taeum takes wealth, Cheondong authority, Cheongi merit, and Geomun obstruction. Taeum governs money, documents, and ties with women; Cheondong governs wellbeing and everyday stability; Cheongi governs study and reputation; Geomun governs speech and misunderstanding. How these four land in your yearly palace and its three directions is what shapes how the year actually feels.',
          'Read in order: the Life and Body palaces for character and centre, then the major period to see which palace it occupies, then the yearly period on top. A yearly period alone shows events without telling you where in the ten-year arc they sit.',
        ],
      },
      {
        heading: 'How Zi Wei differs from Saju',
        paragraphs: [
          'Saju reads the relationships among eight characters built from solar terms and the day master; Zi Wei divides life into twelve rooms and reads where the stars land, using the lunar date and hour. One weighs the strength of energies and the Ten Gods, the other locates stars by life area. They are two maps of the same person rather than competing answers, so when the two readings differ, compare which life area each is describing.',
          'All interpretations here are for entertainment and self-reflection and do not replace medical, legal, or investment advice.',
        ],
      },
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      {
        q: 'Is the Zi Wei chart free?',
        a: 'Yes, on the web. Your birth date, time, and gender give you the twelve-palace chart, the major-period table, the yearly flow, and the AI overview and palace readings at no cost.',
      },
      {
        q: 'Can I read it without knowing my birth time?',
        a: 'You can, but accuracy drops sharply. The hour sets the Life Palace and the five-element bureau, so an unknown hour changes the chart itself. If you must, use 12:00 and treat the result as a reference only.',
      },
      {
        q: 'I only know my lunar birthday.',
        a: 'Convert it to the solar date first and enter that. For leap-month births the conversion can land a month off, so check the result once more.',
      },
      {
        q: 'The Saju and Zi Wei readings disagree.',
        a: 'The two systems use different references — solar terms and the day master for Saju, the lunar date and twelve palaces for Zi Wei. Neither is wrong; they illuminate different areas, so read the parts that overlap and the parts that differ side by side.',
      },
      {
        q: 'How do I read the 2027 yearly period?',
        a: 'Start with the Life and Body palaces, check which palace the current major period occupies, then read the stars and transformations in the yearly palace. 2027 is a Jeong year, so Taeum takes wealth, Cheondong authority, Cheongi merit, and Geomun obstruction.',
      },
    ],
    relatedTitle: 'Read more',
    relatedHrefs: [
      '/guide/ziwei-12palaces',
      '/guide/ziwei-stars',
      '/guide/jeongmi-2027',
      '/guide/saju-basics',
    ],
    disclaimer:
      'The calculations and interpretations on this page are entertainment content built on traditional Zi Wei Dou Shu theory and AI-generated text. They do not replace medical, legal, or investment advice.',
  },
};
