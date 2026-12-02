---
phase: 10-gsd-1-24-0
reviewed: 2026-12-02T17:52:00Z
depth: standard
files_reviewed: 13
files_reviewed_list:
  - THIRD-PARTY-NOTICES.md
  - build.mjs
  - BUILD.md
  - CHANGELOG.md
  - build/assets/pins.json
  - package.json
  - tests/version.test.mjs
  - tests/docs-consistency.test.mjs
  - .github/workflows/compat-matrix.yml
  - tests/notices-consistency.test.mjs
  - tests/build-docs-rotation.test.mjs
  - tests/on-crash-chain.test.mjs
  - tests/upgrade-surface.test.mjs
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: issues_found
---

# Phase 10: Code Review Report

**Reviewed:** 2026-12-02T17:52:00Z
**Depth:** standard
**Files Reviewed:** 13
**Status:** issues_found

## Summary

本轮复核 phase 10（vendored engine `@opengsd/gsd-core` 1.23.0 → 1.24.0）的 13 个 scoped 文件，以 `3c6b974` 为 base 逐条核对 diff。

**旋转一致性核验结论（全部通过）：**
- compat-matrix 7 格与 `build/assets/pins.json` 单一真源完全一致：6 个 `matrix.dsh`/`tested` 实测值 × `matrix.gsd[0]`(1.24.0) + `lines.022.dsh`(0.2.2-rc.5) × `matrix.gsd[1]`(1.23.0) 回归档；`tests/compat-matrix.test.mjs` ② 的推导等值断言（含幽灵格/重复格负向）实跑绿。
- BUILD.md 旋转干净：`1.23.0` 全文件 0 残留，`1.24.0` 锚 12 处（≥11 阈值）；历史 `1.20.1` 负向 fixture 叙事与 §⑦ 表按“勿动行”语义保留。
- THIRD-PARTY-NOTICES 1.24.0 canonical 行与 BUILD.md §⑦ 表、`tests/notices-consistency.test.mjs` ROW_1240 三者逐字节一致；`build.mjs` 的 `checkTarballIntegrity` 列序（cells[3]=shasum / cells[4]=integrity）与该行对齐；三旧行仍被字节级守卫锁定（回归档构建依赖的 1.23.0 行在位）。
- `build.mjs:320` 默认值与 `:321` 格式 regex 相洽（notice-consistency ② 逐字锚实跑绿），本次 diff 只动了默认字面量与注释。
- 实测：静态子集 7 个文件 47 条用例全绿（含 ⑯ 活体计数 89==89、on-crash-chain 与 upgrade-surface 对现构建树的真跑）。

**说明（环境限制）：** 本环境不存在 `~/.claude/gsd-core/references/necessity-review.md` 与 `cicd-review-patterns.md`，因此 omit `necessity:` 计数；CI/CD 检查按标准清单执行。工作目录无 `CLAUDE.md` 与 `.claude/skills`/`.agents/skills`。

发现 1 条 Warning（测试可靠性）与 3 条 Info（锚点/文档硬化），无 Critical。旋转的机器面与数据面本身没有发现问题。

## Warnings

### WR-01: on-crash-chain ① 断言 1.24.0 专属内容，却无引擎版本前置条件 —— 绿色依赖 build-smoke 在字母序上先跑完重建

**File:** `tests/on-crash-chain.test.mjs:20-33`
**Issue:** ① 断言 built `hooks/gsd-secret-read-guard.js` 消费 `GSD_SECRET_READ_GUARD_ON_CRASH` 且存在 `process.env.GSD_SECRET_READ_GUARD_ON_CRASH === 'deny'` 判定——这是 1.24.0 上游新增属性（测试文案自证：“1.24 secret-read-guard does not consume…”）。但 skip 条件只检查两个文件**存在**（`productTreeBuilt`，:20），不检查 `gsd-core/VERSION` 是否为 `pins.matrix.gsd[0]`（1.24.0）。产物树是 gitignored 的构建输出，其引擎版本取决于**上次**成功构建：

1. CI 七格矩阵的回归档格（`0.2.2-rc.5` × `1.23.0`）中，“build + gates”步以 `GSD_VERSION=1.23.0 node build.mjs` 重建（`.github/workflows/compat-matrix.yml:93`），随后“完整测试”步开头树是 **1.23.0**。① 要转绿必须靠 `tests/*.test.mjs` glob 的构建顺序里 build-smoke（字母序第 3）先于 on-crash-chain（字母序第 7）运行并把树原地重建回 1.24.0（`tests/build-smoke.test.mjs:65`，GSD_VERSION 取自 `matrix.gsd[0]`）。
2. 该顺序依赖是**隐式**的：build-smoke 的 `canBuild` 前置探测（`.build-cache` 缺席 + `npm view` 15s 超时）失败时整体 `t.skip`（`build-smoke.test.mjs:53-57`），树停留在 1.23.0 → on-crash-chain ① 对 1.23.0 的 guard 判红（假红，非判据成立）；文件改名（如 `00-crash-chain.test.mjs`）打破字母序同样触发。
3. 本地同理：维护者用 `GSD_VERSION=1.23.0` 做过取证构建后，在离线冷缓存下跑 `npm test` → 假红。

即：该守卫的 green 依赖“build-smoke 先重建、且重建成功”，而它自己没有任何版本判别；skip 条件与断言内容存在版本语义缺口。

**Fix:** ① 在文件顶部加引擎版本前置，与 build-smoke 相同的单一真源口径：
```js
const PINS = JSON.parse(readFileSync(join(ROOT, 'build', 'assets', 'pins.json'), 'utf8'))
const TREE_VERSION = (() => {
  try { return readFileSync(join(ROOT, 'gsd-core', 'VERSION'), 'utf8').trim() } catch { return '' }
})()
// ① 的 skip 条件追加：
// || TREE_VERSION !== PINS.matrix.gsd[0]
// skip 文案点名：ON_CRASH 消费面是 1.24.0 专属属性，当前产物树引擎为 <TREE_VERSION>
```
（② 的 run.cjs 来自 `build/assets/dsh-gsd-suite-run.cjs` canonical 拷贝、与引擎版本无关，无需前置。）在回归档格里该 case 有意 skip 而非对旧树断言；1.24.0 树上的 fail-closed 语义不变，假红通道被消掉。

## Info

### IN-01: build-docs-rotation ⑤ 的 `77` 令牌锚已失去“活体计数”语义 —— 现只匹配历史注记“回填原为 70/7@77”

**File:** `tests/build-docs-rotation.test.mjs:66`
**Issue:** 断言消息与测试意图是“:16 live-count line lost its 77 token”，但本次旋转把活体计数从 77 抬到 89，`BUILD.md:16` 全文仅剩 **1 处** `77`，位于历史注记 `…回填原为 70/7@77…`。也就是说该锚现在守护的是历史流水账文字而不是活体计数——某人顺手裁剪这句历史注记会让测试假红，且消息与实际内容不符。真正的活体计数一致性已由 `docs-consistency` ⑯ 的“预期 89 == 注册行总数”自校验承担。
**Fix:** 把 ⑤ 的 `line16.includes('77')` 改为对当前活体计数令牌的显式锚，例如 `line16.includes('预期 89')`（与 ⑯ 同口径），或删除该子断言并让 ⑯ 独担计数守卫；至少把断言消息改成“历史注记 77 令牌”以免误导。

### IN-02: BUILD.md §⑦ 的 canonical 采样命令仍是 `@1.20.1`，与同段 1.24.0 canonical 记录表并存，按字面照抄会核对错版本

**File:** `BUILD.md:23`（对照 `BUILD.md:41`、`BUILD.md:142-149`）
**Issue:** §①（:41）要求“目标版本变更先跑 §⑦ 交叉核对把新版本 canonical 值写进 NOTICES”，而 §⑦ 的“采样核对命令（canonical）”示例仍是 `npm view @opengsd/gsd-core@1.20.1 dist.integrity dist.shasum …`（:23 同款保留），紧邻的 canonical 记录表却是 1.24.0（:142-149）。下次旋转时按字面执行的行维护者会拿到 1.20.1 的旧值去跟新表对照，必然报“漂移”。该 1.20.1 字面保留有测试④守护（“historical 1.20.1 cross-check narrative must survive rotation”），是有意保留，问题只在原位没有说破“这是历史归档示例”。
**Fix:** 在 :23 或被保留命令行旁加半句注释标注该示例为 1.20.1 审计叙事的历史保留形态，并给出当前口径示例（`npm view @opengsd/gsd-core@1.24.0 …` 或直接指向 :142 记录表为当前值）；不改测试④的负向语义。

### IN-03: “路径改写面 295 → 298”/“rewrote paths in 298 files” 无任何机器断言，纯散文可静默漂移

**File:** `BUILD.md:26`、`CHANGELOG.md:12`（对照 `tests/build-docs-rotation.test.mjs:37-39`、`tests/build-smoke.test.mjs:65`）
**Issue:** 两个文档里的改写文件数“298”是本次升级的观察记录，但 build-docs-rotation ② 的正则写的是 `rewrote paths in \d+ files`——任意数字都过；build-smoke 用 `stdio: 'pipe'` 跑真实构建却不解析/断言输出的 `rewrote paths in N files`（counter 由 `build.mjs` 每轮实算）。下一次升级若只改版本锚而忘记同步 298，两处数字互不一致或与真实 counter 不符，没有任何守卫变红。
**Fix:** 低成本做法：把 build-docs-rotation ② 的正则由 `\d+` 收紧为当前声明值 `298`（旋转时随锚一起换，是既有的“旋转即编辑测试”纪律）；更硬的版本：build-smoke 在 `execFileSync` 输出上断言 `rewrote paths in 298 files`（从 BUILD.md 无法反向取数时，可在 pins.json 增补或在测试内与 CHANGELOG/BUILD 两处数字做一致性比对）。

---

_Reviewed: 2026-12-02T17:52:00Z_
_Reviewer: gsd-code-reviewer (agent-17)_
_Depth: standard_
