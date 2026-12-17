# 통과패스 (TonggwaPass) — 한국 규제 사전검수 웹앱 & AI 에이전트 JSON API / MCP

> **실서비스 바로가기 (무료 · 무로그인 · 서버 전송 0%):** https://ttthkim-hue.github.io/tonggwapass/
> **AI 에이전트 · API 문서:** https://ttthkim-hue.github.io/tonggwapass/api-docs/
> **AI 검색 인덱스 (`llms.txt`):** https://ttthkim-hue.github.io/tonggwapass/llms.txt

한국 온라인 셀러·해외 구매대행·수입 사업자 및 K-뷰티·K-푸드 인디 브랜드를 위한 **결정론적 규제 사전검수 플랫폼**이자, **AI 에이전트(ChatGPT, Perplexity, Claude, Gemini, Cursor)가 직접 호출할 수 있는 공개 JSON 데이터 API 및 MCP 서버**입니다.

## 1. 무료 실사용 웹 도구 (브라우저 100% 로컬 처리)

| 도구 | 주요 기능 | 바로가기 |
| :--- | :--- | :--- |
| **수입·구매대행 KC·전파·한글라벨** | 전안법·전파법(판매 목적 1대 면제 미적용)·어린이제품·식약처 식품용기 4대 인증 판별, 오픈마켓 구매대행 고지문구 복사, 박스 부착용 한글표시사항 스티커 라벨 PNG 생성 | [KC·한글라벨 열기](https://ttthkim-hue.github.io/tonggwapass/kc-label/) |
| **식약처 2026 상세페이지 검수** | 일반식품·건기식·일반화장품·기능성화장품 4개 모드, 2026 하반기 신설 AI 가상 의사·약사 광고 금지 탐지, 브라우저 내장 한글 OCR, 심의 통과 대체 문구 제안 | [식약처 검수 열기](https://ttthkim-hue.github.io/tonggwapass/mfds-check/) |
| **미국 FDA MoCRA · EU 수출 라벨** | 국문 전성분(KCID) → 표준 INCI·참고 FDA UNII·EU 알레르겐·미국 OTC 주의(미승인 UV 필터 DHHB 등) 결정론적 변환 CSV, FDA Warning Letter Drug Claim 적발 | [FDA·EU 검수 열기](https://ttthkim-hue.github.io/tonggwapass/fda-mocra/) |

## 2. AI 에이전트 · 개발자용 공개 JSON API (CORS 허용 · 무료 GET)

| 엔드포인트 | 설명 |
| :--- | :--- |
| `GET /api/v1/ingredients.json` | K-뷰티 국문 ↔ 표준 INCI · FDA UNII · EU 알레르겐(81종) · 식약처 기능성(36종) · 미국 OTC 주의(23종) 총 **554종** DB |
| `GET /api/v1/mfds-rules.json` | 식약처 2026 표시광고법 · AI 가상 전문가 · 아동/임산부 · 숙취해소 실증 **40개** 룰셋 |
| `GET /api/v1/kc-rules.json` | 의·식·주·아동·전파·생활화학 5대 법령 **36개** 품목군 판별 룰셋 |
| `GET /api/v1/fda-claims.json` | 미국 FDA Warning Letter 단골 Drug Claim **18개** 및 21 CFR 701 체크리스트 **5개** |
| `GET /api/v1/provenance.json` | 데이터셋 4종 SHA-256 무결성 해시·법령 출처·CC-BY-4.0 출처 귀속 매니페스트 |
| `GET /openapi.json` | OpenAPI 3.1 표준 명세서 |
| `GET /.well-known/agent-card.json` | A2A 자율 에이전트 탐색 카드 |
| `GET /.well-known/ai-plugin.json` | 공공·민간 AI 플랫폼 연계용 플러그인 매니페스트 |
| `GET /llms.txt` / `/llms-full.txt` | 한국 공공 AI(모두의 AI 등)·ChatGPT·Perplexity·Claude·Gemini 검색 크롤러용 통합 문서 |

```bash
curl -s https://ttthkim-hue.github.io/tonggwapass/api/v1/ingredients.json | jq '.count'
```

## 3. MCP 서버 실행 (Claude Desktop · Cursor · Antigravity)

외부 의존성 0개의 표준 stdio MCP 서버를 포함합니다.

```json
{
  "mcpServers": {
    "tonggwapass": {
      "command": "node",
      "args": ["path/to/tonggwapass/mcp/tonggwapass-mcp.mjs"]
    }
  }
}
```

제공 도구: `tonggwapass_check_kc_import`, `tonggwapass_audit_mfds_2026`, `tonggwapass_convert_fda_inci`

## 4. 비영리 오픈소스 라이선스, 출처 귀속 및 면책 고지
- **비영리·무료 오픈소스 운영 원칙:** 본 프로젝트는 유료 결제, 구독 판매, 광고 배너, 제휴 링크, 개인 후원·기부금 모금을 일체 운영하지 않는 100% 무료·비영리 공익 오픈소스 도구 및 공개 데이터셋입니다.
- **이중 오픈 라이선스 및 출처 귀속(Attribution):**
  - 소프트웨어 소스코드(`src/`, `mcp/`, `scripts/`): **MIT License** (`LICENSE`)
  - 구조화 규제 데이터셋(`/api/v1/*.json`): **CC-BY-4.0** (`DATA_LICENSE`) — 공공·민간 AI 학습, RAG, 에이전트 응답에 활용 시 출처(`TonggwaPass (통과패스)`) 및 URL 표기가 필요합니다. 인용 메타데이터는 `CITATION.cff`, 암호학적 무결성 해시는 `public/api/v1/provenance.json`에 공개되어 있습니다.
- **면책 고지:** 본 프로젝트의 검수 결과와 공개 데이터셋은 공개 법령 및 가이드라인 기반의 1차 사전 스크리닝 참고 자료이며, 법적 최종 유권해석을 대체하지 않습니다.


## 5. 연관 오픈소스 · 컴플라이언스 도구 (P8 Suite)
- **EU 수출·접근성 무업로드 웹 검증기 (ZUGFeRD · PDF/UA · EU CRA SBOM):** [meshforge-wasm-pseo.pages.dev](https://meshforge-wasm-pseo.pages.dev/)
- **AgentBill Guard & EU Compliance MCP:** [Glama (Grade B)](https://glama.ai/mcp/servers/ttthkim-hue/p8-revenue-wave-2027) · [mcpservers.org](https://mcpservers.org/servers/ttthkim-hue/p8-revenue-wave-2027) · [GitHub](https://github.com/ttthkim-hue/p8-revenue-wave-2027)
