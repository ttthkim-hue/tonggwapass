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
    shortDesc: '4대 인증 판별 · 법정 고지문구 · 스티커 PNG',
    href: '/kc-label/',
    icon: PackageCheck,
  },
  {
    id: 'mfds_check',
    label: '식약처 상세페이지 검수',
    shortDesc: '2026 AI 의사 규제 · 금지어 · 로컬 한글 OCR',
    href: '/mfds-check/',
    icon: FileSearch,
  },
  {
    id: 'fda_mocra',
    label: '미국 FDA·EU 수출 라벨',
    shortDesc: '국문 전성분 INCI·UNII · Drug Claim 적발',
    href: '/fda-mocra/',
    icon: Globe2,
  },
];

export function UnifiedWorkbench() {
  const [activeTab, setActiveTab] = useState<TrackId>('kc_label');
  const activeMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] leading-tight">
            지금 바로 브라우저에서 무료 검수하기
          </h2>
          <p className="mt-1.5 text-[15px] text-[var(--ink-muted)] max-w-[65ch]">
            입력한 상품 정보, 상세페이지 이미지, 전성분표는 외부 서버에 전송되지 않고 이 기기 안에서 즉시 분석됩니다.
          </p>
        </div>
        <Link
          href={activeMeta.href}
          className="inline-flex items-center gap-1 text-[14px] font-semibold text-[var(--accent)] hover:underline shrink-0"
        >
          <span>{activeMeta.label} 전용 화면</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Connected 3-Track Segmented Rail */}
      <div
        role="tablist"
        aria-label="규제 검수 도구 선택"
        className="grid grid-cols-1 md:grid-cols-3 rounded-2xl border border-[var(--border-strong)] bg-white p-1.5 gap-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.05)]"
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
              className={`flex items-start gap-3 p-4 rounded-xl text-left ${
                selected
                  ? 'bg-[#090E1A] text-white shadow-sm'
                  : 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  selected ? 'text-[#60A5FA]' : 'text-[var(--accent)]'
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

      <div>
        {activeTab === 'kc_label' && <KcLabelTool />}
        {activeTab === 'mfds_check' && <MfdsAuditTool />}
        {activeTab === 'fda_mocra' && <FdaMocraTool />}
      </div>
    </div>
  );
}
