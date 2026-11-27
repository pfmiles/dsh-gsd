# Phase 6: GSD 1.23.0 基线迁移 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-27
**Phase:** 6-gsd-1-23-0
**Areas discussed:** 验收口径

---

## 灰区选择（present_gray_areas）

| Option | Description | Selected |
|--------|-------------|----------|
| 验收口径 | 代码已在树上，BASE-01/02 怎么算「做完」：全链复跑 / 先审后补 / 只跑便宜门 | ✓ |
| 版本号 rev 归属 | `1.23.0-1.dsh022` vs ROADMAP Phase 9 写的「rev 3」 | |
| GSD 轴语义 | `matrix.gsd [1.23.0, 1.20.1]` 的第二格是构建回归档还是仍支持的引擎 | |
| 归属边界 | 注入块（CTX-04/06 语义）与过程性修复算不算 Phase 6 交付物 | |

**User's choice:** 只选了「验收口径」。
**Notes:** 其余三块当时记为未决；用户随后要求「先答完三块再开跑」，同日补问后定案为 D-06 / D-07 / D-08（见文末「补问」）。

---

## 验收口径

### Q1 — 复跑范围

| Option | Description | Selected |
|--------|-------------|----------|
| 先审后补 | 独立 verifier 子代理按 ID 审当前树 → 缺口清单 → 只跑缺口所需命令 | ✓ |
| 全链从零复跑 | 构建 + 58 测试 + check-pins + row-probe 全跑一遍留证，再派 verifier 判 | |
| 只跑便宜门 | 58 测试（内含真实构建 smoke + WR-01 负向）+ check-pins + row-probe | |

**User's choice:** 先审后补
**Notes:** 取舍点是「产出 ID 级判定」且不为「看起来做过」重复构建；代价是接受审计子代理的一轮成本。

### Q2 — 取件档证据

| Option | Description | Selected |
|--------|-------------|----------|
| ① ② ④ 各跑一次 | ① `GSD_TARBALL` 显式档、② 默认缓存档（build-smoke 已覆盖）、④ 临时挪走缓存触发在线 `npm pack`；③ `GSD_PACKAGE_DIR` 只审代码 | ✓ |
| 只补 ①，④ 记 not measured | 在线档以代码审阅 + registry 可达性探测间接为证 | |
| 四档全跑 | 连 ③ 也构造一遍（不在 BASE-01 原文，纯冗余） | |

**User's choice:** ① ② ④ 各跑一次
**Notes:** ④ 档的副作用被明确记录：必须临时 `mv` 走 `.build-cache/opengsd-gsd-core-1.23.0.tgz`，跑完必须移回，且不得让缓存处于缺失状态进入提交。

### Q3 — 判定者

| Option | Description | Selected |
|--------|-------------|----------|
| 审计与判定分开 | 审计子代理只列事实与缺口，我补缺口留证据，再由干净 verifier 子代理逐条判 ID 写 VERIFICATION | ✓ |
| 同一子代理兼审与判 | 省一轮，但它已形成先入判断 | |
| 子代理只审，判定我写 | 最快，但「谁判的」又变成执行者自己 | |

**User's choice:** 审计与判定分开
**Notes:** 直接对应 v1.0 的教训——`PROJECT.md:32` 记 10 个需求 ID「能力有证据、ID 无判定」，执行者自证不构成独立判定。

### Q4 — 修复边界

| Option | Description | Selected |
|--------|-------------|----------|
| 只修判据变红的 | 只有使 BASE-01/02 变红的问题在本 phase 修，其余进 SUMMARY 的 deferred/backlog | ✓ |
| 触及的文件都修 | 本 phase 交付物里的所有事实错误（含陈旧文档句）都修 | |
| 只记录不修 | 一律只记录，包括判据变红的项（留到 Phase 9 回归门） | |

**User's choice:** 只修判据变红的
**Notes:** 已当场举例的两类发现（`BUILD.md:160` 陈旧句、`STATE.md` frontmatter/正文矛盾）按此归入 backlog，不在 Phase 6 动手。

### Q5 — 区域收口

| Option | Description | Selected |
|--------|-------------|----------|
| 够了，写 CONTEXT | 回述结论后写 06-CONTEXT.md，停在这里等 `/gsd-plan-phase 6` | ✓ |
| 再问几个 | 继续深挖验收口径（PASS 措辞、缺口回填痕迹等） | |
| 加一个未选的灰区 | 从版本号 rev / GSD 轴 / 归属边界里补一个 | |

**User's choice:** 够了，写 CONTEXT

---

## 讨论后补充决策（2026-11-27，非 discuss 问答）

用户提问：「`1.23.0-1.dsh022` 这种形式里，是否应该把 DSH 的 revision 也加进去？比如 `-rc.5`？」

| 候选编码 | `parseVersion` 实测 | 若放宽文法后的后果 |
|--------|---------------------|--------------------|
| `1.23.0-1.dsh022rc5` | `null` | 单 id 比较：`dsh022` < `dsh022rc5`，正式版反而更小 |
| `1.23.0-1.dsh022.5` | `null` | 多 prerelease id，同样 `dsh022` < `dsh022.5` |
| `1.23.0-1.dsh022-rc5` | `null` | 同上，且语义易误读为「dsh022 减 rc5」 |

**结论：不加 rc。** rc 已由 `engines.dsh`（精确、随包发出、安装期 fail-closed、拒绝时结构化可见）、`pins.lines.022.dshRc`、`rev` 单调递增三处承载；加进版本串等于为同一事实造第二个不受 `check-pins` 保护的编码，且会触发 semver「prerelease 字段更少者更小」的排序病理。→ 记为 CONTEXT 的 **D-05**。

**替代做法**：README 兼容表补「插件版本 → 需要的 DSH 精确版本」对照。

**顺带发现（记 backlog，不在 Phase 6 修）**：`parseVersion` 的 `dsh(\d{3})` 锁死 3 位，`0.2.10` / `0.10.0` 会解析为 `null`；将来重开文法该修定宽零填充，而不是把 rc 塞进来。

---

## Claude's Discretion

- 两轮子代理的 prompt 与证据格式、`06-VERIFICATION.md` 的表格形态
- ④ 档临时挪动缓存的具体命令与恢复校验方式
- 缺口回填命令的执行顺序、是否并入 `tests/run-gates.sh`
- `BASE-01` 三档如何拆成可判子项（建议每档一行：档名 / tgz / 校验和 / exit / 关键输出行）

## 补问：首轮排除的三块（同日定案）

首轮 discuss 时这三块未被选入。用户随后选择「先答完三块再开跑」，遂逐条补问。

### U-01 — rev 数值

**定案依据（本仓自证）**：`BUILD.md:200` §⑤ 规则为「`(gsd-ver, 行)` 对 rev 递增」；npm 实际只有 `0.0.0-stage` 与 `1.20.1-1.dsh022`（`latest`）；`1.20.1-2.dsh022` 仅是 CHANGELOG 草稿，从未发布 ⇒ `(1.23.0, 022)` 首发 = rev 1，`ROADMAP.md` 的「rev 3」是 1.20.1 线 churn 的残留。

| Option | Description | Selected |
|--------|-------------|----------|
| rev=1，改 ROADMAP | 版本保持 `1.23.0-1.dsh022`，ROADMAP Phase 9 Goal 同步改成 rev 1 并注明计数规则 | ✓ |
| rev=1，ROADMAP 不动 | 保留已知矛盾，交 Phase 9；verifier 会记进 VERIFICATION | |
| rev=3（全局计数） | 改成「插件总发布次数」，要同改 BUILD.md 规则、两条 CHANGELOG 草稿、本 phase 版本号 | |

**User's choice:** rev=1，改 ROADMAP → **D-06**

### U-02 — GSD 轴语义

| Option | Description | Selected |
|--------|-------------|----------|
| 构建回归档 | 只证明上一版引擎仍能走通构建管线（回滚能力），README 不承诺支持 1.20.1 引擎 | ✓ |
| 仍支持的引擎 | 须真测 1.20.1 引擎产物可运行并写进 README | |
| 换成更近的 1.22.x | 需新取源 + notices 行 + 改四格矩阵 | |

**User's choice:** 构建回归档 → **D-07**
**Notes:** 旁证——该格产物版本串 `1.23.0-1.dsh022` 而引擎 1.20.1，本就不可能是发布物；`.build-cache` 只有 1.23.0，该格必走在线档。

### U-03 — 归属边界

| Option | Description | Selected |
|--------|-------------|----------|
| 只验证不认领 + 清单 | SUMMARY 单列「既有改动（未认领）」附 commit hash；注入块语义归 Phase 8 | ✓ |
| 过程性修复认领、注入块不认领 | 两类分开记账 | |
| 全部认领 | 与 Phase 8 的 CTX-04/06 重叠，造双重承保 | |

**User's choice:** 只验证不认领 + 清单 → **D-08**

## Deferred Ideas

- 非判据类文档陈旧项（`BUILD.md:160`、`STATE.md` 内部矛盾、`STATE.md:61` 与 `PROJECT.md:49` 不同步）→ 按 D-04 进 backlog
- `parseVersion` 线号宽度缺陷（`0.2.10` / `0.10.0` 解析为 `null`）→ 记 backlog，不在 Phase 6 修

---

*Phase: 06-gsd-1-23-0*
*Discussion log: 2026-11-27*