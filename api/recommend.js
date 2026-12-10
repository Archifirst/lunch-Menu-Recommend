const {
  DEFAULT_FOODS,
  getApiKeys,
  kakaoGetCoordinates,
  kakaoSearchPlaces,
  shuffleArray
} = require("./_lib/filtering");

const PRICE_MAP = {
  "1만원 이하": "low",
  "1~2만원": "mid",
  "2만원 이상": "high"
};

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const { kakaoKey, googleKey } = getApiKeys();
  if (!kakaoKey) {
    return res.status(503).json({
      code: "MISSING_KAKAO_KEY",
      error: "서버에 KAKAO_REST_KEY 환경변수가 설정되지 않았습니다."
    });
  }

  let body = {};
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  } catch (_) {
    return res.status(400).json({ error: "잘못된 요청 형식입니다." });
  }
  const {
    region = "",
    gpsCoords = null,
    cuisine = "",
    price = "상관없음",
    needParking = false,
    radiusKm = 1.8,
    radiusText = "근거리 (1.8km)"
  } = body;

  const cleanRegion = String(region || "").trim();
  if (!cleanRegion && (!gpsCoords || typeof gpsCoords.lat !== "number" || typeof gpsCoords.lng !== "number")) {
    return res.status(400).json({ code: "MISSING_LOCATION", error: "위치를 입력하거나 내 위치 찾기를 눌러주세요." });
  }

  if (!cuisine) {
    return res.status(400).json({ code: "MISSING_CUISINE", error: "음식 종류를 선택해 주세요." });
  }

  let centerLat = null;
  let centerLng = null;

  if (gpsCoords && typeof gpsCoords.lat === "number" && typeof gpsCoords.lng === "number") {
    centerLat = gpsCoords.lat;
    centerLng = gpsCoords.lng;
  } else {
    const coords = await kakaoGetCoordinates(cleanRegion, kakaoKey);
    if (!coords) {
      return res.status(404).json({
        code: "LOCATION_NOT_FOUND",
        region: cleanRegion,
        error: `'${cleanRegion}' 위치를 찾지 못했습니다.`
      });
    }
    centerLat = coords.lat;
    centerLng = coords.lng;
  }

  const targetPriceCode = PRICE_MAP[price] || null;
  const safeRadiusKm = Math.max(0.2, Math.min(Number(radiusKm) || 1.8, 10.0));

  // 카테고리 필터링
  let candidatesPool =
    cuisine === "상관없음"
      ? DEFAULT_FOODS.filter((f) => f.name !== "죽")
      : DEFAULT_FOODS.filter((f) => f.cuisine === cuisine && f.name !== "죽");

  if (candidatesPool.length === 0) {
    candidatesPool = DEFAULT_FOODS.filter((f) => f.name !== "죽");
  }

  // 가격대 필터링
  let selectedCandidates = targetPriceCode
    ? candidatesPool.filter((f) => f.price === targetPriceCode)
    : candidatesPool;

  if (selectedCandidates.length === 0) {
    selectedCandidates = candidatesPool;
  }

  const shuffled = shuffleArray(selectedCandidates);

  let finalMenu = null;
  let places = [];

  for (const item of shuffled.slice(0, 6)) {
    const found = await kakaoSearchPlaces({
      lat: centerLat,
      lng: centerLng,
      menuName: item.name,
      searchQuery: item.keyword,
      radiusKm: safeRadiusKm,
      needParking: Boolean(needParking),
      selectedPriceCode: targetPriceCode,
      kakaoKey,
      googleKey
    });

    if (found.length > 0) {
      finalMenu = item;
      places = found;
      break;
    }
  }

  if (places.length === 0) {
    const fallbackKw = cuisine === "한식" || cuisine === "상관없음" ? "백반" : `${cuisine} 전문점`;
    const fallbackName = cuisine === "한식" || cuisine === "상관없음" ? "백반·가정식" : `${cuisine} 밥집`;
    const fallbackFound = await kakaoSearchPlaces({
      lat: centerLat,
      lng: centerLng,
      menuName: fallbackName,
      searchQuery: fallbackKw,
      radiusKm: safeRadiusKm,
      needParking: Boolean(needParking),
      selectedPriceCode: targetPriceCode,
      kakaoKey,
      googleKey
    });

    if (fallbackFound.length > 0) {
      finalMenu = { name: fallbackName, emoji: "🍱" };
      places = fallbackFound;
    }
  }

  if (!finalMenu || places.length === 0) {
    return res.status(200).json({
      found: false,
      code: "NO_RESTAURANTS",
      error: "설정하신 조건(단품 전문점 및 가격대)을 만족하는 식당을 찾지 못했습니다. 반경을 넓히거나 가격 옵션을 '상관없음'으로 조정해 보세요!"
    });
  }

  return res.status(200).json({
    found: true,
    menu: finalMenu.name,
    emoji: finalMenu.emoji,
    places,
    region: cleanRegion || "내 위치",
    radiusText,
    centerLat,
    centerLng,
    googleEnabled: Boolean(googleKey)
  });
};
