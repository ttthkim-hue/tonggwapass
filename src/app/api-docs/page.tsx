'use client';

import { useState } from 'react';
import { Copy, ExternalLink, Sparkles, Terminal } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/siteConfig';
import { trackEvent } from '@/lib/analytics';
import { WaitlistModal } from '@/components/WaitlistModal';

const ENDPOINTS = [
  {
    name: 'AI 검색 인덱스 (llms.txt)',
    url: `${SITE_CONFIG.siteUrl}/llms.txt`,
    desc: 'ChatGPT, Perplexity, Claude, Gemini 검색 크롤러용 요약 맵',
  },
  {
    name: 'OpenAPI 3.1 명세 (openapi.json)',
    url: `${SITE_CONFIG.siteUrl}/openapi.json`,
    desc: 'AI 에이전트 Tool 등록 및 자동 클라이언트 생성용 표준 스키마',
  },
  {
    name: 'A2A 에이전트 카드 (agent-card.json)',
    url: `${SITE_CONFIG.siteUrl}/.well-known/agent-card.json`,
    desc: '자율 에이전트 상호 탐색용 역량 선언 메타데이터',
  },
  {
    name: 'K-뷰티 국문↔INCI·UNII 성분 DB',
    url: `${SITE_CONFIG.siteUrl}/api/v1/ingredients.json`,
    desc: '결정론적 화장품 성분, EU 알레르겐, 미국 OTC 주의 JSON',
  },
  {
    name: '식약처 2026 표시광고법·AI전문가 룰셋',
    url: `${SITE_CONFIG.siteUrl}/api/v1/mfds-rules.json`,
    desc: '품목별 금지 패턴, 법령 조항, 처분 수위, 안전 대체안 JSON',
  },
  {
    name: '수입 4대 인증(KC·전파·어린이·식약처) 룰셋',
    url: `${SITE_CONFIG.siteUrl}/api/v1/kc-rules.json`,
    desc: '구매대행 특례 기준 및 법정 한글표시사항 항목 JSON',
  },
  {
    name: '데이터 출처·SHA-256 무결성 매니페스트 (provenance.json)',
    url: `${SITE_CONFIG.siteUrl}/api/v1/provenance.json`,
    desc: '4종 데이터셋 SHA-256 해시, 법령 출처, CC-BY-4.0 출처 귀속 증빙 JSON',
  },
  {
    name: 'AI 플러그인 매니페스트 (ai-plugin.json)',
    url: `${SITE_CONFIG.siteUrl}/.well-known/ai-plugin.json`,
    desc: '한국 공공 AI(모두의 AI 등) 및 민간 AI 플랫폼 연계용 표준 플러그인 선언',
  },
  {
    name: '미국 FDA Drug Claim · 21 CFR 701 룰셋',
    url: `${SITE_CONFIG.siteUrl}/api/v1/fda-claims.json`,
    desc: 'FDA Warning Letter 단골 적발 문구 및 안전 영문 대체안 JSON',
  },
];

const CURL_SNIPPET = `curl -s ${SITE_CONFIG.siteUrl}/api/v1/ingredients.json | jq '.count'
curl -s ${SITE_CONFIG.siteUrl}/api/v1/mfds-rules.json | jq '.rules[0]'`;

const MCP_SNIPPET = `{
  "mcpServers": {
    "tonggwapass": {
      "command": "node",
      "args": ["path/to/tonggwapass/mcp/tonggwapass-mcp.mjs"]
    }
  }
}`;

export default function ApiDocsPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <section className="space-y-2">
        <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] leading-tight">
          AI 에이전트 · MCP · 공개 규제 데이터 API
        </h1>
        <p className="text-[15px] text-[var(--ink-muted)] max-w-[65ch]">
          사업자가 ChatGPT, Claude, Gemini, Perplexity에 한국 수입·식약처·FDA 규제를 물어볼 때 정확히 참조하고, AI 에이전트가 API·MCP로 직접 호출할 수 있도록 결정론적 JSON 데이터와 명세를 공개합니다.
        </p>
      </section>

      {/* Public Machine-Readable Endpoints */}
      <section className="bg-white rounded-2xl border border-[var(--border-hairline)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]">
          <h2 className="text-[18px] font-bold text-[var(--ink-primary)]">
            무료 공개 JSON API 및 AI 탐색 엔드포인트 (CORS 허용 · 인증 불필요)
          </h2>
        </div>
        <div className="divide-y divide-[var(--border-hairline)]">
          {ENDPOINTS.map((ep) => (
            <div
              key={ep.url}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-[15px] font-bold text-[var(--ink-primary)]">{ep.name}</p>
                <p className="text-[14px] text-[var(--ink-muted)]">{ep.desc}</p>
                <p className="text-[13px] text-[var(--accent)] break-all">{ep.url}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyText(ep.url, ep.url)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-[13px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedId === ep.url ? '복사됨' : 'URL 복사'}
                </button>
                <a
                  href={ep.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--ink-primary)] text-white text-[13px] font-semibold hover:bg-[#1e293b]"
                >
                  열기
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Code Snippets */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[var(--border-hairline)] p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-[var(--accent)]" />
              <h2 className="text-[17px] font-bold text-[var(--ink-primary)]">
                즉시 호출 예시 (curl / 자동화 스크립트)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => copyText('curl', CURL_SNIPPET)}
              className="text-[13px] font-semibold text-[var(--accent)] hover:underline"
            >
              {copiedId === 'curl' ? '복사됨' : '복사'}
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-[#0f172a] text-slate-100 text-[13px] overflow-x-auto leading-relaxed">
            <code>{CURL_SNIPPET}</code>
          </pre>
        </div>

        <div className="bg-white rounded-2xl border border-[var(--border-hairline)] p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[17px] font-bold text-[var(--ink-primary)]">
              AI 에이전트 MCP 서버 연결 (Claude · Cursor · Antigravity)
            </h2>
            <button
              type="button"
              onClick={() => copyText('mcp', MCP_SNIPPET)}
              className="text-[13px] font-semibold text-[var(--accent)] hover:underline"
            >
              {copiedId === 'mcp' ? '복사됨' : '복사'}
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-[#0f172a] text-slate-100 text-[13px] overflow-x-auto leading-relaxed">
            <code>{MCP_SNIPPET}</code>
          </pre>
          <p className="text-[13px] text-[var(--ink-muted)]">
            제공 도구: tonggwapass_check_kc_import, tonggwapass_audit_mfds_2026, tonggwapass_convert_fda_inci
          </p>
        </div>
      </section>

      {/* Open-Source API & Ruleset Community Feedback */}
      <section className="p-6 rounded-2xl bg-white border border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[18px] font-bold text-[var(--ink-primary)]">
            공개 JSON 데이터셋 · MCP 서버 오픈소스 기능 제안 (MIT)
          </h2>
          <p className="mt-1 text-[14px] text-[var(--ink-muted)]">
            결제·API 키 없이 누구나 무료로 활용할 수 있는 비영리 오픈소스입니다. 추가가 필요한 성분·법령 룰셋이나 MCP 도구를 제안해 주세요.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            trackEvent('mfds_check', 'roadmap_click', { source: 'api_docs' });
            setWaitlistOpen(true);
          }}
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-[14px] font-semibold hover:bg-[var(--accent-hover)]"
        >
          <Sparkles className="w-4 h-4" />
          오픈소스 기능·룰셋 제안
        </button>
      </section>

      <WaitlistModal
        open={waitlistOpen}
        trackId="mfds_check"
        onClose={() => setWaitlistOpen(false)}
      />
    </div>
  );
}
