# 10-AUTO-DECISIONS — validate-phase 自动化决策记录

> 会话约定:用户已委托全部决策;AskUserQuestion/TUI 一律不弹,本文件即为决策留痕
> (validate-phase 工作流本身无决策记录位,按环境适配新建本文件追加)。

## 决策 1 — Step 4 缺口处置门 (Gap Plan)

- 触发点: 工作流 Step 4 `AskUserQuestion`(Fix all gaps / Skip — mark manual-only / Cancel)。
- 选择: **"Fix all gaps"**(工作流推荐/默认项),进入 Step 5。
- 理由: 4 条缺口均为「执行期 inline gate 未沉淀为持久自动化测试」型缺口,
  全部可在离线环境机器化;设计级手动面(宿主级 live crash 注入、uat ③-⑨
  live 会话)本就由 Key Decision 10 与 env 门槛决定,不是新缺口。

## 决策 2 — Step 5 审计员派发 (gsd-nyquist-auditor)

- 触发点: 工作流要求 `Agent(subagent_type="gsd-nyquist-auditor")` 派发。
- 实际情况: 本会话 delegation depth 已达上限 (depth 1 = max, remaining 0),
  `subagent` / `subagent_fork` 均不可再派发。
- 选择: **由本会话按 gsd-nyquist-auditor 角色契约就地执行**(role 定义已完整读取:
  `gsd-core/agents/gsd-nyquist-auditor.compact.md` 的 role/adversarial_stance/
  execution_flow/structured_returns 全部遵守;实现文件只读、仅写测试与
  VALIDATION.md、max 3 次调试迭代、真实行为验证)。
- 模型参数: `resolve-model gsd-nyquist-auditor` = `sonnet`,但子代理不可派发,
  不适用;本会话直接执行,无模型降级。

## 决策 3 — 缺口分类与处置 (audit 结论)

| Gap | 需求 | 类型 | 处置 |
| --- | --- | --- | --- |
| G1 notices canonical 行 / 默认值 / 缓存双哈希无持久测试 | UPG-01 | no_test_file | 新建 `tests/notices-consistency.test.mjs` |
| G2 BUILD.md 旋转契约五门无持久测试 | UPG-01/UPG-03 | no_test_file | 新建 `tests/build-docs-rotation.test.mjs` |
| G3 ON_CRASH 判定链 (a)(b) 两段无持久测试 | UPG-02 | no_test_file | 新建 `tests/on-crash-chain.test.mjs`;宿主级 (c) 段维持 Manual-Only |
| G4 registry 面零改动 + 72==72 计数无静态持久测试 | UPG-02/UPG-04 | no_test_file | 新建 `tests/upgrade-surface.test.mjs` |

## 决策 4 — 手动面处置

- 上轮 Manual-Only 两行按现状保留(证据更新),不新增手工面:
  ① ON_CRASH 宿主级 live crash/deny 注入(Key Decision 10 禁实机破坏,Phase 12 门);
  ② uat-harness ③-⑨ live 会话用例(需 DEEPSEEK_API_KEY 等,env skip 如实)。

## 决策 5 — git / 提交边界

- 不 commit、不 `git add`、不 push(编排器提交;LOCK-G 延续)。
- 不修改 STATE.md / ROADMAP.md / REQUIREMENTS.md(工作流所涉
  `verification.append-audit` 只写 VALIDATION.md,不触这三者)。
- 新增测试文件 + 10-VALIDATION.md + 本文件留给编排器统一提交。

## 决策 6 — 测试注册数漂移披露

- 本 phase 执行期承保「77 registered 不动」;validate 追加 4 个测试文件后
  `ℹ tests` 计数会上升(预计 77 → ~88)。BUILD.md:16 的 77 口径由编排器按
  R-5 纪律决定是否回填;本文件新增的 build-docs-rotation ⑤ 只守卫 :16 的
  '77' 令牌不被**误伤**,不回填自身。

---

# secure-phase 自动化决策记录（2026-12-03）

> 同 validate 期:用户已委托全部决策;AskUserQuestion/TUI 一律不弹,本文件留痕。

## 决策 7 — Step 1 输入态判定

- 触发点:secure-phase 工作流三态(A SECURITY.md 已在 / B 无 SECURITY.md 但 PLAN+SUMMARY 齐 / C 未执行)。
- 实际情况:`ls 10-gsd-1-24-0/*-SECURITY.md` 为空,4 PLAN + 4 SUMMARY 齐 →
  **State B(Run from artifacts)**,产出新 `10-SECURITY.md`。
- 4 份 PLAN 均含可解析 `<threat_model>` 块(10-01:T-10-01..03+SC / 10-02:T-10-04..06+SC /
  10-03:T-10-07..10+SC / 10-04:T-10-11..13+SC)→ `register_authored_at_plan_time: true`。
- SUMMARY 均无 `## Threat Flags` 段(grep 0 命中)——按工作流 2b,无额外 flags 并入。

## 决策 8 — Step 3 分类 + Step 4 门处置(short-circuit)

- 触发点:威胁分类后按 open 数决定 Step 4(用户门)/ Step 5(审计员)/ Step 6(直写)。
- 选择:**14 行全部 CLOSED(L1 spot-check 逐条验证)→ threats_open: 0 +
  register_authored_at_plan_time: true + asvs_level == 1 → 命中工作流 §3
  short-circuit,直入 Step 6(L1 grep-depth 即充分,L2 边界/L3 追踪不适用于「干净」L1 相位)。**
- Step 4 AskUserQuestion 不触发;即便触发,按用户全权委托约定选默认/推荐项
  「Verify all open threats」并记入本文件(该项此时为空选择,无实际分支)。
- L1 验证方式:全只读 spot-check(notices 行×1/旧行×3/cache 双哈希复算/build.mjs
  fail-closed 标记/产物树 identity/pins+package 真值/CI 七格 6+1+0/72==72/5 份
  stdout gates 行/tier4 marker/BUILD.md:26 N=298/CHANGELOG 首条目+旧条目数/
  context-budget cmp BYTE-IDENTICAL/CTX7 probe/repo 零 tgz+node_modules),零测试重跑
  ——89/80/0/9 由 validate 期 `/tmp/gsd10-evidence/10-validate-full-suite.out` 承保。

## 决策 9 — Step 5 审计员派发处置

- 触发点:工作流要求 `Agent(subagent_type="gsd-security-auditor")`。
- 实际情况:**short-circuit 命中,工作流不要求派发**(§3 L1 条款)。
- 附加约束:本会话 delegation depth 已达上限(depth 1 = max,remaining 0),
  `subagent` / `subagent_fork` 均不可再派发——若审计员被要求,将按
  `gsd-security-auditor` 角色契约就地执行(同 gsd-nyquist-auditor.compact.md
  在本仓库的先例),本会话的 L1 spot-check 即为该就地形态。
- 模型参数:`resolve-model gsd-security-auditor` 不适用(未派发),无降级。

## 决策 10 — Step 7 commit 跳过(编排器负责)

- 触发点:工作流 `gsd_run query commit "docs(phase-10): add/update security threat verification"`。
- 选择:**跳过 commit**(LOCK-G 延续;编排器统一提交)。未 `git add`、未 push。
- 未触 STATE.md / ROADMAP.md / REQUIREMENTS.md(本工作流本就不写三者;
  phase 完成标记由编排器在 verify-work 时处理)。
- 留给编排器的提交物:`10-SECURITY.md`(新建)+ 本文件追加段。
