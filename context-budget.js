// context-budget.js — `read_context_budget`: 把 DSH 的**真**上下文数字交给 agent。
//
// 为什么是"插件 → 工具"而不是 hook：DSH 的计量面是 Cordis 服务（`ctx.tokenMeter`），
// 没有 Claude Code 式的 context hook；而且 token-meter 的设计边界是"不添加模型可见
// 内容、不在 loop 里做决策"（见其 README）。所以唯一合法的出口是 agent 主动调用一个
// 工具——测量与告知归插件，腾挪决策仍归 skill。
//
// 版本契约（dsh 0.2.2-rc.5 源码实测，2026-11-27）：
//   - `ctx.tokenMeter.contextPressure(session)` → `{ pressureTokens?, contextWindow? }`
//     （**不含** projectedTokens；探查文档 §3.2 的写法需要按此修正）
//   - `projectedTokens` 只在会话投影里：
//     `ctx.sessionProjections.snapshot(session, ['contextPressure']).values.contextPressure`
//   - session 只能从工具回调的 `exec.agent.session` 取：宿主**没有** `session` 服务，
//     `inject: ['session']` 会永远 pending。

/**
 * 默认分档（百分比，按 usedPct 判定）：ok < notice < warn < critical。
 *
 * 出处——承袭 GSD 原版既有策略、在 DSH 真实窗口尺度上重锚，并非新造：
 *  - 65 / 75：上游 gsd-context-monitor.js 的 WARNING / CRITICAL 触发点
 *    （remaining_percentage ≤ 35% / 25%，挂在 auto-compact 阈尺度；⇔ used ≥ 65% / 75%
 *    仅在该阈尺度上成立）。DSH 侧据上游触发点把真实窗口尺度的默认档重锚为 65 / 75——
 *    两个尺度的 used% 相差因子 threshold / window，此处 ⇔ 不做无条件直连。
 *  - 50：上游 gsd-core/references/context-budget.md 分层表 DEGRADING 起点（50–70%）。
 */
export const DEFAULT_THRESHOLDS = Object.freeze({ notice: 50, warn: 65, critical: 75 })

/**
 * 宿主压缩兜底线的**兜底值**：`dsh-compaction-basic` 的默认 `thresholdRatio = 0.8`。
 * 它是可配置的——宿主可读时用宿主的值（`ctx.get('compaction').config.thresholdRatio`），
 * 读不到才回落此常量；此值只作 advisory 参考。
 *
 * D-13 语义限定：这是 **ratio 空间**的估算，不是真实压缩点。真实触发是
 * `floor(min(contextWindow * ratio, contextWindow - reservedOutput - headroomTokens))`
 * （`headroomTokens` 默认 65536，小窗口下 headroom 项会胜出），因此该估算偏乐观。
 */
export const HARNESS_COMPACTION_RATIO = 0.8

export const LEVELS = Object.freeze(['ok', 'notice', 'warn', 'critical', 'unavailable'])

/**
 * `source` 的三值闭集（D-14）：`tokenMeter` 缺席即降级，因此投影不得单独充当来源，
 * `sessionProjections` **不是**合法取值；`both` 表示 tokenMeter 给了 pressure/window、
 * 投影补上了 projectedTokens。schema 的 `enum` 复用本数组，不写第二份字面量。
 */
export const SOURCES = Object.freeze(['tokenMeter', 'both', 'none'])

const num = (value, fallback) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 100 ? value : fallback

/** 归一化阈值：非数字/越界回落默认值；顺序颠倒时抛错（调用方给了自相矛盾的参数）。 */
export function normalizeThresholds(thresholds = {}) {
  const notice = num(thresholds.notice, DEFAULT_THRESHOLDS.notice)
  const warn = num(thresholds.warn, DEFAULT_THRESHOLDS.warn)
  const critical = num(thresholds.critical, DEFAULT_THRESHOLDS.critical)
  if (!(notice <= warn && warn <= critical)) {
    throw new RangeError(`thresholds must satisfy notice <= warn <= critical (got ${notice} / ${warn} / ${critical})`)
  }
  return { notice, warn, critical }
}

/** usedPct → 四档；非有限数返回 unavailable。 */
export function levelOf(usedPct, thresholds = DEFAULT_THRESHOLDS) {
  if (typeof usedPct !== 'number' || !Number.isFinite(usedPct)) return 'unavailable'
  if (usedPct >= thresholds.critical) return 'critical'
  if (usedPct >= thresholds.warn) return 'warn'
  if (usedPct >= thresholds.notice) return 'notice'
  return 'ok'
}

export const round1 = (n) => Math.round(n * 10) / 10

/** 「可用投影数」谓词（单一真源）：有限非负数字才算数。`resolveReading` 的 source 归因与
 * `budgetReport` 的 projectedTokens 输出守卫共用**这一份**布尔 —— 畸形投影
 * （null / NaN / 字符串 / 对象 / 负数）与「不输出 projectedTokens 键」永远同真同假，
 * 绝不宣称一个并不在场的来源（WR-01）。 */
const isUsableProjection = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0

/** 纯函数：把宿主读数折算成工具返回值（不含任何 I/O，单测直接覆盖）。 */
export function budgetReport({ pressureTokens, projectedTokens, contextWindow, source, thresholds, compactionRatio } = {}) {
  const t = normalizeThresholds(thresholds)
  const ratio = typeof compactionRatio === 'number' && compactionRatio > 0 && compactionRatio <= 1
    ? compactionRatio
    : HARNESS_COMPACTION_RATIO
  const floor = {
    available: false,
    level: 'unavailable',
    noticePct: t.notice,
    warnPct: t.warn,
    criticalPct: t.critical,
    source: 'none',
  }
  if (typeof contextWindow !== 'number' || !Number.isFinite(contextWindow) || contextWindow <= 0) {
    return { ...floor, reason: 'contextWindow is unavailable for this session' }
  }
  if (typeof pressureTokens !== 'number' || !Number.isFinite(pressureTokens) || pressureTokens < 0) {
    return { ...floor, reason: 'pressureTokens is unavailable for this session' }
  }
  const usedPct = round1((pressureTokens / contextWindow) * 100)
  const report = {
    available: true,
    level: levelOf(usedPct, t),
    source: source === 'tokenMeter' || source === 'both'
      ? source
      : source === undefined
        ? (isUsableProjection(projectedTokens) ? 'both' : 'tokenMeter')
        : 'none',
    usedPct,
    pressureTokens: Math.round(pressureTokens),
    contextWindow: Math.round(contextWindow),
    noticePct: t.notice,
    warnPct: t.warn,
    criticalPct: t.critical,
    compactionRatio: ratio,
    remainingToCompactionPct: round1(Math.max(0, ratio * 100 - usedPct)),
  }
  if (isUsableProjection(projectedTokens)) {
    report.projectedTokens = Math.round(projectedTokens)
  }
  return report
}

/** 纯函数：把可选的宿主服务折算成工具返回值。服务全部由调用方注入，本函数不做 I/O、不 import 宿主包。 */
export function resolveReading({ meter, projections, compaction, session, thresholds } = {}) {
  let t
  try {
    t = normalizeThresholds(thresholds)
  } catch (error) {
    // 阈值自相矛盾：工具永不失败（D-08）。⚠ 不能把原 thresholds 再喂给 budgetReport ——
    // 它会二次抛 RangeError（F-02）；空参折算即落回 DEFAULT_THRESHOLDS。
    return { ...budgetReport({}), reason: error && error.message ? error.message : error }
  }
  if (!session) {
    return { ...budgetReport({ thresholds: t }), reason: 'no owning agent session (call this tool inside an agent turn)' }
  }
  if (meter === undefined || typeof meter.contextPressure !== 'function') {
    return { ...budgetReport({ thresholds: t }), reason: 'tokenMeter service is unavailable in this profile' }
  }
  let pressure = {}
  try {
    pressure = meter.contextPressure(session) ?? {}
  } catch (error) {
    return { ...budgetReport({ thresholds: t }), reason: `contextPressure failed: ${error && error.message ? error.message : error}` }
  }
  let projectedTokens
  try {
    const snapshot = projections && typeof projections.snapshot === 'function'
      ? projections.snapshot(session, ['contextPressure'])
      : undefined
    projectedTokens = snapshot && snapshot.values && snapshot.values.contextPressure
      ? snapshot.values.contextPressure.projectedTokens
      : undefined
  } catch {
    // 投影是可选增强：读不到就不返回 projectedTokens，绝不影响主读数。
  }
  const ratio = typeof compaction === 'number' && compaction > 0 && compaction <= 1 ? compaction : undefined
  return budgetReport({
    pressureTokens: pressure.pressureTokens,
    projectedTokens,
    contextWindow: pressure.contextWindow,
    thresholds: t,
    compactionRatio: ratio,
    source: isUsableProjection(projectedTokens) ? 'both' : 'tokenMeter',
  })
}

