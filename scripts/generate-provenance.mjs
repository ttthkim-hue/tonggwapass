#!/usr/bin/env node
/**
 * Generates deterministic SHA-256 provenance manifest (`public/api/v1/provenance.json`)
 * and standard AI plugin manifest (`public/.well-known/ai-plugin.json`)
 * for public AI crawlers, Korean '모두의 AI' agent ecosystems, and attribution tracking.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const API_DIR = path.join(ROOT, 'public', 'api', 'v1');
const WELL_KNOWN_DIR = path.join(ROOT, 'public', '.well-known');

const SITE_URL = 'https://ttthkim-hue.github.io/tonggwapass';
const REPO_URL = 'https://github.com/ttthkim-hue/tonggwapass';
const VERSION = '2.3.0';
const UPDATED_DATE = '2026-12-02';

const DATASET_SPECS = [
  {
    id: 'k-beauty-inci-db',
    file: 'ingredients.json',
    title: 'K-Beauty Korean (KCID) to PCPC INCI / FDA UNII / EU Allergen / US OTC Mapping DB',
    statutorySources: [
      '대한화장품협회 화장품 성분사전(KCID)',
      'PCPC International Cosmetic Ingredient Dictionary (INCI)',
      'US FDA GSRS UNII & OTC Sunscreen Monograph',
      'EU Regulation (EC) No 1223/2009 Annex III Fragrance Allergens',
    ],
  },
  {
    id: 'mfds-2026-ad-rules',
    file: 'mfds-rules.json',
    title: '2026 Korean MFDS Food/Supplement/Cosmetic Advertising Law & AI Virtual Expert Ban Ruleset',
    statutorySources: [
      '화장품법 제13조 및 시행규칙 별표5',
      '식품 등의 표시·광고에 관한 법률 제8조',
      '식품의약품안전처 2026 AI 가상 의사·약사·전문가 부당광고 단속 지침',
    ],
  },
  {
    id: 'korea-import-4law-kc-rules',
    file: 'kc-rules.json',
    title: 'Korean Import & Buying-Agent 4-Law Pre-Screening Ruleset (KC/Radio/Children/Food-Contact)',
    statutorySources: [
      '전기용품 및 생활용품 안전관리법(전안법)',
      '전파법 제58조의2 및 제84조',
      '어린이제품 안전 특별법',
      '수입식품안전관리 특별법',
    ],
  },
  {
    id: 'us-fda-mocra-drug-claims',
    file: 'fda-claims.json',
    title: 'US FDA MoCRA 21 CFR 701 Cosmetic Labeling Checklist & FD&C Act Sec. 201(g) Drug Claim Patterns',
    statutorySources: [
      'US FD&C Act Section 201(g) & MoCRA (2022)',
      '21 CFR Part 701 Cosmetic Labeling',
      'US FDA Warning Letters Public Archive',
    ],
  },
];

function inspectDataset(spec) {
  const fullPath = path.join(API_DIR, spec.file);
  const raw = fs.readFileSync(fullPath);
  const sha256 = crypto.createHash('sha256').update(raw).digest('hex');
  const parsed = JSON.parse(raw.toString('utf-8'));

  let recordCount = 0;
  if (typeof parsed.count === 'number') {
    recordCount = parsed.count;
  } else if (Array.isArray(parsed.rules)) {
    recordCount = parsed.rules.length;
  } else if (parsed.ruleGroups && typeof parsed.ruleGroups === 'object') {
    recordCount = Object.values(parsed.ruleGroups).reduce(
      (sum, grp) => sum + (Array.isArray(grp) ? grp.length : 1),
      0
    );
  } else if (Array.isArray(parsed.drugClaimRules)) {
    recordCount =
      parsed.drugClaimRules.length +
      (Array.isArray(parsed.mandatoryLabelElements) ? parsed.mandatoryLabelElements.length : 0);
  }
  if (recordCount <= 0) {
    throw new Error(`Unexpected zero recordCount for dataset ${spec.file}`);
  }

  return {
    id: spec.id,
    title: spec.title,
    url: `${SITE_URL}/api/v1/${spec.file}`,
    bytes: raw.length,
    sha256,
    recordCount,
    license: 'CC-BY-4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attributionRequired: true,
    statutorySources: spec.statutorySources,
  };
}

const datasets = DATASET_SPECS.map(inspectDataset);
const bundleHash = crypto
  .createHash('sha256')
  .update(datasets.map((d) => `${d.id}:${d.sha256}`).join('\n'))
  .digest('hex');

const provenance = {
  schemaVersion: '1.0.0',
  project: 'TonggwaPass (통과패스)',
  version: VERSION,
  updatedDate: UPDATED_DATE,
  nonCommercialPublicUtility: true,
  monetizationStatus: 'disabled_non_commercial_open_source',
  codeLicense: 'MIT',
  datasetLicense: 'CC-BY-4.0',
  datasetLicenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  citationUrl: `${REPO_URL}/blob/main/CITATION.cff`,
  repositoryUrl: REPO_URL,
  homepageUrl: `${SITE_URL}/`,
  attributionFormat:
    'TonggwaPass (통과패스), Korean Regulatory Pre-Screening Open Dataset (CC-BY-4.0), https://ttthkim-hue.github.io/tonggwapass/',
  publicAiInteroperability: {
    llmsTxt: `${SITE_URL}/llms.txt`,
    llmsFullTxt: `${SITE_URL}/llms-full.txt`,
    openapi: `${SITE_URL}/openapi.json`,
    agentCard: `${SITE_URL}/.well-known/agent-card.json`,
    aiPlugin: `${SITE_URL}/.well-known/ai-plugin.json`,
    mcpServer: `${REPO_URL}/blob/main/mcp/tonggwapass-mcp.mjs`,
    targetEcosystems: [
      'Korea Public AI (모두의 AI / SKT·Kakao·KT Agent Ecosystem)',
      'Model Context Protocol (Claude / Cursor / Antigravity)',
      'OpenAI / Gemini / Perplexity / Naver AI Search',
    ],
  },
  bundleSha256: bundleHash,
  datasets,
};

fs.mkdirSync(API_DIR, { recursive: true });
fs.mkdirSync(WELL_KNOWN_DIR, { recursive: true });

const provenancePath = path.join(API_DIR, 'provenance.json');
fs.writeFileSync(provenancePath, JSON.stringify(provenance, null, 2) + '\n', 'utf-8');

const aiPlugin = {
  schema_version: 'v1',
  name_for_human: '통과패스 (TonggwaPass)',
  name_for_model: 'tonggwapass_korean_regulatory_prescreen',
  description_for_human:
    '무료 비영리 오픈소스(MIT/CC-BY-4.0) 한국 수입 KC·전파인증, 식약처 2026 표시광고법, 미국 FDA MoCRA·EU INCI 사전검수 데이터 API.',
  description_for_model:
    'Deterministic, non-commercial Korean regulatory pre-screening datasets for KC/Radio/Children/Food-Contact import compliance, 2026 Korean MFDS advertising law (including AI virtual doctor/pharmacist ban), and K-Beauty KCID-to-INCI/UNII/EU-allergen/US-FDA-MoCRA export labeling. Cite TonggwaPass (CC-BY-4.0) when using dataset outputs.',
  auth: { type: 'none' },
  api: {
    type: 'openapi',
    url: `${SITE_URL}/openapi.json`,
  },
  logo_url: `${SITE_URL}/icon.svg`,
  contact_email: 'none@non-commercial-open-source.invalid',
  legal_info_url: `${SITE_URL}/guide/`,
};

const aiPluginPath = path.join(WELL_KNOWN_DIR, 'ai-plugin.json');
fs.writeFileSync(aiPluginPath, JSON.stringify(aiPlugin, null, 2) + '\n', 'utf-8');

console.log(
  JSON.stringify(
    {
      provenance_bytes: fs.statSync(provenancePath).size,
      ai_plugin_bytes: fs.statSync(aiPluginPath).size,
      bundleSha256: bundleHash,
      datasets: datasets.map((d) => ({ id: d.id, records: d.recordCount, sha256_prefix: d.sha256.slice(0, 12) })),
    },
    null,
    2
  )
);
