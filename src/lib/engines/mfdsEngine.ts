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

  // === 7. 2026 강화 · AI 합성 영상/후기 · 아동/임산부 · 숙취해소 실증 · 세부 행정처분 규칙 ===
  {
    id: 'ai_fake_before_after',
    categoryLabel: '2026 신설 · AI 합성 전후 사진·가상 후기 금지',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:AI\s*(?:생성|합성|가상)\s*(?:전후|비포|후기|리뷰|모델\s*추천)|딥페이크\s*(?:후기|모델|추천)|가상\s*인간\s*(?:체험|후기))/gi,
    lawClause: '식품표시광고법 제8조 / 화장품법 제13조 (2026 AI 생성 부당광고 단속 기준)',
    penalty: '광고업무정지 2~3개월 / 영업정지 및 과징금',
    reason: 'AI로 생성·합성한 가상의 소비자 체험기나 피부·체형 전후 비교 이미지는 소비자 기만 광고로 처분됩니다.',
    alternatives: [
      '실제 제품의 제형·텍스처·사용법 촬영 컷으로 교체',
    ],
  },
  {
    id: 'child_growth_iq_mislead',
    categoryLabel: '어린이·청소년 키 성장·두뇌·성조숙증 부당광고',
    severity: 'critical',
    appliesTo: FOOD_ALL,
    pattern:
      /(?:키\s*크는\s*(?:영양제|음료|젤리|우유|약)|성장판\s*(?:자극|열리)|키\s*성장\s*(?:효과|보장|촉진)|성조숙증\s*(?:예방|억제|치료)|아이\s*(?:IQ|지능|집중력|기억력)\s*(?:향상|올라|높)|총명탕|수험생\s*뇌\s*활성)/gi,
    lawClause: '식품표시광고법 제8조 제1항 (어린이 대상 허위·과대광고 집중 단속)',
    penalty: '영업정지 15일~1개월 및 형사고발',
    reason: '식약처에서 개별인정형 기능성을 공식 인정받은 건강기능식품 외에 키 성장·성조숙증 예방·IQ 향상을 표방하면 중대 위반입니다.',
    alternatives: [
      '성장기 어린이를 위한 균형 잡힌 영양 간식(칼슘·비타민D 함유 사실만 기재)',
    ],
  },
  {
    id: 'pregnant_infant_safety_exaggeration',
    categoryLabel: '임산부·영유아 100% 무해·모유 동일 단정 금지',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:임산부\s*(?:100%\s*안전|부작용\s*제로|무해)|신생아\s*(?:먹어도\s*안전|100%\s*무자극)|모유(?:와|랑)\s*(?:똑같|동일|성분\s*일치)|튼살\s*(?:치료|완전\s*제거|없애))/gi,
    lawClause: '화장품법 제13조 / 식품표시광고법 제8조 / 축산물·영유아식 표시기준',
    penalty: '광고업무정지 2개월 / 영업정지',
    reason: '임산부·신생아 대상 절대적 무해 단정, 모유 동일 표방, 화장품의 튼살 치료 표현은 금지됩니다.',
    alternatives: [
      '민감성 피부 저자극 테스트 완료(시험기관·기간 명시)',
      '건조한 피부에 깊은 보습감을 주는 임산부 바디 오일/크림',
    ],
  },
  {
    id: 'hangover_unverified_2025',
    categoryLabel: '숙취해소 인체적용시험 실증 의무 위반 점검 (2025~2026 시행)',
    severity: 'critical',
    appliesTo: ['general_food'],
    pattern:
      /(?:숙취\s*해소|술\s*깨는|음주\s*전후\s*숙취|숙취\s*제거|알코올\s*분해\s*촉진)/gi,
    lawClause: '식품표시광고법 제9조 및 식약처 숙취해소 표시·광고 실증 지침(2025.1.1 전면 시행)',
    penalty: '실증자료 미보유 시 품목제조정지·영업정지 및 광고 중지',
    reason: '2025년부터 일반식품에 "숙취해소" 표현을 쓰려면 인체적용시험 등 과학적 실증자료가 반드시 구비되어 있어야 합니다.',
    alternatives: [
      '인체적용시험 실증자료 보유 시에만 기재(미보유 시 "음주 전후 가볍게 마시는 헛개·꿀 음료" 등으로 수정)',
    ],
  },
  {
    id: 'sleep_melatonin_food_ban',
    categoryLabel: '일반식품 수면·숙면·불면 개선 표방 금지',
    severity: 'critical',
    appliesTo: ['general_food'],
    pattern:
      /(?:꿀잠\s*보장|숙면\s*(?:효과|유도|개선)|수면의\s*질\s*개선|불면\s*(?:해소|개선|극복)|잠\s*잘\s*오는\s*(?:차|음료|젤리|영양제)|식물성\s*멜라토닌\s*수면)/gi,
    lawClause: '식품표시광고법 제8조 제1항 제1~2호',
    penalty: '영업정지 15일~1개월 및 판매 차단',
    reason: '수면의 질 개선은 건강기능식품 인정 기능성이며, 일반식품(타트체리·식물성 멜라토닌 함유 가공식품 포함)에 숙면·불면 해소 표방은 금지됩니다.',
    alternatives: [
      '잠들기 전 편안하게 즐기는 무카페인 허브티/타트체리 음료',
    ],
  },
  {
    id: 'cosmetic_injection_exosome_trap',
    categoryLabel: '화장품 주사·리쥬란·엑소좀·스피큘 의약품/시술 오인',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:바르는\s*(?:리쥬란|주사|연고|필러|스킨부스터)|주사\s*대신|피부과\s*시술\s*(?:효과|대체)|엑소좀\s*(?:세포\s*재생|피부\s*치료)|마이크로니들\s*진피\s*침투|스피큘\s*(?:진피|세포\s*복구))/gi,
    lawClause: '화장품법 제13조 제1항 제1호 (의약품·의료기기 오인)',
    penalty: '광고업무정지 2~3개월',
    reason: '화장품을 주사 시술(리쥬란·필러·스킨부스터)이나 의료기기와 동등하게 묘사하거나 진피 침투·세포 치료를 표방하면 적발됩니다.',
    alternatives: [
      '매끈한 피부결 정돈과 광채 보습에 도움을 주는 집중 앰플',
    ],
  },
  {
    id: 'cosmetic_pore_scar_permanent',
    categoryLabel: '화장품 모공 영구 축소·흉터 제거·기미 완치 금지',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:모공\s*(?:영구\s*축소|완전\s*제거|지우개|없애)|여드름\s*흉터\s*(?:제거|복원|없애)|패인\s*흉터\s*채움|기미\s*(?:완전\s*제거|뿌리\s*제거|박멸)|점\s*제거|사마귀\s*제거)/gi,
    lawClause: '화장품법 제13조 제1항 제1호 및 표시·광고 가이드라인',
    penalty: '광고업무정지 2개월',
    reason: '모공 크기의 영구적 축소나 흉터·점·기미의 완전 제거는 화장품 효능 범위를 벗어난 의학적 표현입니다.',
    alternatives: [
      '일시적 모공 수렴 및 피부결 정돈에 도움 (인체적용시험 근거 시)',
      '잡티가 도드라져 보이는 피부톤을 맑고 균일하게 케어',
    ],
  },
  {
    id: 'cosmetic_hormone_fat_burn',
    categoryLabel: '화장품 체지방 분해·셀룰라이트 제거·가슴 확대 금지',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:셀룰라이트\s*(?:분해|제거|파괴)|지방\s*(?:분해|연소|제거)\s*크림|바르는\s*다이어트|가슴\s*(?:확대|커지|볼륨\s*성장)|부종\s*제거\s*크림)/gi,
    lawClause: '화장품법 제13조 제1항 제1호 (신체 구조·기능 변형 오인)',
    penalty: '광고업무정지 3개월',
    reason: '화장품으로 지방 분해·셀룰라이트 제거·가슴 확대를 표방하는 것은 대표적인 허위·의약품 오인 위반입니다.',
    alternatives: [
      '바디 피부에 탄력감과 매끄러운 보습감을 선사하는 마사지 크림',
    ],
  },
  {
    id: 'cosmetic_eyelash_growth',
    categoryLabel: '속눈썹 영양제 발모·길이 영구 성장 금지',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:속눈썹\s*(?:발모|자라나|길이\s*성장|증모|생성)|눈썹\s*(?:발모|생성))/gi,
    lawClause: '화장품법 제13조 제1항 제1호',
    penalty: '광고업무정지 2~3개월',
    reason: '속눈썹 영양제는 화장품이므로 모발 성장·발모 표현은 불가하며, 보습·영양 공급을 통한 탄력·윤기 케어만 허용됩니다.',
    alternatives: [
      '약해진 속눈썹에 영양과 보습을 공급해 건강하고 탄력 있게 관리',
    ],
  },
  {
    id: 'cosmetic_free_from_disparagement',
    categoryLabel: '화장품 무첨가 공포 마케팅·타 성분 비방 주의',
    severity: 'warning',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:파라벤\s*(?:유해|발암|독성)|유해\s*화학성분\s*완전\s*배제|독성\s*방부제\s*무첨가|화해\s*주의성분\s*0개\s*안전)/gi,
    lawClause: '화장품법 제13조 제1항 제4호 및 표시·광고 가이드라인(배타적·비방 표현)',
    penalty: '광고업무정지 1~2개월 / 시정명령',
    reason: '식약처에서 안전 기준 내 사용을 허용한 성분(파라벤 등)을 "유해·독성·발암"으로 단정해 타 제품을 비방하거나 공포를 조장하는 무첨가 광고는 위반 소지가 큽니다.',
    alternatives: [
      '불필요한 성분을 덜어낸 심플 처방 / 전성분 공개',
    ],
  },
  {
    id: 'cosmetic_organic_vegan_unverified',
    categoryLabel: '천연·유기농 화장품 인증 미취득 표방 금지',
    severity: 'warning',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:100%\s*(?:천연|유기농|오가닉)\s*화장품|식약처\s*인증\s*유기농|친환경\s*무독성\s*화장품)/gi,
    lawClause: '화장품법 제13조 제1항 제3호 (천연·유기농 화장품 오인)',
    penalty: '광고업무정지 2개월',
    reason: '식약처 기준 또는 공인 인증기관(COSMOS/ECOCERT 등) 기준을 충족하지 않고 "천연·유기농 화장품"으로 표방하면 위반입니다.',
    alternatives: [
      '공인 인증 획득 시 인증기관명·범위 병기, 미인증 시 "식물 유래 원료 함유"로 사실 기재',
    ],
  },
  {
    id: 'food_unapproved_health_claim_organs',
    categoryLabel: '일반식품 장기별(간·눈·관절·갱년기·전립선) 효능 표방 금지',
    severity: 'critical',
    appliesTo: ['general_food'],
    pattern:
      /(?:간\s*(?:해독|기능\s*개선|피로\s*회복)|지방간\s*개선|시력\s*(?:회복|개선)|황반변성|관절\s*(?:통증|연골\s*재생)|갱년기\s*(?:증상\s*완화|극복)|전립선\s*(?:비대|건강\s*개선)|정력\s*(?:강화|증진)|탈모\s*(?:예방|개선)\s*(?:식품|환|차))/gi,
    lawClause: '식품표시광고법 제8조 제1항 제1~2호',
    penalty: '1차 영업정지 15일~1개월 및 고발',
    reason: '일반식품(환·즙·분말·차·젤리 등)에 간·눈·관절·갱년기·전립선·탈모 개선 효능을 기재하면 부당광고에 해당합니다.',
    alternatives: [
      '전통 원료(밀크씨슬·결명자·석류 등)의 원산지·배합비율·섭취방법 사실 정보만 안내',
    ],
  },
  {
    id: 'food_raw_material_efficacy_trick',
    categoryLabel: '원재료 효능을 완제품 효능처럼 오인시키는 표현 주의',
    severity: 'warning',
    appliesTo: ['general_food'],
    pattern:
      /(?:원료적\s*특성.*(?:항암|당뇨|혈압|치매|항염|체지방\s*감소)|본\s*설명은\s*원재료에\s*한함.*(?:치료|예방|개선))/gi,
    lawClause: '식품표시광고법 제8조 (원재료 효능 인용 면책 불인정 판례)',
    penalty: '영업정지 및 행정처분',
    reason: '"원료적 특성에 한함"이라는 작은 면책 문구를 달더라도 질병 치료·체지방 감소 등 금지 효능을 상세페이지에 적으면 위법입니다.',
    alternatives: [
      '질병·기능성 효능 설명을 삭제하고 원재료 영양성분표 수치만 기재',
    ],
  },
  {
    id: 'health_food_pre_review_missing',
    categoryLabel: '건강기능식품 자율심의 미필·심의 내용 변조 주의',
    severity: 'warning',
    appliesTo: ['health_food'],
    pattern:
      /(?:의약품\s*수준|약보다\s*좋은|병원\s*안\s*가도|완치\s*후기|처방약\s*대신|질병\s*치료\s*기능성)/gi,
    lawClause: '건강기능식품에 관한 법률 제16조(표시·광고 심의) 및 식품표시광고법 제8조',
    penalty: '시정명령·영업정지 및 과징금',
    reason: '건강기능식품이라도 한국건강기능식품협회 자율심의를 통과한 인정 기능성 범위만 광고할 수 있으며 의약품 오인 표현은 금지됩니다.',
    alternatives: [
      '심의필 번호 및 식약처 인정 기능성 문구 원문 그대로 사용',
    ],
  },
  {
    id: 'functional_cosmetic_overclaim',
    categoryLabel: '기능성화장품 인정 범위 초과 과장 표현',
    severity: 'critical',
    appliesTo: ['functional_cosmetic'],
    pattern:
      /(?:주름\s*(?:완전\s*제거|100%\s*없애)|기미\s*완치|탈모\s*(?:완치|발모\s*촉진|새\s*머리카락\s*생성)|여드름\s*(?:완치|치료\s*기능성)|아토피\s*치료\s*기능성)/gi,
    lawClause: '화장품법 제13조 제1항 제1~2호',
    penalty: '광고업무정지 2~3개월',
    reason: '기능성화장품 보고를 마쳤더라도 "완화에 도움" 수준을 넘어 완치·제거·발모·치료 표현을 쓰면 의약품 오인으로 처분됩니다.',
    alternatives: [
      '피부의 미백에 도움을 줍니다 / 피부의 주름개선에 도움을 줍니다',
      '탈모 증상의 완화에 도움을 주는 기능성 화장품',
    ],
  },
  {
    id: 'cosmetic_steroid_atopy_child',
    categoryLabel: '아기·어린이 화장품 아토피·태열·기저귀 발진 치료 금지',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:아기\s*아토피\s*(?:치료|완화|개선)|태열\s*(?:치료|제거|완치)|기저귀\s*발진\s*(?:치료|완치|연고)|신생아\s*습진\s*치료|침독\s*(?:치료|연고))/gi,
    lawClause: '화장품법 제13조 제1항 제1호 (영유아 화장품 집중 단속 항목)',
    penalty: '광고업무정지 3개월',
    reason: '영유아 로션·크림에 태열·기저귀 발진·침독·아토피 치료 또는 "연고" 표현을 쓰면 의약품 오인으로 즉시 적발됩니다.',
    alternatives: [
      '연약하고 건조해지기 쉬운 아기 피부를 촉촉하게 진정·보습 케어',
    ],
  },
  {
    id: 'food_detox_cleanse_diet',
    categoryLabel: '일반식품 단기 감량·클렌즈·부기 제거 과장 광고',
    severity: 'critical',
    appliesTo: ['general_food'],
    pattern:
      /(?:\d+kg\s*(?:감량|빠졌|순삭)|일주일\s*다이어트\s*성공|클렌즈\s*주스\s*해독|뱃살\s*(?:쏙|제거|분해)|군살\s*제거|림프\s*순환\s*배출)/gi,
    lawClause: '식품표시광고법 제8조 제1항 제4호 (거짓·과장·기만 광고)',
    penalty: '영업정지 15일~1개월',
    reason: '일반 음료·효소·차 제품으로 특정 체중 감량(kg)이나 뱃살 분해·해독을 약속하는 것은 금지됩니다.',
    alternatives: [
      '가벼운 칼로리로 식단 관리 중 부담 없이 즐기는 음료',
    ],
  },
  {
    id: 'cosmetic_antibiotic_virus',
    categoryLabel: '항바이러스·항진균·모낭충 박멸 (의약품 오인)',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:항바이러스|바이러스\s*(?:차단|사멸|제거)|항진균|곰팡이균\s*치료|모낭충\s*(?:박멸|사멸|제거)|여드름균\s*99\.9%\s*사멸)/gi,
    lawClause: '화장품법 제13조 / 약사법 위반 소지',
    penalty: '광고업무정지 3개월 및 고발',
    reason: '항바이러스·항진균·모낭충 사멸은 화장품·식품이 아닌 의약품 또는 살생물제 영역의 표현입니다.',
    alternatives: [
      '피부 표면의 과잉 피지와 노폐물을 깔끔하게 세정',
    ],
  },
  {
    id: 'food_immunity_cancer_stroke',
    categoryLabel: '심혈관·뇌졸중·치매·면역질환 예방 표방 금지',
    severity: 'critical',
    appliesTo: FOOD_ALL,
    pattern:
      /(?:뇌졸중\s*예방|심근경색\s*예방|고지혈증\s*(?:개선|치료)|콜레스테롤\s*약\s*대체|자가면역질환|항산화\s*항암)/gi,
    lawClause: '식품표시광고법 제8조 제1항 제1호',
    penalty: '영업정지 1개월 및 형사고발',
    reason: '중증 심혈관·뇌질환·고지혈증 치료/예방 표방은 건기식을 포함해 모든 식품에서 절대 금지됩니다.',
    alternatives: [
      '건강기능식품의 경우 식약처 인정 문구("혈중 중성지질·혈행 개선에 도움을 줄 수 있음") 범위만 사용',
    ],
  },
  {
    id: 'cosmetic_instant_surgical_lift',
    categoryLabel: '화장품 즉각 성형·윤곽 축소·코 높아짐 과장 금지',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:성형\s*효과|안면\s*윤곽\s*축소|얼굴\s*작아지는\s*크림|이중턱\s*지방\s*제거|코\s*높아지는|실리프팅\s*대체)/gi,
    lawClause: '화장품법 제13조 제1항 제1호 및 제4호',
    penalty: '광고업무정지 2개월',
    reason: '화장품으로 성형·골격 변화·이중턱 지방 제거·실리프팅 대체를 표방하는 것은 허위·과대광고입니다.',
    alternatives: [
      '피부 탄력 보습 및 메이크업 음영 연출로 또렷해 보이는 인상 케어',
    ],
  },
  {
    id: 'foreign_official_fake_endorsement',
    categoryLabel: '해외 기관·FDA·식약처 승인 사칭 금지',
    severity: 'critical',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:식약처\s*(?:인증|승인)\s*(?:일반식품|일반화장품)|FDA\s*(?:승인|인증)\s*화장품|미국\s*FDA\s*효능\s*인증|정부\s*보증\s*효과)/gi,
    lawClause: '식품표시광고법 제8조 / 화장품법 제13조 / 표시광고공정화법 제3조',
    penalty: '광고업무정지 2개월 / 과태료',
    reason: '미국 FDA와 식약처는 일반화장품·일반식품의 효능을 "승인(Approve)"하지 않습니다. 시설 등록·수입 신고를 승인·인증으로 과장하면 위법입니다.',
    alternatives: [
      '사실 범위 내 "화장품 제조판매업 등록 완료" 또는 "MoCRA 시설 등록 완료" 등 정확히 기재',
    ],
  },
  {
    id: 'intimate_cleanser_medical_claim',
    categoryLabel: '여성청결제 질염 치료·질내 삽입 오인 금지',
    severity: 'critical',
    appliesTo: COSMETIC_ALL,
    pattern:
      /(?:질염\s*(?:치료|예방|완화|개선)|칸디다\s*치료|질내\s*세정|질\s*수축\s*효과|냉대하\s*치료)/gi,
    lawClause: '화장품법 제13조 제1항 제1호 (외음부 세정제 가이드라인)',
    penalty: '광고업무정지 3개월',
    reason: '화장품 여성청결제는 외음부 세정 전용이며, 질염 치료·질내 세정(의료기기/의약품)·질 수축 표현은 엄격히 금지됩니다.',
    alternatives: [
      '약산성 pH 밸런스로 외음부를 순하고 산뜻하게 세정하는 데일리 청결제',
    ],
  },
  {
    id: 'oral_tooth_whitening_gum_cure',
    categoryLabel: '치약·구강제품(의약외품) 치주염 치료·충치 재생 금지',
    severity: 'warning',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:충치\s*(?:치료|재생)|치주염\s*완치|잇몸\s*재생|시린이\s*완전\s*치료|치과\s*스케일링\s*대체)/gi,
    lawClause: '약사법 제68조 (의약외품 과대광고 금지)',
    penalty: '행정처분 및 광고 중지',
    reason: '의약외품 치약·가글이라도 허가된 효능(충치 예방·치태 제거 등)을 넘어 충치 치료·잇몸 재생·치과 시술 대체를 표방하면 위법입니다.',
    alternatives: [
      '올바른 칫솔질을 통해 프라그(치태) 제거 및 구취 제거에 도움',
    ],
  },
  {
    id: 'unverified_patent_award_mislead',
    categoryLabel: '수상·인증 마크 출처 누락 또는 무관 인증 오용',
    severity: 'warning',
    appliesTo: ALL_CATEGORIES,
    pattern:
      /(?:국가\s*공인\s*효능|대통령상\s*효과\s*입증|노벨상\s*원료\s*치료|전\s*세계\s*1위\s*인증)/gi,
    lawClause: '표시·광고의 공정화에 관한 법률 제3조',
    penalty: '시정명령 및 과징금',
    reason: '수상·특허·노벨상 언급 시 원료/이론과의 실제 관련성, 수상 연도·기관을 명시하지 않고 완제품 효능 보증처럼 쓰면 기만 광고입니다.',
    alternatives: [
      '실제 수상 내역(주관기관·연도·수상 부문)만 객관적으로 표기',
    ],
  },
  {
    id: 'food_allergy_caffeine_warning_check',
    categoryLabel: '고카페인·알레르기 유발 원료 주의 문구 누락 점검',
    severity: 'warning',
    appliesTo: FOOD_ALL,
    pattern:
      /(?:초강력\s*카페인|잠\s*안\s*오는\s*에너지|어린이\s*카페인\s*음료|알레르기\s*걱정\s*0%)/gi,
    lawClause: '식품 등의 표시기준 (고카페인·알레르기 유발물질 의무 표시)',
    penalty: '시정명령 및 과태료',
    reason: '고카페인 식품은 어린이·임산부 섭취 주의 문구와 총 카페인 함량 표시가 필수이며, "알레르기 걱정 0%" 단정은 금지됩니다.',
    alternatives: [
      '고카페인 주의 문구 및 19종 알레르기 유발물질 혼입 가능성 표기 준수',
    ],
  },
  {
    id: 'cosmetic_sunscreen_waterproof_exaggeration',
    categoryLabel: '자외선차단제 24시간 완벽 차단·물놀이 무제한 방수 과장',
    severity: 'warning',
    appliesTo: ['functional_cosmetic'],
    pattern:
      /(?:자외선\s*100%\s*완벽\s*차단|24시간\s*덧바를\s*필요\s*없|완벽\s*방수\s*선크림|선블록\s*100%)/gi,
    lawClause: '화장품법 제13조 및 자외선차단 기능성 표시·광고 가이드라인',
    penalty: '광고업무정지 1~2개월',
    reason: '100% 완벽 자외선 차단이나 덧바를 필요 없다는 단정은 허위·과장이며, 내수성 표기는 인체적용시험 기준 충족 시에만 가능합니다.',
    alternatives: [
      'SPF50+ PA++++ 자외선 차단 기능성(야외 활동 시 수시로 덧발라 주세요)',
    ],
  },
  {
    id: 'pet_human_grade_medical_confusion',
    categoryLabel: '생활·식품 교차 과장 (의약품 성분 암시·불법 해외직구 성분)',
    severity: 'critical',
    appliesTo: FOOD_ALL,
    pattern:
      /(?:시부트라민|센노사이드|실데나필|타다라필|에페드린|스테로이드\s*성분|마약\s*성분\s*대체)/gi,
    lawClause: '식품위생법 제6조 / 수입식품안전관리특별법 (위해식품 반입 금지)',
    penalty: '통관 전량 폐기·영업등록 취소 및 형사처벌',
    reason: '국내 반입 차단 의약품 성분(시부트라민·실데나필·센노사이드 등)이 언급되거나 함유된 해외직구 식품은 중대한 형사처벌 대상입니다.',
    alternatives: [
      '식약처 식품안전나라 "해외직구 위해식품 목록" 사전 조회 필수',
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
