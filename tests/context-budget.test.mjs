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
  resolveReading,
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

test('⑤ resolveReading：meter 缺席时降级（available:false + level unavailable + source none + reason 含 tokenMeter），不抛', () => {
  const r = resolveReading({ meter: undefined, session: {} })
  assert.equal(r.available, false)
  assert.equal(r.level, 'unavailable')
  assert.equal(r.source, 'none')
  assert.match(r.reason, /tokenMeter/)
})

test('⑥ resolveReading：服务抛错被接住 —— reason 以 contextPressure failed: 开头且含受控 message，不抛', () => {
  const meter = { contextPressure() { throw new Error('boom') } }
  const r = resolveReading({ meter, session: {} })
  assert.equal(r.available, false)
  assert.equal(r.source, 'none')
  assert.ok(r.reason.startsWith('contextPressure failed: '), `reason must carry the fixed prefix, got: ${r.reason}`)
  assert.match(r.reason, /boom/)
})

test('⑦ resolveReading：投影缺席或抛错不影响主读数（tokenMeter 归因、不出 projectedTokens 键），投影给到才收 both', () => {
  const meter = { contextPressure: () => ({ pressureTokens: 500_000, contextWindow: 1_000_000 }) }
  const noProjections = resolveReading({ meter, projections: undefined, session: {} })
  assert.equal(noProjections.available, true)
  assert.equal(noProjections.source, 'tokenMeter')
  assert.ok(!('projectedTokens' in noProjections), 'projectedTokens must be omitted when the projection is unavailable')
  const throwingProjections = resolveReading({ meter, projections: { snapshot() { throw new Error('proj') } }, session: {} })
  assert.equal(throwingProjections.available, true)
  assert.equal(throwingProjections.source, 'tokenMeter')
  assert.ok(!('projectedTokens' in throwingProjections))
  const withProjection = resolveReading({
    meter,
    projections: { snapshot: () => ({ values: { contextPressure: { projectedTokens: 310_000 } } }) },
    session: {},
  })
  assert.equal(withProjection.available, true)
  assert.equal(withProjection.source, 'both')
  assert.equal(withProjection.projectedTokens, 310_000)
})

test('⑧ resolveReading：session 缺席时降级（reason 固定短语、source none），不抛（CTX-02 的 exec.agent 可缺省）', () => {
  const meter = { contextPressure: () => ({ pressureTokens: 123, contextWindow: 1000 }) }
  const r = resolveReading({ meter, session: undefined })
  assert.equal(r.available, false)
  assert.equal(r.source, 'none')
  assert.match(r.reason, /no owning agent session/)
})

test('⑨ resolveReading：阈值自相矛盾被接住 —— 固定前缀 reason（thresholds must satisfy notice <= warn <= critical）、阈值回落 DEFAULT_THRESHOLDS（F-02 空参折算）、不二次抛', () => {
  const r = resolveReading({ session: {}, thresholds: { notice: 90, warn: 65, critical: 10 } })
  assert.equal(r.available, false)
  assert.equal(r.source, 'none')
  assert.ok(r.reason.startsWith('thresholds must satisfy notice <= warn <= critical'), `reason must carry the fixed prefix, got: ${r.reason}`)
  assert.equal(r.noticePct, DEFAULT_THRESHOLDS.notice)
  assert.equal(r.warnPct, DEFAULT_THRESHOLDS.warn)
  assert.equal(r.criticalPct, DEFAULT_THRESHOLDS.critical)
})

test('⑩ resolveReading：同一会话读数非递减（允许相等）、两会话各算各的互不覆盖 —— 工具不记忆（D-10/D-17）', () => {
  const seq = new Map()
  const meter = {
    contextPressure: (session) => {
      const i = (seq.get(session) ?? 0)
      seq.set(session, i + 1)
      const tokens = session === 'a' ? [100_000, 100_000, 300_000][Math.min(i, 2)] : 650_000
      return { pressureTokens: tokens, contextWindow: 1_000_000 }
    },
  }
  const p1 = resolveReading({ meter, session: 'a' }).usedPct
  const p2 = resolveReading({ meter, session: 'a' }).usedPct
  const p3 = resolveReading({ meter, session: 'a' }).usedPct
  assert.equal(p1, 10)
  assert.equal(p2, 10) // 同一 step 内连调可取相等值（D-17：非递减，不写严格递增）
  assert.equal(p3, 30)
  assert.ok(p2 >= p1, `readings must be non-decreasing: ${p2} >= ${p1}`)
  assert.ok(p3 >= p2, `readings must be non-decreasing: ${p3} >= ${p2}`)
  const q = resolveReading({ meter, session: 'b' }).usedPct
  assert.equal(q, 65) // 会话 b 按自己的读数算（650000 / 1000000），不是 a 的延续
  assert.notEqual(q, p3) // 两会话互不相等、互不覆盖
})

test('⑪ budgetReport：compactionRatio 显式传入用显式值（0.7 → 剩余 20）、缺省与非法值回落常量且不抛（D-13）', () => {
  const explicit = budgetReport({ pressureTokens: 500_000, contextWindow: 1_000_000, compactionRatio: 0.7 })
  assert.equal(explicit.compactionRatio, 0.7)
  assert.equal(explicit.remainingToCompactionPct, 20) // 70 - 50
  const fallback = budgetReport({ pressureTokens: 524_288, contextWindow: 1_048_576 })
  assert.equal(fallback.compactionRatio, HARNESS_COMPACTION_RATIO)
  assert.equal(fallback.remainingToCompactionPct, 30) // 80 - 50
  assert.equal(budgetReport({ pressureTokens: 500_000, contextWindow: 1_000_000, compactionRatio: 1.5 }).compactionRatio, HARNESS_COMPACTION_RATIO)
  assert.equal(budgetReport({ pressureTokens: 500_000, contextWindow: 1_000_000, compactionRatio: 'x' }).compactionRatio, HARNESS_COMPACTION_RATIO)
})

test('⑫ resolveReading：矛盾阈值与 session 缺席同时发生时按「阈值优先」固定顺序结构化降级、绝不抛（D-08 优先序 + CTX-02 永不抛的组合守卫）', () => {
  // 两个降级条件同时成立：normalizeThresholds 必须先于 session 判定执行。
  // 若将来把 session 判定挪到 try/catch 之前（全走降级时最容易发生），矛盾阈值
  // 会以未接住的 RangeError 打穿 resolveReading —— 工具调用直接失败（CTX-02/CTX-03
  // 的原始失效模式），而既有 ⑧ 与 ⑨ 单独用例全都还是绿的：本条就是那个静默回归的守卫。
  const r = resolveReading({ session: undefined, thresholds: { notice: 90, warn: 65, critical: 10 } })
  assert.equal(r.available, false)
  assert.equal(r.level, 'unavailable')
  assert.equal(r.source, 'none')
  assert.ok(r.reason.startsWith('thresholds must satisfy notice <= warn <= critical'), `thresholds must win over the session check, got: ${r.reason}`)
  // 空参折算的证据（F-02）：阈值回落到 DEFAULT_THRESHOLDS，而不是保留矛盾值。
  assert.equal(r.noticePct, DEFAULT_THRESHOLDS.notice)
  assert.equal(r.warnPct, DEFAULT_THRESHOLDS.warn)
  assert.equal(r.criticalPct, DEFAULT_THRESHOLDS.critical)
})

test('⑬ resolveReading：畸形投影值（null / 对象 / 字符串 / NaN / 负数）不得宣称 both、不得泄漏 projectedTokens 键（WR-01 单一谓词守卫）', () => {
  const meter = { contextPressure: () => ({ pressureTokens: 500_000, contextWindow: 1_000_000 }) }
  const projectionOf = (projectedTokens) => ({
    snapshot: () => ({ values: { contextPressure: { projectedTokens } } }),
  })
  // 投影缺值场景里 null 并非不可思议（07-REVIEW WR-01 实测复现的 5 组畸形值）。
  // 宿主给的任何非「有限非负数字」都必须与「投影没给」同构：source 归因 tokenMeter，
  // 且返回值绝不出现 projectedTokens 键 —— 归因谓词与在场谓词必须同一份布尔。
  for (const malformed of [null, {}, 'garbage', Number.NaN, -100]) {
    const r = resolveReading({ meter, projections: projectionOf(malformed), session: {} })
    assert.equal(r.available, true)
    assert.equal(r.source, 'tokenMeter', `malformed projection ${String(malformed)} must not be claimed as 'both'`)
    assert.ok(!('projectedTokens' in r), `malformed projection ${String(malformed)} must not leak a projectedTokens key`)
  }
  // 同谓词直测 budgetReport：负数满足 Number.isFinite 但不满足 >= 0，必须被输出守卫拒掉；
  // source 未显式声明时，回溯归因也必须走同一谓词（不能自己推出一个 'both'）。
  const direct = budgetReport({ pressureTokens: 123, contextWindow: 1000, projectedTokens: -100 })
  assert.ok(!('projectedTokens' in direct))
  assert.equal(direct.source, 'tokenMeter')
})
