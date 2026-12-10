// ==============================================================================
// 정밀 필터링 키워드, 메뉴 데이터베이스, Kakao Local + Google Places(New) 통합 엔진
// ==============================================================================

const EXCLUDED_CATEGORIES = [
  "술집", "주점", "호프", "포차", "이자카야", "바(BAR)", "요리주점", "와인바",
  "칵테일바", "민속주점", "맥주", "룸살롱", "단란주점", "유흥주점", "라이브카페",
  "나이트클럽", "오뎅바", "꼬치구이전문점", "선술집", "해물주점", "실내포차",
  "포장마차", "와인", "위스키", "선술", "감성주점", "카페", "디저트", "제과,베이커리",
  "도넛", "실비집", "대포집", "맥줏집"
];

const EXCLUDED_NAME_KEYWORDS = [
  "포차", "주점", "호프", "이자카야", "술집", "맥주", "와인", "비어",
  "BEER", "노래방", "포장마차", "야시장", "소주", "오뎅바", "소주방",
  "막걸리", "동동주", "생맥주", "달빛", "심야", "야식", "올나잇", "주막", "동동",
  "탁주", "양조장", "브루어리", "BREW", "탭룸", "살롱", "가라오케", "선술집",
  "대포", "대포집", "통닭발", "껍데기", "연탄구이", "원조골뱅이", "실비집", "실비",
  "던킨", "DUNKIN", "크리스피크림", "랜디스", "노티드", "배스킨라빈스", "베스킨"
];

const JEON_KEYWORDS = [
  "파전", "빈대떡", "부침개", "지짐이", "전이야기", "전나라", "전마을",
  "전선생", "종로전", "원조전", "전골목", "주막", "전사랑", "전세상"
];

const NON_LUNCH_CATEGORIES = [
  "육류,고기구이", "삼겹살", "곱창,막창", "양꼬치", "조개구이",
  "치킨", "닭요리 > 치킨", "닭꼬치", "꼬치구이", "전,빈대떡", "닭발"
];

const MEAT_SHOP_KEYWORDS = [
  "축산", "정육", "식육", "마장", "화로", "연탄", "솥뚜껑",
  "뒷고기", "주먹고기", "생고기", "생삼겹", "대패", "삼겹", "오겹",
  "곱창", "막창", "대창", "특양", "양꼬치", "양갈비", "갈매기", "뽈살",
  "야키니쿠", "우삼겹", "냉삼", "생갈비", "통닭발", "불닭발", "조개구이",
  "장어구이", "야키토리", "쿠시카츠", "닭강정"
];

const EVENING_RAW_FISH_KEYWORDS = [
  "횟집", "회센타", "회센터", "수산", "회타운", "활어", "선어", "막회", "숙성회",
  "물회마차", "포차회", "바다마차", "해물포차", "해산물포차", "참치정육점"
];

const STEAK_EXCLUDED_KEYWORDS = [
  "한솥", "도시락", "김밥", "천국", "돈까스", "돈가스", "카츠", "가츠", "카쯔",
  "함박", "함바그", "버거", "맥도날드", "롯데리아", "맘스터치", "버거킹", "토마토김밥",
  "얌샘", "고봉민", "싸다김밥", "분식", "포장마차", "국수나무", "역전우동"
];

const STRICT_SPECIALTY_KEYWORDS = {
  "막국수": {
    required: ["막국수"],
    forbidden: ["돼지국밥", "순대", "순댓국", "감자탕", "뼈해장국", "보쌈", "족발"]
  },
  "돈까스": {
    required: ["돈까스", "돈가스", "카츠", "가츠", "카쯔", "돈카츠", "포크커틀릿"],
    forbidden: ["김밥", "천국", "한솥", "도시락", "떡볶이", "순대"]
  },
  "국밥": {
    required: ["국밥", "순대", "순댓국", "돼지국밥", "따로국밥", "소머리국밥", "해장국"],
    forbidden: ["막국수", "돈까스", "피자", "파스타"]
  },
  "닭갈비": {
    required: ["닭갈비"],
    forbidden: ["치킨", "통닭", "삼계탕", "백숙", "닭발"]
  },
  "수제비": {
    required: ["수제비"],
    forbidden: ["매운탕", "감자탕", "부대찌개", "동태탕", "포차"]
  },
  "칼국수": {
    required: ["칼국수"],
    forbidden: ["중국집", "짜장", "짬뽕"]
  },
  "초밥": {
    required: ["스시", "초밥"],
    forbidden: ["횟집", "회센터", "수산", "활어", "물회마차", "포차"]
  },
  "스테이크": {
    required: ["스테이크", "STEAK", "립하우스", "그릴", "아웃백", "빕스"],
    forbidden: ["한솥", "도시락", "김밥", "돈까스", "돈가스", "함박", "분식", "햄버거"]
  },
  "짜장면": {
    required: ["중화", "중국", "반점", "루", "원", "각", "짜장", "짬뽕", "차이"],
    forbidden: ["분식", "김밥"]
  },
  "짬뽕": {
    required: ["짬뽕", "중화", "중국", "반점", "교동"],
    forbidden: ["분식", "김밥"]
  },
  "타코": {
    required: ["타코", "TACO", "멕시칸", "멕시코"],
    forbidden: ["치킨"]
  },
  "인도커리": {
    required: ["인도", "커리", "인디아", "난", "CURRY"],
    forbidden: ["분식"]
  }
};

const DEFAULT_FOODS = [
  // 한식
  { name: "김치찌개", emoji: "🥘", keyword: "김치찌개", cuisine: "한식", price: "low" },
  { name: "된장찌개", emoji: "🍲", keyword: "된장찌개", cuisine: "한식", price: "low" },
  { name: "순두부찌개", emoji: "🥚", keyword: "순두부찌개", cuisine: "한식", price: "low" },
  { name: "부대찌개", emoji: "🥓", keyword: "부대찌개", cuisine: "한식", price: "mid" },
  { name: "청국장", emoji: "🍲", keyword: "청국장", cuisine: "한식", price: "low" },
  { name: "동태탕", emoji: "🐟", keyword: "동태탕", cuisine: "한식", price: "mid" },
  { name: "국밥", emoji: "🥣", keyword: "국밥", cuisine: "한식", price: "low" },
  { name: "뼈해장국", emoji: "🍖", keyword: "뼈해장국", cuisine: "한식", price: "low" },
  { name: "설렁탕", emoji: "🥣", keyword: "설렁탕", cuisine: "한식", price: "mid" },
  { name: "곰탕", emoji: "🥩", keyword: "곰탕", cuisine: "한식", price: "mid" },
  { name: "갈비탕", emoji: "🍖", keyword: "갈비탕", cuisine: "한식", price: "mid" },
  { name: "삼계탕", emoji: "🍗", keyword: "삼계탕", cuisine: "한식", price: "mid" },
  { name: "추어탕", emoji: "🍲", keyword: "추어탕", cuisine: "한식", price: "mid" },
  { name: "육개장", emoji: "🌶", keyword: "육개장", cuisine: "한식", price: "low" },
  { name: "콩나물국밥", emoji: "🌱", keyword: "콩나물국밥", cuisine: "한식", price: "low" },
  { name: "황태해장국", emoji: "🐟", keyword: "황태해장국", cuisine: "한식", price: "low" },
  { name: "선지해장국", emoji: "🥘", keyword: "선지해장국", cuisine: "한식", price: "low" },
  { name: "도가니탕", emoji: "🥣", keyword: "도가니탕", cuisine: "한식", price: "high" },
  { name: "백반", emoji: "🍱", keyword: "백반", cuisine: "한식", price: "low" },
  { name: "제육볶음", emoji: "🔥", keyword: "제육볶음", cuisine: "한식", price: "low" },
  { name: "오징어볶음", emoji: "🦑", keyword: "오징어볶음", cuisine: "한식", price: "mid" },
  { name: "낙지볶음", emoji: "🐙", keyword: "낙지볶음", cuisine: "한식", price: "mid" },
  { name: "쭈꾸미볶음", emoji: "🐙", keyword: "쭈꾸미", cuisine: "한식", price: "mid" },
  { name: "비빔밥", emoji: "🍳", keyword: "비빔밥", cuisine: "한식", price: "low" },
  { name: "보리밥", emoji: "🌾", keyword: "보리밥", cuisine: "한식", price: "low" },
  { name: "쌈밥", emoji: "🥬", keyword: "쌈밥", cuisine: "한식", price: "mid" },
  { name: "생선구이", emoji: "🐟", keyword: "생선구이", cuisine: "한식", price: "mid" },
  { name: "닭갈비", emoji: "🍗", keyword: "닭갈비", cuisine: "한식", price: "mid" },
  { name: "찜닭", emoji: "🥔", keyword: "찜닭", cuisine: "한식", price: "mid" },
  { name: "코다리조림", emoji: "🐟", keyword: "코다리조림", cuisine: "한식", price: "mid" },
  { name: "간장게장", emoji: "🦀", keyword: "게장", cuisine: "한식", price: "high" },
  { name: "칼국수", emoji: "🍜", keyword: "칼국수", cuisine: "한식", price: "low" },
  { name: "수제비", emoji: "🥣", keyword: "수제비", cuisine: "한식", price: "low" },
  { name: "막국수", emoji: "🥢", keyword: "막국수", cuisine: "한식", price: "low" },
  { name: "냉면", emoji: "🧊", keyword: "냉면", cuisine: "한식", price: "mid" },
  { name: "잔치국수", emoji: "🍜", keyword: "잔치국수", cuisine: "한식", price: "low" },
  { name: "비빔국수", emoji: "🌶", keyword: "비빔국수", cuisine: "한식", price: "low" },
  { name: "떡볶이", emoji: "🍢", keyword: "떡볶이", cuisine: "한식", price: "low" },
  { name: "김밥", emoji: "🍙", keyword: "김밥", cuisine: "한식", price: "low" },

  // 중식
  { name: "짜장면", emoji: "🥢", keyword: "짜장면", cuisine: "중식", price: "low" },
  { name: "짬뽕", emoji: "🔥", keyword: "짬뽕", cuisine: "중식", price: "low" },
  { name: "중화볶음밥", emoji: "🍚", keyword: "중국집", cuisine: "중식", price: "low" },
  { name: "마파두부밥", emoji: "🍛", keyword: "중식당", cuisine: "중식", price: "low" },
  { name: "마라탕", emoji: "🌶️", keyword: "마라탕", cuisine: "중식", price: "mid" },
  { name: "탕수육정식", emoji: "🥟", keyword: "중화요리", cuisine: "중식", price: "mid" },
  { name: "딤섬", emoji: "🥟", keyword: "딤섬", cuisine: "중식", price: "high" },

  // 일식
  { name: "돈까스", emoji: "🍱", keyword: "돈까스", cuisine: "일식", price: "mid" },
  { name: "초밥", emoji: "🍣", keyword: "초밥", cuisine: "일식", price: "mid" },
  { name: "일본라멘", emoji: "🍜", keyword: "라멘", cuisine: "일식", price: "mid" },
  { name: "소바", emoji: "🥢", keyword: "메밀소바", cuisine: "일식", price: "low" },
  { name: "우동", emoji: "🍢", keyword: "우동", cuisine: "일식", price: "low" },
  { name: "사케동", emoji: "🍣", keyword: "사케동", cuisine: "일식", price: "mid" },
  { name: "가츠동", emoji: "🍛", keyword: "돈부리", cuisine: "일식", price: "low" },
  { name: "텐동", emoji: "🍤", keyword: "텐동", cuisine: "일식", price: "mid" },
  { name: "회덮밥", emoji: "🥗", keyword: "회덮밥", cuisine: "일식", price: "mid" },
  { name: "일본카레", emoji: "🍛", keyword: "카레", cuisine: "일식", price: "low" },
  { name: "오마카세", emoji: "🍣", keyword: "스시", cuisine: "일식", price: "high" },

  // 양식
  { name: "파스타", emoji: "🍝", keyword: "파스타", cuisine: "양식", price: "mid" },
  { name: "피자", emoji: "🍕", keyword: "화덕피자", cuisine: "양식", price: "mid" },
  { name: "수제버거", emoji: "🍔", keyword: "수제버거", cuisine: "양식", price: "mid" },
  { name: "스테이크", emoji: "🥩", keyword: "스테이크 전문점", cuisine: "양식", price: "high" },
  { name: "리조또", emoji: "🧀", keyword: "이탈리안", cuisine: "양식", price: "mid" },
  { name: "샌드위치", emoji: "🥪", keyword: "샌드위치", cuisine: "양식", price: "low" },
  { name: "브런치", emoji: "🥞", keyword: "브런치", cuisine: "양식", price: "mid" },

  // 동남아식
  { name: "쌀국수", emoji: "🍜", keyword: "쌀국수", cuisine: "동남아식", price: "low" },
  { name: "팟타이", emoji: "🥢", keyword: "팟타이", cuisine: "동남아식", price: "mid" },
  { name: "나시고랭", emoji: "🍳", keyword: "나시고랭", cuisine: "동남아식", price: "mid" },
  { name: "분짜", emoji: "🥗", keyword: "분짜", cuisine: "동남아식", price: "mid" },
  { name: "반미", emoji: "🥖", keyword: "반미", cuisine: "동남아식", price: "low" },
  { name: "똠얌꿍", emoji: "🍲", keyword: "태국음식", cuisine: "동남아식", price: "high" },

  // 인도식
  { name: "인도커리", emoji: "🍛", keyword: "인도커리", cuisine: "인도식", price: "mid" },
  { name: "인도난커리", emoji: "🫓", keyword: "인도요리", cuisine: "인도식", price: "mid" },
  { name: "탄두리치킨", emoji: "🍗", keyword: "인도음식", cuisine: "인도식", price: "high" },
  { name: "카레라이스", emoji: "🍛", keyword: "커리", cuisine: "인도식", price: "low" },

  // 멕시코식
  { name: "타코", emoji: "🌮", keyword: "타코", cuisine: "멕시코식", price: "mid" },
  { name: "부리또", emoji: "🌯", keyword: "부리또", cuisine: "멕시코식", price: "low" },
  { name: "퀘사디아", emoji: "🫓", keyword: "멕시칸", cuisine: "멕시코식", price: "mid" },
  { name: "파히타", emoji: "🥘", keyword: "멕시코요리", cuisine: "멕시코식", price: "high" }
];

const CUISINE_FALLBACK_MAP = {
  "스테이크": ["스테이크하우스", "스테이크 레스토랑", "패밀리레스토랑"],
  "리조또": ["이탈리안", "파스타", "양식당"],
  "브런치": ["브런치", "양식"],
  "타코": ["타코", "멕시칸", "멕시코요리"],
  "부리또": ["부리또", "브리또", "멕시칸"],
  "퀘사디아": ["멕시칸", "멕시코", "타코"],
  "파히타": ["멕시코", "남미음식", "멕시칸"],
  "인도커리": ["인도커리", "인도음식", "인도요리"],
  "인도난커리": ["인도요리", "인도음식", "커리"],
  "탄두리치킨": ["인도음식", "인도요리", "커리"],
  "카레라이스": ["커리", "카레", "인도음식"],
  "팟타이": ["태국음식", "아시아음식", "쌀국수"],
  "나시고랭": ["아시아음식", "동남아", "베트남"],
  "분짜": ["베트남음식", "쌀국수", "베트남"],
  "반미": ["베트남", "샌드위치", "쌀국수"],
  "똠얌꿍": ["태국음식", "아시아음식", "동남아"],
  "사케동": ["연어덮밥", "일식덮밥", "일식당"],
  "가츠동": ["돈부리", "일식덮밥", "일식"],
  "텐동": ["텐동", "일식덮밥", "일식당"],
  "일본라멘": ["라멘", "일본라멘", "일식당"],
  "오마카세": ["스시", "초밥", "일식당"]
};

const googleCache = new Map();
const CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12시간 메모리 캐시

async function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function getKstDayIndices() {
  // 한국 표준시(KST, UTC+9) 기준 요일 계산
  const kstDate = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const googleDay = kstDate.getUTCDay(); // 0=일, 1=월, ..., 6=토
  const mondayFirstIdx = (googleDay + 6) % 7; // 0=월, ..., 6=일
  return { googleDay, mondayFirstIdx };
}

function getApiKeys() {
  return {
    kakaoKey: (process.env.KAKAO_REST_KEY || "").trim(),
    googleKey: (process.env.GOOGLE_MAPS_KEY || "").trim()
  };
}

async function kakaoReverseGeocode(lat, lng, kakaoKey) {
  if (!kakaoKey) return "내 위치";
  const url = `https://dapi.kakao.com/v2/local/geo/coord2regioncode.json?x=${encodeURIComponent(lng)}&y=${encodeURIComponent(lat)}`;
  try {
    const res = await fetchWithTimeout(
      url,
      { headers: { Authorization: `KakaoAK ${kakaoKey}` } },
      3000
    );
    if (res.ok) {
      const data = await res.json();
      const docs = data.documents || [];
      const hDoc = docs.find((d) => d.region_type === "H");
      if (hDoc) {
        return `${hDoc.region_2depth_name || ""} ${hDoc.region_3depth_name || ""}`.trim() || "내 위치";
      }
      if (docs.length > 0) {
        return docs[0].address_name || "내 위치";
      }
    }
  } catch (_) {}
  return "내 위치";
}

async function kakaoGetCoordinates(query, kakaoKey) {
  const cleanQ = (query || "").trim();
  if (!kakaoKey || !cleanQ) return null;
  const headers = { Authorization: `KakaoAK ${kakaoKey}` };

  try {
    const addrUrl = `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(cleanQ)}&size=1`;
    const res = await fetchWithTimeout(addrUrl, { headers }, 3000);
    if (res.ok) {
      const data = await res.json();
      const docs = data.documents || [];
      if (docs.length > 0) {
        return { lat: parseFloat(docs[0].y), lng: parseFloat(docs[0].x) };
      }
    }
  } catch (_) {}

  try {
    const kwUrl = `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(cleanQ)}&size=1`;
    const res = await fetchWithTimeout(kwUrl, { headers }, 3000);
    if (res.ok) {
      const data = await res.json();
      const docs = data.documents || [];
      if (docs.length > 0) {
        return { lat: parseFloat(docs[0].y), lng: parseFloat(docs[0].x) };
      }
    }
  } catch (_) {}

  return null;
}

async function fetchGooglePlaceDetails(placeName, lat, lng, googleKey) {
  const defaultRes = {
    found: false,
    is_lunch_open: null,
    open_now: null,
    today_hours_text: "",
    price_level: null,
    price_level_text: "",
    parking_info: "",
    primary_type: "",
    rating: null,
    user_rating_count: null
  };

  if (!googleKey) return defaultRes;

  const cacheKey = `${placeName}|${lat.toFixed(4)}|${lng.toFixed(4)}`;
  const cached = googleCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const url = "https://places.googleapis.com/v1/places:searchText";
  const headers = {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": googleKey,
    "X-Goog-FieldMask": [
      "places.id",
      "places.displayName",
      "places.primaryTypeDisplayName",
      "places.regularOpeningHours",
      "places.currentOpeningHours",
      "places.priceLevel",
      "places.parkingOptions",
      "places.rating",
      "places.userRatingCount"
    ].join(",")
  };

  const cleanName = placeName.split(/\s+/)[0];
  const payload = {
    textQuery: cleanName,
    locationBias: {
      circle: {
        center: { latitude: lat, longitude: lng },
        radius: 400.0
      }
    },
    maxResultCount: 1,
    languageCode: "ko"
  };

  try {
    const res = await fetchWithTimeout(
      url,
      { method: "POST", headers, body: JSON.stringify(payload) },
      3200
    );

    if (res.ok) {
      const data = await res.json();
      const places = data.places || [];
      if (places.length === 0) {
        googleCache.set(cacheKey, { ts: Date.now(), data: defaultRes });
        return defaultRes;
      }

      const p = places[0];
      defaultRes.found = true;
      defaultRes.rating = p.rating ?? null;
      defaultRes.user_rating_count = p.userRatingCount ?? null;

      if (p.primaryTypeDisplayName && p.primaryTypeDisplayName.text) {
        defaultRes.primary_type = p.primaryTypeDisplayName.text;
      }

      const rawPrice = p.priceLevel || "";
      defaultRes.price_level = rawPrice || null;
      const priceMap = {
        PRICE_LEVEL_INEXPENSIVE: "1만원 이하",
        PRICE_LEVEL_MODERATE: "1~2만원대",
        PRICE_LEVEL_EXPENSIVE: "2~3만원대",
        PRICE_LEVEL_VERY_EXPENSIVE: "3만원 이상"
      };
      defaultRes.price_level_text = priceMap[rawPrice] || "";

      const parkingOpts = p.parkingOptions || {};
      if (parkingOpts.freeParkingLot || parkingOpts.freeGarageParking) {
        defaultRes.parking_info = "무료 주차 가능";
      } else if (parkingOpts.paidParkingLot || parkingOpts.paidGarageParking) {
        defaultRes.parking_info = "유료 주차 가능";
      } else if (parkingOpts.streetParking) {
        defaultRes.parking_info = "노상 주차 가능";
      }

      const hoursData = p.currentOpeningHours || p.regularOpeningHours;
      if (hoursData) {
        if (typeof hoursData.openNow === "boolean") {
          defaultRes.open_now = hoursData.openNow;
        }

        const { googleDay, mondayFirstIdx } = getKstDayIndices();
        const weekdayTexts = hoursData.weekdayDescriptions || [];
        if (weekdayTexts.length > mondayFirstIdx) {
          const rawText = weekdayTexts[mondayFirstIdx];
          const colonIdx = rawText.indexOf(":");
          if (colonIdx !== -1) {
            defaultRes.today_hours_text = rawText.slice(colonIdx + 1).trim();
          }
        }

        const periods = hoursData.periods || [];
        const todayPeriods = periods.filter((per) => per.open && per.open.day === googleDay);

        if (todayPeriods.length > 0) {
          const is24h = todayPeriods.some(
            (per) => per.open && per.open.hour === 0 && !per.close
          );
          if (is24h) {
            defaultRes.is_lunch_open = true;
          } else {
            const earliestOpenHour = Math.min(
              ...todayPeriods.map((per) => (per.open?.hour ?? 0))
            );
            const closeHours = todayPeriods
              .filter((per) => per.close)
              .map((per) => {
                const closeH = per.close.hour ?? 24;
                // 자정 넘겨 새벽에 마감하는 경우(다음 날 마감) 처리
                if (per.close.day !== undefined && per.open && per.close.day !== per.open.day) {
                  return closeH + 24;
                }
                return closeH;
              });
            const latestCloseHour = closeHours.length > 0 ? Math.max(...closeHours) : 24;

            defaultRes.is_lunch_open = earliestOpenHour <= 13 && latestCloseHour >= 12;
          }
        } else if (periods.length > 0) {
          defaultRes.is_lunch_open = false;
        }
      }
    }
  } catch (_) {}

  if (googleCache.size > 500) {
    googleCache.clear();
  }
  googleCache.set(cacheKey, { ts: Date.now(), data: defaultRes });
  return defaultRes;
}

// 1~6단계: 동기 정밀 필터링 (구글 API 호출 전 탈락 매장 사전 배제)
function passesFastFilters(menuName, placeName, categoryName) {
  const cleanName = (placeName || "").replace(/\s+/g, "").toUpperCase();
  const catFull = (categoryName || "").replace(/\s+/g, "");

  // 1. 카카오 카테고리 기반 주점/술집/유흥/도넛 원천 배제
  if (EXCLUDED_CATEGORIES.some((ex) => catFull.includes(ex))) {
    return false;
  }

  // 2. 상호명 내 술집/주점/호프/던킨 키워드 원천 배제
  if (menuName === "타코" && ["타코", "TACO", "멕시칸"].some((k) => cleanName.includes(k))) {
    if (["노래방", "나이트클럽", "룸살롱", "단란주점", "유흥주점", "소주방", "호프"].some((bad) => cleanName.includes(bad))) {
      return false;
    }
  } else {
    if (EXCLUDED_NAME_KEYWORDS.some((k) => cleanName.includes(k.toUpperCase()))) {
      return false;
    }
  }

  // 3. 전/빈대떡 주막류 및 구이/정육점/야식류 배제
  if (JEON_KEYWORDS.some((jeon) => cleanName.includes(jeon))) {
    return false;
  }
  if (["전,빈대떡", "빈대떡"].some((c) => catFull.includes(c))) {
    return false;
  }

  if (NON_LUNCH_CATEGORIES.some((non) => catFull.includes(non.replace(/\s+/g, "")))) {
    if (!(menuName === "닭갈비" && catFull.includes("닭요리"))) {
      return false;
    }
  }

  if (!(placeName || "").includes("굽자")) {
    if (cleanName.includes("구이") && menuName !== "생선구이") {
      return false;
    }
    if (MEAT_SHOP_KEYWORDS.some((k) => cleanName.includes(k.toUpperCase()))) {
      return false;
    }
  }

  // 4. 저녁 횟집 배제
  if (!["초밥", "회덮밥", "생선구이"].includes(menuName)) {
    if (EVENING_RAW_FISH_KEYWORDS.some((fish) => cleanName.includes(fish))) {
      return false;
    }
  }

  // 5. 전문점 엄격 필터링
  if (STRICT_SPECIALTY_KEYWORDS[menuName]) {
    const rule = STRICT_SPECIALTY_KEYWORDS[menuName];
    const hasRequired = rule.required.some(
      (req) => cleanName.includes(req.toUpperCase()) || catFull.includes(req.toUpperCase())
    );
    if (!hasRequired) return false;

    const hasForbidden = rule.forbidden.some((forbid) => cleanName.includes(forbid.toUpperCase()));
    if (hasForbidden) return false;
  }

  // 6. 스테이크 전용 엄격 배제
  if (menuName === "스테이크") {
    if (STEAK_EXCLUDED_KEYWORDS.some((bad) => cleanName.includes(bad))) {
      return false;
    }
    if (["도시락", "분식", "돈가스", "돈까스", "패스트푸드"].some((badCat) => catFull.includes(badCat))) {
      return false;
    }
  }

  return true;
}

// 7~8단계: 구글 플레이스 기반 점심 영업시간 & 가격대 검증
function passesGoogleFilters(gDetails, selectedPriceCode) {
  if (gDetails.found && gDetails.is_lunch_open !== null) {
    if (!gDetails.is_lunch_open) return false;
  }

  if (selectedPriceCode && gDetails.price_level) {
    const pl = gDetails.price_level;
    if (selectedPriceCode === "low") {
      if (["PRICE_LEVEL_MODERATE", "PRICE_LEVEL_EXPENSIVE", "PRICE_LEVEL_VERY_EXPENSIVE"].includes(pl)) {
        return false;
      }
    } else if (selectedPriceCode === "high") {
      if (pl === "PRICE_LEVEL_INEXPENSIVE") {
        return false;
      }
    }
  }

  return true;
}

async function hasNearbyParkingKakao(lat, lng, placeName, kakaoKey) {
  if (["주차", "타워", "빌딩", "스퀘어", "몰", "프라자", "센터"].some((k) => (placeName || "").includes(k))) {
    return true;
  }
  if (!kakaoKey) return false;

  const url = `https://dapi.kakao.com/v2/local/search/category.json?category_group_code=PK6&x=${encodeURIComponent(lng)}&y=${encodeURIComponent(lat)}&radius=300&size=1`;
  try {
    const res = await fetchWithTimeout(
      url,
      { headers: { Authorization: `KakaoAK ${kakaoKey}` } },
      1500
    );
    if (res.ok) {
      const data = await res.json();
      return (data.documents || []).length > 0;
    }
  } catch (_) {}
  return false;
}

function calculatePriority(place, menuName, hasParking, needParking) {
  let score = place.dist;
  const trimmedName = (place.name || "").trim();
  const isFranchise = ["점", "호점", "직영점"].some((sfx) => trimmedName.endsWith(sfx));

  place.is_personal = !isFranchise;
  score += isFranchise ? 1.5 : -0.5;

  if (trimmedName.includes(menuName)) {
    score -= 2.5;
  }

  if (needParking) {
    score -= hasParking ? 3.5 : 0.0;
  }

  return score;
}

async function kakaoSearchPlaces({
  lat,
  lng,
  menuName,
  searchQuery,
  radiusKm = 1.8,
  needParking = false,
  selectedPriceCode = null,
  kakaoKey,
  googleKey
}) {
  if (!kakaoKey) return [];

  const radiusMeters = Math.max(200, Math.min(Math.round(radiusKm * 1000), 20000));
  const headers = { Authorization: `KakaoAK ${kakaoKey}` };

  const queryKakao = async (q, timeoutMs = 3000) => {
    const params = new URLSearchParams({
      query: q,
      category_group_code: "FD6",
      x: String(lng),
      y: String(lat),
      radius: String(radiusMeters),
      sort: "distance",
      size: "15"
    });
    try {
      const res = await fetchWithTimeout(
        `https://dapi.kakao.com/v2/local/search/keyword.json?${params.toString()}`,
        { headers },
        timeoutMs
      );
      if (res.ok) {
        const data = await res.json();
        return data.documents || [];
      }
    } catch (_) {}
    return [];
  };

  let docs = await queryKakao(searchQuery, 3000);

  if (docs.length === 0 && CUISINE_FALLBACK_MAP[menuName]) {
    for (const fallbackQuery of CUISINE_FALLBACK_MAP[menuName]) {
      docs = await queryKakao(fallbackQuery, 2500);
      if (docs.length > 0) break;
    }
  }

  if (docs.length === 0) return [];

  // 먼저 동기 정밀 필터 통과 매장만 선별 (불필요한 구글/주차 API 호출 방지)
  const preFiltered = docs
    .filter((d) => passesFastFilters(menuName, d.place_name || "", d.category_name || ""))
    .slice(0, 12);

  if (preFiltered.length === 0) return [];

  // 구글 플레이스 상세 정보 + 인근 주차장 여부를 병렬 조회
  const enriched = await Promise.all(
    preFiltered.map(async (d) => {
      const pName = d.place_name || "";
      const catName = d.category_name || "";
      const pLat = parseFloat(d.y);
      const pLng = parseFloat(d.x);

      const [gDetails, kakaoParking] = await Promise.all([
        fetchGooglePlaceDetails(pName, pLat, pLng, googleKey),
        needParking ? hasNearbyParkingKakao(pLat, pLng, pName, kakaoKey) : Promise.resolve(false)
      ]);

      if (!passesGoogleFilters(gDetails, selectedPriceCode)) {
        return null;
      }

      const googleParking = Boolean(gDetails.parking_info);
      const parkingAvailable = googleParking || kakaoParking;

      const cleanCat = catName.includes(">")
        ? catName.split(">").pop().trim()
        : catName;
      const finalCat =
        gDetails.primary_type && !cleanCat.includes(gDetails.primary_type)
          ? `${cleanCat} · ${gDetails.primary_type}`
          : cleanCat;

      const distM = parseFloat(d.distance || "0");
      const pDict = {
        id: d.id || "",
        name: pName,
        category: finalCat,
        lat: pLat,
        lng: pLng,
        dist: distM > 0 ? Math.round((distM / 1000) * 100) / 100 : 0.1,
        address: d.road_address_name || d.address_name || "",
        place_url: d.place_url || "",
        has_parking: parkingAvailable,
        parking_desc: gDetails.parking_info || (kakaoParking ? "인근 주차 가능" : ""),
        price_level: gDetails.price_level_text,
        today_hours: gDetails.today_hours_text,
        open_now: gDetails.open_now,
        rating: gDetails.rating,
        user_rating_count: gDetails.user_rating_count
      };

      pDict.priority_score = calculatePriority(pDict, menuName, parkingAvailable, needParking);
      return pDict;
    })
  );

  const candidates = enriched.filter(Boolean);

  if (needParking) {
    candidates.sort((a, b) => {
      if (a.has_parking !== b.has_parking) return a.has_parking ? -1 : 1;
      return a.priority_score - b.priority_score;
    });
  } else {
    candidates.sort((a, b) => a.priority_score - b.priority_score);
  }

  return candidates;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

module.exports = {
  DEFAULT_FOODS,
  getApiKeys,
  kakaoReverseGeocode,
  kakaoGetCoordinates,
  kakaoSearchPlaces,
  shuffleArray
};
