'use client';

import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Copy,
  ImageUp,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  auditMfdsCopy,
  MFDS_CATEGORY_LABELS,
  MFDS_SAMPLE_TEXTS,
  MfdsCategory,
} from '@/lib/engines/mfdsEngine';
import { trackEvent } from '@/lib/analytics';
import { WaitlistModal } from './WaitlistModal';

const CATEGORIES: MfdsCategory[] = [
  'general_cosmetic',
  'functional_cosmetic',
  'general_food',
  'health_food',
];

export function MfdsAuditTool() {
  const [category, setCategory] = useState<MfdsCategory>('general_cosmetic');
  const [copyText, setCopyText] = useState(MFDS_SAMPLE_TEXTS.general_cosmetic.text);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [uploadedImageName, setUploadedImageName] = useState<string | null>(null);
  const [copiedAltId, setCopiedAltId] = useState<string | null>(null);
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const audit = useMemo(() => auditMfdsCopy(copyText, category), [copyText, category]);

  const handleCategoryChange = (next: MfdsCategory) => {
    setCategory(next);
    trackEvent('mfds_check', 'free_run', { category: next });
  };

  const handleLoadSample = (targetCat: MfdsCategory) => {
    setCategory(targetCat);
    setCopyText(MFDS_SAMPLE_TEXTS[targetCat].text);
    setUploadedImageName(null);
    setOcrError(null);
    trackEvent('mfds_check', 'free_run', { sample: targetCat });
  };

  const handleImageOcr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrError(null);
    setOcrLoading(true);
    setOcrProgress(5);
    setUploadedImageName(file.name);

    try {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('kor+eng', 1, {
        logger: (m) => {
          if (typeof m.progress === 'number') {
            setOcrProgress(Math.max(10, Math.round(m.progress * 100)));
          }
        },
      });
      const {
        data: { text },
      } = await worker.recognize(file);
      await worker.terminate();

      const cleaned = text.replace(/\s+\n/g, '\n').trim();
      if (!cleaned) {
        setOcrError('이미지에서 판독 가능한 한글·영문 텍스트를 찾지 못했습니다. 해상도가 높은 이미지를 올려주세요.');
      } else {
        setCopyText(cleaned);
        trackEvent('mfds_check', 'free_run', { action: 'local_ocr' });
      }
    } catch {
      setOcrError('브라우저 내장 OCR 처리 중 오류가 발생했습니다. 텍스트를 직접 붙여넣어 검수할 수 있습니다.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleCopyAlt = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAltId(key);
      setTimeout(() => setCopiedAltId(null), 1800);
    } catch {
      // ignore
    }
  };

  // Build highlighted spans for inline preview
  const highlightedParts = useMemo(() => {
    if (audit.matches.length === 0) return [{ text: copyText, match: null }];
    const segments: { text: string; match: (typeof audit.matches)[number] | null }[] = [];
    let cursor = 0;
    for (const m of audit.matches) {
      if (m.start > cursor) {
        segments.push({ text: copyText.slice(cursor, m.start), match: null });
      }
      segments.push({ text: copyText.slice(m.start, m.end), match: m });
      cursor = m.end;
    }
    if (cursor < copyText.length) {
      segments.push({ text: copyText.slice(cursor), match: null });
    }
    return segments;
  }, [copyText, audit.matches]);

  const gradeColors =
    audit.grade === 'danger'
      ? { bg: 'bg-[var(--danger-bg)]', border: 'border-[var(--danger-border)]', text: 'text-[var(--danger)]' }
      : audit.grade === 'caution'
      ? { bg: 'bg-[var(--caution-bg)]', border: 'border-[var(--caution-border)]', text: 'text-[var(--caution)]' }
      : { bg: 'bg-[var(--safe-bg)]', border: 'border-[var(--safe-border)]', text: 'text-[var(--safe)]' };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Category + OCR Upload + Copy Input */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[var(--border-hairline)] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
            <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
              상세페이지 문구 · 이미지 입력
            </h2>
            <button
              type="button"
              onClick={() => handleLoadSample(category)}
              className="text-[13px] font-semibold text-[var(--accent)] hover:underline"
            >
              위험 예시 불러오기
            </button>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-[var(--ink-primary)] mb-2">
              품목 유형 (법령 적용 기준이 다릅니다)
            </p>
            <div className="grid grid-cols-2 rounded-xl border border-[var(--border-strong)] p-1 bg-[var(--bg-page)] gap-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`py-2 px-2.5 rounded-lg text-[13px] font-semibold text-left ${
                    category === cat
                      ? 'bg-white text-[var(--accent)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {MFDS_CATEGORY_LABELS[cat].split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Local Browser Image OCR Upload */}
          <div>
            <label className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5">
              상세페이지 이미지 업로드 (브라우저 로컬 한글 OCR · 서버 전송 없음)
            </label>
            <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] cursor-pointer hover:border-[var(--accent)]">
              <div className="flex items-center gap-2.5 min-w-0">
                {ocrLoading ? (
                  <Loader2 className="w-5 h-5 text-[var(--accent)] animate-spin shrink-0" />
                ) : (
                  <ImageUp className="w-5 h-5 text-[var(--accent)] shrink-0" />
                )}
                <span className="text-[14px] text-[var(--ink-secondary)] truncate">
                  {ocrLoading
                    ? `브라우저 내 한글 추출 중 (${ocrProgress}%)`
                    : uploadedImageName
                    ? `추출 완료: ${uploadedImageName}`
                    : 'JPG·PNG 상세페이지 이미지 선택 (1장 무료)'}
                </span>
              </div>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageOcr}
                disabled={ocrLoading}
                className="sr-only"
              />
              <span className="shrink-0 text-[13px] font-semibold text-[var(--accent)]">
                파일 선택
              </span>
            </label>
            {ocrError && (
              <p className="mt-1.5 text-[13px] text-[var(--danger)]">{ocrError}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="mfds-copy-input"
              className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
            >
              상세페이지·배너·숏폼 스크립트 텍스트
            </label>
            <textarea
              id="mfds-copy-input"
              rows={8}
              value={copyText}
              onChange={(e) => setCopyText(e.target.value)}
              placeholder="상세페이지 문구, 상품명, 리뷰 인용 문구, 숏폼 자막을 붙여넣으세요."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)] leading-relaxed"
            />
            <p className="mt-1.5 text-[13px] text-[var(--ink-muted)] tabular-nums">
              현재 {copyText.length}자 실시간 검수 중 · 외부 서버에 저장되지 않습니다.
            </p>
          </div>

          {/* 2026 AI Virtual Expert Visual Checklist */}
          <div className="p-4 rounded-xl bg-[var(--caution-bg)] border border-[var(--caution-border)] space-y-2">
            <p className="text-[14px] font-bold text-[var(--caution)]">
              2026 하반기 신설 · AI 가상 전문가 시각 규제 자가점검
            </p>
            <ul className="space-y-1.5 text-[13px] text-[var(--ink-secondary)]">
              {audit.aiExpertChecklist.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="font-bold text-[var(--caution)]">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Right: Score + Inline Highlight + Violations */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[var(--border-hairline)] overflow-hidden">
          <div className={`p-6 border-b ${gradeColors.bg} ${gradeColors.border}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {audit.grade === 'danger' ? (
                  <AlertOctagon className={`w-6 h-6 shrink-0 mt-0.5 ${gradeColors.text}`} />
                ) : audit.grade === 'caution' ? (
                  <AlertTriangle className={`w-6 h-6 shrink-0 mt-0.5 ${gradeColors.text}`} />
                ) : (
                  <CheckCircle2 className={`w-6 h-6 shrink-0 mt-0.5 ${gradeColors.text}`} />
                )}
                <div>
                  <h3 className={`text-[19px] font-bold tracking-[-0.02em] ${gradeColors.text}`}>
                    {audit.headline}
                  </h3>
                  <p className="mt-1 text-[14px] text-[var(--ink-secondary)] tabular-nums">
                    고위험 위반 {audit.criticalCount}건 · 증빙·주의 {audit.warningCount}건 · 누락 고지{' '}
                    {audit.missingDisclosures.length}건
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-left sm:text-right">
                <p className="text-[13px] font-medium text-[var(--ink-muted)]">사전 안전 점수</p>
                <p className={`text-[30px] font-extrabold tracking-[-0.03em] tabular-nums leading-none mt-1 ${gradeColors.text}`}>
                  {audit.score}점
                </p>
              </div>
            </div>
          </div>

          {/* Inline Highlighted Text Preview */}
          <div className="p-6 border-b border-[var(--border-hairline)] space-y-2.5">
            <p className="text-[14px] font-bold text-[var(--ink-primary)]">
              원문 위험 표현 표시
            </p>
            <div className="p-4 rounded-xl bg-[var(--bg-page)] border border-[var(--border-hairline)] text-[14px] leading-7 text-[var(--ink-primary)] whitespace-pre-wrap">
              {highlightedParts.map((seg, i) =>
                seg.match ? (
                  <mark
                    key={`${seg.match.ruleId}_${i}`}
                    title={seg.match.categoryLabel}
                    className={`px-1 py-0.5 rounded font-semibold ${
                      seg.match.severity === 'critical'
                        ? 'bg-[#fee2e2] text-[#991b1b] underline decoration-[#dc2626] decoration-2'
                        : 'bg-[#fef3c7] text-[#92400e] underline decoration-[#d97706] decoration-2'
                    }`}
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
            </div>
          </div>

          {/* Detailed Violations + Safe Alternatives */}
          <div className="divide-y divide-[var(--border-hairline)]">
            {audit.matches.length === 0 ? (
              <div className="p-6 text-[14px] text-[var(--safe)] font-medium">
                주요 금지 키워드가 감지되지 않았습니다. 단, 이미지 속 텍스트와 문맥상 의약품 암시 표현도 함께 확인하세요.
              </div>
            ) : (
              audit.matches.map((item, idx) => (
                <div key={`${item.ruleId}_${item.start}_${idx}`} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[13px] font-bold ${
                          item.severity === 'critical'
                            ? 'bg-[var(--danger-bg)] text-[var(--danger)]'
                            : 'bg-[var(--caution-bg)] text-[var(--caution)]'
                        }`}
                      >
                        {item.severity === 'critical' ? '적발 고위험' : '증빙·주의'}
                      </span>
                      <span className="text-[15px] font-bold text-[var(--ink-primary)]">
                        “{item.matchedText}”
                      </span>
                    </div>
                    <span className="text-[13px] font-medium text-[var(--ink-muted)]">
                      {item.categoryLabel}
                    </span>
                  </div>

                  <p className="text-[14px] text-[var(--ink-secondary)]">{item.reason}</p>

                  <div className="text-[13px] text-[var(--ink-muted)] space-y-0.5">
                    <p>적용 법령: {item.lawClause}</p>
                    <p className="text-[var(--danger)] font-medium">예상 처분: {item.penalty}</p>
                  </div>

                  <div className="pt-1 space-y-1.5">
                    <p className="text-[13px] font-semibold text-[var(--safe)]">
                      심의 통과 안전한 대체 문구 제안
                    </p>
                    {item.alternatives.map((alt, altIdx) => {
                      const altKey = `${idx}_${altIdx}`;
                      return (
                        <div
                          key={alt}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--safe-bg)] border border-[var(--safe-border)] text-[13px] text-[var(--ink-primary)]"
                        >
                          <span>{alt}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyAlt(altKey, alt)}
                            className="shrink-0 inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--safe)] hover:underline"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiedAltId === altKey ? '복사됨' : '복사'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Missing Disclosures */}
          {audit.missingDisclosures.length > 0 && (
            <div className="p-5 bg-[var(--caution-bg)] border-t border-[var(--caution-border)] space-y-2">
              <p className="text-[14px] font-bold text-[var(--caution)]">필수 고지·증빙 점검 항목</p>
              <ul className="space-y-1.5 text-[14px] text-[var(--ink-secondary)]">
                {audit.missingDisclosures.map((d) => (
                  <li key={d}>· {d}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Open-Source Roadmap Bar */}
          <div className="p-6 bg-[var(--bg-page)] border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-bold text-[var(--ink-primary)]">
                긴 통이미지 분할 OCR · 신규 식약처 금지 룰셋 추가가 필요하신가요?
              </p>
              <p className="text-[13px] text-[var(--ink-muted)] mt-0.5">
                결제·광고 없는 100% 무료 오픈소스(MIT) 프로젝트입니다. 필요한 기능을 제안해 주세요.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                trackEvent('mfds_check', 'roadmap_click');
                setWaitlistOpen(true);
              }}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-[14px] font-semibold hover:bg-[var(--accent-hover)]"
            >
              <Sparkles className="w-4 h-4" />
              오픈소스 기능 제안 · 알림
            </button>
          </div>
        </section>
      </div>

      <WaitlistModal
        open={waitlistOpen}
        trackId="mfds_check"
        onClose={() => setWaitlistOpen(false)}
      />
    </div>
  );
}
