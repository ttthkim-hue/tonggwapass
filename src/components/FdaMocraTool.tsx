'use client';

import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Sparkles,
} from 'lucide-react';
import {
  auditFdaExport,
  FDA_SAMPLE,
  FdaLabelChecklistInput,
  generateInciCsv,
} from '@/lib/engines/fdaEngine';
import { trackEvent } from '@/lib/analytics';
import { WaitlistModal } from './WaitlistModal';

export function FdaMocraTool() {
  const [ingredientsText, setIngredientsText] = useState(FDA_SAMPLE.ingredients);
  const [labelCopyText, setLabelCopyText] = useState(FDA_SAMPLE.labelCopy);
  const [checklist, setChecklist] = useState<FdaLabelChecklistInput>({
    hasNetWeightDual: true,
    hasUsResponsiblePerson: false,
    hasCountryOfOrigin: true,
    hasEnglishIngredients: true,
    isSunscreenOrAcneProduct: false,
  });
  const [copiedInci, setCopiedInci] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const result = useMemo(
    () => auditFdaExport(ingredientsText, labelCopyText, checklist),
    [ingredientsText, labelCopyText, checklist]
  );

  const handleCopyInci = async () => {
    try {
      await navigator.clipboard.writeText(result.inciString);
      setCopiedInci(true);
      trackEvent('fda_mocra', 'free_run', { action: 'copy_inci' });
      setTimeout(() => setCopiedInci(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownloadCsv = () => {
    const csv = generateInciCsv(result);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tonggwapass-fda-inci-mapping.csv';
    a.click();
    URL.revokeObjectURL(url);
    trackEvent('fda_mocra', 'free_run', { action: 'download_csv' });
  };

  const scoreDanger = result.claimIssues.length > 0 || result.otcActives.length > 0;
  const headerTone = scoreDanger
    ? { bg: 'bg-[var(--danger-bg)]', border: 'border-[var(--danger-border)]', text: 'text-[var(--danger)]' }
    : result.readinessScore < 85
    ? { bg: 'bg-[var(--caution-bg)]', border: 'border-[var(--caution-border)]', text: 'text-[var(--caution)]' }
    : { bg: 'bg-[var(--safe-bg)]', border: 'border-[var(--safe-border)]', text: 'text-[var(--safe)]' };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Panel */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[var(--border-hairline)] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
            <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
              국문 전성분 · 영문 라벨 입력
            </h2>
            <button
              type="button"
              onClick={() => {
                setIngredientsText(FDA_SAMPLE.ingredients);
                setLabelCopyText(FDA_SAMPLE.labelCopy);
                trackEvent('fda_mocra', 'free_run', { action: 'load_sample' });
              }}
              className="text-[13px] font-semibold text-[var(--accent)] hover:underline"
            >
              K-뷰티 예시 불러오기
            </button>
          </div>

          <div>
            <label
              htmlFor="fda-ingredients"
              className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
            >
              국문 전성분표 (쉼표 또는 줄바꿈 구분)
            </label>
            <textarea
              id="fda-ingredients"
              rows={5}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder="정제수, 부틸렌글라이콜, 글리세린, 나이아신아마이드, 병풀추출물..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
            />
            <p className="mt-1 text-[13px] text-[var(--ink-muted)] tabular-nums">
              결정론적 KCID↔INCI·FDA UNII 매핑 (할루시네이션 없음, 미등록 성분 투명 표기)
            </p>
          </div>

          <div>
            <label
              htmlFor="fda-label-copy"
              className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
            >
              영문 단상자·아마존 리스팅 문구 (FDA Drug Claim 검수)
            </label>
            <textarea
              id="fda-label-copy"
              rows={4}
              value={labelCopyText}
              onChange={(e) => setLabelCopyText(e.target.value)}
              placeholder="Paste English packaging claims, Amazon bullets, or product title..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <p className="text-[14px] font-semibold text-[var(--ink-primary)] mb-2">
              미국 FDA 21 CFR 701 · MoCRA 필수 라벨 표기 확인
            </p>
            <div className="space-y-2.5 text-[14px] text-[var(--ink-secondary)]">
              {[
                {
                  key: 'hasNetWeightDual',
                  label: '전면 하단에 US·미터법 이중 순중량 표기 (예: 1.69 fl. oz. / 50 mL)',
                },
                {
                  key: 'hasUsResponsiblePerson',
                  label: '미국 내 책임자(Responsible Person) 주소·전화 또는 전자연락처 기재',
                },
                {
                  key: 'hasCountryOfOrigin',
                  label: '원산지 영문 표기 포함 (Made in Korea)',
                },
                {
                  key: 'hasEnglishIngredients',
                  label: '영문 INCI 전성분표 기재 준비됨',
                },
                {
                  key: 'isSunscreenOrAcneProduct',
                  label: '자외선차단(SPF)·여드름 개선·비듬 개선 효능을 표방하는 제품임',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-2.5 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checklist[item.key as keyof FdaLabelChecklistInput]}
                    onChange={(e) =>
                      setChecklist((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="mt-1 w-4 h-4 accent-[var(--accent)]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Results */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[var(--border-hairline)] overflow-hidden">
          <div className={`p-6 border-b ${headerTone.bg} ${headerTone.border}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {scoreDanger ? (
                  <AlertOctagon className={`w-6 h-6 shrink-0 mt-0.5 ${headerTone.text}`} />
                ) : result.readinessScore < 85 ? (
                  <AlertTriangle className={`w-6 h-6 shrink-0 mt-0.5 ${headerTone.text}`} />
                ) : (
                  <CheckCircle2 className={`w-6 h-6 shrink-0 mt-0.5 ${headerTone.text}`} />
                )}
                <div>
                  <h3 className={`text-[19px] font-bold tracking-[-0.02em] ${headerTone.text}`}>
                    {result.headline}
                  </h3>
                  <p className="mt-1 text-[14px] text-[var(--ink-secondary)] tabular-nums">
                    성분 매칭 {result.matchedCount}/{result.mappedIngredients.length}건 · EU 알레르겐{' '}
                    {result.euAllergens.length}건 · OTC 주의 {result.otcActives.length}건
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-[13px] font-medium text-[var(--ink-muted)]">수출 준비 점수</p>
                <p
                  className={`text-[30px] font-extrabold tracking-[-0.03em] tabular-nums leading-none mt-1 ${headerTone.text}`}
                >
                  {result.readinessScore}점
                </p>
              </div>
            </div>
          </div>

          {/* 1. English INCI String Output */}
          <div className="p-6 border-b border-[var(--border-hairline)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[15px] font-bold text-[var(--ink-primary)]">
                자동 변환된 미국·EU 표준 INCI 전성분표
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyInci}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-[13px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedInci ? 'INCI 복사됨' : '영문 INCI 복사'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--ink-primary)] text-white text-[13px] font-semibold hover:bg-[#1e293b]"
                >
                  <Download className="w-3.5 h-3.5" />
                  매핑 CSV 저장
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-page)] border border-[var(--border-hairline)] text-[14px] text-[var(--ink-primary)] leading-relaxed break-words">
              {result.inciString || '국문 전성분을 입력하면 표준 INCI가 자동 생성됩니다.'}
            </div>
          </div>

          {/* 2. FDA Drug Claim Violations */}
          <div className="p-6 border-b border-[var(--border-hairline)] space-y-3">
            <p className="text-[15px] font-bold text-[var(--ink-primary)]">
              미국 FDA Warning Letter 단골 적발 문구 (Drug Claim) 검수
            </p>
            {result.claimIssues.length === 0 ? (
              <p className="text-[14px] text-[var(--safe)] font-medium">
                영문 라벨 카피에서 주요 FDA 의약품 오인 표현이 감지되지 않았습니다.
              </p>
            ) : (
              <div className="space-y-3">
                {result.claimIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className="p-4 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[15px] font-bold text-[var(--danger)]">
                        “{issue.matchedText}”
                      </span>
                      <span className="text-[13px] font-semibold text-[var(--ink-secondary)]">
                        {issue.category}
                      </span>
                    </div>
                    <p className="text-[13px] text-[var(--ink-secondary)]">{issue.rule}</p>
                    <p className="text-[13px] font-semibold text-[var(--safe)]">
                      안전 대체 표현: {issue.safeAlternative}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Ingredient Mapping & Regulatory Table */}
          <div className="p-6 border-b border-[var(--border-hairline)] space-y-3">
            <p className="text-[15px] font-bold text-[var(--ink-primary)]">
              성분별 INCI · FDA UNII · EU 알레르겐 · OTC 주의 대조표
            </p>
            <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-xl">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[var(--bg-page)] border-b border-[var(--border-hairline)] text-[var(--ink-secondary)]">
                    <th className="py-2.5 px-3 font-semibold">입력 성분</th>
                    <th className="py-2.5 px-3 font-semibold">표준 INCI</th>
                    <th className="py-2.5 px-3 font-semibold">FDA UNII</th>
                    <th className="py-2.5 px-3 font-semibold">규제 주의</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {result.mappedIngredients.slice(0, 20).map((item, idx) => (
                    <tr key={`${item.rawInput}_${idx}`} className="bg-white">
                      <td className="py-2.5 px-3 font-medium text-[var(--ink-primary)]">
                        {item.rawInput}
                      </td>
                      <td className="py-2.5 px-3 text-[var(--ink-secondary)]">
                        {item.record ? (
                          item.record.inci
                        ) : (
                          <span className="text-[var(--caution)] font-semibold">수동 확인 필요</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-[var(--ink-muted)]">
                        {item.record?.unii || '선택/포털확인'}
                      </td>
                      <td className="py-2.5 px-3">
                        {item.record?.fdaOtcActive ? (
                          <span className="text-[var(--danger)] font-semibold">
                            미국 OTC 주의 ({item.record.fdaNote})
                          </span>
                        ) : item.record?.euAllergen ? (
                          <span className="text-[var(--caution)] font-semibold">
                            EU 알레르겐 의무표기
                          </span>
                        ) : item.record?.fdaNote ? (
                          <span className="text-[var(--ink-secondary)]">{item.record.fdaNote}</span>
                        ) : (
                          <span className="text-[var(--safe)]">일반</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {result.mappedIngredients.length > 20 && (
              <p className="text-[13px] text-[var(--ink-muted)]">
                무료 화면에서는 상위 20개 성분을 미리보기로 표시합니다. CSV 저장 또는 프로 버전에서 전성분을 확인할 수 있습니다.
              </p>
            )}
          </div>

          {/* 4. MoCRA / 21 CFR Checklist */}
          <div className="p-6 space-y-2.5">
            <p className="text-[15px] font-bold text-[var(--ink-primary)]">
              21 CFR 701 · MoCRA 필수 라벨 점검 결과
            </p>
            <div className="space-y-2">
              {result.labelChecks.map((check) => (
                <div
                  key={check.label}
                  className="flex items-start gap-2.5 text-[14px] py-1.5"
                >
                  {check.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--safe)] shrink-0 mt-1" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-1" />
                  )}
                  <div>
                    <p
                      className={`font-semibold ${
                        check.passed ? 'text-[var(--ink-primary)]' : 'text-[var(--danger)]'
                      }`}
                    >
                      {check.label}
                    </p>
                    <p className="text-[13px] text-[var(--ink-muted)]">{check.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pro Upgrade Bar */}
          <div className="p-6 bg-[var(--bg-page)] border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-bold text-[var(--ink-primary)]">
                단상자 PDF 도안 자동 검수 · Cosmetics Direct SPL XML 출력이 필요하신가요?
              </p>
              <p className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                해외 인증 대행사(SKU당 50~300만 원) 대비 1/20 비용(SKU당 59,000원 / 월 149,000원)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                trackEvent('fda_mocra', 'pro_click');
                setWaitlistOpen(true);
              }}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-[14px] font-semibold hover:bg-[var(--accent-hover)]"
            >
              <Sparkles className="w-4 h-4" />
              수출 프로 사전신청
            </button>
          </div>
        </section>
      </div>

      <WaitlistModal
        open={waitlistOpen}
        trackId="fda_mocra"
        onClose={() => setWaitlistOpen(false)}
      />
    </div>
  );
}
