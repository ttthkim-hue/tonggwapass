'use client';

import { useState } from 'react';
import { X, CheckCircle2, Copy, ArrowRight, ExternalLink } from 'lucide-react';
import { ROADMAP_TRACKS, SITE_CONFIG, TrackId } from '@/lib/siteConfig';
import { submitFeedbackLead } from '@/lib/analytics';

interface WaitlistModalProps {
  open: boolean;
  trackId: TrackId;
  onClose: () => void;
}

export function WaitlistModal({ open, trackId, onClose }: WaitlistModalProps) {
  const track = ROADMAP_TRACKS[trackId];
  const [priorityFocus, setPriorityFocus] = useState<'batch_local' | 'api_mcp'>('batch_local');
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
    const res = await submitFeedbackLead({
      trackId,
      priorityFocus,
      contact: contact.trim(),
      role,
      note: note.trim(),
      sourcePath: typeof window !== 'undefined' ? window.location.pathname : '/',
      createdAt: new Date().toISOString(),
    });
    setSubmitting(false);
    setDoneMessage(res.message);
  };

  const summaryText = `[통과패스 오픈소스 기능 제안]\n트랙: ${track.title}\n우선 희망 영역: ${
    priorityFocus === 'batch_local' ? '브라우저 일괄 검수·문서 출력' : '공개 JSON API·MCP 자동화 연동'
  }\n알림 이메일: ${contact}\n분야: ${role}\n제안 내용: ${note || '없음'}`;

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
      aria-labelledby="roadmap-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-[var(--border-hairline)] shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-4">
          <div>
            <h2
              id="roadmap-modal-title"
              className="text-[19px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]"
            >
              {track.title}
            </h2>
            <p className="mt-1 text-[13px] font-semibold text-[var(--accent)]">
              {track.badge}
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
                  {copiedSummary ? '제안 내용 복사됨' : '제안 내용 복사'}
                </button>

                <a
                  href={`${SITE_CONFIG.repoUrl}/issues`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <span>GitHub Issues 열기</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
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
                {track.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-[var(--accent)] font-bold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1">
                <p className="text-[14px] font-semibold text-[var(--ink-primary)] mb-2">
                  우선 개발 희망 분야 선택
                </p>
                <div className="grid grid-cols-2 rounded-xl border border-[var(--border-strong)] p-1 bg-[var(--bg-page)]">
                  <button
                    type="button"
                    onClick={() => setPriorityFocus('batch_local')}
                    className={`py-2 px-3 rounded-lg text-[13px] font-semibold ${
                      priorityFocus === 'batch_local'
                        ? 'bg-white text-[var(--accent)] shadow-xs'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    일괄 검수·출력 기능
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriorityFocus('api_mcp')}
                    className={`py-2 px-3 rounded-lg text-[13px] font-semibold ${
                      priorityFocus === 'api_mcp'
                        ? 'bg-white text-[var(--accent)] shadow-xs'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    공개 JSON API·MCP 연동
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="roadmap-contact"
                  className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
                >
                  오픈소스 업데이트 알림 받을 이메일 (필수)
                </label>
                <input
                  id="roadmap-contact"
                  type="email"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="예: name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="roadmap-role"
                    className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
                  >
                    활용 분야
                  </label>
                  <select
                    id="roadmap-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
                  >
                    <option value="온라인 셀러·1인 브랜드">온라인 셀러·1인 브랜드</option>
                    <option value="수입·구매대행 실무자">수입·구매대행 실무자</option>
                    <option value="화장품·건기식·식품 담당자">화장품·건기식·식품 담당자</option>
                    <option value="개발자·AI 에이전트 사용자">개발자·AI 에이전트 사용자</option>
                    <option value="OEM/ODM·무역 실무자">OEM/ODM·무역 실무자</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="roadmap-note"
                    className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
                  >
                    필요한 기능·룰셋 제안 (선택)
                  </label>
                  <input
                    id="roadmap-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="예: 성분 추가, PDF 출력"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                {SITE_CONFIG.nonCommercialNotice} 제출하신 의견은 차기 오픈소스 기능 우선순위 검토와 무료 업데이트 안내에만 사용됩니다.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--accent)] text-white text-[15px] font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  <span>{submitting ? '접수 중...' : '무료 오픈소스 기능 제안 · 알림 신청'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
