import { describe, expect, it } from 'vitest';
import { COSMETIC_INGREDIENTS_DB } from '../data/cosmeticIngredients';
import { evaluateKcCompliance, KC_RULE_GROUPS } from './kcEngine';
import { auditMfdsCopy, MFDS_RULES } from './mfdsEngine';
import { auditFdaExport, FDA_DRUG_CLAIM_RULES, generateInciCsv } from './fdaEngine';

describe('오픈 규제 데이터셋 무결성 및 중복 검증 (v3.0)', () => {
  it('화장품 성분 DB는 350종 이상이며 중복 국문명이 0건이다', () => {
    expect(COSMETIC_INGREDIENTS_DB.length).toBeGreaterThanOrEqual(350);
    const koNames = COSMETIC_INGREDIENTS_DB.map((i) => i.ko.trim());
    expect(new Set(koNames).size).toBe(koNames.length);
    for (const item of COSMETIC_INGREDIENTS_DB) {
      expect(item.ko.trim().length).toBeGreaterThan(0);
      expect(item.inci.trim().length).toBeGreaterThan(0);
    }
  });

  it('EU 2023/1545 향료 알레르겐·미국 FDA OTC·식약처 기능성 고시 원료를 충분히 포함한다', () => {
    const euCount = COSMETIC_INGREDIENTS_DB.filter((i) => i.euAllergen).length;
    const otcCount = COSMETIC_INGREDIENTS_DB.filter((i) => i.fdaOtcActive).length;
    const mfdsCount = COSMETIC_INGREDIENTS_DB.filter((i) => Boolean(i.mfdsFunctional)).length;
    expect(euCount).toBeGreaterThanOrEqual(75);
    expect(otcCount).toBeGreaterThanOrEqual(20);
    expect(mfdsCount).toBeGreaterThanOrEqual(20);
  });

  it('의·식·주·아동·전파·생활화학 품목군 35개+, 식약처 규칙 35개+, FDA 규칙 18개+를 충족한다', () => {
    const kcCount = Object.values(KC_RULE_GROUPS).reduce((sum, g) => sum + g.length, 0);
    expect(kcCount).toBeGreaterThanOrEqual(35);
    expect(MFDS_RULES.length).toBeGreaterThanOrEqual(35);
    expect(FDA_DRUG_CLAIM_RULES.length).toBeGreaterThanOrEqual(18);
  });
});

describe('의·식·주·아동·생활화학 수입 KC·전파·어린이·식약처 판별 엔진', () => {
  it('[주·전파] 블루투스 AC 충전기 구매대행은 전안법·전파법 필수 인증으로 판정한다', () => {
    const res = evaluateKcCompliance({
      productName: '블루투스 5.3 무선충전 어댑터 220V',
      specText: '리튬이온 배터리 내장',
      distributionMode: 'buying_agent',
      hasPowerOrBattery: true,
      hasWireless: true,
      isForChildrenUnder13: false,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: false,
    });
    expect(res.overallLevel).toBe('required');
    expect(res.findings.find((f) => f.id === 'kc_elec')?.level).toBe('required');
    expect(res.findings.find((f) => f.id === 'kc_radio')?.level).toBe('required');
    expect(res.mandatoryNotices[0]).toContain('구매대행');
  });

  it('[식] 식품 접촉 실리콘 텀블러는 식약처 정밀검사 필수 및 food_contact 라벨을 추천한다', () => {
    const res = evaluateKcCompliance({
      productName: '실리콘 빨대 텀블러',
      specText: '스테인리스 304',
      distributionMode: 'buying_agent',
      hasPowerOrBattery: false,
      hasWireless: false,
      isForChildrenUnder13: false,
      touchesFoodOrMouth: true,
      isChemicalOrCosmetic: false,
    });
    expect(res.findings.find((f) => f.id === 'mfds_food_contact')?.level).toBe('required');
    expect(res.recommendedLabelCategory).toBe('food_contact');
  });

  it('[식] 에어프라이어 종이호일·실리콘 몰드는 식품용 기구 정밀검사 대상으로 탐지한다', () => {
    const res = evaluateKcCompliance({
      productName: '에어프라이어 종이호일 200매',
      specText: '베이킹 유산지',
      distributionMode: 'official_import',
      hasPowerOrBattery: false,
      hasWireless: false,
      isForChildrenUnder13: false,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: false,
    });
    expect(res.findings.find((f) => f.id === 'mfds_food_contact')?.level).toBe('required');
  });

  it('[의] 성인 면 티셔츠·가죽 가방은 생활용품 안전기준(공급자적합성·caution) 대상으로 탐지한다', () => {
    const res = evaluateKcCompliance({
      productName: '남성 코튼 티셔츠 및 가죽 벨트',
      specText: '면 100% 천연가죽',
      distributionMode: 'official_import',
      hasPowerOrBattery: false,
      hasWireless: false,
      isForChildrenUnder13: false,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: false,
    });
    const elec = res.findings.find((f) => f.id === 'kc_elec');
    expect(elec?.level).toBe('caution');
    expect(elec?.matchedItems.length).toBeGreaterThanOrEqual(2);
    expect(res.mandatoryNotices[0]).toContain('한글표시사항');
  });

  it('[아동] 유아용 카시트·유모차는 어린이제품 안전특별법 필수 인증 및 children 라벨을 추천한다', () => {
    const res = evaluateKcCompliance({
      productName: '신생아 ISOFIX 카시트 및 유모차',
      specText: '36개월 미만 영유아용',
      distributionMode: 'buying_agent',
      hasPowerOrBattery: false,
      hasWireless: false,
      isForChildrenUnder13: true,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: false,
    });
    expect(res.findings.find((f) => f.id === 'kc_children')?.level).toBe('required');
    expect(res.recommendedLabelCategory).toBe('children');
  });

  it('[아동+식] 영유아 실리콘 치발기는 어린이제품과 식약처 식품용 기구 이중 규제를 모두 탐지한다', () => {
    const res = evaluateKcCompliance({
      productName: '영유아 실리콘 치발기',
      specText: '36개월 미만 구강 접촉',
      distributionMode: 'buying_agent',
      hasPowerOrBattery: false,
      hasWireless: false,
      isForChildrenUnder13: true,
      touchesFoodOrMouth: true,
      isChemicalOrCosmetic: false,
    });
    expect(res.findings.find((f) => f.id === 'kc_children')?.level).toBe('required');
    expect(res.findings.find((f) => f.id === 'mfds_food_contact')?.level).toBe('required');
  });

  it('[아동+전파] 키즈워치는 전파법 적합인증과 어린이제품 규제를 동시에 탐지한다', () => {
    const res = evaluateKcCompliance({
      productName: '어린이 GPS 키즈워치',
      specText: '블루투스 리튬폴리머 배터리',
      distributionMode: 'buying_agent',
      hasPowerOrBattery: true,
      hasWireless: true,
      isForChildrenUnder13: true,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: false,
    });
    expect(res.findings.find((f) => f.id === 'kc_radio')?.level).toBe('required');
    expect(res.findings.find((f) => f.id === 'kc_children')?.level).toBe('required');
  });

  it('[주·생활화학] 디퓨저·소이캔들·욕실세정제는 환경부 초록누리 생활화학제품 신고 대상으로 탐지한다', () => {
    const res = evaluateKcCompliance({
      productName: '차량용 방향제 디퓨저 및 소이캔들',
      specText: '실내 탈취제',
      distributionMode: 'official_import',
      hasPowerOrBattery: false,
      hasWireless: false,
      isForChildrenUnder13: false,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: true,
    });
    const chem = res.findings.find((f) => f.id === 'chem_cosmetic');
    expect(chem?.level).toBe('required');
    expect(chem?.officialPortalUrl).toContain('ecolife.me.go.kr');
  });

  it('[주·가구] 서랍장·매트리스는 전안법 공급자적합성(caution) 생활용품 대상으로 탐지한다', () => {
    const res = evaluateKcCompliance({
      productName: '원목 5단 서랍장 및 메모리폼 매트리스',
      specText: '가정용 가구',
      distributionMode: 'official_import',
      hasPowerOrBattery: false,
      hasWireless: false,
      isForChildrenUnder13: false,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: false,
    });
    const elec = res.findings.find((f) => f.id === 'kc_elec');
    expect(elec?.level).toBe('caution');
    expect(elec?.matchedItems.length).toBeGreaterThanOrEqual(1);
  });

  it('[주·반려동물] 반려동물 자동급식기·펫 드라이룸은 전기/전자파 규제 대상으로 탐지한다', () => {
    const res = evaluateKcCompliance({
      productName: '와이파이 반려동물 자동급식기',
      specText: '220V 어댑터',
      distributionMode: 'official_import',
      hasPowerOrBattery: true,
      hasWireless: true,
      isForChildrenUnder13: false,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: false,
    });
    expect(res.findings.find((f) => f.id === 'kc_elec')?.level).toBe('required');
    expect(res.findings.find((f) => f.id === 'kc_radio')?.level).toBe('required');
  });

  it('[경계값] 빈 입력에서도 예외 없이 안전하게 동작한다', () => {
    const res = evaluateKcCompliance({
      productName: '',
      specText: '',
      distributionMode: 'official_import',
      hasPowerOrBattery: false,
      hasWireless: false,
      isForChildrenUnder13: false,
      touchesFoodOrMouth: false,
      isChemicalOrCosmetic: false,
    });
    expect(res.overallLevel).toBe('low');
    expect(res.findings.length).toBeGreaterThanOrEqual(4);
  });
});

describe('식약처 2026 표시광고법 · 의·식·아동·화장품 검수 엔진 (40개 규칙)', () => {
  it('2026 신설 AI 가상 의사 추천 및 피부 재생·여드름 치료를 고위험으로 적발한다', () => {
    const res = auditMfdsCopy(
      'AI 의사가 강력 추천하는 시카 세럼! 진피층 침투로 피부 재생과 여드름 치료, 미백 효과 100% 보장.',
      'general_cosmetic'
    );
    expect(res.grade).toBe('danger');
    expect(res.criticalCount).toBeGreaterThanOrEqual(4);
    expect(res.matches.some((m) => m.ruleId === 'ai_virtual_expert')).toBe(true);
    expect(res.matches.some((m) => m.ruleId === 'general_cosmetic_functional_mislead')).toBe(true);
  });

  it('2026 신설 AI 합성 전후 사진 및 딥페이크 후기를 적발한다', () => {
    const res = auditMfdsCopy('AI 합성 전후 비교와 딥페이크 후기로 입증!', 'general_cosmetic');
    expect(res.matches.some((m) => m.ruleId === 'ai_fake_before_after')).toBe(true);
  });

  it('기능성화장품 모드에서는 적법한 미백·주름개선 표현을 일반화장품 위반으로 오탐하지 않는다', () => {
    const res = auditMfdsCopy(
      '미백·주름개선 이중 기능성화장품 보고 완료. 피부 보습과 탄력 케어에 도움을 줍니다.',
      'functional_cosmetic'
    );
    expect(res.matches.some((m) => m.ruleId === 'general_cosmetic_functional_mislead')).toBe(false);
    expect(res.criticalCount).toBe(0);
    expect(res.grade).toBe('safe');
  });

  it('기능성화장품이라도 주름 완전 제거·탈모 완치 같은 범위 초과 표현은 적발한다', () => {
    const res = auditMfdsCopy('주름 완전 제거와 탈모 완치 기능성 앰플!', 'functional_cosmetic');
    expect(res.matches.some((m) => m.ruleId === 'functional_cosmetic_overclaim')).toBe(true);
  });

  it('일반식품에서 혈당 스파이크 차단·먹는 위고비 표현을 적발한다', () => {
    const res = auditMfdsCopy(
      '먹는 위고비 대체 효소! 혈당 스파이크 차단과 체지방 감소에 탁월합니다.',
      'general_food'
    );
    expect(res.grade).toBe('danger');
    expect(res.matches.some((m) => m.ruleId === 'disease_metabolic')).toBe(true);
    expect(res.matches.some((m) => m.ruleId === 'general_food_functional_mislead')).toBe(true);
  });

  it('2025~2026 시행 일반식품 숙취해소 인체적용시험 실증 의무 대상을 적발한다', () => {
    const res = auditMfdsCopy('음주 전후 숙취 해소 젤리, 알코올 분해 촉진!', 'general_food');
    expect(res.matches.some((m) => m.ruleId === 'hangover_unverified_2025')).toBe(true);
  });

  it('일반식품 식물성 멜라토닌 숙면·불면 해소 표방을 적발한다', () => {
    const res = auditMfdsCopy('식물성 멜라토닌 수면 젤리! 꿀잠 보장과 불면 해소', 'general_food');
    expect(res.matches.some((m) => m.ruleId === 'sleep_melatonin_food_ban')).toBe(true);
  });

  it('어린이 키 크는 영양제·성조숙증 예방·아이 IQ 향상 부당광고를 적발한다', () => {
    const res = auditMfdsCopy('키 크는 영양제! 성조숙증 예방과 아이 IQ 향상에 최고', 'general_food');
    expect(res.matches.some((m) => m.ruleId === 'child_growth_iq_mislead')).toBe(true);
  });

  it('영유아 화장품의 태열·기저귀 발진·침독 치료 표현을 적발한다', () => {
    const res = auditMfdsCopy('아기 아토피 치료와 태열 제거, 기저귀 발진 연고 크림', 'general_cosmetic');
    expect(res.matches.some((m) => m.ruleId === 'cosmetic_steroid_atopy_child')).toBe(true);
  });

  it('화장품 바르는 리쥬란·엑소좀 세포 재생·스피큘 진피 침투 표현을 적발한다', () => {
    const res = auditMfdsCopy('바르는 리쥬란 앰플! 엑소좀 세포 재생과 스피큘 진피 흡수', 'general_cosmetic');
    expect(res.matches.some((m) => m.ruleId === 'cosmetic_injection_exosome_trap')).toBe(true);
  });

  it('화장품 모공 영구 축소·셀룰라이트 분해·속눈썹 발모 표현을 적발한다', () => {
    const res = auditMfdsCopy('모공 영구 축소, 셀룰라이트 분해, 속눈썹 발모 세럼', 'general_cosmetic');
    expect(res.matches.some((m) => m.ruleId === 'cosmetic_pore_scar_permanent')).toBe(true);
    expect(res.matches.some((m) => m.ruleId === 'cosmetic_hormone_fat_burn')).toBe(true);
    expect(res.matches.some((m) => m.ruleId === 'cosmetic_eyelash_growth')).toBe(true);
  });

  it('여성청결제 질염 치료·질내 세정 금지 표현을 적발한다', () => {
    const res = auditMfdsCopy('질염 치료와 질내 세정 효과가 있는 여성청결제', 'general_cosmetic');
    expect(res.matches.some((m) => m.ruleId === 'intimate_cleanser_medical_claim')).toBe(true);
  });

  it('해외직구 위해식품 금지 의약품 성분(시부트라민·실데나필)을 적발한다', () => {
    const res = auditMfdsCopy('시부트라민 성분 포함 해외직구 다이어트 캡슐', 'general_food');
    expect(res.matches.some((m) => m.ruleId === 'pet_human_grade_medical_confusion')).toBe(true);
  });

  it('FDA 승인 화장품 사칭 및 파라벤 유해 비방 표현을 적발한다', () => {
    const res = auditMfdsCopy('FDA 승인 화장품! 파라벤 유해 성분 완전 배제', 'general_cosmetic');
    expect(res.matches.some((m) => m.ruleId === 'foreign_official_fake_endorsement')).toBe(true);
    expect(res.matches.some((m) => m.ruleId === 'cosmetic_free_from_disparagement')).toBe(true);
  });

  it('적법하고 객관적인 일반식품 소개 문구는 안전(safe) 판정한다', () => {
    const res = auditMfdsCopy(
      '국내산 보리와 현미를 구수하게 볶아 만든 무카페인 곡물차입니다. 식사 후 가볍게 즐기실 수 있습니다.',
      'general_food'
    );
    expect(res.criticalCount).toBe(0);
    expect(res.warningCount).toBe(0);
    expect(res.grade).toBe('safe');
  });
});

describe('미국 FDA MoCRA · EU 82종 알레르겐 수출 INCI & 라벨 검수 엔진', () => {
  it('국문 전성분을 결정론적 INCI·UNII·EU 알레르겐·OTC 주의로 정확히 변환한다', () => {
    const res = auditFdaExport(
      '정제수, 나이아신아마이드, 1,2-헥산다이올, 리모넨, 디에틸아미노하이드록시벤조일헥실벤조에이트, 미등록신규추출물',
      'Whitening & Anti-aging serum! FDA Approved.',
      {
        hasNetWeightDual: true,
        hasUsResponsiblePerson: false,
        hasCountryOfOrigin: true,
        hasEnglishIngredients: true,
        isSunscreenOrAcneProduct: false,
      }
    );
    expect(res.matchedCount).toBe(5);
    expect(res.unmatchedCount).toBe(1);
    expect(res.inciString).toContain('Niacinamide');
    expect(res.inciString).toContain('1,2-Hexanediol');
    expect(res.inciString).toContain('[수동확인: 미등록신규추출물]');
    expect(res.euAllergens.some((a) => a.inci === 'Limonene')).toBe(true);
    expect(res.otcActives.length).toBe(1);
    expect(res.claimIssues.length).toBeGreaterThanOrEqual(3);

    const csv = generateInciCsv(res);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Niacinamide');
    expect(csv).toContain('수동확인필요');
  });

  it('EU 2023/1545 확대 향료 알레르겐(라벤더오일·바닐린·피넨·베르가못오일·멘톨)을 정확히 감지한다', () => {
    const res = auditFdaExport('라벤더오일, 바닐린, 피넨, 베르가못오일, 엘-멘톨', '', {
      hasNetWeightDual: true,
      hasUsResponsiblePerson: true,
      hasCountryOfOrigin: true,
      hasEnglishIngredients: true,
      isSunscreenOrAcneProduct: false,
    });
    expect(res.matchedCount).toBe(5);
    expect(res.euAllergens.length).toBe(5);
  });

  it('미국 미승인 한국/EU 선크림 UV 필터(에칠헥실트리아존·티노소브S·티노소브M)를 OTC 주의로 탐지한다', () => {
    const res = auditFdaExport('에칠헥실트리아존, 티노소브S, 티노소브M', 'SPF 50+ PA++++ daily sunscreen', {
      hasNetWeightDual: true,
      hasUsResponsiblePerson: true,
      hasCountryOfOrigin: true,
      hasEnglishIngredients: true,
      isSunscreenOrAcneProduct: true,
    });
    expect(res.matchedCount).toBe(3);
    expect(res.otcActives.length).toBe(3);
    expect(res.claimIssues.some((c) => c.id.startsWith('fda_spf_sunscreen'))).toBe(true);
  });

  it('EU 금지 성분(릴리알·징크피리치온·D4) 및 MoCRA 탈크 석면 주의를 특수 주의로 보고한다', () => {
    const res = auditFdaExport('부틸페닐메틸프로피오날, 징크피리치온, 사이클로테트라실록세인, 탈크', '', {
      hasNetWeightDual: true,
      hasUsResponsiblePerson: true,
      hasCountryOfOrigin: true,
      hasEnglishIngredients: true,
      isSunscreenOrAcneProduct: false,
    });
    expect(res.matchedCount).toBe(4);
    expect(res.specialNotes.length).toBe(4);
  });

  it('신규 FDA 경고장 패턴(보톡스 대체·흉터/튼살 제거·셀룰라이트·속눈썹 성장·기저귀 발진 치료)을 적발한다', () => {
    const res = auditFdaExport(
      '정제수, 글리세린',
      'Botox-like serum removes scars and eliminates stretch marks. Eliminates cellulite, stimulates lash growth, treats diaper rash, and accelerates cell renewal.',
      {
        hasNetWeightDual: true,
        hasUsResponsiblePerson: true,
        hasCountryOfOrigin: true,
        hasEnglishIngredients: true,
        isSunscreenOrAcneProduct: false,
      }
    );
    const ids = res.claimIssues.map((c) => c.id);
    expect(ids.some((id) => id.startsWith('fda_botox_filler_injection'))).toBe(true);
    expect(ids.some((id) => id.startsWith('fda_scar_stretch_mark'))).toBe(true);
    expect(ids.some((id) => id.startsWith('fda_cellulite_fat_slimming'))).toBe(true);
    expect(ids.some((id) => id.startsWith('fda_lash_brow_growth'))).toBe(true);
    expect(ids.some((id) => id.startsWith('fda_baby_infant_medicinal'))).toBe(true);
    expect(ids.some((id) => id.startsWith('fda_cell_turnover_stem_exosome'))).toBe(true);
  });

  it('FDA 화장품 허용 표현(Brightening / Moisture barrier)은 Drug Claim으로 오탐하지 않는다', () => {
    const res = auditFdaExport(
      '정제수, 글리세린, 나이아신아마이드, 세라마이드엔피, 스쿠알란',
      'Brightening daily moisturizer that supports a healthy-looking skin barrier and leaves skin feeling soft and hydrated.',
      {
        hasNetWeightDual: true,
        hasUsResponsiblePerson: true,
        hasCountryOfOrigin: true,
        hasEnglishIngredients: true,
        isSunscreenOrAcneProduct: false,
      }
    );
    expect(res.claimIssues.length).toBe(0);
    expect(res.readinessScore).toBe(100);
  });
});
