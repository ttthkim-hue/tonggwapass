'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PackageCheck, FileSearch, Globe2, ArrowUpRight } from 'lucide-react';
import { KcLabelTool } from './KcLabelTool';
import { MfdsAuditTool } from './MfdsAuditTool';
import { FdaMocraTool } from './FdaMocraTool';
import { TrackId } from '@/lib/siteConfig';

const TABS: {
  id: TrackId;
  label: string;
  shortDesc: string;
  href: string;
  icon: typeof PackageCheck;
}[] = [
  {
    id: 'kc_label',
    label: '수입 KC·전파·한글라벨',
    shortDesc: '4대 인증 사전판별 + 규격 스티커 라벨 PNG 생성',
    href: '/kc-label/',
    icon: PackageCheck,
  },
  {
    id: 'mfds_check',
    label: '식약처 상세페이지 검수',
    shortDesc: '2026 AI 가상전문가 금지 · 금지어 · 로컬 이미지 OCR',
    href: '/mfds-check/',
    icon: FileSearch,
  },
  {
    id: 'fda_mocra',
    label: '미국 FDA·EU 수출 라벨',
    shortDesc: '국문 전성분 INCI·UNII 변환 + Drug Claim 적발',
    href: '/fda-mocra/',
    icon: Globe2,
  },
];

export function UnifiedWorkbench() {
  const [activeTab, setActiveTab] = useState<TrackId>('kc_label');
  const activeMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="space-y-6">
      {/* Compact Workspace Masthead + Connected 3-Track Selector */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] leading-tight">
              통관 보류와 행정처분을 10초 전에 막는 무료 규제 사전검수
            </h1>
            <p className="mt-1.5 text-[15px] text-[var(--ink-muted)] max-w-[65ch]">
              로그인이나 서버 업로드 없이 브라우저 안에서 바로 실행됩니다. 검수할 업무를 선택해 즉시 확인하세요.
            </p>
          </div>
          <Link
            href={activeMeta.href}
            className="inline-flex items-center gap-1 text-[14px] font-semibold text-[var(--accent)] hover:underline shrink-0"
          >
            <span>전용 페이지로 열기</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Connected Segmented Track Switcher */}
        <div
          role="tablist"
          aria-label="규제 검수 도구 선택"
          className="grid grid-cols-1 md:grid-cols-3 rounded-2xl border border-[var(--border-strong)] bg-white p-1.5 gap-1.5"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-start gap-3 p-3.5 rounded-xl text-left ${
                  selected
                    ? 'bg-[var(--ink-primary)] text-white'
                    : 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    selected ? 'text-[#93c5fd]' : 'text-[var(--accent)]'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-[15px] font-bold leading-snug">{tab.label}</p>
                  <p
                    className={`text-[13px] mt-0.5 leading-snug ${
                      selected ? 'text-slate-300' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {tab.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Tool Viewport */}
      <div>
        {activeTab === 'kc_label' && <KcLabelTool />}
        {activeTab === 'mfds_check' && <MfdsAuditTool />}
        {activeTab === 'fda_mocra' && <FdaMocraTool />}
      </div>
    </div>
  );
}
