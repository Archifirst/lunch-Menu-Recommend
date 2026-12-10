# 🍱 오늘 점심 뭐 먹지? (점메추 PWA)

고민되는 점심 메뉴와 검증된 주변 밥집을 랜덤으로 골라주는 **모바일 설치형 웹앱(PWA)**입니다.  
기존 Streamlit(Python) 버전의 모든 정밀 필터링(주점/던킨 배제, 전문점 필터링, 개인 매장 우선순위)과 **Kakao Local API + Google Places API(New)** 영업시간·별점·가격대·주차 검증 로직을 그대로 유지하면서, Streamlit 없이 빠르고 쾌적하게 동작합니다.

## 주요 기능
- **모바일 홈 화면 앱 설치(PWA):** 아이폰(Safari) / 안드로이드(Chrome)에서 앱처럼 설치
- **현재 위치(GPS) & 주소 검색:** 카카오 역지오코딩 / 주소·키워드 좌표 변환
- **정밀 맛집 필터링:** 주점·카페·디저트·저녁 고깃집/횟집 원천 배제 + 단품 전문점 검증
- **Google Places API(New) 연동:** 실시간 영업 여부, 한국 시간(KST) 기준 점심 영업 체크, 평점·리뷰 수, 가격대, 주차 정보
- **인터랙티브 지도 & 길찾기:** Leaflet 지도(1픽 빨간 별 핀 / 주변 후보 파란 핀) + 카카오맵 길찾기 바로가기

## Vercel 무료 배포 방법 (약 2분)
1. [Vercel](https://vercel.com)에 GitHub 계정으로 로그인합니다.
2. **Add New → Project**에서 `Archifirst/lunch-Menu-Recommend` 저장소를 선택합니다.
3. **Environment Variables** 항목에 기존 API 키를 그대로 추가합니다:
   - `KAKAO_REST_KEY`: 기존 카카오 REST API 키
   - `GOOGLE_MAPS_KEY`: 기존 Google Maps / Places API 키
4. **Deploy**를 클릭하면 완료됩니다!

## 핸드폰에 앱으로 설치하기
배포된 Vercel 주소(`https://...vercel.app`)를 휴대폰 브라우저로 연 뒤:
- **아이폰 (Safari):** 하단 공유 버튼(⬆️) → **홈 화면에 추가**
- **안드로이드 (Chrome):** 우측 상단 메뉴(⋮) → **홈 화면에 추가 / 앱 설치**
