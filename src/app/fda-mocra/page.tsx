import type { Metadata } from 'next';
import { FdaMocraTool } from '@/components/FdaMocraTool';
import { SITE_CONFIG } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'K-뷰티 미국 FDA MoCRA·EU 수출 영문 성분표(INCI·UNII) & 라벨 규격 검수기',
  description:
    '국문 화장품 전성분표를 미국 표준 INCI·FDA UNII·EU 알레르겐으로 즉시 변환하고, 아마존 US 삭제와 FDA 경고장을 유발하는 Drug Claim과 21 CFR 701 라벨 누락을 무료 검수하세요.',
  alternates: {
    canonical: `${SITE_CONFIG.siteUrl}/fda-mocra/`,
  },
};

const FAQ_ITEMS = [
  {
    q: '한국 미백 화장품에 "Whitening"을 영문 라벨에 써도 되나요?',
    a: '미국 FDA에서 Whitening·Skin Lightening은 멜라닌 생성을 억제하는 의약품(Drug Claim)으로 간주되어 세관 억류나 Warning Letter 사유가 됩니다. 미국 수출 시에는 Brightening 또는 Radiant-looking skin 등으로 수정해야 합니다.',
  },
  {
    q: '한국 인기 선크림을 그대로 미국 아마존에 판매할 수 있나요?',
    a: '미국에서 자외선차단제(SPF/UV)는 일반 화장품이 아닌 FDA OTC 의약품입니다. Drug Facts 라벨과 NDC 등록이 필수이며, 한국·EU에서 흔히 쓰는 일부 최신 UV 필터(DHHB 등)는 미국 FDA OTC Monograph 미승인 성분이라 판매가 제한될 수 있습니다.',
  },
  {
    q: 'Cosmetics Direct 신고 시 UNII 코드는 필수인가요?',
    a: 'FDA 공식 가이드상 UNII 코드는 선택사항(Optional)이며 포털 내에서 자동 제안되기도 합니다. 다만 성분명 오타를 막고 데이터 정합성을 높이기 위해 표준 INCI명과 UNII 코드를 사전 정리해 두는 것이 안전합니다.',
  },
];

export default function FdaMocraPage() {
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
          K-뷰티 미국 FDA(MoCRA) · EU 수출 영문 성분표(INCI) 및 라벨 규격 검수기
        </h1>
        <p className="text-[15px] text-[var(--ink-muted)] max-w-[65ch]">
          국문 전성분표를 결정론적 표준 INCI·FDA UNII·EU 알레르겐·미국 OTC 주의 성분으로 대조하고, 아마존 US 리스팅 삭제를 부르는 FDA Drug Claim을 사전에 차단하세요.
        </p>
      </div>

      <FdaMocraTool />

      <section className="pt-8 border-t border-[var(--border-hairline)] space-y-5">
        <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
          미국 FDA MoCRA · K-뷰티 수출 자주 묻는 질문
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
