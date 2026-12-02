import { COSMETIC_INGREDIENTS_DB, IngredientRecord } from '../data/cosmeticIngredients';

export interface MappedIngredient {
  rawInput: string;
  matched: boolean;
  record?: IngredientRecord;
}

export interface FdaClaimIssue {
  id: string;
  matchedText: string;
  severity: 'critical' | 'warning';
  category: string;
  rule: string;
  safeAlternative: string;
}

export interface FdaLabelChecklistInput {
  hasNetWeightDual: boolean;
  hasUsResponsiblePerson: boolean;
  hasCountryOfOrigin: boolean;
  hasEnglishIngredients: boolean;
  isSunscreenOrAcneProduct: boolean;
}

export interface FdaAuditResult {
  mappedIngredients: MappedIngredient[];
  matchedCount: number;
  unmatchedCount: number;
  euAllergens: IngredientRecord[];
  otcActives: IngredientRecord[];
  specialNotes: IngredientRecord[];
  inciString: string;
  claimIssues: FdaClaimIssue[];
  labelChecks: { label: string; passed: boolean; detail: string }[];
  readinessScore: number;
  headline: string;
}

interface DrugClaimRule {
  id: string;
  category: string;
  severity: 'critical' | 'warning';
  pattern: RegExp;
  rule: string;
  safeAlternative: string;
}

export const FDA_DRUG_CLAIM_RULES: DrugClaimRule[] = [
  {
    id: 'fda_anti_aging',
    category: 'FDA Drug Claim (생리적 노화 방지 오인)',
    severity: 'critical',
    pattern: /\b(?:anti[\s-]?aging|reverses?\s+aging|stops?\s+aging|eliminates?\s+wrinkles?|wrinkle\s+removal|removes?\s+wrinkles?)\b/gi,
    rule: 'FD&C Act Sec. 201(g): 인체 구조·기능 변화(노화 중단/주름 제거)를 표방하면 미승인 신약(Unapproved New Drug) 경고장(Warning Letter) 대상',
    safeAlternative: 'Helps improve the appearance of fine lines and wrinkles / Promotes youthful-looking skin',
  },
  {
    id: 'fda_whitening',
    category: 'FDA Drug Claim (멜라닌 억제·피부 표백 오인)',
    severity: 'critical',
    pattern: /\b(?:whitening|skin\s+lightening|bleaching|fades?\s+melasma|removes?\s+dark\s+spots?|inhibits?\s+melanin)\b/gi,
    rule: '한국의 "미백(Whitening)" 직역은 미국 FDA에서 피부 표백 의약품(Drug) 클레임으로 적발되는 최다 실수 1위',
    safeAlternative: 'Brightening / Helps even the appearance of skin tone / Promotes radiant-looking skin',
  },
  {
    id: 'fda_acne_disease',
    category: 'FDA OTC Drug Claim (여드름·피부질환 치료)',
    severity: 'critical',
    pattern: /\b(?:acne\s+treatment|treats?\s+acne|clears?\s+acne|cures?\s+acne|eczema|psoriasis|rosacea|dermatitis|atopic)\b/gi,
    rule: '여드름·습진·아토피 치료 표현은 FDA OTC Drug Monograph(Drug Facts 라벨+NDC 등록) 없이 일반 화장품에 기재 불가',
    safeAlternative: 'Formulated for blemish-prone skin / Soothes the look of redness and dryness',
  },
  {
    id: 'fda_heal_repair',
    category: 'FDA Drug Claim (치유·재생·세포 복구)',
    severity: 'critical',
    pattern: /\b(?:heals?|cures?|treats?|cell\s+regeneration|regenerates?\s+skin|repairs?\s+damaged\s+skin|repairs?\s+dna|stimulates?\s+collagen|boosts?\s+collagen\s+production|anti[\s-]?inflammatory|reduces?\s+inflammation)\b/gi,
    rule: '세포 재생·콜라겐 생성 촉진·항염·치유는 인체 생리작용 변경(Drug Claim)에 해당하여 FDA 세관 억류·아마존 삭제 사유',
    safeAlternative: 'Helps nourish and condition dry skin / Supports a healthy-looking skin barrier',
  },
  {
    id: 'fda_spf_sunscreen',
    category: 'FDA OTC Sunscreen 필수 등록 감지',
    severity: 'critical',
    pattern: /\b(?:spf\s*\d+|pa\+{1,4}|sunscreen|sunblock|uv\s+protection|protects?\s+against\s+uv)\b/gi,
    rule: '미국에서 자외선차단(SPF/UV)은 화장품이 아니라 FDA OTC 의약품(Drug Facts 라벨, 시설 FEI, 제품 NDC 등록 및 미국 승인 UV 필터만 허용)',
    safeAlternative: 'OTC 정식 등록 진행(Drug Facts 적용) 또는 SPF/UV 문구 완전 제거 후 일반 모이스처라이저로 포지셔닝',
  },
  {
    id: 'fda_approved_ban',
    category: 'FDA 승인 사칭 금지 (21 CFR)',
    severity: 'critical',
    pattern: /\b(?:fda\s+approved|fda\s+certified|fda\s+cleared)\b/gi,
    rule: 'FDA는 일반 화장품을 "승인(Approve)"하지 않습니다. 시설 등록·리스팅 완료를 FDA Approved로 표기하면 즉시 불법 표기(Misbranding)',
    safeAlternative: '문구 삭제 (필요 시 MoCRA Registered Facility 등 사실 범위 내 내부 증빙만 활용)',
  },
  {
    id: 'fda_antibacterial',
    category: 'FDA OTC Antiseptic (항균·살균)',
    severity: 'warning',
    pattern: /\b(?:antibacterial|antimicrobial|kills?\s+(?:\d+\.?\d*%?\s+)?bacteria|sanitizes?|disinfects?)\b/gi,
    rule: '항균·살균 표방은 FDA OTC Antiseptic Drug 영역으로 분류될 수 있습니다.',
    safeAlternative: 'Gently cleanses and refreshes skin',
  },
  {
    id: 'fda_hair_growth',
    category: 'FDA Drug Claim (발모·탈모 방지)',
    severity: 'critical',
    pattern: /\b(?:hair\s+growth|regrows?\s+hair|prevents?\s+hair\s+loss|anti[\s-]?hair\s+loss|stops?\s+hair\s+loss)\b/gi,
    rule: '한국 탈모증상완화 기능성 샴푸 표현을 영문 직역하면 미국 FDA에서는 미승인 의약품(Minoxidil 등 외 금지)으로 적발됩니다.',
    safeAlternative: 'Helps promote fuller-looking, thicker-looking hair / Cleanses and revitalizes scalp',
  },
  {
    id: 'fda_cell_turnover_stem_exosome',
    category: 'FDA Drug Claim (세포 재생·줄기세포·엑소좀 생리작용)',
    severity: 'critical',
    pattern: /\b(?:increases?\s+cell\s+turnover|accelerates?\s+cell\s+renewal|stem\s+cell\s+(?:therapy|regeneration)|exosome\s+(?:therapy|regeneration)|penetrates?\s+(?:deep\s+into\s+)?the\s+dermis)\b/gi,
    rule: '진피 침투·세포 회전율 가속·줄기세포/엑소좀 치료 표방은 FDA 경고장 최다 적발 Drug Claim입니다.',
    safeAlternative: 'Gently exfoliates surface dullness / Leaves skin feeling smoother and refreshed',
  },
  {
    id: 'fda_botox_filler_injection',
    category: 'FDA Drug Claim (보톡스·필러·시술 대체 표방)',
    severity: 'critical',
    pattern: /\b(?:botox[\s-]?like|botox\s+in\s+a\s+bottle|needle[\s-]?free\s+filler|replaces?\s+injections?|clinical\s+procedure\s+alternative)\b/gi,
    rule: '보톡스·필러 시술을 대체한다고 묘사하면 인체 근육·구조 변경 의약품(Drug) 클레임으로 간주됩니다.',
    safeAlternative: 'Helps visibly smooth the appearance of expression lines / Plumping moisture finish',
  },
  {
    id: 'fda_scar_stretch_mark',
    category: 'FDA Drug Claim (흉터·튼살 제거)',
    severity: 'critical',
    pattern: /\b(?:removes?\s+scars?|scar\s+(?:removal|healing|treatment)|eliminates?\s+stretch\s+marks?|prevents?\s+stretch\s+marks?|erases?\s+stretch\s+marks?)\b/gi,
    rule: '흉터 치유 및 튼살 예방·제거는 FDA에서 의약품 효능(Structure/Function Claim)으로 규제합니다.',
    safeAlternative: 'Helps soften and moisturize uneven-looking skin / Improves the look of skin texture',
  },
  {
    id: 'fda_cellulite_fat_slimming',
    category: 'FDA Drug Claim (셀룰라이트 제거·지방 분해)',
    severity: 'critical',
    pattern: /\b(?:eliminates?\s+cellulite|removes?\s+cellulite|burns?\s+fat|dissolves?\s+fat|fat\s+reduction|slimming\s+effect)\b/gi,
    rule: '화장품으로 지방 연소·셀룰라이트 제거를 표방하면 FD&C Act 위반 미승인 의약품으로 판정됩니다.',
    safeAlternative: 'Helps skin look firmer, smoother, and more toned',
  },
  {
    id: 'fda_lash_brow_growth',
    category: 'FDA Drug Claim (속눈썹·눈썹 성장 촉진)',
    severity: 'critical',
    pattern: /\b(?:eyelash\s+growth|grows?\s+longer\s+lashes|stimulates?\s+lash\s+growth|brow\s+regrowth)\b/gi,
    rule: '속눈썹 성장 표방(프로스타글란딘 유사체 포함 여부 포함)은 FDA 경고장 집중 단속 영역입니다.',
    safeAlternative: 'Conditions and nourishes lashes for a fuller-looking, healthier-looking appearance',
  },
  {
    id: 'fda_baby_infant_medicinal',
    category: 'FDA Drug Claim (영유아 기저귀 발진·태열·습진 치료)',
    severity: 'critical',
    pattern: /\b(?:treats?\s+diaper\s+rash|cures?\s+diaper\s+rash|heals?\s+baby\s+eczema|medicated\s+baby\s+relief|soothes?\s+infant\s+dermatitis)\b/gi,
    rule: '기저귀 발진 치료(Skin Protectant OTC Monograph 필수)나 영유아 습진 치료는 일반 화장품에 표기 불가합니다.',
    safeAlternative: 'Gentle daily moisturizer formulated for delicate baby skin',
  },
  {
    id: 'fda_intimate_vaginal_cure',
    category: 'FDA Drug Claim (질염·외음부 질환 치료)',
    severity: 'critical',
    pattern: /\b(?:treats?\s+yeast\s+infection|cures?\s+bacterial\s+vaginosis|prevents?\s+uti|vaginal\s+tightening|heals?\s+intimate\s+infection)\b/gi,
    rule: '여성청결제에 질염·감염 치료나 수축 효과를 표기하면 FDA 미승인 의약품·의료기기로 즉시 차단됩니다.',
    safeAlternative: 'pH-balanced gentle external daily wash for freshness and comfort',
  },
  {
    id: 'fda_cbd_hemp_pain_anxiety',
    category: 'FDA Drug Claim (통증 완화·관절염·불안 해소·CBD 의약 표방)',
    severity: 'critical',
    pattern: /\b(?:pain\s+relief|relieves?\s+arthritis|reduces?\s+joint\s+pain|relieves?\s+anxiety|treats?\s+insomnia|muscle\s+pain\s+cure)\b/gi,
    rule: '통증 완화·관절염·불면 해소 표방은 FDA OTC 진통제(External Analgesic) 또는 미승인 신약 영역입니다.',
    safeAlternative: 'Refreshing massage gel that leaves skin feeling cool and relaxed',
  },
  {
    id: 'fda_fungal_viral_warts',
    category: 'FDA Drug Claim (무좀·항진균·항바이러스·사마귀 제거)',
    severity: 'critical',
    pattern: /\b(?:antifungal|treats?\s+athlete'?s\s+foot|antiviral|removes?\s+warts?|kills?\s+fungus|nail\s+fungus\s+treatment)\b/gi,
    rule: '무좀·항진균·사마귀 제거는 FDA OTC Antifungal/Wart Remover Monograph 승인 없이 화장품 기재 불가합니다.',
    safeAlternative: 'Cleanses, softens, and deodorizes dry feet and nails',
  },
  {
    id: 'fda_circulation_detox_lymph',
    category: 'FDA Drug Claim (혈액순환 개선·림프 해독·독소 배출)',
    severity: 'warning',
    pattern: /\b(?:improves?\s+blood\s+circulation|boosts?\s+microcirculation|detoxifies?\s+skin|flushes?\s+toxins?|lymphatic\s+drainage\s+treatment)\b/gi,
    rule: '혈액순환 촉진·체내 독소 배출은 인체 생리적 기능 변화(Drug Claim)로 지적받을 위험이 높습니다.',
    safeAlternative: 'Leaves tired-looking skin feeling invigorated and refreshed',
  },
];

function normalizeName(raw: string): string {
  return raw
    .trim()
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

const LOOKUP_MAP = new Map<string, IngredientRecord>();
for (const rec of COSMETIC_INGREDIENTS_DB) {
  LOOKUP_MAP.set(normalizeName(rec.ko), rec);
  LOOKUP_MAP.set(normalizeName(rec.inci), rec);
  if (rec.aliases) {
    for (const alias of rec.aliases) {
      LOOKUP_MAP.set(normalizeName(alias), rec);
    }
  }
}

export function auditFdaExport(
  rawIngredientsText: string,
  labelCopyText: string,
  checklist: FdaLabelChecklistInput
): FdaAuditResult {
  // Protect numeric commas inside chemical names such as "1,2-헥산다이올" or "1,3-부틸렌글라이콜"
  const protectedText = rawIngredientsText.replace(/(\d),(\d)/g, '$1__NUMCOMMA__$2');
  const tokens = protectedText
    .split(/[,\n;/·]+/)
    .map((s) => s.replace(/__NUMCOMMA__/g, ',').trim())
    .filter((s) => s.length > 0);

  const mappedIngredients: MappedIngredient[] = tokens.map((raw) => {
    const key = normalizeName(raw);
    const exact = LOOKUP_MAP.get(key);
    if (exact) {
      return { rawInput: raw, matched: true, record: exact };
    }
    return { rawInput: raw, matched: false };
  });

  const matchedCount = mappedIngredients.filter((m) => m.matched).length;
  const unmatchedCount = mappedIngredients.length - matchedCount;

  const uniqueRecords = Array.from(
    new Map(
      mappedIngredients
        .filter((m): m is MappedIngredient & { record: IngredientRecord } => Boolean(m.record))
        .map((m) => [m.record.inci, m.record])
    ).values()
  );

  const euAllergens = uniqueRecords.filter((r) => r.euAllergen);
  const otcActives = uniqueRecords.filter((r) => r.fdaOtcActive);
  const specialNotes = uniqueRecords.filter((r) => Boolean(r.fdaNote));

  const inciString = mappedIngredients
    .map((m) => (m.record ? m.record.inci : `[수동확인: ${m.rawInput}]`))
    .join(', ');

  const claimIssues: FdaClaimIssue[] = [];
  for (const rule of FDA_DRUG_CLAIM_RULES) {
    rule.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.pattern.exec(labelCopyText)) !== null) {
      if (!m[0]) break;
      claimIssues.push({
        id: `${rule.id}_${m.index}`,
        matchedText: m[0],
        severity: rule.severity,
        category: rule.category,
        rule: rule.rule,
        safeAlternative: rule.safeAlternative,
      });
    }
  }

  const labelChecks = [
    {
      label: 'Net Contents 이중 단위 표기 (21 CFR 701.13)',
      passed: checklist.hasNetWeightDual,
      detail: '미국 전면 라벨(PDP) 하단 30% 영역에 US 단위(fl oz 또는 oz)와 미터법(mL 또는 g)을 함께 표기해야 합니다.',
    },
    {
      label: 'MoCRA 미국 책임자(Responsible Person) 연락처 기재',
      passed: checklist.hasUsResponsiblePerson,
      detail: 'MoCRA 의무 사항으로 미국 내 주소·전화번호 또는 이상사례(Adverse Event) 접수 가능한 전자연락처(웹/이메일)가 필수입니다.',
    },
    {
      label: '원산지 표기 (Made in Korea)',
      passed: checklist.hasCountryOfOrigin,
      detail: '미국 세관(CBP) 통관 규정상 영문 "Made in Korea"가 소비자가 쉽게 볼 수 있게 표기되어야 합니다.',
    },
    {
      label: '영문 INCI 전성분 표기 (21 CFR 701.3)',
      passed: checklist.hasEnglishIngredients && unmatchedCount === 0,
      detail:
        unmatchedCount > 0
          ? `미매칭 성분 ${unmatchedCount}건의 표준 INCI 확인 후 1% 초과 함량 내림차순 표기가 필요합니다.`
          : '1% 초과 성분은 함량 내림차순, 1% 이하 성분 및 착색료는 규정 순서대로 영문 INCI 표기가 필요합니다.',
    },
    {
      label: 'OTC 의약품(선크림·여드름) 경계 확인',
      passed: !checklist.isSunscreenOrAcneProduct && otcActives.length === 0,
      detail:
        otcActives.length > 0 || checklist.isSunscreenOrAcneProduct
          ? `OTC 주의 성분(${otcActives.map((o) => o.ko).join(', ') || '선크림/여드름 선택'}) 감지: 미국 판매 시 일반 화장품이 아닌 FDA OTC Drug Facts 및 승인 필터 여부 확인 필수.`
          : '입력 성분 기준 대표적 FDA OTC 자외선/여드름 활성성분이 감지되지 않았습니다.',
    },
  ];

  const failedChecks = labelChecks.filter((c) => !c.passed).length;
  const criticalClaims = claimIssues.filter((c) => c.severity === 'critical').length;
  const readinessScore = Math.max(
    0,
    Math.min(100, 100 - criticalClaims * 18 - failedChecks * 12 - Math.min(20, unmatchedCount * 3))
  );

  const headline =
    criticalClaims > 0 || otcActives.length > 0
      ? `미국 세관 억류·아마존 삭제 고위험 요소 감지 (Drug Claim ${criticalClaims}건 / OTC 주의 ${otcActives.length}건)`
      : failedChecks > 0
      ? `MoCRA·21 CFR 필수 라벨 보완 항목 ${failedChecks}건을 확인하세요`
      : '입력 성분 및 영문 라벨 카피 기준 미국 수출 사전 검수를 통과했습니다';

  return {
    mappedIngredients,
    matchedCount,
    unmatchedCount,
    euAllergens,
    otcActives,
    specialNotes,
    inciString,
    claimIssues,
    labelChecks,
    readinessScore,
    headline,
  };
}

export function generateInciCsv(result: FdaAuditResult): string {
  const header = ['입력 성분명', '매칭 여부', '표준 INCI명', 'FDA UNII (참고)', 'EU 알레르겐', '미국 OTC 주의', '규제 메모'];
  const rows = result.mappedIngredients.map((item) => {
    const r = item.record;
    return [
      item.rawInput,
      item.matched ? '매칭완료' : '수동확인필요',
      r?.inci ?? '',
      r?.unii ?? '',
      r?.euAllergen ? 'Y' : 'N',
      r?.fdaOtcActive ? 'Y' : 'N',
      r?.fdaNote ?? '',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });
  return '\uFEFF' + [header.join(','), ...rows].join('\n');
}

export const FDA_SAMPLE = {
  ingredients:
    '정제수, 부틸렌글라이콜, 글리세린, 나이아신아마이드, 병풀추출물, 마데카소사이드, 판테놀, 소듐하이알루로네이트, 아데노신, 살리실릭애씨드, 티타늄디옥사이드, 디에틸아미노하이드록시벤조일헥실벤조에이트, 향료, 리모넨, 리날룰, 1,2-헥산다이올, 에틸헥실글리세린',
  labelCopy:
    'K-Beauty Miracle Cica Serum: Anti-aging & Whitening formula! Eliminates wrinkles, treats acne, and repairs damaged skin barrier with SPF 50+ PA++++ UV protection. FDA Approved facility in Korea.',
};
