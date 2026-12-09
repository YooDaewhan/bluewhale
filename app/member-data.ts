// Members who signed up via Kakao login: Kakao id + profile nickname plus our own timestamps.

export type Member = {
  id: string; // internal user id, referenced by orders/reservations
  kakaoId: string;
  nickname: string; // Kakao 이름(비즈 앱 승인 후) or profile nickname
  phone: string; // Kakao phone (비즈 앱 승인 후) or the first order's phone; "" if none yet
  joinedAt: string; // YYYY-MM-DD
  lastLoginAt: string;
  marketing: boolean; // 카카오 채널 추가 / 마케팅 수신 동의
};

