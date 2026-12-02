import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  Terminal,
} from 'lucide-react';
import { UnifiedWorkbench } from '@/components/UnifiedWorkbench';
import { SITE_CONFIG } from '@/lib/siteConfig';

const RISK_CASES = [
  {
    trigger: '화장품 상세페이지에 AI 가상 의사·약사 추천 문구 삽입',
    consequence: '1차 적발 즉시 광고업무정지 2개월',
    legacyCost: '외주 사전검토 건당 10만~49만 원',
    href: '/mfds-check/',
    toolName: '식약처 상세페이지 검수',
  },
  {
    trigger: '1688 블루투스·무선충전기·텀블러 무인증 구매대행 판매',
    consequence: '세관 통관 폐기 · 전파법 제84조 벌칙',
    legacyCost: '인증·관세사 자문 건당 10만~30만 원',
    href: '/kc-label/',
    toolName: 'KC·전파·한글라벨 판별',
  },
  {
    trigger: '미국 아마존·단상자에 Whitening·Anti-aging·FDA Approved 직역',
    consequence: 'FDA 경고장(Warning Letter) · 리스팅 강제 삭제',
    legacyCost: '해외 인증 대행사 SKU당 50만~300만 원',
    href: '/fda-mocra/',
    toolName: '미국 FDA·EU 라벨 검수',
  },
  {
    trigger: '한국 인기 선크림 UV 필터(DHHB 등) 미국 그대로 수출',
    consequence: '미승인 OTC 의약품 통관 억류 및 반송',
    legacyCost: '수출 물량 전량 폐기·재인쇄 손실',
    href: '/fda-mocra/',
    toolName: 'OTC 성분 대조표',
  },
];

export default function HomePage() {
  const heroImageSrc = `${SITE_CONFIG.basePath}/hero-studio.jpg`;

  return (
    <div className="w-full">
      {/* 1. Full-bleed Architectural Obsidian Hero Stage (y = 0 behind borderless header) */}
      <section className="relative overflow-hidden bg-[#050C18] text-white pt-28 pb-16 sm:pt-32 sm:pb-20 lg:h-[740px] flex items-center">
        {/* Bespoke Studio Visual anchored cleanly to right-bottom */}
        <img
          src={heroImageSrc}
          alt="화장품 세럼 보틀, 무지 단상자, 코발트 광학 프리즘 스튜디오 비주얼"
          className="absolute inset-0 w-full h-full object-cover object-right-bottom opacity-95 pointer-events-none select-none"
        />
        {/* Clean directional luminance clearing on left so white typography hits crisp WCAG AAA contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(95deg, rgba(5,12,24,0.96) 0%, rgba(5,12,24,0.86) 42%, rgba(5,12,24,0.22) 68%, rgba(5,12,24,0.06) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(5,12,24,1) 0%, rgba(5,12,24,0) 100%)',
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-[36px] sm:text-[52px] lg:text-[62px] font-extrabold tracking-[-0.04em] leading-[1.09] text-white">
              통관 보류와 광고정지,
              <br />
              올리기 10초 전에 막으세요
            </h1>

            <p className="text-[16px] sm:text-[18px] text-slate-300 leading-relaxed max-w-[44ch]">
              수입 KC·전파인증, 식약처 2026 AI 규제, 미국 FDA 수출 라벨을 로그인 없이 브라우저 안에서 무료 검수합니다.
            </p>

            <div className="pt-2">
              <a
                href="#workbench"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#2563EB] text-white text-[16px] font-bold hover:bg-[#1D4ED8] shadow-[0_12px_32px_rgba(37,99,235,0.45)]"
              >
                <span>지금 바로 무료 검수하기</span>
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Live Interactive Workbench Stage (Porcelain Daylight Surface) */}
      <section
        id="workbench"
        className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20"
      >
        <UnifiedWorkbench />
      </section>

      {/* 3. Asymmetric Editorial Risk Ledger (Deep Obsidian Contrast Band) */}
      <section className="bg-[#090E1A] text-white py-20 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <h2 className="text-[28px] sm:text-[34px] font-extrabold tracking-[-0.03em] leading-[1.18] text-white">
              단어 하나, 스티커 하나로 날아가는 수천만 원
            </h2>
            <p className="text-[15px] text-slate-300 leading-relaxed">
              온라인 셀러와 K-뷰티 인디 브랜드가 가장 많이 겪는 행정처분과 세관 억류는 대부분 발주·등록 전 10초 사전 점검으로 피할 수 있습니다.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-white/12 border-t border-b border-white/12">
            {RISK_CASES.map((item) => (
              <div
                key={item.trigger}
                className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-xl">
                  <p className="text-[16px] font-bold text-white leading-snug">
                    {item.trigger}
                  </p>
                  <p className="text-[14px] font-semibold text-[#FCA5A5]">
                    위험: {item.consequence}
                  </p>
                  <p className="text-[13px] text-slate-400 tabular-nums">
                    기존 대응 비용: {item.legacyCost}
                  </p>
                </div>

                <Link
                  href={item.href}
                  className="shrink-0 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#93C5FD] hover:text-white"
                >
                  <span>{item.toolName}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. AI-Native API & MCP Architecture Split (Porcelain Light Band) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-[26px] sm:text-[32px] font-extrabold tracking-[-0.03em] leading-[1.2] text-[var(--ink-primary)]">
              사람도 바로 쓰고, AI 에이전트도 API로 호출합니다
            </h2>
            <p className="text-[15px] text-[var(--ink-muted)] leading-relaxed">
              ChatGPT, Claude, Gemini, Perplexity와 사내 자동화 스크립트가 한국 수입·식약처·FDA 규제를 정확히 조회할 수 있도록 결정론적 JSON 데이터셋, OpenAPI 3.1 명세, 표준 MCP 서버를 함께 공개합니다.
            </p>
            <ul className="space-y-2.5 text-[15px] text-[var(--ink-secondary)]">
              <li>· 이미지·전성분 외부 서버 전송 0% (100% 브라우저 로컬 처리)</li>
              <li>· llms.txt 및 OpenAPI 3.1 표준 명세 실시간 제공</li>
              <li>· 외부 의존성 없는 stdio MCP 서버로 Claude·Cursor 즉시 연동</li>
            </ul>
            <div className="pt-1">
              <Link
                href="/api-docs/"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--ink-primary)] text-white text-[15px] font-semibold hover:bg-[#1e293b]"
              >
                <Terminal className="w-4 h-4" />
                <span>공개 JSON API · MCP 문서 보기</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#090E1A] text-slate-100 border border-slate-800 shadow-[0_20px_50px_rgba(9,14,26,0.16)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between text-[13px] text-slate-400">
              <span className="font-semibold text-slate-200">
                TonggwaPass Public JSON API · MCP Response
              </span>
              <span className="tabular-nums">CORS Enabled · 0ms Auth</span>
            </div>
            <pre className="p-5 text-[13px] leading-relaxed overflow-x-auto text-slate-200">
              <code>{`$ curl -s ${SITE_CONFIG.siteUrl}/api/v1/ingredients.json | jq '.count'
143

// MCP Tool Call: tonggwapass_convert_fda_inci
{
  "inciList": "Water (Aqua), Niacinamide, 1,2-Hexanediol, Limonene",
  "euAllergens": ["Limonene (EU 의무표기 대상)"],
  "drugClaims": [
    {
      "matched": "Whitening",
      "rule": "FD&C Act Sec. 201(g) Drug Claim 적발 최다 1위",
      "safeAlternative": "Brightening / Promotes radiant-looking skin"
    }
  ]
}`}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 5. Clean Closing Pre-Order CTA Band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
        <div className="rounded-3xl bg-[#090E1A] text-white px-6 py-12 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 w-80 h-80 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(37,99,235,0.38) 0%, rgba(37,99,235,0) 70%)',
            }}
          />
          <div className="relative z-10 space-y-2.5 max-w-2xl">
            <h2 className="text-[24px] sm:text-[30px] font-extrabold tracking-[-0.03em] leading-tight">
              대량 엑셀 판별, 주간 스토어 감시, 단상자 PDF 검수가 필요하신가요?
            </h2>
            <p className="text-[15px] text-slate-300">
              사전신청만 남겨두시면 정식 오픈 시 첫 3개월 50% 얼리버드 할인 혜택을 보내드립니다.
            </p>
          </div>
          <div className="relative z-10 shrink-0">
            <Link
              href="/guide/#early-access"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#090E1A] text-[15px] font-bold hover:bg-slate-100"
            >
              <span>프로 기능 무료 사전신청</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
