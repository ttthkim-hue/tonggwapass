import type { Metadata } from 'next';
import './globals.css';
import { SITE_CONFIG } from '@/lib/siteConfig';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: '통과패스 | 수입 KC인증·한글표시사항 라벨·식약처 상세페이지·미국 FDA 수출 검수',
    template: '%s | 통과패스',
  },
  description: SITE_CONFIG.tagline,
  keywords: [
    'KC인증 대상 조회',
    '전파인증 확인',
    '한글표시사항 만들기',
    '한글표시사항 라벨 생성기',
    '화장품 금지어 검사',
    '식약처 표시광고법 검수',
    'AI 의사 광고 금지',
    '화장품 영문 성분표 INCI 변환',
    'FDA MoCRA 라벨 검수',
    '구매대행 고지문구',
  ],
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: SITE_CONFIG.siteUrl,
    siteName: '통과패스 (TonggwaPass)',
    title: '통과패스 | 수입 KC·한글라벨·식약처 심의·FDA 수출 10초 사전검수',
    description:
      '서버 전송 없이 브라우저에서 10초 만에 끝내는 무료 규제 사전검수. KC·전파·어린이·식약처 인증 판별, 한글표시사항 인쇄 라벨, 2026 식약처 상세페이지 검수, 미국 FDA INCI 라벨 검증까지 한 번에.',
    images: [
      {
        url: `${SITE_CONFIG.siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: '통과패스 셀러·브랜드 규제 사전검수 플랫폼',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '통과패스 | 수입 KC·식약처 상세페이지·미국 FDA 수출 10초 무료 검수',
    description: SITE_CONFIG.tagline,
    images: [`${SITE_CONFIG.siteUrl}/og-image.png`],
  },
  verification: {
    google: SITE_CONFIG.googleVerification || undefined,
    other: SITE_CONFIG.naverVerification
      ? { 'naver-site-verification': SITE_CONFIG.naverVerification }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: '통과패스 (TonggwaPass)',
        url: SITE_CONFIG.siteUrl,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: ['ko-KR', 'en-US'],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'KRW',
        },
        description: SITE_CONFIG.tagline,
      },
      {
        '@type': 'Dataset',
        name: 'TonggwaPass Korean KC / MFDS 2026 / US FDA MoCRA INCI Compliance Ruleset',
        description:
          'Non-commercial open deterministic JSON datasets (CC-BY-4.0) for Korean KC/Radio/Children/Food-Contact import rules, 2026 MFDS advertising law & AI virtual expert ban, and K-Beauty KCID-to-INCI/UNII cosmetic ingredient mapping.',
        url: `${SITE_CONFIG.siteUrl}/api-docs/`,
        version: '3.0.0',
        dateModified: SITE_CONFIG.updatedDate,
        isAccessibleForFree: true,
        license: 'https://creativecommons.org/licenses/by/4.0/',
        creator: {
          '@type': 'Organization',
          name: 'TonggwaPass Contributors',
          url: SITE_CONFIG.repoUrl,
        },
        distribution: [
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_CONFIG.siteUrl}/api/v1/provenance.json`,
          },
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_CONFIG.siteUrl}/api/v1/ingredients.json`,
          },
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_CONFIG.siteUrl}/api/v1/mfds-rules.json`,
          },
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_CONFIG.siteUrl}/api/v1/kc-rules.json`,
          },
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `${SITE_CONFIG.siteUrl}/api/v1/fda-claims.json`,
          },
        ],
      },
    ],
  };

  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="image"
          href={`${SITE_CONFIG.basePath}/hero-cinema-poster.webp`}
          type="image/webp"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
        />
        {SITE_CONFIG.goatcounterEndpoint && (
          <script
            data-goatcounter={SITE_CONFIG.goatcounterEndpoint}
            async
            src="https://gc.zgo.at/count.js"
          />
        )}
      </head>
      <body className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1 w-full min-w-0">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
