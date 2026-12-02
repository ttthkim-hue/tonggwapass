#!/usr/bin/env node
/**
 * 0-Token Deterministic Regulatory Watchdog for TonggwaPass (통과패스)
 *
 * Monitors official Korean, US FDA, and EU regulatory notice endpoints using pure
 * HTTP + normalized heading/RSS SHA-256 diffing (ZERO LLM tokens, ZERO paid APIs).
 *
 * Usage:
 *   node scripts/watch_regulatory_sources.mjs --init          # Capture initial baseline
 *   node scripts/watch_regulatory_sources.mjs                 # Compare against baseline
 *   node scripts/watch_regulatory_sources.mjs --diff-out diff.md
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASELINE_PATH = path.join(ROOT, 'data', 'watchdog-baseline.json');

const SOURCES = [
  {
    id: 'fda_mocra',
    name: 'US FDA Modernization of Cosmetics Regulation Act (MoCRA)',
    url: 'https://www.fda.gov/cosmetics/cosmetics-laws-regulations/modernization-cosmetics-regulation-act-2022-mocra',
    kind: 'html',
    keywords: /(mocra|cosmetic|allergen|talc|asbestos|fragrance|facility|listing|sunscreen|otc|guidance|rule)/i,
  },
  {
    id: 'fda_cosmetics_news',
    name: 'US FDA Cosmetics News & Events',
    url: 'https://www.fda.gov/cosmetics/cosmetics-news-events',
    kind: 'html',
    keywords: /(cosmetic|mocra|color|allergen|sunscreen|warning|recall|safety|rule|guidance|talc)/i,
  },
  {
    id: 'eu_cosmetics_legislation',
    name: 'EU Commission Cosmetics Legislation & Allergens',
    url: 'https://single-market-economy.ec.europa.eu/sectors/cosmetics/legislation_en',
    kind: 'html',
    keywords: /(regulation|amendment|allergen|annex|2023\/1545|retinol|microplastic|nanomaterial|cosing|cmr)/i,
  },
  {
    id: 'mfds_press',
    name: '식약처 보도자료 (화장품·식품·표시광고·AI 규제)',
    url: 'https://www.mfds.go.kr/brd/m_99/list.do',
    kind: 'html',
    keywords: /(화장품|식품|건기식|건강기능식품|표시|광고|AI|가상|의사|약사|숙취|수입식품|기구|용기|기능성|부당광고|위해식품)/i,
  },
  {
    id: 'kats_safetykorea',
    name: '국가기술표준원 제품안전정보센터 (KC·전안법·어린이제품)',
    url: 'https://www.safetykorea.kr/',
    kind: 'html',
    keywords: /(안전인증|안전확인|공급자적합성|어린이|완구|전기용품|생활용품|전안법|KC|리콜|개정|고시)/i,
  },
  {
    id: 'rra_notice',
    name: '국립전파연구원 공지 (전파법 적합성평가)',
    url: 'https://www.rra.go.kr/ko/notice/noticeList.do',
    kind: 'html',
    keywords: /(전파|적합성평가|적합인증|적합등록|무선|전자파|고시|개정|면제|구매대행)/i,
  },
  {
    id: 'ecolife_chem',
    name: '환경부 초록누리 (생활화학제품·살생물제)',
    url: 'https://ecolife.me.go.kr/ecolife/',
    kind: 'html',
    keywords: /(생활화학제품|안전확인대상|살생물|방향제|세정제|탈취제|고시|개정|신고|공지)/i,
  },
];

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractRegulatorySignals(rawText, source) {
  const candidates = new Set();

  if (source.kind === 'rss') {
    const items = [...rawText.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)];
    for (const m of items) {
      const clean = stripTags(m[1]);
      if (clean.length >= 8 && clean.length <= 200 && source.keywords.test(clean)) {
        candidates.add(clean);
      }
    }
  } else {
    // Extract stable semantic headings and link titles only (immune to volatile session tokens/counters)
    const blocks = [
      ...rawText.matchAll(/<(?:h1|h2|h3|h4|a|li|td)[^>]*>([\s\S]*?)<\/(?:h1|h2|h3|h4|a|li|td)>/gi),
    ];
    for (const m of blocks) {
      const clean = stripTags(m[1]);
      if (clean.length >= 10 && clean.length <= 180 && source.keywords.test(clean)) {
        candidates.add(clean);
      }
    }
  }

  return [...candidates].sort().slice(0, 60);
}

async function fetchSource(source) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'TonggwaPass-OpenSource-Watchdog/3.0 (+https://github.com/ttthkim-hue/tonggwapass)',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'follow',
    });
    const text = await res.text();
    const signals = extractRegulatorySignals(text, source);
    const sha256 = crypto
      .createHash('sha256')
      .update(signals.join('\n'))
      .digest('hex');

    return {
      id: source.id,
      name: source.name,
      url: source.url,
      status: res.ok ? 'ok' : `http_${res.status}`,
      signalCount: signals.length,
      sha256,
      signals,
    };
  } catch (err) {
    return {
      id: source.id,
      name: source.name,
      url: source.url,
      status: 'unreachable_transient',
      error: err instanceof Error ? err.message : String(err),
      signalCount: 0,
      sha256: null,
      signals: [],
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const initMode = args.includes('--init');
  const diffIdx = args.indexOf('--diff-out');
  const diffOutPath = diffIdx >= 0 ? args[diffIdx + 1] : null;

  const results = await Promise.all(SOURCES.map(fetchSource));
  const now = new Date().toISOString();

  if (initMode || !fs.existsSync(BASELINE_PATH)) {
    fs.mkdirSync(path.dirname(BASELINE_PATH), { recursive: true });
    const baseline = {
      schemaVersion: '1.0.0',
      updatedAt: now,
      llmTokensUsed: 0,
      sources: Object.fromEntries(results.map((r) => [r.id, r])),
    };
    fs.writeFileSync(BASELINE_PATH, JSON.stringify(baseline, null, 2) + '\n', 'utf-8');
    console.log(
      JSON.stringify(
        {
          mode: 'init',
          baseline: BASELINE_PATH,
          llmTokensUsed: 0,
          summary: results.map((r) => ({
            id: r.id,
            status: r.status,
            signals: r.signalCount,
            sha256_prefix: r.sha256 ? r.sha256.slice(0, 12) : null,
          })),
        },
        null,
        2
      )
    );
    return;
  }

  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf-8'));
  const diffs = [];
  const transientErrors = [];

  for (const curr of results) {
    if (curr.status !== 'ok' || curr.signalCount === 0) {
      transientErrors.push({ id: curr.id, status: curr.status, error: curr.error || 'zero_signals' });
      continue;
    }
    const prev = baseline.sources?.[curr.id];
    if (!prev || prev.status !== 'ok' || prev.signalCount === 0) {
      // First clean snapshot for previously unreachable source: seed silently without false alarm
      baseline.sources[curr.id] = curr;
      continue;
    }
    if (prev.sha256 !== curr.sha256) {
      const prevSet = new Set(prev.signals || []);
      const currSet = new Set(curr.signals || []);
      const added = curr.signals.filter((s) => !prevSet.has(s));
      const removed = (prev.signals || []).filter((s) => !currSet.has(s));
      if (added.length > 0) {
        diffs.push({
          id: curr.id,
          name: curr.name,
          url: curr.url,
          added: added.slice(0, 12),
          removedCount: removed.length,
        });
      }
      baseline.sources[curr.id] = curr;
    }
  }

  baseline.updatedAt = now;
  fs.writeFileSync(BASELINE_PATH, JSON.stringify(baseline, null, 2) + '\n', 'utf-8');

  if (diffs.length > 0 && diffOutPath) {
    const lines = [
      `## 규제 원문 변경 감지 (${now.slice(0, 10)} · 0토큰 워치독)`,
      '',
      '아래 공식 규제 포털에서 새로운 법령·공지 항목이 감지되었습니다. 변경된 항목만 검토해 통과패스 룰셋 반영 여부를 결정하세요.',
      '',
    ];
    for (const d of diffs) {
      lines.push(`### ${d.name}`);
      lines.push(`- 원문 URL: ${d.url}`);
      for (const item of d.added) {
        lines.push(`- [신규] ${item}`);
      }
      lines.push('');
    }
    fs.writeFileSync(diffOutPath, lines.join('\n'), 'utf-8');
  }

  console.log(
    JSON.stringify(
      {
        mode: 'check',
        checkedAt: now,
        llmTokensUsed: 0,
        changesDetected: diffs.length,
        transientSkipped: transientErrors.length,
        diffs,
        transientErrors,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
