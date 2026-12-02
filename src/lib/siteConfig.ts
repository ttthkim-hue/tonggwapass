export const SITE_CONFIG = {
  brandKo: '통과패스',
  brandEn: 'TonggwaPass',
  tagline: '수입 인증·식약처 심의·미국 FDA 수출 라벨을 10초 만에 사전 검수하는 셀러·브랜드 전용 규제 통과 도구',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://ttthkim-hue.github.io/tonggwapass',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  leadWebhookUrl:
    process.env.NEXT_PUBLIC_LEAD_WEBHOOK_URL ||
    'https://formsubmit.co/ajax/10560f126bc95617b594d751a9cad6fe',
  kakaoChatUrl: process.env.NEXT_PUBLIC_KAKAO_CHAT_URL || '',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
  naverVerification: process.env.NEXT_PUBLIC_NAVER_VERIFICATION || '',
  googleVerification:
    process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ||
    'W5b2Vowmo1QyKHRTYd23dNAxTysBxc2p0oDPQWDMb9I',
  updatedDate: '2026-12-02',
} as const;

export type TrackId = 'kc_label' | 'mfds_check' | 'fda_mocra';

export interface ProPlanSpec {
  trackId: TrackId;
  title: string;
  priceMonthly: string;
  pricePerUse: string;
  earlyBirdDiscount: string;
  highlights: string[];
}

export const PRO_PLANS: Record<TrackId, ProPlanSpec> = {
  kc_label: {
    trackId: 'kc_label',
    title: '수입·구매대행 KC & 한글라벨 프로',
    priceMonthly: '월 39,000원',
    pricePerUse: '건당 3,900원',
    earlyBirdDiscount: '사전신청 시 첫 3개월 50% 할인 (월 19,500원)',
    highlights: [
      '인쇄소 제출용 300DPI 벡터 PDF 라벨(도련·재단선 포함)',
      '1688·타오바오 상품 엑셀 최대 500건 일괄 4대 인증 사전판별',
      '크롬 확장프로그램(소싱 화면 위 KC·전파 신호등 즉시 표시)',
      '품목별 최신 법령 개정·구매대행 금지 변경 알림',
    ],
  },
  mfds_check: {
    trackId: 'mfds_check',
    title: '식약처 통이미지 검수 & 스토어 주간감시 프로',
    priceMonthly: '월 59,000원',
    pricePerUse: '건당 9,900원',
    earlyBirdDiscount: '사전신청 시 첫 3개월 50% 할인 (월 29,500원)',
    highlights: [
      '긴 상세페이지 통이미지(20,000px+) 픽셀 좌표 위험 하이라이트 PDF',
      '2026 식약처 AI 가상 의사·약사·전문가 광고 영상·배너 정밀 감사',
      '스마트스토어·쿠팡 상품 URL 최대 50개 매주 자동 감시 및 알림',
      '매주 갱신되는 식약처 실제 행정처분 사례·판례 근거 매핑',
    ],
  },
  fda_mocra: {
    trackId: 'fda_mocra',
    title: 'K-뷰티·푸드 FDA MoCRA & EU 수출 검수 프로',
    priceMonthly: '월 149,000원',
    pricePerUse: 'SKU당 59,000원',
    earlyBirdDiscount: '사전신청 시 첫 3 SKU 50% 할인 (SKU당 29,500원)',
    highlights: [
      '무제한 국문 전성분 → 표준 INCI·FDA UNII·EU 알레르겐 82종 전수 검증',
      '단상자·라벨 시안 PDF 업로드 → 21 CFR 701/101 위반 좌표 리포트',
      'FDA Cosmetics Direct 등록용 SPL XML·CSV 데이터 자동 내보내기',
      '아마존 US·틱톡샵 리스팅 삭제 유발 Drug Claim 전수 치환안',
    ],
  },
};
