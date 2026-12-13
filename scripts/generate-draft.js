const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

const SITE = 'https://www.sanguim.co.kr';

// Configure Gemini
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY environment variable is missing.");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  generationConfig: {
    temperature: 0.7,
    maxOutputTokens: 16384
  }
});

// Comprehensive curated topic pool (strictly non-overlapping, Diabetes-centered, 100% Medical Service Act compliant)
const topicPool = [
  // 1. Diabetes Clinic (당뇨 클리닉 — 최우선)
  {
    id: 'diabetes-autonomic-neuropathy',
    category: 'diabetes',
    name: '당뇨 클리닉',
    badge: '당뇨 클리닉',
    icon: 'fa-solid fa-droplet',
    gradient: 'card-header-gradient-7',
    dedupeKeywords: ['자율신경병증', '기립성 저혈압', '위마비'],
    topic: '당뇨병성 자율신경병증: 일어설 때 어지러운 기립성 저혈압·만성 소화불량(위마비)·배뇨장애 감별과 관리',
    keyPoints: '장기 고혈당으로 인한 자율신경 손상 기전, 기립성 저혈압(일어설 때 수축기 혈압 20 이상 하강), 당뇨병성 위마비(식후 조기 포만감·더부룩함), 심혈관 자율신경병증과 무통성 심근경색 위험, 저혈당 무감지증 관리'
  },
  {
    id: 'diabetes-periodontal-health',
    category: 'diabetes',
    name: '당뇨 클리닉',
    badge: '당뇨 클리닉',
    icon: 'fa-solid fa-droplet',
    gradient: 'card-header-gradient-7',
    dedupeKeywords: ['치주질환', '잇몸병', '치주염'],
    topic: '당뇨병의 6번째 합병증 치주질환(잇몸병): 잇몸 염증이 당화혈색소를 높이는 양방향 악순환과 구강·혈당 관리',
    keyPoints: '고혈당으로 인한 구강 내 미세혈관 손상과 세균 증식, 만성 치주염 염증 사이토카인이 인슐린 저항성을 악화시켜 당화혈색소를 상승시키는 양방향 기전, 치과 치료 시 혈당·저혈당 주의사항 및 정기 스케일링'
  },
  {
    id: 'diabetes-sleep-stress-cortisol',
    category: 'diabetes',
    name: '당뇨 클리닉',
    badge: '당뇨 클리닉',
    icon: 'fa-solid fa-droplet',
    gradient: 'card-header-gradient-7',
    dedupeKeywords: ['수면 부족', '수면무호흡', '코르티솔'],
    topic: '수면 부족·수면무호흡증과 만성 스트레스가 혈당을 올리는 이유: 코르티솔 호르몬과 인슐린 저항성 관리',
    keyPoints: '하루 6시간 미만 수면 및 폐쇄성 수면무호흡증이 교감신경과 스트레스 호르몬(코르티솔·아드레날린)을 자극해 아침 공복혈당을 높이는 기전, 식단 조절을 해도 혈당이 안 잡힐 때 점검할 수면 위생 수칙'
  },
  {
    id: 'diabetes-travel-holiday-guide',
    category: 'diabetes',
    name: '당뇨 클리닉',
    badge: '당뇨 클리닉',
    icon: 'fa-solid fa-droplet',
    gradient: 'card-header-gradient-7',
    dedupeKeywords: ['해외여행', '시차', '명절'],
    topic: '당뇨병 환자의 해외여행·명절 연휴 혈당 관리: 시차에 따른 인슐린·약물 조절과 기내 휴대·영문 진단서 준비',
    keyPoints: '인슐린 펜과 연속혈당측정기(CGM) 기내 수하물 휴대 원칙(위탁 수하물 동결 금지), 동쪽/서쪽 시차 이동 시 기저 인슐린 투여 시간 조정, 명절 고탄수화물 음식(떡·전·식혜) 섭취 요령과 비상 간식 준비'
  },
  {
    id: 'diabetes-weight-loss-remission',
    category: 'diabetes',
    name: '당뇨 클리닉',
    badge: '당뇨 클리닉',
    icon: 'fa-solid fa-droplet',
    gradient: 'card-header-gradient-7',
    dedupeKeywords: ['당뇨 관해', '이소성 지방', '체중 10%'],
    topic: '초기 제2형 당뇨병의 체중 감량과 당뇨 관해(Remission): 간·췌장 내장지방을 줄여 약물 부담을 낮추는 전략',
    keyPoints: '진단 5~6년 이내 초기 당뇨 환자가 체중의 10~15%를 안전하게 감량했을 때 간과 췌장의 이소성 지방이 빠지며 정상 혈당을 유지하는 당뇨 관해의 의학적 기준(약 중단 후 3개월 이상 HbA1c 6.5% 미만), 전문의 모니터링하 안전한 단계적 감량'
  },
  {
    id: 'diabetes-gestational-postpartum',
    category: 'diabetes',
    name: '당뇨 클리닉',
    badge: '당뇨 클리닉',
    icon: 'fa-solid fa-droplet',
    gradient: 'card-header-gradient-7',
    dedupeKeywords: ['임신성 당뇨', '출산 후 당뇨'],
    topic: '임신성 당뇨병 출산 후 추적 검사(산후 4~12주 경구당부하검사)가 평생 제2형 당뇨 예방에 필수인 이유',
    keyPoints: '임신성 당뇨 병력 여성의 향후 10년 내 제2형 당뇨병 발병 위험(약 35~50%), 출산 후 정상 혈당으로 돌아와도 산후 4~12주 75g 경구당부하검사 및 연 1~3년 정기 추적 필요성, 모유 수유와 체중 회복의 예방 효과'
  },

  // 2. Endoscopy & Checkup & Chronic (비중복 보완 주제)
  {
    id: 'endoscopy-peptic-ulcer',
    category: 'endoscopy',
    name: '위·대장내시경',
    badge: '위·대장내시경',
    icon: 'fa-solid fa-stethoscope',
    gradient: 'card-header-gradient-2',
    dedupeKeywords: ['위궤양', '십이지장궤양'],
    topic: '위궤양과 십이지장궤양의 통증 차이점 및 위내시경 조직검사와 헬리코박터 제균 치료',
    keyPoints: '식후 통증(위궤양) vs 공복·야간 통증(십이지장궤양) 비교, 비스테로이드성 소염진통제(NSAIDs)와 헬리코박터균 원인, 악성 궤양 감별을 위한 조직검사 및 추적 내시경'
  },
  {
    id: 'endoscopy-post-emr-care',
    category: 'endoscopy',
    name: '위·대장내시경',
    badge: '위·대장내시경',
    icon: 'fa-solid fa-stethoscope',
    gradient: 'card-header-gradient-2',
    dedupeKeywords: ['지연성 출혈', '용종절제술(EMR) 후'],
    topic: '대장내시경 당일 용종절제술(EMR) 후 단계별 식사 가이드와 지연성 출혈 예방 수칙',
    keyPoints: '선종성 용종 제거 후 점막 치유 과정, 시술 당일 금식·미음·흰죽 단계별 식이 진행, 1~2주간 금주·사우나·격렬한 운동·자극적 음식 제한, 혈변·복통 시 내원 기준'
  },
  {
    id: 'checkup-thyroid-ultrasound',
    category: 'checkup',
    name: '건강검진',
    badge: '건강검진',
    icon: 'fa-solid fa-clipboard-user',
    gradient: 'card-header-gradient-3',
    dedupeKeywords: ['갑상선 초음파', '갑상선 결절', 'Free T4'],
    topic: '갑상선 초음파와 혈액검사(TSH·Free T4)로 감별하는 갑상선 결절 및 기능항진증·기능저하증',
    keyPoints: '갑상선 기능항진증 vs 기능저하증 증상과 호르몬 수치 해석, 갑상선 결절의 초음파 K-TIRADS 분류, 세침흡인세포검사 적응증과 정기 추적 관찰'
  },
  {
    id: 'chronic-home-bp-monitoring',
    category: 'chronic',
    name: '만성질환',
    badge: '만성질환',
    icon: 'fa-solid fa-capsules',
    gradient: 'card-header-gradient-4',
    dedupeKeywords: ['백의고혈압', '가면고혈압'],
    topic: '고혈압 단계별 진단 기준과 백의고혈압·가면고혈압 감별을 위한 올바른 가정 혈압 측정법',
    keyPoints: '진료실 혈압 140/90 vs 가정혈압 135/85 진단 기준, 백의고혈압과 가면고혈압 감별, 아침 기상 후 1시간 이내·취침 전 올바른 혈압 측정 자세와 기록법'
  },
  {
    id: 'chronic-statin-safety',
    category: 'chronic',
    name: '만성질환',
    badge: '만성질환',
    icon: 'fa-solid fa-capsules',
    gradient: 'card-header-gradient-4',
    dedupeKeywords: ['근육통', '에제티미브'],
    topic: '고지혈증 치료제(스타틴) 복용 시 흔한 오해와 근육통·간수치 상승 등 부작용 대처법',
    keyPoints: '스타틴의 동맥경화반 안정화 기전, 당뇨·고혈압 동반 환자의 꾸준한 복용이 필요한 의학적 이유, 근육통·간수치 미세 상승 시 용량 조절 및 에제티미브 병용 요법'
  }
];

function stripTags(str) {
  return (str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function sanitizeMedicalLaw(str) {
  return (str || '')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/당뇨\s*전문병원/g, '당뇨 중점 진료 내과')
    .replace(/전문병원/g, '중점 진료 의원')
    .replace(/전문\s*의료기관/g, '중점 진료 내과 의료기관')
    .replace(/특화\s*클리닉/g, '중점 클리닉')
    .replace(/특화\s*진료/g, '중점 진료')
    .replace(/특화된/g, '체계적인')
    .replace(/특화/g, '중점')
    .replace(/최상위/g, '고해상도 정밀')
    .replace(/최우수/g, '우수')
    .replace(/대학병원급/g, '고해상도 정밀')
    .replace(/완치율/g, '5년 생존율')
    .replace(/완치할/g, '성공적으로 치료할')
    .replace(/완치/g, '근본적인 관리');
}

// Strictly pick only a topic that is NOT already covered by TOPIC_ID or dedupeKeywords in blog/ or drafts/
function selectTopic() {
  const blogDir = path.join(__dirname, '../blog');
  const draftsDir = path.join(__dirname, '../drafts');
  const existingTopicIds = new Set();
  const existingHeadings = [];

  [blogDir, draftsDir].forEach(dir => {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).filter(f => f.endsWith('.html')).forEach(f => {
      const content = fs.readFileSync(path.join(dir, f), 'utf8');
      if (/<meta name="robots" content="[^"]*noindex/i.test(content)) return;
      const tidM = content.match(/<!--\s*TOPIC_ID:\s*([a-z0-9-]+)\s*-->/i);
      if (tidM) existingTopicIds.add(tidM[1].trim());
      const h1M = content.match(/<h1 class="post-detail-title">([\s\S]*?)<\/h1>/);
      const titleM = content.match(/<title>([\s\S]*?)<\/title>/);
      const descM = content.match(/<meta name="description" content="([\s\S]*?)">/);
      existingHeadings.push(
        `${h1M ? stripTags(h1M[1]) : ''} ${titleM ? stripTags(titleM[1]) : ''} ${descM ? descM[1] : ''}`
      );
    });
  });

  const unused = topicPool.filter(t => {
    if (existingTopicIds.has(t.id)) return false;
    const kws = t.dedupeKeywords || [];
    return !existingHeadings.some(text => kws.some(kw => text.includes(kw)));
  });

  if (unused.length === 0) {
    console.log("[AI Generator] All curated non-overlapping topics are already covered. Skipping draft generation to prevent duplicate posts.");
    process.exit(0);
  }

  return unused[0];
}

const selected = selectTopic();
const todayTimestamp = Date.now();
const filename = `gyeyang-auto-${selected.category}-${todayTimestamp}.html`;

const prompt = `
당신은 인천 계양구 계산동에 위치한 '상우내과의원'의 수석 의학 콘텐츠 전문의입니다.
상우내과의원은 심평원 당뇨병·고혈압 적정성 평가 동시 1등급, 보건복지부 일차의료 만성질환관리 사업 참여 의원, 당뇨 전담 코디네이터 상주 1:1 교육 및 신장내과 분과전문의 진료를 제공하는 계양구 당뇨 중점 진료 내과입니다.
아래 주제에 대해 깊이 있고 신뢰할 수 있는 의학 칼럼 데이터를 순수 JSON 형식으로 작성하세요.

# 선정된 주제
- 카테고리: ${selected.name} (${selected.badge})
- 주제: ${selected.topic}
- 핵심 의학 키워드: ${selected.keyPoints}

# 작성 지침
1. GEO 로컬 최적화:
   - title은 반드시 "계양구 계산동" 또는 "계산역" 지역명을 첫머리에 포함하세요 (예: "계양구 계산동 ${selected.badge}: ${selected.topic}"). 끝에 '| 상우내과의원'은 붙이지 마세요.
   - excerpt는 인천 계양구 계산역 4번 출구 상우내과의원 중심의 2문장 요약문으로 작성하세요.
   - quickSummary는 AI 검색엔진과 환자가 10초 만에 핵심 의학 결론과 수치 기준을 파악할 수 있는 3~4문장 핵심 의학 요약입니다.
2. 본문(bodyHtml) 구성:
   - 총 한글 글자수 2,200자 ~ 2,800자 분량의 상세하고 전문적인 HTML 조각(<p class="lead">부터 <h2>5. ...</h2> 단락까지)으로 작성하세요.
   - 5개의 대주제(<h2>1. ...</h2> ~ <h2>5. ...</h2>)와 소주제(<h3>), 비교 분석 표(<table class="post-table"><thead>...</thead><tbody>...</tbody></table>), 학회 가이드라인 콜아웃(<div class="post-callout"><p><strong>💡 ...</strong><br>...</p></div>), 실천 수칙 박스(<div class="info-box"><h3>...</h3><ul><li>...</li></ul></div>)를 반드시 포함하세요.
   - 5번 대주제에서는 상우내과의원의 심평원 당뇨·고혈압 1등급, 당뇨 전담 코디네이터 1:1 교육, 일차의료 만성질환관리 사업(본인부담률 20% 경감) 및 위치(인천 1호선 계산역 4번 출구 앞 60m 계산메디칼센타 2~3층, 전용 주차장, 외래 032-551-0860)를 자연스럽게 안내하세요.
3. 의료법 제3조의5 및 제56조 1항 철저 준수:
   - "전문병원", "당뇨 전문병원", "전문 의료기관", "특화", "최고", "최상위", "최우수", "완치", "1등", "대학병원급" 등 법적 제한·과장·배타적 표현 절대 금지.
   - 대신 "심평원 당뇨병 적정성 평가 1등급", "일차의료 만성질환관리 사업 참여 의원", "당뇨 전담 코디네이터 상주", "신장내과·내과 전문의 진료", "당뇨 중점 진료 내과" 등 객관적·사실적 표현만 사용하세요.
   - 특정 의사 개인 실명 언급 금지. 비뇨기과·입원실 언급 금지.
   - 마크다운 별표(**, *) 사용 절대 금지. 강조는 오직 <strong> 태그만 사용하세요.
4. faqs 배열:
   - 본문 핵심 내용과 직결되는 질문(q)과 명확한 의학적 답변(a) 3쌍을 작성하세요.

# 출력 JSON 스키마 (반드시 유효한 JSON 객체만 출력하고 코드블록 바깥 텍스트 금지):
{
  "title": "...",
  "excerpt": "...",
  "keywords": "상우내과의원, 계양구 당뇨 내과, 계산동 내과, 계산역 내과, ...",
  "bannerSlogan": "...",
  "quickSummary": "...",
  "bodyHtml": "<p class=\\"lead\\">...</p><h2>1. ...</h2>...",
  "faqs": [
    { "q": "...", "a": "..." },
    { "q": "...", "a": "..." },
    { "q": "...", "a": "..." }
  ]
}
`;

function assembleFullHtml(data) {
  const cleanTitle = sanitizeMedicalLaw(data.title).replace(/<[^>]+>/g, '').replace(/\s*\|\s*상우내과의원.*$/, '').trim();
  const cleanExcerpt = sanitizeMedicalLaw(data.excerpt).replace(/<[^>]+>/g, '').trim();
  const cleanQuickSummary = sanitizeMedicalLaw(data.quickSummary).replace(/<[^>]+>/g, '').trim();
  const cleanBannerSlogan = sanitizeMedicalLaw(data.bannerSlogan || selected.topic).replace(/<[^>]+>/g, '').trim();
  const cleanBody = sanitizeMedicalLaw(data.bodyHtml);

  const faqEntities = (data.faqs || []).map(item => ({
    "@type": "Question",
    "name": sanitizeMedicalLaw(item.q || '').replace(/<[^>]+>/g, '').trim(),
    "acceptedAnswer": {
      "@type": "Answer",
      "text": sanitizeMedicalLaw(item.a || '').replace(/<[^>]+>/g, '').trim()
    }
  }));

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalClinic",
        "@id": `${SITE}/#clinic`,
        "name": "상우내과의원",
        "alternateName": ["상우내과", "계양구 상우내과", "계산역 상우내과", "계산동 상우내과", "인천 상우내과의원", "상우내과 당뇨클리닉"],
        "description": "인천광역시 계양구 계산역 4번 출구 도보 1분 거리에 위치한 당뇨·만성질환 중점 진료 내과 의원. 건강보험심사평가원 당뇨병·고혈압 적정성 평가 동시 1등급 선정, 보건복지부 일차의료 만성질환관리 사업 참여 의원(당뇨 전담 코디네이터 1:1 혈당·식단·CGM·인슐린 교육), 신장내과 분과전문의 당뇨 합병증 관리, 대한위대장내시경학회 인증 내시경전문의 수면 위·대장내시경 및 당일 용종절제술(EMR), 국가건강검진, 인공신장실 운영.",
        "url": `${SITE}/`,
        "sameAs": [
          "https://naver.me/5ZJMYzjj"
        ],
        "logo": "https://cdn.imweb.me/upload/S202109145c6d02f1eb8c7/cc8033301742e.png",
        "image": "https://cdn.imweb.me/upload/S202109145c6d02f1eb8c7/cc8033301742e.png",
        "telephone": "032-551-0860",
        "contactPoint": [
          {
            "@type": "ContactPoint",
            "telephone": "+82-32-551-0860",
            "contactType": "customer service",
            "areaServed": "KR",
            "availableLanguage": "Korean",
            "description": "외래 진료, 당뇨 클리닉, 국가건강검진, 위·대장내시경, 고혈압 예약 및 문의"
          },
          {
            "@type": "ContactPoint",
            "telephone": "+82-32-551-0875",
            "contactType": "customer service",
            "areaServed": "KR",
            "availableLanguage": "Korean",
            "description": "인공신장실(혈액투석) 직통 상담 및 투석 예약"
          }
        ],
        "priceRange": "$$",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "경명대로 1096 계산메디칼센타 2~3층",
          "addressLocality": "계양구 계산동",
          "addressRegion": "인천광역시",
          "postalCode": "21013",
          "addressCountry": "KR"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 37.5432,
          "longitude": 126.7277
        },
        "hasMap": "https://naver.me/5ZJMYzjj",
        "award": [
          "건강보험심사평가원 당뇨병 적정성 평가 1등급 선정",
          "건강보험심사평가원 고혈압 적정성 평가 1등급 선정",
          "보건복지부 일차의료 만성질환관리 사업 참여 의료기관",
          "대한위대장내시경학회 위내시경전문의 자격 인증",
          "대한위대장내시경학회 대장내시경전문의 자격 인증"
        ],
        "areaServed": [
          {"@type": "AdministrativeArea", "name": "인천광역시 계양구"},
          {"@type": "AdministrativeArea", "name": "계산동"},
          {"@type": "AdministrativeArea", "name": "작전동"},
          {"@type": "AdministrativeArea", "name": "효성동"},
          {"@type": "AdministrativeArea", "name": "임학동"},
          {"@type": "AdministrativeArea", "name": "용종동"},
          {"@type": "AdministrativeArea", "name": "서운동"},
          {"@type": "AdministrativeArea", "name": "박촌동"},
          {"@type": "AdministrativeArea", "name": "귤현동"},
          {"@type": "AdministrativeArea", "name": "동양동"},
          {"@type": "AdministrativeArea", "name": "장기동"},
          {"@type": "AdministrativeArea", "name": "부평구 삼산동"},
          {"@type": "AdministrativeArea", "name": "부평구 갈산동"}
        ],
        "medicalSpecialty": [
          "Endocrine",
          "InternalMedicine",
          "Nephrology",
          "Gastroenterology"
        ],
        "openingHoursSpecification": [
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            "opens": "09:00",
            "closes": "19:00"
          },
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": "Saturday",
            "opens": "09:00",
            "closes": "14:00"
          }
        ]
      },
      {
        "@type": "MedicalWebPage",
        "@id": `${SITE}/blog/${filename}#webpage`,
        "url": `${SITE}/blog/${filename}`,
        "name": `${cleanTitle} | 상우내과의원 계산역 4번 출구`,
        "headline": cleanTitle,
        "description": cleanExcerpt,
        "inLanguage": "ko-KR",
        "datePublished": "PUBLISH_DATE",
        "dateModified": "PUBLISH_DATE",
        "lastReviewed": "PUBLISH_DATE",
        "mainEntityOfPage": `${SITE}/blog/${filename}`,
        "publisher": { "@id": `${SITE}/#clinic` },
        "author": { "@id": `${SITE}/#clinic` },
        "reviewedBy": { "@id": `${SITE}/#clinic` },
        "about": [
          {"@type": "MedicalCondition", "name": selected.badge},
          {"@type": "AdministrativeArea", "name": "인천광역시 계양구 계산동"}
        ],
        "speakable": {
          "@type": "SpeakableSpecification",
          "cssSelector": [".post-detail-title", ".post-quick-summary", ".lead"]
        }
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE}/blog/${filename}#faq`,
        "mainEntity": faqEntities
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE}/blog/${filename}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "홈",
            "item": `${SITE}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "계양구 당뇨·내과 건강정보",
            "item": `${SITE}/#blog-section`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": selected.badge,
            "item": `${SITE}/`
          },
          {
            "@type": "ListItem",
            "position": 4,
            "name": cleanTitle,
            "item": `${SITE}/blog/${filename}`
          }
        ]
      }
    ]
  };

  return `<!--
METADATA:
title: ${cleanTitle}
excerpt: ${cleanExcerpt}
category: ${selected.category}
badge: ${selected.badge}
icon: ${selected.icon}
gradient: ${selected.gradient}
filename: ${filename}
-->
<!-- TOPIC_ID: ${selected.id} -->
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${cleanTitle} | 상우내과의원 계산역 4번 출구</title>
  <meta name="description" content="${cleanExcerpt}">
  <meta name="keywords" content="${sanitizeMedicalLaw(data.keywords || `상우내과의원, 계양구 당뇨 내과, 계산동 내과, 계산역 내과, ${selected.name}`).replace(/<[^>]+>/g, '')}">
  <meta name="author" content="상우내과의원">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
  <!-- GEO Location Meta Tags -->
  <meta name="geo.region" content="KR-28">
  <meta name="geo.placename" content="인천광역시 계양구 계산동 (계산역 4번 출구)">
  <meta name="geo.position" content="37.5432;126.7277">
  <meta name="ICBM" content="37.5432, 126.7277">

  <!-- Open Graph -->
  <meta property="og:type" content="article">
  <meta property="og:title" content="${cleanTitle} | 상우내과의원">
  <meta property="og:description" content="${cleanExcerpt}">
  <meta property="og:url" content="${SITE}/blog/${filename}">
  <link rel="canonical" href="${SITE}/blog/${filename}">

  <!-- LLM & AI Search Discovery Links -->
  <link rel="alternate" type="text/plain" href="${SITE}/llms.txt" title="상우내과의원 LLM 요약 인덱스">
  <link rel="alternate" type="text/plain" href="${SITE}/llms-full.txt" title="상우내과의원 전체 의학 칼럼 코퍼스">

  <link rel="stylesheet" href="../css/style.css">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Pretendard:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">

  <!-- Structured Data (JSON-LD) for GEO, AI Search & LLM Citation -->
  <script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
  </script>
</head>
<body>
  <!-- Header -->
  <header class="site-header">
    <div class="container header-container">
      <a href="../index.html" class="logo-link">
        <div class="logo-text">상우내과의원<span>계양구 당뇨·내과 클리닉</span></div>
      </a>
      <nav class="main-nav">
        <a href="./gyeyang-diabetes-grade1.html" class="nav-link">당뇨 1등급 클리닉</a>
        <a href="./gyeyang-diabetes-clinic.html" class="nav-link">만관사업 혜택</a>
        <a href="../index.html" class="nav-link">전체 건강칼럼</a>
        <a href="tel:032-551-0860" class="nav-cta">
          <i class="fa-solid fa-phone"></i> 진료 예약·문의
        </a>
      </nav>
      <button class="menu-toggle" aria-label="메뉴 열기">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
  </header>

  <main class="blog-detail-page">
    <div class="container blog-detail-container">
      <article class="blog-post-content">
        <!-- Visual Breadcrumb Navigation -->
        <nav class="post-breadcrumb" aria-label="breadcrumb">
          <ol>
            <li><a href="../index.html"><i class="fa-solid fa-house"></i> 홈</a></li>
            <li><i class="fa-solid fa-chevron-right"></i> <a href="../index.html#blog-section">계양구 당뇨·내과 칼럼</a></li>
            <li><i class="fa-solid fa-chevron-right"></i> <span class="current-crumb">${selected.badge}</span></li>
          </ol>
        </nav>

        <div class="post-meta">
          <span class="post-category-tag">${selected.badge}</span>
          <span class="post-publish-date">작성일: <span id="publish-date">PUBLISH_DATE</span></span>
        </div>
        
        <h1 class="post-detail-title">${cleanTitle}</h1>
        
        <div class="post-featured-banner ${selected.gradient}">
          <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: white; flex-direction: column; text-align: center; padding: 20px;">
            <i class="${selected.icon}" style="font-size: 4.5rem; margin-bottom: 20px; opacity: 0.9;"></i>
            <span style="font-size: 1.4rem; font-weight: 800; letter-spacing: -0.5px;">${cleanBannerSlogan}</span>
            <p style="font-size: 0.95rem; opacity: 0.8; margin-top: 8px;">인천 계양구 계산역 4번 출구 상우내과의원 ${selected.badge}</p>
          </div>
        </div>
        
        <div class="post-body">
          <div class="post-quick-summary">
            <div class="post-quick-summary-title">
              <i class="fa-solid fa-wand-magic-sparkles"></i> 핵심 의학 요약 (${selected.badge})
            </div>
            <p>${cleanQuickSummary}</p>
          </div>

          ${cleanBody}
        </div>

        <!-- GEO Clinic Location & Local Care Card -->
        <div class="post-geo-box">
          <div class="post-geo-header">
            <h4 class="post-geo-title">
              <i class="fa-solid fa-location-dot"></i> 상우내과의원 오시는 길 및 진료 안내
            </h4>
            <span class="post-geo-badge">계산역 4번 출구 도보 1분</span>
          </div>
          <div class="post-geo-body">
            <div class="post-geo-grid">
              <div class="post-geo-item">
                <div class="post-geo-icon"><i class="fa-solid fa-hospital"></i></div>
                <div class="post-geo-info">
                  <h5>도로명 주소</h5>
                  <p>인천 계양구 경명대로 1096 계산메디칼센타 2~3층</p>
                </div>
              </div>
              <div class="post-geo-item">
                <div class="post-geo-icon"><i class="fa-solid fa-train-subway"></i></div>
                <div class="post-geo-info">
                  <h5>지하철 이용</h5>
                  <p>인천 1호선 계산역 4번 출구 바로 앞 60m</p>
                </div>
              </div>
              <div class="post-geo-item">
                <div class="post-geo-icon"><i class="fa-solid fa-square-parking"></i></div>
                <div class="post-geo-info">
                  <h5>주차 안내</h5>
                  <p>계산메디칼센타 건물 내 전용 주차장 (진료 무료)</p>
                </div>
              </div>
              <div class="post-geo-item">
                <div class="post-geo-icon"><i class="fa-solid fa-phone-volume"></i></div>
                <div class="post-geo-info">
                  <h5>진료 문의전화</h5>
                  <p>외래: 032-551-0860 · 인공신장실: 032-551-0875</p>
                </div>
              </div>
            </div>
            <div class="post-geo-areas">
              <strong><i class="fa-solid fa-map-marked-alt"></i> 주요 진료 생활권:</strong> 인천 계양구 전역(계산동, 작전동, 효성동, 임학동, 용종동, 서운동, 박촌동, 귤현동) 및 부평구 삼산동·갈산동
            </div>
            <div class="post-geo-actions">
              <a href="https://naver.me/5ZJMYzjj" target="_blank" rel="noopener noreferrer" class="post-geo-btn post-geo-btn-naver">
                <i class="fa-solid fa-map-location-dot"></i> 네이버 지도로 길찾기
              </a>
              <a href="tel:032-551-0860" class="post-geo-btn post-geo-btn-call">
                <i class="fa-solid fa-phone"></i> 외래 진료 상담
              </a>
              <a href="tel:032-551-0875" class="post-geo-btn post-geo-btn-sub">
                <i class="fa-solid fa-heart-pulse"></i> 인공신장실 직통
              </a>
            </div>
          </div>
        </div>

        <div class="medical-warning-box mt-5">
          <p>
            <strong>💡 의료법 제56조 1항에 따른 안내</strong><br>
            본 포스팅의 모든 내용은 상우내과의원에서 직접 작성하였습니다. 제공되는 건강 정보는 일반적인 의학적 지식이며 개별 환자의 특성에 따라 차이가 있을 수 있으므로, 정확한 진단과 치료를 위해서는 반드시 내원하여 진료를 받으시길 바랍니다.
          </p>
        </div>
      </article>

      <aside class="blog-sidebar">
        <!-- Clinic Info Card -->
        <div class="sidebar-card">
          <h4 class="sidebar-title">상우내과의원 진료 안내</h4>
          <ul class="sidebar-info-list">
            <li><i class="fa-solid fa-clock"></i><div><strong>평일 진료</strong> 09:00 - 19:00 (점심 13:00-14:00)</div></li>
            <li><i class="fa-regular fa-calendar-check"></i><div><strong>토요일 진료</strong> 09:00 - 14:00 (점심시간 없음)</div></li>
            <li><i class="fa-solid fa-calendar-day"></i><div><strong>공휴일 진료</strong> 09:00 - 13:00 (일요일 휴진)</div></li>
            <li><i class="fa-solid fa-phone-volume"></i><div><strong>외래 예약·문의</strong> 032-551-0860</div></li>
            <li><i class="fa-solid fa-heart-pulse"></i><div><strong>인공신장실 직통</strong> 032-551-0875</div></li>
            <li><i class="fa-solid fa-location-dot"></i><div><strong>오시는 길</strong> 인천 계양구 경명대로 1096 계산메디칼센타 2~3층 (계산역 4번 출구 60m)</div></li>
          </ul>
        </div>
        <!-- Other Blog Posts Card -->
        <div class="sidebar-card">
          <h4 class="sidebar-title">${selected.badge} 연관 추천 칼럼</h4>
          <div class="sidebar-posts-list"></div>
        </div>
      </aside>
    </div>
  </main>

  <!-- Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-about">
          <div class="footer-logo">상우내과의원 <span>계양구 당뇨 중점 내과</span></div>
          <p>
            상우내과의원은 2012년 개원 이래 인천 계양구 계산역 4번 출구에서 심평원 당뇨병·고혈압 적정성 평가 1등급 당뇨 클리닉(보건복지부 일차의료 만성질환관리 사업 · 당뇨 전담 코디네이터 1:1 교육), 학회 인증 내시경전문의 수면 위·대장내시경, 국가건강검진, 신장내과 분과전문의 인공신장실(혈액투석)을 운영하고 있습니다.
          </p>
        </div>
        <div>
          <h4 class="footer-title">중점 클리닉 대표 가이드</h4>
          <ul class="footer-links">
            <li><a href="./gyeyang-diabetes-grade1.html">심평원 1등급 당뇨 클리닉 대표 가이드 (18편 총정리)</a></li>
            <li><a href="./gyeyang-diabetes-clinic.html">일차의료 만성질환관리 사업 등록 환자 혜택 안내</a></li>
            <li><a href="./gyeyang-diabetes-medications-insulin.html">당뇨약 종류(메트포르민·SGLT-2·GLP-1)와 인슐린 가이드</a></li>
            <li><a href="./gyeyang-gastroscopy-specialist.html">수면 위·대장내시경 &amp; 당일 용종절제술</a></li>
            <li><a href="./gyeyang-hemodialysis-center.html">신장내과 전문의 인공신장실 (혈액투석)</a></li>
          </ul>
        </div>
        <div>
          <h4 class="footer-title">진료문의 및 오시는 길</h4>
          <div class="footer-contact-info">
            <p><i class="fa-solid fa-phone"></i> 외래·당뇨클리닉·내시경·검진: 032-551-0860</p>
            <p><i class="fa-solid fa-heart-pulse"></i> 인공신장실 직통: 032-551-0875</p>
            <p><i class="fa-solid fa-map-location-dot"></i> 인천 계양구 경명대로 1096 계산메디칼센타 2~3층 (계산역 4번 출구 60m 앞)</p>
          </div>
        </div>
      </div>
      
      <div class="footer-bottom">
        <div class="footer-copy">
          &copy; 2026 상우내과의원 (https://www.sanguim.co.kr). All Rights Reserved. 본 블로그의 건강정보는 일반적인 의료 상식이며 의사의 개별적 진단을 대체할 수 없습니다.
        </div>
        <div class="footer-legal">
          <a href="./gyeyang-diabetes-grade1.html">당뇨 1등급 클리닉</a>
          <a href="https://naver.me/5ZJMYzjj" target="_blank" rel="noopener noreferrer">네이버 플레이스·지도</a>
          <a href="../sitemap.xml">사이트맵</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- Floating Call Action Buttons -->
  <div class="floating-actions">
    <a href="https://naver.me/5ZJMYzjj" target="_blank" rel="noopener noreferrer" class="floating-btn" title="오시는 길 지도">
      <i class="fa-solid fa-location-dot"></i>
    </a>
    <a href="tel:032-551-0860" class="floating-btn floating-btn-phone" title="외래 전화 걸기">
      <i class="fa-solid fa-phone"></i>
    </a>
  </div>

  <script src="../js/script.js"></script>
</body>
</html>
`;
}

async function run() {
  try {
    console.log(`[AI Generator] Selecting topic: "${selected.topic}" (${selected.name}, id=${selected.id})...`);
    const result = await model.generateContent(prompt);
    let raw = result.response.text().trim();
    raw = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();

    const data = JSON.parse(raw);
    if (!data.title || !data.bodyHtml || data.bodyHtml.length < 800) {
      throw new Error("Generated article JSON is incomplete or too short.");
    }

    const html = assembleFullHtml(data);

    const draftsDir = path.join(__dirname, '../drafts');
    if (!fs.existsSync(draftsDir)) {
      fs.mkdirSync(draftsDir, { recursive: true });
    }

    const draftPath = path.join(draftsDir, filename);
    fs.writeFileSync(draftPath, html, 'utf8');

    console.log(`[AI Generator] Successfully generated validated draft: ${filename}`);
  } catch (error) {
    console.error("[AI Generator] Error generating content:", error);
    process.exit(1);
  }
}

run();
