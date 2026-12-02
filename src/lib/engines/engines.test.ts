import { describe, expect, it } from 'vitest';
import { evaluateKcCompliance } from './kcEngine';
import { auditMfdsCopy } from './mfdsEngine';
import { auditFdaExport, generateInciCsv } from './fdaEngine';

describe('KC · 전파 · 어린이 · 식약처 사전판별 엔진', () => {
  it('블루투스 AC 충전기 구매대행은 전안법·전파법 필수 인증으로 판정한다', () => {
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

  it('식품 접촉 실리콘 텀블러는 식약처 정밀검사 필수 및 food_contact 라벨을 추천한다', () => {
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

  it('빈 입력에서도 예외 없이 안전하게 동작한다', () => {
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

describe('식약처 2026 표시광고법 · AI 가상 전문가 검수 엔진', () => {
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

  it('기능성화장품 모드에서는 미백·주름개선을 일반화장품 위반으로 오탐하지 않는다', () => {
    const res = auditMfdsCopy(
      '미백·주름개선 이중 기능성화장품 보고 완료. 피부 보습과 탄력 케어에 도움을 줍니다.',
      'functional_cosmetic'
    );
    expect(res.matches.some((m) => m.ruleId === 'general_cosmetic_functional_mislead')).toBe(false);
    expect(res.criticalCount).toBe(0);
    expect(res.grade).toBe('safe');
  });

  it('일반식품에서 혈당 관리·먹는 위고비 표현을 적발한다', () => {
    const res = auditMfdsCopy(
      '먹는 위고비 대체 효소! 혈당 스파이크 차단과 체지방 감소에 탁월합니다.',
      'general_food'
    );
    expect(res.grade).toBe('danger');
    expect(res.matches.some((m) => m.ruleId === 'disease_metabolic')).toBe(true);
    expect(res.matches.some((m) => m.ruleId === 'general_food_functional_mislead')).toBe(true);
  });
});

describe('미국 FDA MoCRA · EU 수출 INCI & 라벨 검수 엔진', () => {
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
});
