// context-budget-tool.js — 工具注册层：只做 wiring，纯计算在 context-budget.js。
// 单独成文件的原因：本模块 import 宿主的 `@deepseek-ai/dsh-tools`，而单测（以及无
// node_modules 的本地 checkout）只能安全地 import 纯函数模块。
import { defineTool } from '@deepseek-ai/dsh-tools'

import { budgetReport, HARNESS_COMPACTION_RATIO, LEVELS, normalizeThresholds, round1 } from './context-budget.js'

const fmtTokens = (n) => (n >= 1_000_000 ? `${round1(n / 1_000_000)}M` : n >= 1000 ? `${round1(n / 1000)}k` : `${n}`)

function render({ available, level, usedPct, pressureTokens, contextWindow, projectedTokens, reason, remainingToCompactionPct }) {
  if (!available) return [{ type: 'text', text: `context budget unavailable: ${reason ?? 'unknown reason'}` }]
  const parts = [
    `context: ${usedPct}% used (${fmtTokens(pressureTokens)}/${fmtTokens(contextWindow)} tokens, level ${level})`,
    `${remainingToCompactionPct}pp to the ~${Math.round(HARNESS_COMPACTION_RATIO * 100)}% harness compaction`,
  ]
  if (projectedTokens !== undefined) parts.push(`next request ≈ ${fmtTokens(projectedTokens)} tokens`)
  return [{ type: 'text', text: parts.join('; ') }]
}

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    available: { type: 'boolean', required: true },
    level: { type: 'string', required: true, enum: [...LEVELS] },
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
  let disposer
  ctx.effect(function* () {
    disposer = ctx.tools.register(defineTool({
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
        const session = exec.agent && exec.agent.session
        if (!session) {
          return { ...budgetReport({ thresholds, contextWindow: undefined }), reason: 'no owning agent session (call this tool inside an agent turn)' }
        }
        const meter = ctx.get('tokenMeter')
        if (meter === undefined || typeof meter.contextPressure !== 'function') {
          return { ...budgetReport({ thresholds, contextWindow: undefined }), reason: 'tokenMeter service is unavailable in this profile' }
        }
        let pressure = {}
        try {
          pressure = meter.contextPressure(session) ?? {}
        } catch (error) {
          return { ...budgetReport({ thresholds, contextWindow: undefined }), reason: `contextPressure failed: ${error && error.message ? error.message : error}` }
        }
        let projectedTokens
        try {
          const projections = ctx.get('sessionProjections')
          const snapshot = projections && typeof projections.snapshot === 'function'
            ? projections.snapshot(session, ['contextPressure'])
            : undefined
          projectedTokens = snapshot && snapshot.values && snapshot.values.contextPressure
            ? snapshot.values.contextPressure.projectedTokens
            : undefined
        } catch {
          // 投影是可选增强：读不到就不返回 projectedTokens，绝不影响主读数。
        }
        return budgetReport({
          pressureTokens: pressure.pressureTokens,
          projectedTokens,
          contextWindow: pressure.contextWindow,
          thresholds,
        })
      },
    }))
    yield () => { if (typeof disposer === 'function') disposer() }
  }, 'gsd-context-budget-tool')
}