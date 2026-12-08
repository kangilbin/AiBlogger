export const IS_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';

/** 장소 검색용 카카오 로컬 API REST 키 (없으면 무료 공개 검색으로 대체). developers.kakao.com에서 발급 */
export const KAKAO_REST_KEY = process.env.EXPO_PUBLIC_KAKAO_REST_KEY ?? '';

/** 개인정보처리방침 주소 — 출시 전에 실제 호스팅 주소로 교체할 것 (OAuth 검수·Play 등록 주소와 동일해야 함) */
export const PRIVACY_POLICY_URL = 'https://PRIVACY_POLICY_URL_HERE/privacy.html';
