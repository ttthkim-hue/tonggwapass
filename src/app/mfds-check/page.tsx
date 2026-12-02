import type { Metadata } from 'next';
import { MfdsAuditTool } from '@/components/MfdsAuditTool';
import { SITE_CONFIG } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: '식약처 표시광고법·화장품 금지어·AI 가상전문가 상세페이지 무료 검수기',
  description:
    '일반식품, 건강기능식품, 일반화장품, 기능성화장품 상세페이지 문구와 이미지를 브라우저에서 무료 검수하세요. 2026 식약처 AI 가상 의사·약사 광고 금지 규정과 안전한 대체 문구까지 즉시 제공합니다.',
  alternates: {
    canonical: `${SITE_CONFIG.siteUrl}/mfds-check/`,
  },
};

const FAQ_ITEMS = [
  {
    q: 'AI가 만든 가상 의사 이미지에 "AI 모델입니다" 자막을 넣으면 괜찮나요?',
    a: '2026년 하반기 강화된 식약처 지침에 따르면, AI 가상 인물임을 표기하더라도 의사·약사·교수 등 전문가가 제품을 추천·보증하는 것으로 소비자가 오인할 여지가 있으면 부당광고로 처분됩니다. 특히 화장품은 1차 적발 시 광고업무정지 2개월 제재를 받을 수 있습니다.',
  },
  {
    q: '일반화장품에 미백·주름개선·피부재생 문구를 써도 되나요?',
    a: '식약처 기능성화장품 심사·보고를 완료하지 않은 일반화장품에는 미백·주름개선·자외선차단 표현이 금지됩니다. 또한 피부 재생·진피층 침투·세포 복원은 기능성화장품이라도 의약품 오인 표현으로 금지됩니다.',
  },
  {
    q: '업로드한 상세페이지 이미지가 외부 서버에 저장되나요?',
    a: '저장되지 않습니다. 이미지 한글 추출(OCR)과 법령 검수 로직이 모두 사용자의 브라우저 내부에서만 실행됩니다.',
  },
];

export default function MfdsCheckPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="space-y-2">
        <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] leading-tight">
          식약처 2026 표시광고법 · AI 가상 전문가 금지 상세페이지 무료 검수기
        </h1>
        <p className="text-[15px] text-[var(--ink-muted)] max-w-[65ch]">
          품목별(일반식품·건기식·일반화장품·기능성화장품) 행정처분 고위험 문구와 2026 신설 AI 전문가 추천 금지 표현을 즉시 표시하고 심의 통과 대체 문구를 제안합니다.
        </p>
      </div>

      <MfdsAuditTool />

      <section className="pt-8 border-t border-[var(--border-hairline)] space-y-5">
        <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
          식약처 상세페이지 검수 자주 묻는 질문
        </h2>
        <div className="divide-y divide-[var(--border-hairline)] bg-white rounded-2xl border border-[var(--border-hairline)]">
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className="p-5 space-y-1.5">
              <h3 className="text-[15px] font-bold text-[var(--ink-primary)]">{item.q}</h3>
              <p className="text-[14px] text-[var(--ink-secondary)] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
