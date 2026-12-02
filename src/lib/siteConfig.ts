export const SITE_CONFIG = {
  brandKo: '통과패스',
  brandEn: 'TonggwaPass',
  tagline: '수입 인증·식약처 심의·미국 FDA 수출 라벨을 10초 만에 사전 검수하는 무료 오픈소스(MIT) 규제 점검 도구',
  nonCommercialNotice:
    '본 프로젝트는 결제·광고·제휴 수익이 없는 100% 무료·비영리 오픈소스(MIT) 공익 도구입니다.',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://ttthkim-hue.github.io/tonggwapass',
  repoUrl: 'https://github.com/ttthkim-hue/tonggwapass',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  leadWebhookUrl:
    process.env.NEXT_PUBLIC_LEAD_WEBHOOK_URL ||
    'https://formsubmit.co/ajax/10560f126bc95617b594d751a9cad6fe',
  goatcounterEndpoint: process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT || '',
  kakaoChatUrl: process.env.NEXT_PUBLIC_KAKAO_CHAT_URL || '',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
  naverVerification: process.env.NEXT_PUBLIC_NAVER_VERIFICATION || '',
  googleVerification:
    process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ||
    'W5b2Vowmo1QyKHRTYd23dNAxTysBxc2p0oDPQWDMb9I',
  updatedDate: '2026-12-02',
} as const;

export type TrackId = 'kc_label' | 'mfds_check' | 'fda_mocra';

export interface RoadmapTrackSpec {
  trackId: TrackId;
  title: string;
  badge: string;
  subtitle: string;
  highlights: string[];
}

export const ROADMAP_TRACKS: Record<TrackId, RoadmapTrackSpec> = {
  kc_label: {
    trackId: 'kc_label',
    title: '수입·구매대행 KC & 한글라벨 오픈소스 로드맵',
    badge: 'MIT 오픈소스 · 무료 연구 개발',
    subtitle: '셀러 실무 피드백을 반영해 순차 공개할 차기 오픈소스 기능 후보입니다.',
    highlights: [
      '인쇄소 제출용 300DPI 벡터 PDF 라벨(도련·재단선 포함) 브라우저 로컬 생성',
      '1688·타오바오 상품 CSV 대량 업로드 4대 인증 사전판별',
      '브라우저 로컬 확장형 KC·전파 체크리스트 보조 스크립트',
      '품목별 최신 법령 개정·구매대행 유의사항 공개 JSON 룰셋 갱신',
    ],
  },
  mfds_check: {
    trackId: 'mfds_check',
    title: '식약처 상세페이지 검수 오픈소스 로드맵',
    badge: 'MIT 오픈소스 · 무료 연구 개발',
    subtitle: '표시광고법·AI 가상 전문가 규제 룰셋을 커뮤니티 제보로 지속 보완합니다.',
    highlights: [
      '긴 상세페이지 통이미지 분할 OCR 및 문구 위치 하이라이트 내보내기',
      '2026 식약처 AI 가상 의사·약사·전문가 광고 금지 최신 판례 룰셋 확충',
      '상품 텍스트 일괄 점검용 로컬 CLI·MCP 도구 기능 고도화',
      '공개 식약처 부당광고 행정처분 사례 기반 안전 대체 표현 확장',
    ],
  },
  fda_mocra: {
    trackId: 'fda_mocra',
    title: 'K-뷰티·푸드 FDA MoCRA & EU 오픈소스 로드맵',
    badge: 'MIT 오픈소스 · 무료 연구 개발',
    subtitle: '할루시네이션 없는 공개 INCI·UNII·EU 알레르겐 오픈 데이터셋을 확장합니다.',
    highlights: [
      '국문 전성분 → 표준 INCI·FDA UNII·EU 알레르겐 82종 오픈 DB 지속 확충',
      '21 CFR 701/101 단상자 문구 체크리스트 및 경고 문구 룰셋 보강',
      'FDA Cosmetics Direct 참고용 표준 JSON·CSV 변환 스키마 정리',
      '미국·EU 화장품 라벨 표현 가이드라인 오픈소스 문서화',
    ],
  },
};
