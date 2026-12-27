# N-AUTO-DECISIONS — Phase 16 无人值守自动决策留痕（SOP §9「决策留痕」纪律）

**Round:** auto-monitor N=14，Phase 16（planner 子代理，2026-12-27）
**纪律依据:** docs/GSD-AUTO-UPGRADE-GUIDE.md §9（可逆技术选型自动并留痕；每条=触发点/选择/理由）

| # | 触发点 | 选择 | 理由 |
|---|--------|------|------|
| D-01 | UPG-01/02/03 三需求就位、无文法/能力需求 | 计划切分 = 16-01(清点)/16-02(锁定取证)/16-03(锁步收口)三 plan、wave 1/2/3 依赖序 | 沿 v2.2 13-01/02/03 同构拆分；计划数/顺序是纯编排，成本=0 可改 |
| D-02 | 证据目录命名 | `/tmp/gsdupg-evidence/` + 全部证据件 `16-` 前缀（16-00-registry / 16-01-diff / 16-01-{tgz-hash,skills-nameset,hooks-contextbudget.cmp,env-delta,env-up12{5,6}}） | 沿 v2.2 惯例（gsd13-evidence）；临时件可随时重跑，仓库零残留 |
| D-03 | diff census 现场 = skills 73→73（名集等值）+ gate C 期待 73 在两轴树全部成立 | **无计数旋转例外前置片**：16-02 不含 run-gates.sh 功能改动；SOP §3.5「漏洞前置旋转」不触发；run-gates 仅 16-03 旋注释描述面 | gate C 硬编码 73 在 1.26 树与 1.25 回归树都成立 → 三档取证无死锁；功能值零触碰 |
| D-04 | 任务书「点名目标 must-have 断言测试化」的口径 | = 16-01 计划内 automated 门 + must_haves.truths 显式断言（CONTEXT_BUDGET_SKILLS 三目标存在性 + 双 `---` + `^name:`），**不新增 tracked 测试文件** | 13-01 先例同裁定；新增 test 文件会触发 BUILD.md:16 活体计数 + docs-consistency ⑯ 联动，超本轮目标；automated 门在每 wave 由执行器逐条实跑，等价测试化 |
| D-05 | compat-matrix env 表达式面临「两个轴格 skills 数同为 73」的退化 | `GATE_C_EXPECT_SKILLS: ${{ matrix.gsd == '1.25.0' && '73' || '73' }}` —— 保留条件机制形态、值恒等 | 机制留存（下一轮计数变化时表达式自然恢复双值）；删除条件会丢失 env 注入口径（SOP §5.4 的 CI 红灯修复沉淀） |
| D-06 | 新钩 `gsd-antigravity-adapter.js` 分类 | DSH 方言等效·显式承保：惰性进包、不接线（build/assets/gsd-hooks.json 零改动）；tier=实测(字节面)/未实测(DSH 行为面) | 现场证据链：上游 hooks.json 零引用（grep 0）、仅 upstream 自有 managed-hooks-registry.cjs:20 接线、DSH 无 Antigravity 宿主面（§12.4 判定树的「可选适配器」分支 — 非硬依赖，不停驻） |
| D-07 | `1.24.0-1.dsh022` 旧串白名单宇宙的旋转后状态 | 门面 = 恰 {CHANGELOG.md(历史), tests/version.test.mjs(白名单样本), build/lib/check-pins.mjs(LEGACY_RELEASES 常量)}；BUILD.md（回滚例旋至 1.25.0-1）与 build-docs-rotation（测试自身旋面）**设计性退出**；`1.25.0-1` 新「上一发布」宇宙 = {BUILD.md 回滚×1, CHANGELOG.md 历史头, tests/version.test.mjs 轴句, tests/build-docs-rotation.test.mjs 字面}，docs/ SOP 叙事豁免并点名 | 齿轮门按「旋转后实现面」定义（16-03 计划内）；13-03 的「恰两文件」快照是 LEGACY 定型前的历史形态（SOP §5.8 明示勿当恒等式），本轮以现场为真 |
| D-08 | version.test ③④ 语义面在新轴下的样本设计 | ③ `'1.26.0-1' true`（当前轴）+ 新增 `'1.25.0-1' true`（轴第二值=上一发布回归句）；④ 新增 `'1.26.0-1.dsh022' false`；`'1.25.0-1.dsh022' false` 保留（历史「不存在的组合」样本）；注册数零新增 | 新方案定型后 validateVersion 轴判定直接吃 matrix.gsd；语义面随轴换而不换文法；样本扩容留在既有 test() 体内（13-03 同纪律） |
| D-09 | 1.26 树 3 份 skill（graphify/quick/surface）的 `^---$` 计数 >2 | 判「正文 hrule 分隔线」而非 frontmatter 缺陷；must-have 门 = `^---$` ≥2 ∧ `^name: gsd-` ≥1（两者 73/73 全绿）；adapter 注入完整性由 gate C「每文件恰 1 注入标记」在构建期承保 | 现场 frontmatter census（70 份恰 2、3 份 6/6/11）；与 13-01 的双 `---` 检查同语义（前置 frontmatter 完整性），hrule 属正常正文 |

（无 D-10 及后续——本轮自动决策收敛；需要人工裁决的面（发布凭据/停驻类）全部按 SOP 移交 Phase 17 的 PUB-02。）
