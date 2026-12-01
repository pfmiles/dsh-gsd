# Requirements: dsh-gsd

**Defined:** 2026-11-27
**Milestone:** v2.0 — 上下文预算（Context Budget）
**Core Value:** 一条命令装好、声明式可回滚的 GSD —— 如果其他都失败，`dsh plugin add dsh-gsd` → 重启 → `/gsd-health` 可用这条链路必须成立。

> 本里程碑两件事：把基线抬到 **DSH 0.2.2-rc.5 + GSD 1.23.0**，并让插件第一次能**精确感知 DSH 会话的上下文占用**（把 `ctx.tokenMeter` 的真数字交到 agent 手里），从而在 50% 主动腾挪、把宿主 80% 的 lossy 压缩留作兜底。
> 来源：[`teamclaw-context-control-dsh-gsd-analysis.md`](../../teamclaw-context-control-dsh-gsd-analysis.md)（2026-11-10 专题探查）§4 推荐路径。

## v2 Requirements

### 基线（BASE）

- [x] **BASE-01**: GSD 引擎升级到 `@opengsd/gsd-core@1.23.0`（skills 仍 72 个）；三种取件档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`）构建均 exit 0，`THIRD-PARTY-NOTICES.md` 新增 1.23.0 canonical 行（`dist.shasum` + `dist.integrity`），双 gate A/B/C 通过
- [x] **BASE-02**: 插件版本升到 `1.23.0-<rev>.dsh022`，`pins.json`（`version` / `dshRc` / bridge / peer）与本仓库单测、README、CHANGELOG 同步；`check-pins --offline` 全绿

### 上下文预算（CTX）

- [x] **CTX-01**: 插件注册一个 agent 可调用的工具 `read_context_budget`（`ctx.tools.register(defineTool(...))`，`output.schema` + `render` 必填），返回 `{ available, pressureTokens, projectedTokens, contextWindow, usedPct, level, compactionRatio?, source }`；`usedPct = pressureTokens / contextWindow * 100`（1 位小数），`level` 分档 `ok | notice | warn | critical`（阈值 50 / 65 / 75，可由入参覆盖）。数据来源按 rc.5 实测：`ctx.tokenMeter.contextPressure(session)` 只给 `{pressureTokens, contextWindow}`，`projectedTokens` 必须读会话投影 `ctx.sessionProjections.snapshot(session, ['contextPressure']).values.contextPressure`
  - **前向注记（2026-11-29，Phase 7，D-07）：** 实现按 D-06 保留了 5 档——`level` 实际返回 `ok | notice | warn | critical | unavailable` 五档。第 5 档 `unavailable` **只在** `available:false`（服务不可用的**降级态**）时出现，是降级态标记、**不是**用量分档；用量判定仍是四档，阈值 50 / 65 / 75 不变。依据：`context-budget.js` 的 `LEVELS` 与 `context-budget-tool.js` 的 `OUTPUT_SCHEMA`（`level` 的 `enum`）两处已一致（D-06），收窄到四档需同步改这两处已落地物，故以本注记对齐判据而非改写上述历史签字。
- [x] **CTX-02**: session 只能从工具回调的 `exec.agent.session` 取（宿主**没有** `session` 服务，`inject:['session']` 会永远 pending）；`exec.agent` 可缺省，缺省时返回结构化错误而非抛异常；不同会话互不串值，同会话连续调用读数单调不减（压缩点除外）
- [x] **CTX-03**: 宿主未提供 `tokenMeter` 服务或读数缺失时，工具返回 `{ available:false, reason }`，不抛未捕获异常，不影响同一会话内其它工具
- [x] **CTX-04**: GSD skill 接线：`gsd-execute-phase` / `gsd-progress` 的波界与阶段门在检查点调用该工具，按 `level` 给出 advisory（≥notice 提示收敛、≥warn 建议腾挪/换会话、critical 停手），**只告知不硬拦**
- [x] **CTX-05**: 双层分工成文（README 双语 + skill 文案）：skill 在 50% 主动腾挪，harness 在 ~80%（`compaction-basic` `.8`）lossy 压缩兜底；工具输出携带 `compactionRatio` 以便 agent 判断距离兜底还有多远
- [x] **CTX-06**: `/gsd-health` 增加 context 能力自检项：工具是否已注册、`tokenMeter` 是否可用、当前会话读数（不可用时如实报 unavailable 而非失败）

### 验证（VER）

- [x] **VER-01**: 纯函数单测覆盖：`usedPct` 计算与四舍五入、`level` 四档边界（49.9/50/65/75）、缺失字段降级、阈值入参覆盖
- [x] **VER-02**: 真实会话 UAT：在 3091 验证实例里调用 `read_context_budget`，读数与宿主报告同源（同 session、同 `contextWindow`）；灌入大内容跨过 50% 后，skill 在下一个检查点给出腾挪 advisory
- [x] **VER-03**: 回归门不破：52+ 项测试全绿、回归矩阵全格、72 skills、hooks 两行、`row-probe` 通过、`check-pins --offline` 全绿

### 打包与安装（PKG）

- [x] **PKG-01**: bundle patch 的 hooks 行改指**本包导出**（如 `dsh-gsd/bridge`，由 `bridge.js` re-export 上游 `Config` / `apply` / `inject` / `name`），使兼容判定读的是本包自有 manifest 的 `engines.dsh`，而非上游桥接包的精确 pin peer；`package.json` 的 `exports` / `files` 同步，`npm pack` 产物含 `bridge.js`。依据：上游桥接包无 `engines.dsh`、7 条 dsh peer 全为精确 pin（闸门过滤器跳过 `@deepseek-ai/cordis`，实际比对 7 条），任何 rc 前进都会让旧版 `dsh plugin add dsh-gsd` 在安装后扫描阶段回滚
- [x] **PKG-02**: `engines.dsh` 定为 `"*"` 全量放行（用户裁定 D-01：任何 dsh 安装零拦截、零豁免；已实测 dsh 版本记入 `pins.json` `tested` 备忘与 README 对照表，不实测不拦），`pins.json` 的 `dshRange:"*"` / `matrix`（6 实测备忘格 + gsd 回归档格）与之同步，`check-pins --offline` 与全量测试全绿
- [x] **PKG-03**: 第三方安装路径可复核：一次性 `mkdtemp` home（真实 `~/.dsh` 只读）的新 profile 里 `dsh plugin add dsh-gsd` 一次成功、无需 `allow-version`，启动日志无 `disabling profile plugin` 行；README 双语给出 dsh ↔ dsh-gsd 对照表，旧版本 `deprecate` 消息指向正确版本

## Out of Scope

| Feature | Reason |
| --- | --- |
| 机器强制切会话 / 硬拦截 | 与分析文档 §1.4、§2.4 一致：GSD 在 CC 侧也只是 advisory；硬拦会覆盖用户意图 |
| 自建 token 计量（读 provider usage 自行累加） | 宿主 `ctx.tokenMeter` 已是真数字（含 `cacheRead/cacheWrite`），重复实现只会漂移 |
| 往 system prompt 周期性注入状态（分析文档方案 B） | 侵入面大、每步都花 token；工具按需调用更省 |
| 改 `compaction-basic` 的 80% 阈值 | 宿主行为，不属插件；只在文档里对齐分工 |
| teamclaw-goal 侧改造 | 另一个仓库/技能集；本里程碑只交付 DSH 侧的测量能力与 GSD skill 接线 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| BASE-01 | Phase 6 | Complete |
| BASE-02 | Phase 6 | Complete |
| CTX-01 | Phase 7 | Complete |
| CTX-02 | Phase 7 | Complete |
| CTX-03 | Phase 7 | Complete |
| CTX-04 | Phase 8 | Complete |
| CTX-05 | Phase 8 | Complete |
| CTX-06 | Phase 8 | Complete |
| PKG-01 | Phase 8.1 | Complete |
| PKG-02 | Phase 8.1 | Complete |
| PKG-03 | Phase 8.1 | Complete |
| VER-01 | Phase 7 | Complete |
| VER-02 | Phase 9 | Complete |
| VER-03 | Phase 9 | Complete |

**Coverage:**
- v2 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0 ✓

---
*Requirements defined: 2026-11-27*
*Last updated: 2026-12-01 after Phase 9 (VER-02/VER-03 Complete)*
