// ─── 구매처 ───────────────────────────────────────────────────────────────────
const KNOWN_STORES = [
  '쿠팡','네이버','다이소','이마트','홈플러스','롯데마트','코스트코',
  '편의점','gs25','cu','세븐일레븐','올리브영','무신사','지마켓','11번가',
  '마켓컬리','오아시스','배민','요기요','아마존','위메프','티몬',
]

// ─── 행동 표현 (뒤에서 제거) ──────────────────────────────────────────────────
const ACTION_PHRASES = [
  '까지 구매', '까지구매', '구매해줘', '구매 해줘', '구매할게', '구매해',
  '사야 돼', '사야돼', '사야 해', '사야해', '사야 하다', '사야하다',
  '사줘', '사 줘', '살게', '살 게', '살거야', '살 거야',
  '사자', '사면 돼', '사면돼', '구매',
  '사야', '살',
]

// ─── 카테고리 분류 규칙 (순서 중요: 위에서부터 매칭) ─────────────────────────
const CATEGORY_RULES = [
  {
    category: '청소용품',
    keywords: [
      '클리너', '청소', '걸레', '청소포', '솔', '빗자루', '쓰레받기',
      '락스', '곰팡이', '욕실', '변기', '유리창', '유리세정', '물때',
    ],
  },
  {
    category: '개인위생',
    keywords: [
      '치약', '칫솔', '샴푸', '린스', '비누', '세안', '면도', '로션',
      '크림', '선크림', '자외선', '생리대', '기저귀', '물티슈', '면봉',
      '귀이개', '손소독', '마스크', '밴드', '반창고', '구강',
    ],
  },
  {
    category: '식품',
    keywords: [
      '우유', '계란', '고기', '쌀', '과일', '채소', '야채', '김치',
      '된장', '간장', '소금', '설탕', '빵', '과자', '라면', '국수',
      '떡', '두부', '삼겹살', '닭', '소고기', '돼지', '버섯', '양파',
      '마늘', '생선', '새우', '오징어', '참치', '햄', '소시지',
    ],
  },
  {
    category: '음료',
    keywords: [
      '물', '주스', '콜라', '사이다', '커피', '차', '맥주', '소주',
      '와인', '막걸리', '음료', '에너지드링크', '이온음료', '녹차',
    ],
  },
  {
    category: '생활용품',
    keywords: [
      '휴지', '화장지', '키친타올', '쓰레기봉투', '지퍼백', '호일',
      '랩', '배터리', '전구', '형광등', '비닐', '세탁', '섬유유연제',
      '세제',
    ],
  },
]

// ─── 한국어 날짜 파싱 ──────────────────────────────────────────────────────────
const KO_DAY = { 월: 1, 화: 2, 수: 3, 목: 4, 금: 5, 토: 6, 일: 0 }

function toYMD(date) {
  return date.toISOString().split('T')[0]
}

export function extractKoreanDate(text) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayDay = today.getDay()

  const tryMatch = (pattern) => text.match(pattern)
  let matched = null
  let date = null

  // 오늘 / 내일 / 모레
  if ((matched = tryMatch(/오늘[까지]*/))) {
    date = new Date(today)
  } else if ((matched = tryMatch(/내일[까지]*/))) {
    date = new Date(today); date.setDate(today.getDate() + 1)
  } else if ((matched = tryMatch(/모레[까지]*/))) {
    date = new Date(today); date.setDate(today.getDate() + 2)
  }

  // 이번 주 X요일
  else if ((matched = tryMatch(/이번\s*주\s*([월화수목금토일])요일[까지]*/))) {
    const target = KO_DAY[matched[1]]
    const diff = target - todayDay
    date = new Date(today); date.setDate(today.getDate() + diff)
  }

  // 다음 주 X요일
  else if ((matched = tryMatch(/다음\s*주\s*([월화수목금토일])요일[까지]*/))) {
    const target = KO_DAY[matched[1]]
    const diff = target - todayDay + 7
    date = new Date(today); date.setDate(today.getDate() + diff)
  }

  // X요일 단독 (이번주로 가정)
  else if ((matched = tryMatch(/([월화수목금토일])요일[까지]*/))) {
    const target = KO_DAY[matched[1]]
    let diff = target - todayDay
    if (diff < 0) diff += 7 // 지난 요일이면 다음 주
    date = new Date(today); date.setDate(today.getDate() + diff)
  }

  // X월 X일
  else if ((matched = tryMatch(/(\d{1,2})월\s*(\d{1,2})일[까지]*/))) {
    date = new Date(today.getFullYear(), parseInt(matched[1]) - 1, parseInt(matched[2]))
  }

  // X일 후
  else if ((matched = tryMatch(/(\d+)일\s*후[까지]*/))) {
    date = new Date(today); date.setDate(today.getDate() + parseInt(matched[1]))
  }

  // X주 후
  else if ((matched = tryMatch(/(\d+)주\s*후[까지]*/))) {
    date = new Date(today); date.setDate(today.getDate() + parseInt(matched[1]) * 7)
  }

  if (date && matched) {
    return { date: toYMD(date), raw: matched[0] }
  }
  return null
}

// ─── 카테고리 분류 ─────────────────────────────────────────────────────────────
function classifyCategory(name) {
  const lower = name.toLowerCase()
  for (const { category, keywords } of CATEGORY_RULES) {
    if (keywords.some((kw) => lower.includes(kw))) return category
  }
  return null // 모르면 null → 기본값(기타) 유지
}

// ─── 메인 파서 ─────────────────────────────────────────────────────────────────
/**
 * @returns {{ name: string, store: string|null, due_date: string|null, category: string|null }}
 */
export function parseVoiceInput(raw) {
  if (!raw?.trim()) return { name: '', store: null, due_date: null, category: null }

  let text = raw.trim()
  let store = null
  let due_date = null

  // 1) 구매처: "{장소}에서" 패턴
  const storeMatch = text.match(/([가-힣a-zA-Z0-9]+(?:마트|슈퍼|편의점|쇼핑|다이소|쿠팡|시장|매장|몰|점|샵)?)\s*에서/)
  if (storeMatch) {
    store = storeMatch[1]
    text = text.replace(storeMatch[0], ' ')
  }

  // 2) 구매처: 알려진 이름 (에서 없이도)
  if (!store) {
    for (const known of KNOWN_STORES) {
      const re = new RegExp(known, 'i')
      if (re.test(text)) {
        store = known
        text = text.replace(re, ' ')
        break
      }
    }
  }

  // 3) 날짜 추출
  const dateResult = extractKoreanDate(text)
  if (dateResult) {
    due_date = dateResult.date
    text = text.replace(dateResult.raw, ' ')
  }

  // 4) 행동 표현 제거 (긴 것부터)
  const sorted = [...ACTION_PHRASES].sort((a, b) => b.length - a.length)
  for (const phrase of sorted) {
    const re = new RegExp(phrase + '[.!?\\s]*$')
    text = text.replace(re, '')
  }

  // 5) 문장부호·공백 정리
  const name = text.replace(/[.!?,。·]/g, '').replace(/\s+/g, ' ').trim()

  // 6) 카테고리 자동 분류
  const category = classifyCategory(name)

  return { name: name || raw.trim(), store, due_date, category }
}
