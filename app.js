// ==============================================================================
// 오늘 점심 뭐 먹지? (점메추) PWA 클라이언트
// ==============================================================================

const PRESET_RADIUS = {
  "인근": 0.7,
  "근거리": 1.8,
  "원거리": 3.5,
  "직접 입력": null
};

// 롤링 애니메이션용 메뉴 풀
const ROLLING_MENUS = [
  ["김치찌개", "🥘", "한식"], ["된장찌개", "🍲", "한식"], ["순두부찌개", "🥚", "한식"],
  ["부대찌개", "🥓", "한식"], ["국밥", "🥣", "한식"], ["제육볶음", "🔥", "한식"],
  ["비빔밥", "🍳", "한식"], ["칼국수", "🍜", "한식"], ["냉면", "🧊", "한식"],
  ["닭갈비", "🍗", "한식"], ["백반", "🍱", "한식"], ["생선구이", "🐟", "한식"],
  ["짜장면", "🥢", "중식"], ["짬뽕", "🔥", "중식"], ["마라탕", "🌶️", "중식"],
  ["탕수육정식", "🥟", "중식"], ["돈까스", "🍱", "일식"], ["초밥", "🍣", "일식"],
  ["일본라멘", "🍜", "일식"], ["우동", "🍢", "일식"], ["텐동", "🍤", "일식"],
  ["파스타", "🍝", "양식"], ["피자", "🍕", "양식"], ["수제버거", "🍔", "양식"],
  ["스테이크", "🥩", "양식"], ["브런치", "🥞", "양식"], ["쌀국수", "🍜", "동남아식"],
  ["팟타이", "🥢", "동남아식"], ["분짜", "🥗", "동남아식"], ["인도커리", "🍛", "인도식"],
  ["타코", "🌮", "멕시코식"], ["부리또", "🌯", "멕시코식"]
];

const state = {
  region: "",
  gpsCoords: null, // { lat, lng }
  radiusPreset: "근거리",
  customRadius: 2.0,
  cuisine: null,
  price: "상관없음",
  needParking: false,
  lastResult: null
};

let mapInstance = null;
let markerMap = new Map();
let deferredInstallPrompt = null;
let toastTimer = null;

// DOM 참조
const el = {
  toast: document.getElementById("toast"),
  btnInstallPwa: document.getElementById("btn-install-pwa"),
  iosInstallBanner: document.getElementById("ios-install-banner"),
  btnCloseIosBanner: document.getElementById("btn-close-ios-banner"),
  apiWarningBanner: document.getElementById("api-warning-banner"),
  apiWarningText: document.getElementById("api-warning-text"),

  selectionView: document.getElementById("selection-view"),
  rollingView: document.getElementById("rolling-view"),
  resultView: document.getElementById("result-view"),

  regionInput: document.getElementById("region-input"),
  btnGps: document.getElementById("btn-gps"),

  radiusCard: document.getElementById("radius-card"),
  radiusGroup: document.getElementById("radius-group"),
  customRadiusWrap: document.getElementById("custom-radius-wrap"),
  customRadiusInput: document.getElementById("custom-radius-input"),
  btnRadiusMinus: document.getElementById("btn-radius-minus"),
  btnRadiusPlus: document.getElementById("btn-radius-plus"),

  cuisineGroup: document.getElementById("cuisine-group"),
  priceGroup: document.getElementById("price-group"),
  parkingGroup: document.getElementById("parking-group"),

  formWarning: document.getElementById("form-warning"),
  formWarningText: document.getElementById("form-warning-text"),
  btnSpin: document.getElementById("btn-spin"),

  rollingCard: document.getElementById("rolling-card"),
  rollingEmoji: document.getElementById("rolling-emoji"),
  rollingMenu: document.getElementById("rolling-menu"),
  rollingStatus: document.getElementById("rolling-status"),

  resultEmoji: document.getElementById("result-emoji"),
  resultMenu: document.getElementById("result-menu"),
  resultSubtitle: document.getElementById("result-subtitle"),
  topPickCard: document.getElementById("top-pick-card"),
  otherCandidatesSection: document.getElementById("other-candidates-section"),
  otherCandidatesTitle: document.getElementById("other-candidates-title"),
  otherCandidatesGrid: document.getElementById("other-candidates-grid"),
  btnDirections: document.getElementById("btn-directions"),
  btnRespin: document.getElementById("btn-respin"),
  btnReset: document.getElementById("btn-reset")
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(msg, duration = 2600) {
  el.toast.textContent = msg;
  el.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.add("hidden");
  }, duration);
}

function showFormWarning(msg) {
  el.formWarningText.textContent = msg;
  el.formWarning.classList.remove("hidden");
}

function hideFormWarning() {
  el.formWarning.classList.add("hidden");
}

function switchView(viewName) {
  el.selectionView.classList.toggle("hidden", viewName !== "selection");
  el.rollingView.classList.toggle("hidden", viewName !== "rolling");
  el.resultView.classList.toggle("hidden", viewName !== "result");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// 탐색 반경 카드 표시 여부 판별 (GPS 사용 시 항상 표시, 직접 입력 시 상세 주소/장소일 때 표시)
function updateRadiusVisibility() {
  const cleanRegion = state.region.trim();
  let isAdminRegion = false;

  if (cleanRegion && !state.gpsCoords) {
    const isSpot = /(역|출구|거리|센터|스퀘어|타워|빌딩|공원|마트|백화점)$/.test(cleanRegion);
    const isPureAdmin = /([시군구읍면동]|\b\w+[0-9]*가)$/.test(cleanRegion);
    if (isPureAdmin && !isSpot) {
      isAdminRegion = true;
    }
  }

  const shouldShow = Boolean(state.gpsCoords || (cleanRegion && !isAdminRegion));
  el.radiusCard.classList.toggle("hidden", !shouldShow);
}

function getEffectiveRadius() {
  const isRadiusVisible = !el.radiusCard.classList.contains("hidden");
  if (!isRadiusVisible) {
    return { radiusKm: 1.8, radiusText: "지역 인근" };
  }

  if (state.radiusPreset === "직접 입력") {
    const val = Math.max(0.2, Math.min(10.0, Number(state.customRadius) || 2.0));
    return { radiusKm: val, radiusText: `직접 입력 ${val.toFixed(1)}km` };
  }

  const presetVal = PRESET_RADIUS[state.radiusPreset] ?? 1.8;
  return { radiusKm: presetVal, radiusText: `${state.radiusPreset} (${presetVal}km)` };
}

function setActiveButton(groupEl, targetBtn) {
  groupEl.querySelectorAll(".opt-btn").forEach((btn) => {
    btn.classList.toggle("active", btn === targetBtn);
  });
}

// --- 이벤트 바인딩 ---
el.regionInput.addEventListener("input", (e) => {
  state.region = e.target.value;
  state.gpsCoords = null;
  hideFormWarning();
  updateRadiusVisibility();
});

el.btnGps.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showFormWarning("GPS를 지원하지 않는 브라우저입니다.");
    return;
  }

  hideFormWarning();
  el.btnGps.disabled = true;
  el.btnGps.textContent = "탐색 중...";

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      state.gpsCoords = { lat, lng };

      try {
        const res = await fetch(`/api/reverse-geocode?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`);
        const data = await res.json();
        const detectedName = data.regionName || "내 위치";
        state.region = detectedName;
        el.regionInput.value = detectedName;
        showToast(`📍 현재 위치 감지: '${detectedName}'`);
      } catch (_) {
        state.region = "내 위치";
        el.regionInput.value = "내 위치";
        showToast("📍 현재 위치가 설정되었습니다.");
      } finally {
        el.btnGps.disabled = false;
        el.btnGps.textContent = "내 위치 찾기";
        updateRadiusVisibility();
      }
    },
    (err) => {
      el.btnGps.disabled = false;
      el.btnGps.textContent = "내 위치 찾기";
      if (err.code === err.PERMISSION_DENIED) {
        showFormWarning("위치 권한이 거부되었습니다. 브라우저 설정에서 위치 권한을 허용해 주세요!");
      } else {
        showFormWarning("현재 위치를 가져오지 못했습니다. 주소를 직접 입력해 주세요!");
      }
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
  );
});

el.radiusGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".opt-btn");
  if (!btn) return;
  state.radiusPreset = btn.dataset.radius;
  setActiveButton(el.radiusGroup, btn);
  el.customRadiusWrap.classList.toggle("hidden", state.radiusPreset !== "직접 입력");
});

function updateCustomRadius(newVal) {
  const clamped = Math.round(Math.max(0.2, Math.min(10.0, newVal)) * 10) / 10;
  state.customRadius = clamped;
  el.customRadiusInput.value = clamped.toFixed(1);
}

el.customRadiusInput.addEventListener("change", (e) => {
  updateCustomRadius(parseFloat(e.target.value) || 2.0);
});
el.btnRadiusMinus.addEventListener("click", () => updateCustomRadius(state.customRadius - 0.2));
el.btnRadiusPlus.addEventListener("click", () => updateCustomRadius(state.customRadius + 0.2));

el.cuisineGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".opt-btn");
  if (!btn) return;
  state.cuisine = btn.dataset.cuisine;
  setActiveButton(el.cuisineGroup, btn);
  hideFormWarning();
});

el.priceGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".opt-btn");
  if (!btn) return;
  state.price = btn.dataset.price;
  setActiveButton(el.priceGroup, btn);
});

el.parkingGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".opt-btn");
  if (!btn) return;
  state.needParking = btn.dataset.parking === "yes";
  setActiveButton(el.parkingGroup, btn);
});

// --- 룰렛 실행 ---
async function runRecommendation() {
  if (!state.region.trim() && !state.gpsCoords) {
    showFormWarning("위치를 입력하거나 '내 위치 찾기'를 눌러주세요!");
    return;
  }
  if (!state.cuisine) {
    showFormWarning("음식 종류를 선택해 주세요!");
    return;
  }

  hideFormWarning();
  const { radiusKm, radiusText } = getEffectiveRadius();

  // 롤링 후보 풀
  const pool =
    state.cuisine === "상관없음"
      ? ROLLING_MENUS
      : ROLLING_MENUS.filter((m) => m[2] === state.cuisine);
  const animPool = pool.length > 0 ? pool : ROLLING_MENUS;

  el.rollingCard.classList.remove("winner");
  el.rollingStatus.textContent = `${radiusText} 기준 검증된 맛집 탐색 중... 🎲`;
  switchView("rolling");

  // 롤링 애니메이션 시작 (API 호출과 병렬 수행)
  let animRunning = true;
  const rollTick = () => {
    if (!animRunning) return;
    const item = animPool[Math.floor(Math.random() * animPool.length)];
    el.rollingEmoji.textContent = item[1];
    el.rollingMenu.textContent = item[0];
  };
  rollTick();
  const rollInterval = setInterval(rollTick, 95);
  const startTime = Date.now();

  try {
    const response = await fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        region: state.region.trim(),
        gpsCoords: state.gpsCoords,
        cuisine: state.cuisine,
        price: state.price,
        needParking: state.needParking,
        radiusKm,
        radiusText
      })
    });

    const data = await response.json();

    // 최소 850ms 롤링 연출 보장
    const elapsed = Date.now() - startTime;
    if (elapsed < 850) {
      await new Promise((r) => setTimeout(r, 850 - elapsed));
    }

    animRunning = false;
    clearInterval(rollInterval);

    if (!response.ok || !data.found) {
      switchView("selection");
      if (data.code === "LOCATION_NOT_FOUND") {
        showFormWarning(
          `'${state.region.trim()}' 위치를 찾지 못했습니다. 도로명/지번 주소 또는 주요 건물·역 이름을 확인해 주세요!`
        );
      } else {
        showFormWarning(
          data.error || "조건에 맞는 식당을 찾지 못했습니다. 반경을 넓히거나 가격 옵션을 조정해 보세요!"
        );
      }
      return;
    }

    // 당첨 연출
    el.rollingCard.classList.add("winner");
    el.rollingEmoji.textContent = data.emoji || "🍱";
    el.rollingMenu.textContent = data.menu;
    el.rollingStatus.textContent = "당첨! 전문 식당 정보를 불러옵니다... ✨";

    await new Promise((r) => setTimeout(r, 420));

    state.lastResult = data;
    renderResult(data);
    switchView("result");
  } catch (_) {
    animRunning = false;
    clearInterval(rollInterval);
    switchView("selection");
    showFormWarning("서버와 통신하는 중 오류가 발생했습니다. 네트워크 상태를 확인하고 다시 시도해 주세요!");
  }
}

el.btnSpin.addEventListener("click", runRecommendation);
el.btnRespin.addEventListener("click", runRecommendation);
el.btnReset.addEventListener("click", () => {
  switchView("selection");
});

// --- 결과 렌더링 ---
function renderResult(data) {
  const places = data.places || [];
  const topPick = places[0];
  if (!topPick) return;

  el.resultEmoji.textContent = data.emoji || "🍱";
  el.resultMenu.textContent = `${data.menu} 당첨!`;
  el.resultSubtitle.textContent = `점심 메뉴 추천 결과 (${data.radiusText || "주변 기준"})`;

  const isPersonal = topPick.is_personal !== false;
  const tagClass = isPersonal ? "badge-personal" : "badge-franchise";
  const tagText = isPersonal ? "개인 전문점" : "프랜차이즈";

  const badges = [
    `<span class="badge-label">⭐ 오늘의 1픽 추천 밥집</span>`,
    `<span class="badge ${tagClass}">${tagText}</span>`,
    `<span class="badge badge-cat">${escapeHtml(topPick.category || "식당")}</span>`
  ];

  if (topPick.open_now === true) {
    badges.push(`<span class="badge badge-open">🟢 지금 영업중</span>`);
  } else if (topPick.open_now === false) {
    badges.push(`<span class="badge badge-closed">🔴 영업 준비중</span>`);
  }

  if (topPick.has_parking) {
    const pDesc = topPick.parking_desc || "주차 편리";
    badges.push(`<span class="badge badge-parking">🅿️ ${escapeHtml(pDesc)}</span>`);
  }

  if (topPick.price_level) {
    badges.push(`<span class="badge badge-price">💵 ${escapeHtml(topPick.price_level)}</span>`);
  }

  if (topPick.rating) {
    const countText = topPick.user_rating_count ? ` (${topPick.user_rating_count})` : "";
    badges.push(`<span class="badge badge-rating">⭐ ${escapeHtml(topPick.rating)}${escapeHtml(countText)}</span>`);
  }

  const hoursHtml = topPick.today_hours
    ? `<div class="top-pick-hours">🕒 오늘 운영: <b>${escapeHtml(topPick.today_hours)}</b></div>`
    : "";

  const placeUrl = topPick.place_url || "#";

  el.topPickCard.innerHTML = `
    <div class="badges-row">${badges.join("")}</div>
    <div>
      <a href="${escapeHtml(placeUrl)}" target="_blank" rel="noopener noreferrer" class="top-pick-name">
        ${escapeHtml(topPick.name)}
      </a>
    </div>
    ${hoursHtml}
    <div class="top-pick-address">📍 ${escapeHtml(topPick.address)} (약 ${escapeHtml(topPick.dist)}km)</div>
  `;

  // 근처 다른 후보 렌더링
  if (places.length > 1) {
    const others = places.slice(1, 11);
    el.otherCandidatesTitle.textContent = `📋 근처 다른 후보 (${places.length - 1}곳)`;
    el.otherCandidatesGrid.innerHTML = others
      .map((p, idx) => {
        const pTag = p.is_personal !== false ? "개인" : "체인";
        const shortCat = (p.category || "식당").split("/").pop().split("·")[0].trim();
        return `
          <div class="candidate-card fade-in-content" data-place-index="${idx + 1}">
            <div class="candidate-left">
              <span class="candidate-num">${idx + 1}</span>
              <div class="candidate-info">
                <a href="${escapeHtml(p.place_url || "#")}" target="_blank" rel="noopener noreferrer" class="candidate-name" onclick="event.stopPropagation()">
                  ${escapeHtml(p.name)}
                </a>
                <span class="candidate-tag">${pTag} · ${escapeHtml(shortCat)}</span>
              </div>
            </div>
            <div class="candidate-dist">${escapeHtml(p.dist)}km</div>
          </div>
        `;
      })
      .join("");
    el.otherCandidatesSection.classList.remove("hidden");
  } else {
    el.otherCandidatesSection.classList.add("hidden");
    el.otherCandidatesGrid.innerHTML = "";
  }

  // 길찾기 버튼
  const encodedName = encodeURIComponent(topPick.name);
  el.btnDirections.href = `https://map.kakao.com/link/to/${encodedName},${topPick.lat},${topPick.lng}`;
  el.btnDirections.textContent = `🧭 '${topPick.name}' 길찾기 바로가기`;

  // 지도 렌더링 (뷰가 보인 직후 크기 계산)
  requestAnimationFrame(() => {
    renderMap(places);
  });
}

// 후보 카드 클릭 시 해당 매장 핀으로 지도 이동
el.otherCandidatesGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".candidate-card");
  if (!card || !mapInstance) return;
  const idx = Number(card.dataset.placeIndex);
  const marker = markerMap.get(idx);
  if (marker) {
    mapInstance.flyTo(marker.getLatLng(), 16, { duration: 0.45 });
    marker.openPopup();
    document.getElementById("map").scrollIntoView({ behavior: "smooth", block: "center" });
  }
});

// --- Leaflet 지도 렌더링 ---
function createPinIcon(isTop, label) {
  return L.divIcon({
    className: "",
    html: `<div class="custom-pin ${isTop ? "pin-top" : "pin-other"}"><span>${label}</span></div>`,
    iconSize: isTop ? [34, 34] : [28, 28],
    iconAnchor: isTop ? [17, 38] : [14, 31],
    popupAnchor: [0, isTop ? -36 : -30]
  });
}

function renderMap(places) {
  const topPick = places[0];
  if (!topPick || typeof L === "undefined") return;

  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
  }
  markerMap.clear();

  mapInstance = L.map("map", {
    zoomControl: true,
    scrollWheelZoom: false
  }).setView([topPick.lat, topPick.lng], 15);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
  }).addTo(mapInstance);

  // 1픽 매장 빨간 별 핀
  const topMarker = L.marker([topPick.lat, topPick.lng], {
    icon: createPinIcon(true, "★"),
    zIndexOffset: 1000
  })
    .addTo(mapInstance)
    .bindPopup(
      `<b>⭐ ${escapeHtml(topPick.name)}</b><br>${escapeHtml(topPick.address)}<br><a href="${escapeHtml(topPick.place_url || "#")}" target="_blank" rel="noopener noreferrer">카카오맵 열기</a>`
    );
  markerMap.set(0, topMarker);

  // 주변 후보 파란 숫자 핀 (최대 10곳, 목록 번호 1~10과 일치)
  places.slice(1, 11).forEach((p, idx) => {
    const num = idx + 1;
    const marker = L.marker([p.lat, p.lng], {
      icon: createPinIcon(false, String(num))
    })
      .addTo(mapInstance)
      .bindPopup(
        `<b>${num}. ${escapeHtml(p.name)}</b><br>${escapeHtml(p.address)}<br><a href="${escapeHtml(p.place_url || "#")}" target="_blank" rel="noopener noreferrer">카카오맵 열기</a>`
      );
    markerMap.set(num, marker);
  });

  setTimeout(() => {
    if (mapInstance) mapInstance.invalidateSize();
  }, 150);
}

// --- PWA 설치 및 상태 체크 ---
function initPwa() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  // Android / Chrome 설치 프롬프트
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (!isStandalone) {
      el.btnInstallPwa.classList.remove("hidden");
    }
  });

  el.btnInstallPwa.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    el.btnInstallPwa.classList.add("hidden");
  });

  window.addEventListener("appinstalled", () => {
    el.btnInstallPwa.classList.add("hidden");
    showToast("🎉 홈 화면에 점메추 앱이 설치되었습니다!");
  });

  // iOS Safari 안내 배너
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  const dismissed = localStorage.getItem("jummechu_ios_banner_dismissed") === "1";
  if (isIos && !isStandalone && !dismissed) {
    el.iosInstallBanner.classList.remove("hidden");
  }

  el.btnCloseIosBanner.addEventListener("click", () => {
    el.iosInstallBanner.classList.add("hidden");
    localStorage.setItem("jummechu_ios_banner_dismissed", "1");
  });
}

async function checkApiHealth() {
  try {
    const res = await fetch("/api/health");
    if (!res.ok) return;
    const data = await res.json();
    if (!data.hasKakaoKey) {
      el.apiWarningText.textContent =
        "Vercel 환경변수에 KAKAO_REST_KEY를 설정해 주세요! (선택: GOOGLE_MAPS_KEY)";
      el.apiWarningBanner.classList.remove("hidden");
    }
  } catch (_) {}
}

initPwa();
checkApiHealth();
updateRadiusVisibility();
