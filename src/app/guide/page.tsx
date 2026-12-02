'use client';

import { useState } from 'react';
import { PRO_PLANS, SITE_CONFIG, TrackId } from '@/lib/siteConfig';
import { trackEvent } from '@/lib/analytics';
import { WaitlistModal } from '@/components/WaitlistModal';
import { ExternalLink, ShieldCheck } from 'lucide-react';

const TRACK_ORDER: TrackId[] = ['kc_label', 'mfds_check', 'fda_mocra'];

export default function GuidePage() {
  const [selectedTrack, setSelectedTrack] = useState<TrackId | null>(null);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <section className="space-y-2">
        <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] leading-tight">
          법령 출처, 면책 고지 및 프로 기능 사전신청
        </h1>
        <p className="text-[15px] text-[var(--ink-muted)] max-w-[65ch]">
          통과패스는 셀러와 브랜드의 실무 데이터를 서버로 전송하지 않는 로컬 우선 원칙과 공식 법령·표준 DB 기반의 투명한 판정 원칙을 지킵니다.
        </p>
      </section>

      {/* Early Access Pro Plans */}
      <section id="early-access" className="space-y-5">
        <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
          프로 기능 사전신청 (얼리버드 50% 할인)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TRACK_ORDER.map((id) => {
            const plan = PRO_PLANS[id];
            return (
              <div
                key={id}
                className="bg-white rounded-2xl border border-[var(--border-hairline)] p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <h3 className="text-[17px] font-bold text-[var(--ink-primary)] leading-snug">
                    {plan.title}
                  </h3>
                  <p className="text-[15px] font-extrabold text-[var(--accent)] tabular-nums">
                    {plan.priceMonthly} · {plan.pricePerUse}
                  </p>
                  <p className="text-[13px] text-[var(--safe)] font-semibold">
                    {plan.earlyBirdDiscount}
                  </p>
                  <ul className="pt-2 space-y-2 text-[14px] text-[var(--ink-secondary)]">
                    {plan.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="font-bold text-[var(--accent)]">·</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    trackEvent(id, 'pro_click', { from: 'guide_page' });
                    setSelectedTrack(id);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[var(--ink-primary)] text-white text-[14px] font-semibold hover:bg-[#1e293b]"
                >
                  무료 사전신청하기
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Legal Sources & Privacy */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[var(--border-hairline)] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[var(--ink-primary)]">
            <ShieldCheck className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-[18px] font-bold">데이터 보안 및 로컬 처리 원칙</h2>
          </div>
          <p className="text-[14px] text-[var(--ink-secondary)] leading-relaxed">
            무료 검수 도구에 입력하신 상품명, 전성분 배합, 상세페이지 텍스트 및 OCR 업로드 이미지는 외부 서버로 전송되거나 저장되지 않으며, 전 과정이 사용자 브라우저 메모리 안에서만 처리됩니다.
          </p>
          <p className="text-[14px] text-[var(--ink-secondary)] leading-relaxed">
            사전신청 폼을 통해 직접 제출하신 연락처와 업종 정보만 출시 알림 및 50% 할인 코드 안내 목적으로 안전하게 전달됩니다.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[var(--border-hairline)] p-6 space-y-3">
          <h2 className="text-[18px] font-bold text-[var(--ink-primary)]">
            공식 법령·규제 확인 포털 (최종 확인 필수)
          </h2>
          <ul className="space-y-2.5 text-[14px]">
            {[
              { name: '국가기술표준원 제품안전정보센터 (KC 안전인증·어린이제품)', url: 'https://www.safetykorea.kr/' },
              { name: '국립전파연구원 (전파법 적합성평가 현황 조회)', url: 'https://www.rra.go.kr/' },
              { name: '식약처 수입식품정보마루 (식품용 기구·용기 수입신고)', url: 'https://impfood.mfds.go.kr/' },
              { name: '식약처 식품안전나라 · 의약품안전나라 (부당광고 사례)', url: 'https://www.foodsafetykorea.go.kr/' },
              { name: '미국 FDA Cosmetics Direct · GSRS UNII 공식 포털', url: 'https://direct.fda.gov/' },
            ].map((item) => (
              <li key={item.name}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
                >
                  <span>{item.name}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="p-6 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] space-y-2">
        <h2 className="text-[16px] font-bold text-[var(--ink-primary)]">법적 면책 고지</h2>
        <p className="text-[14px] text-[var(--ink-secondary)] leading-relaxed">
          통과패스(기준일 {SITE_CONFIG.updatedDate})가 제공하는 인증 판별, 표시광고법 검수, 영문 INCI·FDA 라벨 점검 결과는 공개된 법령과 가이드라인을 바탕으로 한 1차 사전 스크리닝 참고 자료입니다. 실제 통관, 인증 면제, 광고 심의, 해외 인허가 최종 판단은 관세청·국가기술표준원·국립전파연구원·식약처·미국 FDA 및 공인 시험·인증기관의 공식 유권해석을 따르시기 바랍니다.
        </p>
      </section>

      {selectedTrack && (
        <WaitlistModal
          open={Boolean(selectedTrack)}
          trackId={selectedTrack}
          onClose={() => setSelectedTrack(null)}
        />
      )}
    </div>
  );
}
