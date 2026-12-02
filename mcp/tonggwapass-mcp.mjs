#!/usr/bin/env node
/**
 * TonggwaPass (통과패스) Lightweight Stdio MCP Server (Zero External Dependencies)
 * Connects AI Agents (Claude Desktop, Cursor, Antigravity, Codex) to TonggwaPass
 * deterministic Korean KC import, MFDS 2026 ad compliance, and US FDA MoCRA INCI data.
 *
 * Usage:
 *   node mcp/tonggwapass-mcp.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localApiDir = path.resolve(__dirname, '..', 'public', 'api', 'v1');
const REMOTE_BASE = 'https://ttthkim-hue.github.io/tonggwapass/api/v1';

const cache = new Map();

async function loadDataset(fileName) {
  if (cache.has(fileName)) return cache.get(fileName);
  const localPath = path.join(localApiDir, fileName);
  if (fs.existsSync(localPath)) {
    const data = JSON.parse(fs.readFileSync(localPath, 'utf-8'));
    cache.set(fileName, data);
    return data;
  }
  const res = await fetch(`${REMOTE_BASE}/${fileName}`);
  if (!res.ok) throw new Error(`Failed to fetch ${fileName}: ${res.status}`);
  const data = await res.json();
  cache.set(fileName, data);
  return data;
}

const TOOLS = [
  {
    name: 'tonggwapass_check_kc_import',
    description:
      'Pre-screen Korean import/buying-agent obligations across KC Electrical/Consumer Safety, Radio Wave Act, Children Product Safety, and MFDS Food-Contact laws.',
    inputSchema: {
      type: 'object',
      properties: {
        productName: { type: 'string', description: 'Product title (Korean or English)' },
        specText: { type: 'string', description: 'Specs such as voltage, battery, material, age' },
        distributionMode: {
          type: 'string',
          enum: ['buying_agent', 'official_import'],
          default: 'buying_agent',
        },
      },
      required: ['productName'],
    },
  },
  {
    name: 'tonggwapass_audit_mfds_2026',
    description:
      'Audit Korean food, health supplement, or cosmetic copy against 2026 Korean MFDS advertising laws and the AI virtual doctor/pharmacist endorsement ban.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Korean product detail page copy or ad script' },
        category: {
          type: 'string',
          enum: ['general_food', 'health_food', 'general_cosmetic', 'functional_cosmetic'],
          default: 'general_cosmetic',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'tonggwapass_convert_fda_inci',
    description:
      'Deterministically convert Korean cosmetic ingredients (KCID) into US/EU PCPC INCI names, reference FDA UNII codes, EU allergen flags, US OTC alerts, and audit English label copy for FDA Warning Letter drug claims.',
    inputSchema: {
      type: 'object',
      properties: {
        ingredientsText: { type: 'string', description: 'Comma-separated Korean cosmetic ingredients' },
        labelCopyText: { type: 'string', description: 'Optional English packaging or Amazon listing copy' },
      },
      required: ['ingredientsText'],
    },
  },
];

async function runTool(name, args = {}) {
  if (name === 'tonggwapass_check_kc_import') {
    const kc = await loadDataset('kc-rules.json');
    const text = `${args.productName || ''} ${args.specText || ''}`.toLowerCase();
    const matched = {};
    for (const [group, items] of Object.entries(kc.ruleGroups)) {
      const hits = items.filter((rule) =>
        rule.keywords.some((kw) => text.includes(kw.toLowerCase()))
      );
      if (hits.length > 0) {
        matched[group] = hits.map((h) => ({
          label: h.label,
          tier: h.tier,
          buyingAgentBanned: Boolean(h.buyingAgentBanned),
        }));
      }
    }
    return {
      distributionMode: args.distributionMode || 'buying_agent',
      matchedRegulations: matched,
      officialPortals: kc.officialPortals,
      webToolUrl: 'https://ttthkim-hue.github.io/tonggwapass/kc-label/',
    };
  }

  if (name === 'tonggwapass_audit_mfds_2026') {
    const mfds = await loadDataset('mfds-rules.json');
    const text = String(args.text || '');
    const category = args.category || 'general_cosmetic';
    const findings = [];
    for (const rule of mfds.rules) {
      if (!rule.appliesTo.includes(category)) continue;
      const re = new RegExp(rule.pattern, rule.flags);
      const hits = [...text.matchAll(re)].map((m) => m[0]);
      if (hits.length > 0) {
        findings.push({
          ruleId: rule.id,
          categoryLabel: rule.categoryLabel,
          severity: rule.severity,
          matchedExpressions: [...new Set(hits)],
          lawClause: rule.lawClause,
          penalty: rule.penalty,
          alternatives: rule.alternatives,
        });
      }
    }
    return {
      category,
      violationCount: findings.length,
      findings,
      webToolUrl: 'https://ttthkim-hue.github.io/tonggwapass/mfds-check/',
    };
  }

  if (name === 'tonggwapass_convert_fda_inci') {
    const ingDb = await loadDataset('ingredients.json');
    const claimsDb = await loadDataset('fda-claims.json');
    const norm = (s) => s.trim().replace(/\([^)]*\)/g, '').replace(/\s+/g, '').toLowerCase();
    const lookup = new Map();
    for (const rec of ingDb.ingredients) {
      lookup.set(norm(rec.ko), rec);
      lookup.set(norm(rec.inci), rec);
      for (const a of rec.aliases || []) lookup.set(norm(a), rec);
    }
    const protectedStr = String(args.ingredientsText || '').replace(/(\d),(\d)/g, '$1__NUMCOMMA__$2');
    const tokens = protectedStr
      .split(/[,\n;/·]+/)
      .map((s) => s.replace(/__NUMCOMMA__/g, ',').trim())
      .filter(Boolean);

    const mapped = tokens.map((raw) => {
      const rec = lookup.get(norm(raw));
      return rec
        ? { input: raw, matched: true, inci: rec.inci, unii: rec.unii, euAllergen: Boolean(rec.euAllergen), fdaOtcActive: Boolean(rec.fdaOtcActive), note: rec.fdaNote || null }
        : { input: raw, matched: false, inci: null, unii: null, euAllergen: false, fdaOtcActive: false, note: '수동 확인 필요' };
    });

    const labelText = String(args.labelCopyText || '');
    const drugClaims = [];
    for (const rule of claimsDb.drugClaimRules) {
      const re = new RegExp(rule.pattern, rule.flags);
      const hits = [...labelText.matchAll(re)].map((m) => m[0]);
      if (hits.length > 0) {
        drugClaims.push({
          category: rule.category,
          matched: [...new Set(hits)],
          rule: rule.rule,
          safeAlternative: rule.safeAlternative,
        });
      }
    }

    return {
      matchedCount: mapped.filter((m) => m.matched).length,
      totalCount: mapped.length,
      inciList: mapped.map((m) => m.inci || `[수동확인: ${m.input}]`).join(', '),
      ingredients: mapped,
      drugClaims,
      webToolUrl: 'https://ttthkim-hue.github.io/tonggwapass/fda-mocra/',
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = req;
  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'tonggwapass-mcp', version: '1.1.0' },
        },
      });
    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'tools/call') {
      const data = await runTool(params?.name, params?.arguments || {});
      send({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] },
      });
    } else if (id !== undefined) {
      send({ jsonrpc: '2.0', id, result: {} });
    }
  } catch (err) {
    if (id !== undefined) {
      send({
        jsonrpc: '2.0',
        id,
        error: { code: -32000, message: err instanceof Error ? err.message : String(err) },
      });
    }
  }
});
