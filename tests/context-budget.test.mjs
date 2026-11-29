// tests/context-budget.test.mjs — `read_context_budget` 的纯函数防线。
//
// 只 import 纯计算模块（context-budget.js）：注册层 context-budget-tool.js 需要宿主
// 的 `@deepseek-ai/dsh-tools`，而本地 checkout 无 node_modules，导入它会 ENOTFOUND。
// 口径来自 dsh 0.2.2-rc.5 源码实测：contextPressure() 只给
// { pressureTokens, contextWindow }；projectedTokens 来自会话投影。
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  DEFAULT_THRESHOLDS,
  HARNESS_COMPACTION_RATIO,
  SOURCES,
  budgetReport,
  levelOf,
  normalizeThresholds,
  round1,
} from '../context-budget.js'

test('① levelOf：四档边界（49.9 ok / 50 notice / 65 warn / 75 critical）与不可用值', () => {
  assert.equal(levelOf(49.9), 'ok')
  assert.equal(levelOf(50), 'notice')
  assert.equal(levelOf(64.9), 'notice')
  assert.equal(levelOf(65), 'warn')
  assert.equal(levelOf(74.9), 'warn')
  assert.equal(levelOf(75), 'critical')
  assert.equal(levelOf(Number.NaN), 'unavailable')
  assert.equal(levelOf(undefined), 'unavailable')
  // 自定义阈值同样按闭区间判定
  assert.equal(levelOf(30, { notice: 30, warn: 40, critical: 50 }), 'notice')
  assert.equal(levelOf(50, { notice: 30, warn: 40, critical: 50 }), 'critical')
})

test('② budgetReport：usedPct 一位小数、窗口比值、剩余到压缩线的百分点', () => {
  const r = budgetReport({ pressureTokens: 524_288, contextWindow: 1_048_576 })
  assert.equal(r.available, true)
  assert.equal(r.usedPct, 50)
  assert.equal(r.level, 'notice')
  assert.equal(r.contextWindow, 1_048_576)
  assert.equal(r.compactionRatio, HARNESS_COMPACTION_RATIO)
  assert.equal(r.remainingToCompactionPct, 30) // 80 - 50
  assert.equal(r.source, 'tokenMeter') // 没传 source 时按 D-03 归因：投影没给 projectedTokens ⇒ tokenMeter
  assert.ok(SOURCES.includes(r.source), `source must stay inside the SOURCES domain, got ${r.source}`)
  // 无 projectedTokens 时不出现该键（而不是塞 null/0）
  assert.ok(!('projectedTokens' in r), 'projectedTokens must be omitted when the projection is unavailable')
  const withProjection = budgetReport({ pressureTokens: 300_000, contextWindow: 1_000_000, projectedTokens: 310_400 })
  assert.equal(withProjection.usedPct, 30)
  assert.equal(withProjection.level, 'ok')
  assert.equal(withProjection.projectedTokens, 310_400)
  assert.equal(withProjection.source, 'both') // 投影补上了 projectedTokens ⇒ tokenMeter + 投影 = both
  assert.equal(round1(1.234), 1.2)
  // 超过压缩线时剩余百分点钳到 0，不出现负数
  assert.equal(budgetReport({ pressureTokens: 990_000, contextWindow: 1_000_000 }).remainingToCompactionPct, 0)
})

test('③ budgetReport：窗口/读数缺失时降级为 available:false + 原因，且回显阈值', () => {
  const noWindow = budgetReport({ pressureTokens: 123 })
  assert.equal(noWindow.available, false)
  assert.equal(noWindow.level, 'unavailable')
  assert.match(noWindow.reason, /contextWindow/)
  assert.equal(noWindow.noticePct, DEFAULT_THRESHOLDS.notice)
  assert.equal(noWindow.source, 'none')

  const noPressure = budgetReport({ contextWindow: 1_000_000 })
  assert.equal(noPressure.available, false)
  assert.match(noPressure.reason, /pressureTokens/)
  assert.equal(noPressure.source, 'none')

  const zeroWindow = budgetReport({ pressureTokens: 1, contextWindow: 0 })
  assert.equal(zeroWindow.available, false, 'a zero window must not divide by zero')
  assert.equal(zeroWindow.source, 'none')

  // 反向断言：调用方显式传了 'both'，但降级 floor 必须把它压回 'none'（D-04 / F-06）
  const forcedFloor = budgetReport({ pressureTokens: 123, source: 'both' })
  assert.equal(forcedFloor.source, 'none', 'a caller-supplied source must not survive the degradation floor')
})

test('④ normalizeThresholds：越界回落默认值，顺序颠倒抛 RangeError', () => {
  assert.deepEqual(normalizeThresholds(), DEFAULT_THRESHOLDS)
  assert.deepEqual(normalizeThresholds({ notice: 40, warn: 60, critical: 70 }), { notice: 40, warn: 60, critical: 70 })
  // 越界/非法值回落默认
  assert.deepEqual(normalizeThresholds({ notice: 0, warn: 101, critical: Number.NaN }), DEFAULT_THRESHOLDS)
  assert.throws(() => normalizeThresholds({ notice: 70, warn: 60, critical: 80 }), RangeError)
})