'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Printer,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  DistributionMode,
  evaluateKcCompliance,
  KoreanLabelData,
  LABEL_CATEGORY_FIELDS,
  RiskLevel,
} from '@/lib/engines/kcEngine';
import { trackEvent } from '@/lib/analytics';
import { WaitlistModal } from './WaitlistModal';

const SAMPLES = [
  {
    title: '블루투스 무선충전 LED 무드등',
    productName: '블루투스 5.3 무선충전 LED 무드등 스피커 (220V 어댑터 포함)',
    specText: '리튬이온 배터리 2000mAh 내장, Wi-Fi 및 블루투스 스피커, USB-C 고속충전 어댑터 동봉',
    distributionMode: 'buying_agent' as DistributionMode,
    hasPowerOrBattery: true,
    hasWireless: true,
    isForChildrenUnder13: false,
    touchesFoodOrMouth: false,
    isChemicalOrCosmetic: false,
  },
  {
    title: '유아용 실리콘 텀블러·식판',
    productName: '어린이 실리콘 빨대 텀블러 및 유아 이유식기 세트',
    specText: '만 3세 이상 아동용, 식품 접촉 실리콘 재질, 스테인리스 304 보온병 포함',
    distributionMode: 'buying_agent' as DistributionMode,
    hasPowerOrBattery: false,
    hasWireless: false,
    isForChildrenUnder13: true,
    touchesFoodOrMouth: true,
    isChemicalOrCosmetic: false,
  },
  {
    title: '성인 면 100% 반팔 티셔츠',
    productName: '오버핏 코튼 100% 성인 남녀공용 반팔 티셔츠',
    specText: '성인용 의류, 면 100%, 전원·무선·식품 접촉 없음',
    distributionMode: 'official_import' as DistributionMode,
    hasPowerOrBattery: false,
    hasWireless: false,
    isForChildrenUnder13: false,
    touchesFoodOrMouth: false,
    isChemicalOrCosmetic: false,
  },
];

function levelStyle(level: RiskLevel): { text: string; bg: string; border: string; label: string } {
  if (level === 'required') {
    return {
      text: 'text-[var(--danger)]',
      bg: 'bg-[var(--danger-bg)]',
      border: 'border-[var(--danger-border)]',
      label: '필수 인증·신고',
    };
  }
  if (level === 'caution') {
    return {
      text: 'text-[var(--caution)]',
      bg: 'bg-[var(--caution-bg)]',
      border: 'border-[var(--caution-border)]',
      label: '예외·고지 확인',
    };
  }
  return {
    text: 'text-[var(--safe)]',
    bg: 'bg-[var(--safe-bg)]',
    border: 'border-[var(--safe-border)]',
    label: '해당 가능성 낮음',
  };
}

export function KcLabelTool() {
  const [productName, setProductName] = useState(SAMPLES[0].productName);
  const [specText, setSpecText] = useState(SAMPLES[0].specText);
  const [distributionMode, setDistributionMode] = useState<DistributionMode>('buying_agent');
  const [hasPowerOrBattery, setHasPowerOrBattery] = useState(true);
  const [hasWireless, setHasWireless] = useState(true);
  const [isForChildrenUnder13, setIsForChildrenUnder13] = useState(false);
  const [touchesFoodOrMouth, setTouchesFoodOrMouth] = useState(false);
  const [isChemicalOrCosmetic, setIsChemicalOrCosmetic] = useState(false);

  const [labelData, setLabelData] = useState<KoreanLabelData>({
    category: 'electric',
    productName: '무선충전 LED 무드등 스피커',
    modelName: 'TP-LED-2026',
    materialOrRating: 'DC 5V 2A / 리튬이온 3.7V 2000mAh',
    sizeOrTemp: 'R-R-XXX-TPLED2026',
    kcNumber: 'XU100000-26001A',
    mfgDate: '2026.11',
    manufacturer: 'Shenzhen Smart Lighting Co., Ltd.',
    importer: '(주)통과무역',
    addressPhone: '서울특별시 강남구 테헤란로 123 / 02-0000-0000',
    origin: '중국 (China)',
    ageOrNotice: '해당 없음',
    caution: '화기 근처 및 습기가 많은 곳에서 사용하지 마십시오. 임의 분해·개조를 금합니다.',
  });

  const [copiedNotice, setCopiedNotice] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result = useMemo(
    () =>
      evaluateKcCompliance({
        productName,
        specText,
        distributionMode,
        hasPowerOrBattery,
        hasWireless,
        isForChildrenUnder13,
        touchesFoodOrMouth,
        isChemicalOrCosmetic,
      }),
    [
      productName,
      specText,
      distributionMode,
      hasPowerOrBattery,
      hasWireless,
      isForChildrenUnder13,
      touchesFoodOrMouth,
      isChemicalOrCosmetic,
    ]
  );

  useEffect(() => {
    setLabelData((prev) => ({
      ...prev,
      category: result.recommendedLabelCategory,
    }));
  }, [result.recommendedLabelCategory]);

  // Draw crisp statutory Korean label onto offscreen/visible Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 900;
    const height = 620;
    canvas.width = width;
    canvas.height = height;

    const meta = LABEL_CATEGORY_FIELDS[labelData.category];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Outer frame
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, width - 48, height - 48);

    // Header bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(24, 24, width - 48, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.title, 44, 55);

    const rows: [string, string][] = [
      ['품명 및 모델명', `${labelData.productName} (${labelData.modelName})`],
      [meta.materialLabel, labelData.materialOrRating],
      [meta.sizeLabel, labelData.sizeOrTemp],
      [meta.extraLabel, labelData.category === 'children' ? labelData.ageOrNotice : labelData.mfgDate],
      ['제조국 / 제조자', `${labelData.origin} / ${labelData.manufacturer}`],
      ['수입·판매자', labelData.importer],
      ['주소 및 A/S 연락처', labelData.addressPhone],
      ['취급상 주의사항', labelData.caution],
    ];

    let y = 86;
    const labelColW = 240;
    const tableW = width - 48;

    rows.forEach(([k, v], idx) => {
      const rowH = idx === rows.length - 1 ? 104 : 56;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;

      // Key cell background
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(24, y, labelColW, rowH);
      ctx.strokeRect(24, y, labelColW, rowH);
      ctx.strokeRect(24 + labelColW, y, tableW - labelColW, rowH);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 18px "Pretendard", "Malgun Gothic", sans-serif';
      ctx.fillText(k, 40, y + (idx === rows.length - 1 ? 34 : rowH / 2));

      ctx.fillStyle = '#1e293b';
      ctx.font = '500 18px "Pretendard", "Malgun Gothic", sans-serif';
      const maxChars = 36;
      const textVal = v || '-';
      if (idx === rows.length - 1 && textVal.length > maxChars) {
        ctx.fillText(textVal.slice(0, maxChars), 24 + labelColW + 18, y + 34);
        ctx.fillText(textVal.slice(maxChars, maxChars * 2), 24 + labelColW + 18, y + 66);
      } else {
        ctx.fillText(textVal.slice(0, 42), 24 + labelColW + 18, y + rowH / 2);
      }

      y += rowH;
    });

    // Footer strip
    ctx.fillStyle = '#475569';
    ctx.font = '500 14px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillText(
      '통과패스(TonggwaPass) 무료 규격 라벨 미리보기 · 인쇄 전 인증번호 및 법정 항목을 최종 확인하세요.',
      40,
      height - 42
    );
  }, [labelData]);

  const applySample = (idx: number) => {
    const s = SAMPLES[idx];
    setProductName(s.productName);
    setSpecText(s.specText);
    setDistributionMode(s.distributionMode);
    setHasPowerOrBattery(s.hasPowerOrBattery);
    setHasWireless(s.hasWireless);
    setIsForChildrenUnder13(s.isForChildrenUnder13);
    setTouchesFoodOrMouth(s.touchesFoodOrMouth);
    setIsChemicalOrCosmetic(s.isChemicalOrCosmetic);
    setLabelData((prev) => ({ ...prev, productName: s.title }));
    trackEvent('kc_label', 'free_run', { sample: s.title });
  };

  const handleCopyNotice = async () => {
    try {
      await navigator.clipboard.writeText(result.mandatoryNotices.join('\n\n'));
      setCopiedNotice(true);
      trackEvent('kc_label', 'free_run', { action: 'copy_notice' });
      setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    trackEvent('kc_label', 'free_run', { action: 'download_label_png' });
    const link = document.createElement('a');
    link.download = `tonggwapass-korean-label-${labelData.category}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const openRoadmapModal = () => {
    trackEvent('kc_label', 'roadmap_click');
    setWaitlistOpen(true);
  };

  const overallStyle = levelStyle(result.overallLevel);
  const categoryMeta = LABEL_CATEGORY_FIELDS[labelData.category];

  return (
    <div className="space-y-8">
      {/* Input & Live Diagnosis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[var(--border-hairline)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
            <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
              수입·소싱 상품 정보 입력
            </h2>
            <select
              aria-label="빠른 예시 불러오기"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value !== '') applySample(Number(e.target.value));
              }}
              className="text-[13px] font-medium px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--ink-secondary)]"
            >
              <option value="" disabled>
                예시 상품 불러오기
              </option>
              {SAMPLES.map((s, i) => (
                <option key={s.title} value={i}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-[var(--ink-primary)] mb-2">
              유통 방식 선택
            </p>
            <div className="grid grid-cols-2 rounded-xl border border-[var(--border-strong)] p-1 bg-[var(--bg-page)]">
              <button
                type="button"
                onClick={() => setDistributionMode('buying_agent')}
                className={`py-2 px-3 rounded-lg text-[14px] font-semibold ${
                  distributionMode === 'buying_agent'
                    ? 'bg-white text-[var(--accent)] shadow-xs'
                    : 'text-[var(--ink-muted)]'
                }`}
              >
                해외 구매대행
              </button>
              <button
                type="button"
                onClick={() => setDistributionMode('official_import')}
                className={`py-2 px-3 rounded-lg text-[14px] font-semibold ${
                  distributionMode === 'official_import'
                    ? 'bg-white text-[var(--accent)] shadow-xs'
                    : 'text-[var(--ink-muted)]'
                }`}
              >
                정식 사입·수입
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="kc-product-name"
              className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
            >
              상품명 (1688·타오바오·아마존 번역명 그대로 붙여넣기)
            </label>
            <input
              id="kc-product-name"
              type="text"
              value={productName}
              onChange={(e) => {
                setProductName(e.target.value);
                trackEvent('kc_label', 'free_run');
              }}
              placeholder="예: USB 충전식 미니 가습기, 실리콘 베이킹 몰드, 블루투스 이어폰"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label
              htmlFor="kc-spec-text"
              className="block text-[14px] font-semibold text-[var(--ink-primary)] mb-1.5"
            >
              재질·전압·용도 등 추가 스펙
            </label>
            <textarea
              id="kc-spec-text"
              rows={3}
              value={specText}
              onChange={(e) => setSpecText(e.target.value)}
              placeholder="예: 220V 어댑터 포함, 리튬배터리 18650, 만 3세 이상, 스테인리스 304"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <p className="text-[14px] font-semibold text-[var(--ink-primary)] mb-2">
              해당 특성 체크 (실시간 반영)
            </p>
            <div className="space-y-2.5 text-[14px] text-[var(--ink-secondary)]">
              {[
                {
                  checked: hasPowerOrBattery,
                  set: setHasPowerOrBattery,
                  label: '전기 콘센트(220V)·USB 전원·배터리(리튬 등) 사용',
                },
                {
                  checked: hasWireless,
                  set: setHasWireless,
                  label: '블루투스·Wi-Fi·무선충전·RF 리모컨 등 무선 기능 포함',
                },
                {
                  checked: isForChildrenUnder13,
                  set: setIsForChildrenUnder13,
                  label: '만 13세 이하 어린이·유아가 사용하는 완구·의류·학용품',
                },
                {
                  checked: touchesFoodOrMouth,
                  set: setTouchesFoodOrMouth,
                  label: '음식·입에 직접 닿는 텀블러·식기·조리기구·실리콘 용기',
                },
                {
                  checked: isChemicalOrCosmetic,
                  set: setIsChemicalOrCosmetic,
                  label: '방향제·디퓨저·캔들·세정제 또는 피부 도포 화장품',
                },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex items-start gap-2.5 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => item.set(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[var(--accent)]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Diagnosis Report */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[var(--border-hairline)] overflow-hidden">
          <div className={`p-6 border-b ${overallStyle.bg} ${overallStyle.border}`}>
            <div className="flex items-start gap-3">
              {result.overallLevel === 'required' ? (
                <ShieldAlert className={`w-6 h-6 shrink-0 mt-0.5 ${overallStyle.text}`} />
              ) : result.overallLevel === 'caution' ? (
                <AlertTriangle className={`w-6 h-6 shrink-0 mt-0.5 ${overallStyle.text}`} />
              ) : (
                <CheckCircle2 className={`w-6 h-6 shrink-0 mt-0.5 ${overallStyle.text}`} />
              )}
              <div>
                <h3 className={`text-[19px] font-bold tracking-[-0.02em] ${overallStyle.text}`}>
                  {result.headline}
                </h3>
                <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
                  {result.subHeadline}
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {result.findings.map((finding) => {
              const st = levelStyle(finding.level);
              return (
                <div key={finding.id} className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[15px] font-bold text-[var(--ink-primary)]">
                        {finding.lawName}
                      </p>
                      <p className="text-[13px] text-[var(--ink-muted)]">
                        {finding.shortTitle}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-md text-[13px] font-semibold border ${st.bg} ${st.text} ${st.border}`}
                    >
                      {st.label}
                    </span>
                  </div>

                  <p className="text-[14px] text-[var(--ink-secondary)] leading-relaxed">
                    {finding.summary}
                  </p>

                  {finding.matchedItems.length > 0 && (
                    <p className="text-[13px] font-medium text-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2 rounded-lg">
                      감지 품목: {finding.matchedItems.join(' / ')}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[13px] text-[var(--ink-muted)]">
                    <span>근거: {finding.legalBasis}</span>
                    <a
                      href={finding.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                    >
                      {finding.officialPortalName}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mandatory Copy Box */}
          <div className="p-6 bg-[var(--bg-page)] border-t border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[15px] font-bold text-[var(--ink-primary)]">
                오픈마켓 상세페이지 필수 고지문구 (바로 복사)
              </p>
              <button
                type="button"
                onClick={handleCopyNotice}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[var(--border-strong)] text-[13px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedNotice ? '복사 완료' : '고지문구 복사'}
              </button>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[var(--border-hairline)] text-[14px] text-[var(--ink-secondary)] whitespace-pre-line">
              {result.mandatoryNotices.join('\n\n')}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom: Statutory Korean Sticker Label Studio */}
      <section className="bg-white rounded-2xl border border-[var(--border-hairline)] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
              법정 한글표시사항 스티커 라벨 생성기
            </h2>
            <p className="mt-1 text-[14px] text-[var(--ink-muted)]">
              포장 박스에 부착하는 법정 한글표시사항을 브라우저 안에서 바로 제작해 PNG로 내려받으세요.
            </p>
          </div>
          <select
            aria-label="라벨 법령 유형"
            value={labelData.category}
            onChange={(e) =>
              setLabelData((prev) => ({
                ...prev,
                category: e.target.value as KoreanLabelData['category'],
              }))
            }
            className="px-3.5 py-2 rounded-lg border border-[var(--border-strong)] text-[14px] font-semibold bg-[var(--bg-page)]"
          >
            <option value="general">일반 공산품·의류·생활용품</option>
            <option value="electric">전기용품·소형가전 (KC)</option>
            <option value="children">어린이제품 (만 13세 이하)</option>
            <option value="food_contact">식품용 기구·용기 (식약처)</option>
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              { key: 'productName', label: '품명' },
              { key: 'modelName', label: '모델명' },
              { key: 'materialOrRating', label: categoryMeta.materialLabel },
              { key: 'sizeOrTemp', label: categoryMeta.sizeLabel },
              {
                key: labelData.category === 'children' ? 'ageOrNotice' : 'mfgDate',
                label: categoryMeta.extraLabel,
              },
              { key: 'origin', label: '제조국' },
              { key: 'manufacturer', label: '제조자명' },
              { key: 'importer', label: '수입·판매자명' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[13px] font-semibold text-[var(--ink-secondary)] mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={labelData[field.key as keyof KoreanLabelData]}
                  onChange={(e) =>
                    setLabelData((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            ))}

            <div className="sm:col-span-2">
              <label className="block text-[13px] font-semibold text-[var(--ink-secondary)] mb-1">
                수입자 주소 및 A/S 연락처
              </label>
              <input
                type="text"
                value={labelData.addressPhone}
                onChange={(e) =>
                  setLabelData((prev) => ({ ...prev, addressPhone: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[13px] font-semibold text-[var(--ink-secondary)] mb-1">
                취급상 주의사항
              </label>
              <textarea
                rows={2}
                value={labelData.caution}
                onChange={(e) =>
                  setLabelData((prev) => ({ ...prev, caution: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-strong)] text-[14px] bg-white focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="p-3 rounded-xl bg-[var(--bg-page)] border border-[var(--border-hairline)] overflow-hidden">
              <canvas
                ref={canvasRef}
                className="w-full h-auto block rounded-lg border border-[var(--border-hairline)] bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--ink-primary)] text-white text-[14px] font-semibold hover:bg-[#1e293b]"
                >
                  <Download className="w-4 h-4" />
                  무료 라벨 PNG 저장
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-white text-[14px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Printer className="w-4 h-4" />
                  인쇄
                </button>
              </div>

              <button
                type="button"
                onClick={openRoadmapModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-[14px] font-semibold hover:bg-[var(--accent-hover)]"
              >
                <Sparkles className="w-4 h-4" />
                300DPI 벡터 PDF · 대량 CSV 판별 (오픈소스 기능 제안)
              </button>
            </div>
          </div>
        </div>
      </section>

      <WaitlistModal
        open={waitlistOpen}
        trackId="kc_label"
        onClose={() => setWaitlistOpen(false)}
      />
    </div>
  );
}
