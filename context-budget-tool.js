// context-budget-tool.js — 工具注册层：只做 wiring，纯计算在 context-budget.js。
// 单独成文件的原因：本模块 import 宿主的 `@deepseek-ai/dsh-tools`，而单测（以及无
// node_modules 的本地 checkout）只能安全地 import 纯函数模块。
import { defineTool } from '@deepseek-ai/dsh-tools'

import { LEVELS, normalizeThresholds, resolveReading, round1, SOURCES } from './context-budget.js'

const fmtTokens = (n) => (n >= 1_000_000 ? `${round1(n / 1_000_000)}M` : n >= 1000 ? `${round1(n / 1000)}k` : `${n}`)

function render({ available, level, usedPct, pressureTokens, contextWindow, projectedTokens, reason, remainingToCompactionPct, source, compactionRatio }) {
  if (!available) return [{ type: 'text', text: `context budget unavailable: ${reason ?? 'unknown reason'}` }]
  const parts = [
    `context: ${usedPct}% used (${fmtTokens(pressureTokens)}/${fmtTokens(contextWindow)} tokens, level ${level}, via ${source})`,
    `${remainingToCompactionPct}pp to the ~${Math.round(compactionRatio * 100)}% harness compaction ratio line (ratio-space estimate; real compaction can trigger earlier once reserved output and headroom are deducted)`,
  ]
  if (projectedTokens !== undefined) parts.push(`next request ≈ ${fmtTokens(projectedTokens)} tokens`)
  return [{ type: 'text', text: parts.join('; ') }]
}

export const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    available: { type: 'boolean', required: true },
    level: { type: 'string', required: true, enum: [...LEVELS] },
    source: { type: 'string', required: true, enum: [...SOURCES] },
    usedPct: { type: 'number' },
    pressureTokens: { type: 'integer' },
    projectedTokens: { type: 'integer' },
    contextWindow: { type: 'integer' },
    noticePct: { type: 'number' },
    warnPct: { type: 'number' },
    criticalPct: { type: 'number' },
    compactionRatio: { type: 'number' },
    remainingToCompactionPct: { type: 'number' },
    reason: { type: 'string' },
  },
}

/**
 * 注册 `read_context_budget` 工具。调用方（index.js）负责 `ctx.tools` 就绪；
 * `tokenMeter` / `sessionProjections` 故意**不**进 inject —— 缺席时要降级返回
 * `available:false`，而不是让整个插件永远 pending（CTX-03）。
 */
export function registerContextBudgetTool(ctx, config = {}) {
  const defaults = normalizeThresholds({
    notice: config.noticePct,
    warn: config.warnPct,
    critical: config.criticalPct,
  })
  return ctx.tools.register(defineTool({
  name: 'read_context_budget',
  description:
    'Report this session\'s real context usage from the DSH token meter. '
    + 'Use it at wave/phase boundaries before opening large work: at notice (default 50%) start converging, '
    + 'at warn (65%) move the work to a fresh session, at critical (75%) stop and save state. '
    + 'Advisory only — it never blocks anything.',
  parameters: {
    noticePct: { type: 'number', description: 'override the notice threshold in percent (default 50)' },
    warnPct: { type: 'number', description: 'override the warn threshold in percent (default 65)' },
    criticalPct: { type: 'number', description: 'override the critical threshold in percent (default 75)' },
  },
  output: { schema: OUTPUT_SCHEMA, render: (_args, value) => render(value) },
  async execute(args, exec) {
    const thresholds = {
      notice: args.noticePct ?? defaults.notice,
      warn: args.warnPct ?? defaults.warn,
      critical: args.criticalPct ?? defaults.critical,
    }
    const compaction = ctx.get('compaction')
    const ratio = typeof compaction?.config?.thresholdRatio === 'number' ? compaction?.config?.thresholdRatio : undefined
    return resolveReading({
      meter: ctx.get('tokenMeter'),
      projections: ctx.get('sessionProjections'),
      compaction: ratio,
      session: exec.agent && exec.agent.session,
      thresholds,
    })
  },
}))
}