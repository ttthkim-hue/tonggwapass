'use client';

import { useState } from 'react';
import { X, CheckCircle2, Copy, MessageCircle, ArrowRight } from 'lucide-react';
import { PRO_PLANS, SITE_CONFIG, TrackId } from '@/lib/siteConfig';
import { submitWaitlistLead } from '@/lib/analytics';

interface WaitlistModalProps {
  open: boolean;
  trackId: TrackId;
  onClose: () => void;
}

export function WaitlistModal({ open, trackId, onClose }: WaitlistModalProps) {
  const plan = PRO_PLANS[trackId];
  const [planChoice, setPlanChoice] = useState<'monthly' | 'per_use'>('monthly');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState('온라인 셀러·1인 브랜드');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    setSubmitting(true);
    const res = await submitWaitlistLead({
      trackId,
      planChoice,
      contact: contact.trim(),
      role,
      note: note.trim(),
      sourcePath: typeof window !== 'undefined' ? window.location.pathname : '/',
      createdAt: new Date().toISOString(),
    });
    setSubmitting(false);
    setDoneMessage(res.message);
  };

  const summaryText = `[통과패스 프로 사전신청]\n트랙: ${plan.title}\n희망 요금: ${
    planChoice === 'monthly' ? plan.priceMonthly : plan.pricePerUse
  }\n연락처: ${contact}\n업종: ${role}\n요청사항: ${note || '없음'}`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="waitlist-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[var(--border-hairline)] shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-4">
          <div>
            <h2
              id="waitlist-modal-title"
              className="text-[19px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]"
            >
              {plan.title}
            </h2>
            <p className="mt-1 text-[14px] font-medium text-[var(--accent)]">
              {plan.earlyBirdDiscount}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          {doneMessage ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[var(--safe-bg)] border border-[var(--safe-border)] text-[var(--safe)]">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-[14px] leading-relaxed font-medium">{doneMessage}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Copy className="w-4 h-4" />
                  {copiedSummary ? '신청 내역 복사됨' : '신청 내역 복사'}
                </button>

                {SITE_CONFIG.kakaoChatUrl && (
                  <a
                    href={SITE_CONFIG.kakaoChatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FEE500] text-[#191919] text-[14px] font-semibold hover:opacity-90"
                  >
                    <MessageCircle className="w-4 h-4" />
                    카카오 오픈채팅 1:1 문의
                  </a>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setDoneMessage(null);
                    setContact('');
                    setNote('');
                    onClose();
                  }}
                  className="px-4 py-2 rounded-lg bg-[var(--ink-primary)] text-white text-[14px] font-semibold"
                >
                  확인
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <ul className="space-y-2 text-[14px] text-[var(--ink-secondary)]">
                {plan.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-[var(--accent)] font-bold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1">
                <p className="text-[14px] font-semibold text-[var(--ink-primary)] mb-2">
                  희망 결제 방식 선택
                </p>
                <div className="grid grid-cols-2 rounded-xl border border-[var(--border-strong)] p-1 bg-[var(--bg-page)]">
                  <button
                    type="button"
                    onClick={() => setPlanChoice('monthly')}
                    className={`py-2 px-3 rounded-lg text-[14px] font-semibold tabular-nums ${
                      planChoice === 'monthly'
                        ? 'bg-white text-[var(--accent)] shadow-xs'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    월 구독 ({plan.priceMonthly})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlanChoice('per_use')}
                    className={`py-2 px-3 rounded-lg text-[14px] font-semibold tabular-nums ${
                      planChoice === 'per_use'
                        ? 'bg-white text-[var(--accent)] shadow-xs'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    건당 결제 ({plan.pricePerUse})
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="waitlist-contact"
                  className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
                >
                  알림 받을 이메일 또는 휴대폰 번호 (필수)
                </label>
                <input
                  id="waitlist-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="예: seller@brand.co.kr 또는 010-0000-0000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="waitlist-role"
                    className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
                  >
                    현재 업종
                  </label>
                  <select
                    id="waitlist-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
                  >
                    <option value="온라인 셀러·1인 브랜드">온라인 셀러·1인 브랜드</option>
                    <option value="수입·구매대행 사업자">수입·구매대행 사업자</option>
                    <option value="화장품·건기식·식품 브랜드사">화장품·건기식·식품 브랜드사</option>
                    <option value="마케팅·상세페이지 대행사">마케팅·상세페이지 대행사</option>
                    <option value="OEM/ODM·무역 담당자">OEM/ODM·무역 담당자</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="waitlist-note"
                    className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
                  >
                    가장 급한 기능 (선택)
                  </label>
                  <input
                    id="waitlist-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="예: 쿠팡 URL 감시, 단상자 검수"
                    className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <p className="text-[13px] text-[var(--ink-muted)]">
                지금은 별도 결제가 청구되지 않습니다. 사전 수요 확인 후 출시 시 50% 얼리버드 혜택 안내만 발송됩니다.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--accent)] text-white text-[15px] font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  <span>{submitting ? '접수 중...' : '무료 사전신청하고 50% 할인 받기'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {SITE_CONFIG.kakaoChatUrl && (
                  <a
                    href={SITE_CONFIG.kakaoChatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#FEE500] text-[#191919] text-[14px] font-semibold hover:opacity-90"
                  >
                    <MessageCircle className="w-4 h-4" />
                    오픈채팅
                  </a>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
