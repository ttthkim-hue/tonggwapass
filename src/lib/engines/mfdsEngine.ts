export type MfdsCategory =
  | 'general_food'
  | 'health_food'
  | 'general_cosmetic'
  | 'functional_cosmetic';

export type ViolationSeverity = 'critical' | 'warning';

export interface MfdsRule {
  id: string;
  categoryLabel: string;
  severity: ViolationSeverity;
  appliesTo: MfdsCategory[];
  pattern: RegExp;
  lawClause: string;
  penalty: string;
  reason: string;
  alternatives: string[];
}

export interface MfdsMatch {
  ruleId: string;
  categoryLabel: string;
  severity: ViolationSeverity;
  matchedText: string;
  start: number;
  end: number;
  lawClause: string;
  penalty: string;
  reason: string;
  alternatives: string[];
}

export interface MfdsAuditResult {
  score: number;
  grade: 'danger' | 'caution' | 'safe';
  headline: string;
  criticalCount: number;
  warningCount: number;
  matches: MfdsMatch[];
  missingDisclosures: string[];
  aiExpertChecklist: string[];
}

export const MFDS_CATEGORY_LABELS: Record<MfdsCategory, string> = {
  general_food: '일반식품 (가공식품·차·효소·음료)',
  health_food: '건강기능식품 (식약처 인정 기능성)',
  general_cosmetic: '일반화장품 (스킨·세럼·크림 등)',
  functional_cosmetic: '기능성화장품 (미백·주름·자외선·탈모 보고)',
};

const ALL_CATEGORIES: MfdsCategory[] = [
  'general_food',
  'health_food',
  'general_cosmetic',
  'functional_cosmetic',
];

const FOOD_ALL: MfdsCategory[] = ['general_food', 'health_food'];
const COSMETIC_ALL: MfdsCategory[] = ['general_cosmetic', 'functional_cosmetic'];

export const MFDS_RULES: MfdsRule[] = [
  // 1. 2026 하반기 신설: AI 가상 전문가(의사·약사·교수) 추천·보증 금지
  {
    id: 'ai_virtual_expert',
    categoryLabel: '2026 신설 · AI 가상 전문가 추천 금지',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:AI|에이아이|가상|딥페이크)\s*(?:의사|전문의|약사|한의사|교수|박사|전문가)|(?:의사|피부과\s*전문의|약사|한의사|교수|박사)(?:가|도|님|들)?\s*(?:강력\s*)?(?:추천|보증|처방|인정|개발|선택|몰래\s*먹는)/gi,
    lawClause: '식품표시광고법 제8조 / 화장품법 제13조 (2026 하반기 AI 가상 전문가 광고 금지 지침)',
    penalty: '화장품 1차 적발 시 광고업무정지 2개월 / 식품 영업정지 및 형사고발 대상',
    reason:
      '의사·약사·교수 등 전문가가 제품을 추천·보증하는 표현 및 AI 가상 전문가 활용 광고는 "AI 가상 모델" 면책 문구를 넣더라도 전면 부당광고로 처분됩니다.',
    alternatives: [
      '전문가 직함·가운 이미지를 제거하고 원료 배합 설계 과정만 객관적으로 설명',
      '소비자 사용 만족도 조사 결과(조사기관·기간·응답자수 명시)로 대체',
    ],
  },
  {
    id: 'hospital_pharmacy_mislead',
    categoryLabel: '의료기관·약국 오인 표현',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:병원\s*전용|피부과\s*전용|피부과\s*납품|약국\s*전용|의사\s*처방|처방전\s*없이|클리닉\s*시술\s*대체|시술\s*효과|보톡스\s*효과|바르는\s*보톡스|필러\s*효과)/gi,
    lawClause: '화장품법 제13조 제1항 제1호 / 식품표시광고법 제8조 제1항 제1호',
    penalty: '광고업무정지 2~3개월 또는 영업정지',
    reason: '의료 시술이나 의약품과 동등한 효과가 있는 것처럼 소비자를 오인하게 만드는 표현입니다.',
    alternatives: [
      '피부 탄력 케어에 도움을 주는 집중 영양 포뮬러',
      '집에서 간편하게 관리하는 데일리 홈케어 루틴',
    ],
  },

  // 2. 질병 예방·치료 오인 (전 품목 중대 위반)
  {
    id: 'disease_skin',
    categoryLabel: '질병 예방·치료 오인 (피부 질환)',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:아토피|습진|건선|지루성\s*피부염|여드름\s*(?:치료|완치|제거|박멸)|피부염\s*(?:치료|완화|개선)|무좀|화상\s*치료|상처\s*치유|흉터\s*(?:제거|치료))/gi,
    lawClause: '화장품법 제13조 제1항 제1호 / 식품표시광고법 제8조 제1항 제1호',
    penalty: '광고업무정지 3개월 / 행정처분 및 고발',
    reason: '질병명(아토피·습진·여드름 치료·피부염 등)을 직접 언급하면 의약품 오인 광고로 즉시 적발됩니다.',
    alternatives: [
      '건조로 인한 가려움 완화에 도움 (인체적용시험 증빙 시)',
      '민감하고 예민해진 피부를 편안하게 진정시키는 데일리 케어',
      '트러블성·지성 피부의 유수분 밸런스 관리',
    ],
  },
  {
    id: 'disease_metabolic',
    categoryLabel: '질병 예방·치료 오인 (대사·내과 질환)',
    severity: 'critical',
    appliesTo: FOOD_ALL,
    pattern:
      /(?:당뇨|고혈압|혈압\s*낮|암\s*예방|항암|관절염|비염|불면증\s*치료|치매\s*예방|우울증|알레르기\s*(?:치료|완화)|변비\s*(?:치료|해결|탈출)|부종\s*(?:치료|제거)|붓기\s*(?:제거|완전\s*해결)|먹는\s*위고비|위고비\s*대체|다이어트\s*약)/gi,
    lawClause: '식품 등의 표시·광고에 관한 법률 제8조 제1항 제1호',
    penalty: '1차 영업정지 15일~1개월 및 과징금·형사고발',
    reason: '질병의 예방·치료 또는 전문의약품(위고비 등)을 대체하는 듯한 표현은 식약처 단속 1순위 중대 위반입니다.',
    alternatives: [
      '가벼운 하루를 위한 식단 관리 파트너',
      '부담 없이 즐기는 저당·저칼로리 데일리 음료/스낵',
    ],
  },
  {
    id: 'inflammation_detox',
    categoryLabel: '염증·해독·혈관 청소 (의약품 오인)',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:염증\s*(?:제거|완화|억제|치료)|항염|소염|혈관\s*청소|독소\s*배출|체내\s*해독|디톡스|통증\s*(?:완화|제거|치료)|진통|스테로이드\s*대체)/gi,
    lawClause: '식품표시광고법 제8조 제1항 / 화장품법 제13조 제1항',
    penalty: '광고업무정지 2~3개월 / 영업정지',
    reason: '항염·소염·독소 배출·혈관 청소·통증 완화는 의학적 효능을 표방하는 금지 표현입니다.',
    alternatives: [
      '외부 자극으로 지친 피부를 부드럽게 진정 케어',
      '깔끔하고 가벼운 일상을 돕는 원료 배합',
    ],
  },

  // 3. 화장품 전용 의약품 오인 (재생·진피·항균·발모)
  {
    id: 'cosmetic_regeneration_dermis',
    categoryLabel: '화장품 금지 표현 (재생·진피·세포)',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:피부\s*재생|세포\s*(?:재생|활성화|복원)|손상\s*피부\s*복구|진피(?:층)?\s*(?:침투|흡수|도달|개선)|속피부\s*치료|콜라겐\s*생성\s*촉진|줄기세포\s*재생)/gi,
    lawClause: '화장품법 제13조 및 화장품 표시·광고 관리 가이드라인',
    penalty: '광고업무정지 2~3개월',
    reason: '화장품은 인체의 생리적 작용(재생·세포 복원·진피층 침투)을 표방할 수 없으며, 표피/각질층 수준 관리 표현만 허용됩니다.',
    alternatives: [
      '각질층까지 촉촉하게 수분을 공급하는 보습 장벽 케어',
      '거칠어진 피부결을 매끄럽게 정돈하는 피부 컨디셔닝',
    ],
  },
  {
    id: 'cosmetic_antibacterial_hair',
    categoryLabel: '화장품 금지 표현 (항균·살균·발모)',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:99\.9%\s*(?:항균|살균|제균)|살균\s*효과|소독\s*효과|발모\s*효과|양모\s*효과|모발\s*생성|탈모\s*(?:치료|완치|방지))/gi,
    lawClause: '화장품법 제13조 제1항 제1호 (의약품·의약외품 오인)',
    penalty: '광고업무정지 2~3개월',
    reason: '살균·소독(의약외품) 및 발모·탈모 치료(의약품)는 화장품 범위 초과 표현입니다.',
    alternatives: [
      '두피와 모발의 노폐물을 개운하게 세정 (일반 샴푸)',
      '탈모 증상 완화에 도움을 주는 기능성 화장품 (식약처 보고 완료 시에만)',
    ],
  },

  // 4. 일반식품에서 건강기능식품 오인 표현
  {
    id: 'general_food_functional_mislead',
    categoryLabel: '일반식품의 건강기능식품 오인 (기능성 표방 금지)',
    severity: 'critical',
    appliesTo: ['general_food'],
    pattern:
      /(?:면역력\s*(?:강화|증진|개선|높)|체지방\s*(?:감소|분해|태우)|다이어트\s*(?:효과|성공|감량)|혈당\s*(?:관리|조절|스파이크\s*차단|억제)|혈행\s*개선|장\s*건강\s*개선|유산균\s*증식|피부\s*(?:보습|탄력)\s*개선|피로\s*회복|기억력\s*개선|눈\s*건강\s*개선|간\s*건강|갱년기\s*개선|관절\s*건강)/gi,
    lawClause: '식품표시광고법 제8조 제1항 제2호 (건강기능식품 오인·혼동)',
    penalty: '1차 영업정지 15일~1개월 및 해당 제품 판매 중단',
    reason: '일반식품은 건강기능식품의 기능성 문구(면역력·체지방 감소·혈당 관리·피로 회복 등)를 사용할 수 없습니다.',
    alternatives: [
      '원재료 자체의 영양성분(예: 식이섬유·단백질 함유) 사실 정보만 기재',
      '바쁜 일상 속 간편하게 챙기는 건강한 간식/음료',
    ],
  },

  // 5. 일반화장품에서 기능성화장품 오인 표현
  {
    id: 'general_cosmetic_functional_mislead',
    categoryLabel: '일반화장품의 기능성 오인 (심사·보고 필수)',
    severity: 'critical',
    appliesTo: ['general_cosmetic'],
    pattern:
      /(?:미백\s*(?:효과|개선|기능)|화이트닝|기미\s*(?:제거|완화|개선)|주름\s*(?:개선|제거|완화)|안티에이징|리프팅\s*효과|자외선\s*차단|SPF\s*\d+|탈모\s*증상\s*완화|아토피성\s*피부|여드름성\s*피부\s*완화)/gi,
    lawClause: '화장품법 제13조 제1항 제2호 (기능성화장품 오인)',
    penalty: '광고업무정지 2개월',
    reason: '식약처 기능성화장품 심사·보고를 받지 않은 일반화장품에 미백·주름개선·자외선차단·탈모완화 표현은 금지됩니다.',
    alternatives: [
      '칙칙한 피부톤을 맑고 생기 있게 가꿔주는 브라이트닝 케어 (일시적 톤업)',
      '건조한 피부에 탄력감과 윤기를 부여하는 보습 케어',
    ],
  },

  // 6. 소비자 기만 · 과장 · 근거 누락 (Warning / Critical)
  {
    id: 'absolute_guarantee',
    categoryLabel: '절대적 보장 · 부작용 없음 단정 (소비자 기만)',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:100%\s*(?:효과|만족|개선|해결|안전)|부작용\s*(?:없음|제로|0%|전혀\s*없)|무독성|완벽\s*해결|기적의\s*(?:효과|원료|크림)|먹기만\s*해도\s*(?:빠지|감량)|바르기만\s*해도\s*(?:\d+년\s*젊|사라지)|단\s*\d+일\s*만에\s*(?:완벽|기적))/gi,
    lawClause: '화장품법 제13조 제1항 제4호 / 식품표시광고법 제8조 제1항 제4호',
    penalty: '광고업무정지 2개월 / 과태료',
    reason: '100% 효과 보장, 부작용 제로, 무독성 단정 등은 과학적 입증이 불가능한 허위·과대광고입니다.',
    alternatives: [
      '피부 자극 테스트 완료 (시험기관·대상·기간 병기)',
      '꾸준한 데일리 사용으로 촉촉한 컨디션 유지에 도움',
    ],
  },
  {
    id: 'superlative_unverified',
    categoryLabel: '객관적 근거 없는 최상급·비교 표현',
    severity: 'warning',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:국내\s*최초|세계\s*최초|업계\s*최초|유일한|최고의\s*효과|압도적\s*1위|타사\s*(?:대비|제품보다)\s*\d+배|비교\s*불가)/gi,
    lawClause: '표시·광고의 공정화에 관한 법률 제3조 / 화장품법 시행규칙 별표 5',
    penalty: '시정명령·과징금 또는 광고업무정지 1~2개월',
    reason: '최초·유일·1위·타사 비교 표현은 공신력 있는 제3자 조사 출처·기간·기준을 상세페이지에 명시하지 않으면 위반입니다.',
    alternatives: [
      '객관적 출처(조사기관·조사기간·표본수)를 바로 아래 각주로 병기',
      '자사 기존 제품 대비 함량 증가 등 명확한 비교 기준으로 수정',
    ],
  },
  {
    id: 'clinical_no_basis',
    categoryLabel: '임상·특허 표현 시 필수 근거 표기 점검',
    severity: 'warning',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:임상\s*(?:완료|입증|검증)|인체적용시험\s*완료|특허\s*(?:원료|성분|기술)\s*(?:효과|입증)|비포\s*애프터|Before\s*[&/]\s*After|전후\s*사진)/gi,
    lawClause: '화장품 표시·광고 실증에 관한 규정 / 식품표시광고법 제9조(실증)',
    penalty: '실증자료 미제출 시 광고 중지 명령 및 행정처분',
    reason: '인체적용시험·임상·특허 문구는 시험기관·대상 인원·기간·개인차 안내가 누락되거나 원료 특허를 완제품 효능처럼 오인시키면 위반입니다.',
    alternatives: [
      '인체적용시험 결과 아래 [시험기관 / 기간 / 대상자수 / 개인차 있음] 4요소 필수 표기',
      '특허는 "원료 제조공법 특허" 등 실제 등록 범위 그대로만 표기',
    ],
  },
  {
    id: 'review_manipulation',
    categoryLabel: '소비자 체험기 부당 이용 주의',
    severity: 'warning',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:실제\s*고객\s*후기.*(?:완치|치료|빠졌|없어졌)|체험단\s*후기.*(?:효과|개선)|내돈내산\s*간증)/gi,
    lawClause: '식품표시광고법 제8조 제1항 제5호 / 화장품법 제13조',
    penalty: '소비자 기만 광고 행정처분',
    reason: '소비자 후기를 인용하더라도 질병 치료·의약품 오인 내용이 담긴 후기를 판매자가 상세페이지에 배치하면 판매자 책임으로 처벌됩니다.',
    alternatives: [
      '효능 단정이 없는 사용감(향·발림성·맛·패키지) 중심 후기만 선별 노출',
    ],
  },
];

export function auditMfdsCopy(
  text: string,
  category: MfdsCategory
): MfdsAuditResult {
  const matches: MfdsMatch[] = [];

  for (const rule of MFDS_RULES) {
    if (!rule.appliesTo.includes(category)) continue;
    rule.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.pattern.exec(text)) !== null) {
      if (!m[0]) break;
      matches.push({
        ruleId: rule.id,
        categoryLabel: rule.categoryLabel,
        severity: rule.severity,
        matchedText: m[0],
        start: m.index,
        end: m.index + m[0].length,
        lawClause: rule.lawClause,
        penalty: rule.penalty,
        reason: rule.reason,
        alternatives: rule.alternatives,
      });
    }
  }

  // Sort by position and deduplicate overlapping spans keeping critical first
  matches.sort((a, b) => a.start - b.start || (a.severity === 'critical' ? -1 : 1));
  const deduped: MfdsMatch[] = [];
  for (const item of matches) {
    const overlaps = deduped.some(
      (prev) => item.start < prev.end && item.end > prev.start
    );
    if (!overlaps) {
      deduped.push(item);
    }
  }

  const criticalCount = deduped.filter((m) => m.severity === 'critical').length;
  const warningCount = deduped.filter((m) => m.severity === 'warning').length;

  const missingDisclosures: string[] = [];
  if (
    category === 'health_food' &&
    !text.includes('질병의 예방 및 치료를 위한 의약품이 아닙니다')
  ) {
    missingDisclosures.push(
      '건강기능식품 필수 고지 누락: "본 제품은 질병의 예방 및 치료를 위한 의약품이 아닙니다" 문구를 상세페이지 하단에 명시하세요.'
    );
  }
  if (
    category === 'functional_cosmetic' &&
    !/(?:기능성\s*화장품|심사\s*필|보고\s*완료)/.test(text)
  ) {
    missingDisclosures.push(
      '기능성화장품 표기 확인: 식약처 심사 또는 보고 완료된 정확한 기능성 문구(미백·주름개선·자외선차단·탈모증상완화)만 기재하세요.'
    );
  }
  if (/(?:임상|인체적용시험)/.test(text) && !/개인차/.test(text)) {
    missingDisclosures.push(
      '인체적용시험 안내 누락: 시험기관명, 시험기간, 대상자 수, "개인차가 있을 수 있습니다" 문구 포함 여부를 확인하세요.'
    );
  }

  const penaltyPoints = criticalCount * 22 + warningCount * 9 + missingDisclosures.length * 5;
  const score = Math.max(0, Math.min(100, 100 - penaltyPoints));
  const grade: MfdsAuditResult['grade'] =
    criticalCount > 0 || score < 60 ? 'danger' : warningCount > 0 || score < 85 ? 'caution' : 'safe';

  const headline =
    grade === 'danger'
      ? `즉시 수정 필요: 행정처분 고위험 표현 ${criticalCount}건이 적발되었습니다`
      : grade === 'caution'
      ? `주의 필요: 증빙·표기 보완이 필요한 표현 ${warningCount}건이 있습니다`
      : '입력 텍스트에서 주요 식약처 금지 표현이 감지되지 않았습니다';

  const aiExpertChecklist = [
    '상세페이지·배너·숏폼 영상에 AI로 생성한 의사·약사·한의사·교수 인물이나 흰 가운·청진기 이미지가 없는지 확인',
    '"AI 가상 모델입니다" 자막을 넣더라도 전문가 추천으로 오인될 연출이면 2026년 하반기 식약처 기준 위반(화장품 1차 광고정지 2개월)',
    '원료의 일반적 논문 효능을 완제품의 효능처럼 연결하는 문맥(예: "병풀=상처치료 → 우리 크림")이 없는지 점검',
  ];

  return {
    score,
    grade,
    headline,
    criticalCount,
    warningCount,
    matches: deduped,
    missingDisclosures,
    aiExpertChecklist,
  };
}

export const MFDS_SAMPLE_TEXTS: Record<MfdsCategory, { label: string; text: string }> = {
  general_cosmetic: {
    label: '일반화장품 위험 예시 (세럼)',
    text: '피부과 전문의가 강력 추천하는 AI 의사 개발 시카 세럼! 진피층까지 흡수되어 손상 피부 복구 및 피부 재생 효과, 단 3일 만에 여드름 치료와 기미 제거, 미백 효과까지 100% 보장합니다. 부작용 전혀 없음! 임상 완료.',
  },
  general_food: {
    label: '일반식품 위험 예시 (효소·차)',
    text: '먹는 위고비 대체! 약사 추천 혈당 스파이크 차단 효소. 먹기만 해도 체지방 감소와 면역력 강화, 변비 해결, 붓기 제거까지 완벽 해결합니다. 독소 배출과 혈관 청소로 당뇨 예방에 도움을 주는 국내 최초 특허 원료 입증 제품.',
  },
  health_food: {
    label: '건강기능식품 점검 예시',
    text: '교수가 보증하는 프리미엄 프로바이오틱스. 장 건강 개선과 면역력 증진에 도움을 줄 수 있습니다. 알레르기 완화 및 아토피 개선 사례가 많으며 100% 만족 보장, 타사 대비 5배 높은 흡수율을 자랑합니다.',
  },
  functional_cosmetic: {
    label: '기능성화장품 점검 예시',
    text: '미백·주름개선 이중 기능성화장품 보고 완료. 바르는 보톡스 효과로 흉터 제거 및 99.9% 항균 효과를 제공합니다. 인체적용시험 완료, 피부 탄력 케어에 도움을 줍니다.',
  },
};
