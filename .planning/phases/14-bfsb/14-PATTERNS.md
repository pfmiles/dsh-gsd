# Phase 14: 版本串简化 — PATTERNS

**Mapped:** 2026-12-14
**Role note:** pattern-mapper hook（workflow.pattern_mapper=true）由编排者在 DSH 单会话内按角色 contract 内联执行（subagent 派发深度耗尽）。文件分类与 analog 全部来自本仓已存在实现（零新文件架构面）。

## File Classification

| File（create/modify） | Role | Closest Analog | Key Patterns to Replicate |
|-----------------------|------|----------------|---------------------------|
| `build/lib/check-pins.mjs`（modify） | 单解析器 + 策略 + 行定位 | 自身现形态（:28-77 三导出样板）+ `matrixTraceability` 纯函数解耦 | parse=文法/validate=策略 分层；导出纯函数与 main()/finish 解耦；lineKey 单点标签；exit 0/1/2 契约 |
| `build/lib/check-pins.mjs`（delete export） | `parseDeclaredVersion` 退役 | 13-03 Plan A 门面（:35-45） | 删除导出必须同波迁移消费方（13-REVIEW-DISPOSITION 承接点 1） |
| `build/assets/pins.json`（modify） | 配置真源加 currentLine | 现有顶层 {node, version} 键（:2-3） | 顶层字段加法式不动 lines/tested/matrix 键面（13-03 prohibition 2 形制） |
| `tests/version.test.mjs`（rewrite 3→6 注册） | 单测矩阵复构 | 现版本（①②③ 三段） + compat-matrix ⑩ doctored-fixture 负向自测 | 只消费导出、不复刻正则（02-PATTERNS key_link）；负向 fixture = doctored pins 注入（plugin-boot ② 纪律） |
| `tests/docs-consistency.test.mjs`（modify） | 守卫断言面接线 | ③ 消费面（:85-105） + ⑯ 自实算 | 消费面切 parseVersion；`<version>` 占位符放行路径不变；:16 活体计数自校验自动跟随 |
| `tests/build-docs-rotation.test.mjs`（modify） | ③⑤ 锚令牌同波转 | ①-⑤ 现锚（:40-97） | `[HEAD=…]` 基线注记 + GUARD MUTATION 标签；⑤「预期 99」令牌随 :16 同波 |
| `README.md`（modify） | 双语方案句 | zh :76 / en :183 现句 | 双半镜像同步（D-04）；零具体版本字面（「README 不追踪版本」不变式） |
| `CHANGELOG.md`（modify） | 头部方案段 | :5-6 现段 | 只改方案段；历史条目字节不动（VER-03 红线） |
| `BUILD.md`（modify） | §⑨ 方案面 + :16 活体计数 + §⑤ exit-契约 | 12-03/13-03 旋转先例（:16 预测→实测→回填纪律） | 行级锚改写 + 历史叙事（§⑦ 1.20.1 行）零触碰（build-docs-rotation ④ 守） |
| `.planning/PROJECT.md`（modify） | 状态句/footer | 12-03 Task 1 先例（:137-149 五行改法） | 就绪口径 + 历史注记嵌套形制 |
| `docs/dshmarket/README.md`（modify） | 备料事实校正 | README 双语旋转先例 | 只改两行事实（72→73、1.20.1→1.25.0）；yml catalog 面冻结 |
| `tests/compat-matrix.test.mjs`（zero-touch） | 不迁移（`lines['022']` 直取语义不变） | ② 现派生守卫 | SC2「映射语义不漂移」：零 diff 即全部语义保留 |
| `docs/GSD-UPGRADE-PLAYBOOK.md`（modify，14-03） | 指南随实现更新 | 12-CONTEXT/13-03-SUMMARY 偏差节素材 | §2 裁定面 verbatim 改写 + 附录加段（playbook 版式 :1-142 现形） |
| `tests/{notices-consistency,upgrade-surface,compat-matrix,row-probe,bridge-gate,hooks-config-reload,on-crash-chain,context-budget,plugin-boot,pack-contents,rewrite-map,uat-harness,build-smoke}.test.mjs`（zero-touch） | 无关面 | — | 版本串/currentLine 均非其断言输入（F-5 消费面普查） |

## Shared Patterns（跨计划交叉面）

- **旋转纪律四头同波**：白名单常量 ↔ version.test ↔ BUILD.md:16 ↔ build-docs-rotation ⑤ 令牌（14-01 内闭环）。
- **方案句 ↔ 守卫锚同波**：VER-03 每改一处 `<gsd-ver>-<rev>` 方案句，docs-consistency ③/build-docs-rotation ③⑤ 的断言消息与 EXPECT 同步（14-02 内闭环）。
- **历史保留红线**：CHANGELOG 历史头、PROJECT v1.0-v2.1 段、BUILD §⑦ 1.20.1 叙事、README 迁移前样本注释——四类历史面零改写。
- **证据口径**：verify 内嵌 bash 一律 `bash -n`、node 内嵌一律 `node --check`、计数门一律 `[HEAD=<n> EXPECT…]` 基线注记（Phase 12/13 全计划先例）。

## 无 Analog 文件

- `docs/RELEASE-*.md`（发布清单模板）：本 phase 零触碰（已移出仓库，12-03 footer 注记）——RESEARCH F-6 口径执行。
