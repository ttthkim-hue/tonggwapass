import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/siteConfig';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--border-hairline)] bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[var(--border-hairline)]">
          <div>
            <p className="text-[17px] font-extrabold tracking-[-0.02em] text-[var(--ink-primary)]">
              통과패스 (TonggwaPass)
            </p>
            <p className="mt-2 text-[14px] text-[var(--ink-muted)] leading-relaxed">
              입력하신 상품명, 상세페이지 이미지, 전성분 정보는 외부 서버에 저장되지 않고 브라우저 안에서 즉시 처리됩니다.
            </p>
            <p className="mt-2 text-[13px] font-medium text-[var(--ink-secondary)] leading-relaxed">
              {SITE_CONFIG.nonCommercialNotice}
            </p>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-[var(--ink-primary)]">
              무료 사전검수 도구
            </p>
            <ul className="mt-2.5 space-y-2 text-[14px] text-[var(--ink-muted)]">
              <li>
                <Link href="/kc-label/" className="hover:text-[var(--accent)]">
                  수입·구매대행 KC·전파·어린이 인증 판별 & 한글라벨
                </Link>
              </li>
              <li>
                <Link href="/mfds-check/" className="hover:text-[var(--accent)]">
                  식약처 2026 표시광고법·AI 가상전문가 상세페이지 검수
                </Link>
              </li>
              <li>
                <Link href="/fda-mocra/" className="hover:text-[var(--accent)]">
                  K-뷰티·푸드 미국 FDA MoCRA·EU 영문 INCI 라벨 검수
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-[var(--ink-primary)]">
              공식 법령 확인처 및 안내
            </p>
            <ul className="mt-2.5 space-y-2 text-[14px] text-[var(--ink-muted)]">
              <li>
                <a
                  href="https://www.safetykorea.kr/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--accent)]"
                >
                  국가기술표준원 제품안전정보센터
                </a>
              </li>
              <li>
                <a
                  href="https://www.rra.go.kr/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--accent)]"
                >
                  국립전파연구원 적합성평가 조회
                </a>
              </li>
              <li>
                <a
                  href="https://www.foodsafetykorea.go.kr/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--accent)]"
                >
                  식약처 식품안전나라·의약품안전나라
                </a>
              </li>
              <li>
                <Link href="/guide/" className="hover:text-[var(--accent)]">
                  면책 고지 및 오픈소스 로드맵
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[var(--ink-muted)]">
          <p>
            본 서비스의 검수 결과는 공개 법령 및 가이드라인 기반의 사전 스크리닝 참고 자료이며, 법적 최종 유권해석이나 통관·심의 통과를 보증하지 않습니다.
          </p>
          <p className="shrink-0 tabular-nums">
            기준일 {SITE_CONFIG.updatedDate}
          </p>
        </div>
      </div>
    </footer>
  );
}
