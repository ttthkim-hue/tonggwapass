# 통과패스 (TonggwaPass)

온라인 셀러·수입자·K-뷰티/식품 인디 브랜드를 위한 **무로그인·무서버(100% 브라우저 로컬 처리) 무료 규제 사전검수 웹앱**입니다.

- **실서비스 URL:** https://ttthkim-hue.github.io/tonggwapass/

## 제공 도구
1. **수입·구매대행 KC·전파·어린이·식약처 4대 인증 사전판별 & 한글표시사항 라벨 생성기** (`/kc-label/`)
2. **식약처 2026 표시광고법 · AI 가상 전문가 금지 상세페이지 텍스트·로컬 OCR 검수기** (`/mfds-check/`)
3. **K-뷰티·K-푸드 미국 FDA(MoCRA) · EU 수출 영문 성분표(INCI·UNII) & 라벨 규격 검수기** (`/fda-mocra/`)

## 로컬 실행 및 검증
```bash
npm ci
npm run lint
npm test
npm run build
```
