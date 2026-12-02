import type { Metadata } from 'next';
import { KcLabelTool } from '@/components/KcLabelTool';
import { SITE_CONFIG } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: '수입·구매대행 KC인증·전파인증 대상 판별 & 한글표시사항 라벨 생성기',
  description:
    '1688·타오바오·아마존 소싱 전 전안법, 전파법, 어린이제품, 식약처 기구 인증 대상 여부를 10초 만에 무료 확인하고 법정 한글표시사항 스티커 라벨 PNG를 바로 생성하세요.',
  alternates: {
    canonical: `${SITE_CONFIG.siteUrl}/kc-label/`,
  },
};

const FAQ_ITEMS = [
  {
    q: '해외 구매대행이면 전파인증 1대는 면제되지 않나요?',
    a: '아닙니다. 전파법 제58조의2에 따른 1대 면제는 개인이 스스로 사용할 목적으로 반입할 때만 적용됩니다. 판매나 구매대행 중개 목적인 경우 1대라도 국립전파연구원 적합성평가(또는 동일 모델 기인증 확인)가 필요합니다.',
  },
  {
    q: '텀블러나 실리콘 주방용품은 구매대행으로 팔 수 있나요?',
    a: '입이나 음식에 직접 닿는 식품용 기구·용기·포장은 수입식품안전관리특별법에 따라 판매 목적 수입 시 식약처 정식 수입신고 및 재질별 정밀검사가 필수입니다. 미신고 판매 시 통관 보류 및 행정처분 위험이 매우 높습니다.',
  },
  {
    q: '한글표시사항 스티커 라벨은 어떤 상품에 붙여야 하나요?',
    a: '정식 사입·수입하여 국내에서 판매하는 공산품·전기용품·어린이제품·식품용 기구는 소비자에게 인도하기 전 최소 포장 단위에 법정 한글표시사항을 부착해야 합니다.',
  },
];

export default function KcLabelPage() {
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
          수입·구매대행 4대 인증 사전판별 및 한글표시사항 라벨 생성기
        </h1>
        <p className="text-[15px] text-[var(--ink-muted)] max-w-[65ch]">
          전안법·전파법·어린이제품·식약처 식품용기 해당 여부를 즉시 점검하고, 오픈마켓 구매대행 고지문구와 박스 부착용 한글표시사항 스티커를 무료로 생성하세요.
        </p>
      </div>

      <KcLabelTool />

      <section className="pt-8 border-t border-[var(--border-hairline)] space-y-5">
        <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
          수입·구매대행 셀러 자주 묻는 질문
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
