import Link from 'next/link';
import { UnifiedWorkbench } from '@/components/UnifiedWorkbench';

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-14">
      <UnifiedWorkbench />

      {/* Bottom SEO Overview & Cost Comparison Table */}
      <section className="pt-8 border-t border-[var(--border-hairline)] space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
            수십만 원대 외주 검수 전, 무료로 1차 지뢰를 먼저 걸러내세요
          </h2>
          <p className="mt-2 text-[15px] text-[var(--ink-muted)]">
            통과패스는 셀러와 인디 브랜드가 반복적으로 과태료나 통관 폐기를 맞는 3대 규제 구간을 법령·표준 DB 기반으로 자동 점검합니다.
          </p>
        </div>

        <div className="overflow-x-auto bg-white rounded-2xl border border-[var(--border-hairline)]">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[var(--bg-page)] border-b border-[var(--border-hairline)] text-[var(--ink-secondary)]">
                <th className="py-3.5 px-4 font-semibold">검수 도구</th>
                <th className="py-3.5 px-4 font-semibold">주요 예방 리스크</th>
                <th className="py-3.5 px-4 font-semibold">기존 대행·컨설팅 비용</th>
                <th className="py-3.5 px-4 font-semibold">통과패스 무료 기능</th>
                <th className="py-3.5 px-4 font-semibold">바로가기</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              <tr>
                <td className="py-3.5 px-4 font-bold text-[var(--ink-primary)]">
                  수입 KC·전파·한글라벨
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-secondary)]">
                  세관 통관 폐기, 전파법 벌금, 구매대행 고지 누락 과태료
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-muted)] tabular-nums">
                  건당 10만~30만 원
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-secondary)]">
                  4대 인증 판별, 고지문구 복사, 스티커 라벨 PNG 저장
                </td>
                <td className="py-3.5 px-4">
                  <Link href="/kc-label/" className="font-semibold text-[var(--accent)] hover:underline">
                    열기
                  </Link>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-[var(--ink-primary)]">
                  식약처 상세페이지 검수
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-secondary)]">
                  화장품 광고정지 2개월, 식품 영업정지, AI 가상전문가 단속
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-muted)] tabular-nums">
                  건당 9.9만~49만 원
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-secondary)]">
                  4개 품목 금지어 하이라이트, 로컬 이미지 OCR, 대체 문구
                </td>
                <td className="py-3.5 px-4">
                  <Link href="/mfds-check/" className="font-semibold text-[var(--accent)] hover:underline">
                    열기
                  </Link>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-bold text-[var(--ink-primary)]">
                  미국 FDA·EU 수출 라벨
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-secondary)]">
                  FDA 경고장, 아마존 리스팅 삭제, 미승인 UV필터 통관 억류
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-muted)] tabular-nums">
                  SKU당 50만~300만 원
                </td>
                <td className="py-3.5 px-4 text-[var(--ink-secondary)]">
                  국문→INCI·UNII 변환 CSV, Drug Claim 적발, 21 CFR 점검
                </td>
                <td className="py-3.5 px-4">
                  <Link href="/fda-mocra/" className="font-semibold text-[var(--accent)] hover:underline">
                    열기
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
