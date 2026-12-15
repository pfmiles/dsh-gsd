# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — 首发

**Shipped:** 2026-11-27
**Phases:** 5 | **Plans:** 18 | **Tasks:** 48 | **Sessions:** 未逐次统计（见 Cost Observations）

### What Was Built

- `dsh plugin --profile <name> add dsh-gsd` 一条命令把 GSD Core（72 skills + 独立引擎 + 守卫钩子）装进 DSH 任一 profile —— 不写受管 `~/.dsh` 文件、不需要安装脚本、升级/回滚 = 同命令换版本号
- `build.mjs` 从「抄本机部署」改成「从 `@opengsd/gsd-core@1.20.1` npm tarball 经官方 `--claude` staging 取材 → staging 相对改写 → gates A/B/C」，构建可复现、无机器特定路径、离线三档回退
- 4 格 × 6 步 CI 兼容矩阵（DSH `0.2.2-rc.1` install-ok / `0.2.1-rc.5` expect-reject × GSD `1.20.1` / `1.19.0`），首发后每次 push 全绿
- npm `dsh-gsd@1.20.1-1.dsh022` 首发（`latest`，958 files，装出的字节 = registry `dist.shasum`）+ GitHub Release + dshmarket 收录；双语迁移 runbook、旧仓互链
- 判据 harness（`tests/uat-harness.test.mjs`，7 条 live 用例）＋ 串行全量套件（47 tests，默认 40 pass / 7 skip），把「装得上、跑得完、拦得住」变成可重放命令

### What Worked

- **判据环境隔离**：每个用例一份 `mkdtemp('/tmp/dsh-uat-')`，子进程 env 先删 `DSH_HOME`/`DSH_PROFILE`/`DSH_PROFILE_DIR`/`ALIPAY_API_KEY` 再显式设。这条纪律直接决定了 UAT 结论有效 —— 在真实 `~/.dsh` 上，「技能可见 / hook 生效」会被 72 个旧脚本技能静默满足
- **判据 harness 而非手测**：7 条 live 用例在**发布字节**上整套重跑（`7 pass / 0 fail / 0 skipped`），UAT 结论因此不依赖「当时那台机器的当时状态」
- **三段对照**排掉三种假绿：commit 校验的「opt-in 拦 / opt-in 放 / 未 opt-in 放」，把「恒拦」「恒放」「fail-open」一次性区分开
- **探针私仓干跑**（一次可删的 run）换掉「真仓首跑变红」的不可逆风险，真仓因此 `run_attempt=1`、`total_count=1`、无红跑历史
- **归档前 `--dry-run`**：`milestone.complete --dry-run` 先把 5 个 phase 的移动清单、accomplishments、stats 全打出来，再决定是否真跑
- **收官对账**：把「记账 vs 现实」的三处差异（2 条审计误报、5 份过期 digest、10 个无承保需求）先量清楚再决定怎么关，而不是让工具替自己拍板

### What Was Inefficient

- **verification 陈旧直到收官才发现**：串行项目里后续 phase 必然修改 `BUILD.md` / `README.md` / `package.json` / `build.mjs` / `tests/*`，于是先行 phase 的 `covered_digest` 必然过期。5 份报告**全部** stale，收官时只能用 `override_closeout` 关掉。这不是判定被推翻，但它说明「每 phase 收官即验、之后不会再碰共享文件」这个隐含假设在本项目从来不成立
- **需求 → phase 的承保关系漏了一批**：10 个 ID（SKIL-01/02/05、HOOK-01..04、DEV-01/02/04）从未写进任何 phase 的 `Requirements:` 行，5 个 verifier 因此一个都没看它们。能力有证据，缺口在规划期就埋下了
- **STATE.md 长成 43KB**：60 余条带理由的决策与逐阶段叙事越积越多，收官时不得不先归档快照再瘦身。决策该在写下的同时进 PROJECT.md，而不是堆在 STATE
- **工具改写状态 6 次写错数**：`state.update-progress` / `phase.complete` / `milestone.complete` 反复写错 `percent`、`completed_phases` 或直接丢掉 `Progress:` 行（本次 `milestone.complete` 的 `preservation_warnings` 报的就是它），每次都得按算术与 ROADMAP 勾选手工订正。**自动写入的进度数字一律不可信，必须复算**
- **3 份 SUMMARY 的 frontmatter 是非法 YAML**：`03-01` / `05-01` / `05-02` 一路写到收官才被 `summary-extract` 撞出来，期间它们一直被静默丢出里程碑汇总（读 one-liner 之前就抛错，被 `try/catch` 吃掉）
- **两个 live 用例在 CI 里恒 skip**：CI 从不设 `DSH_UAT_LIVE`，所以最值钱的那部分判据只在本地跑过

### Patterns Established

- **一次性 home 判据环境** + 子进程 env 白名单（`DSH_HOME` 必须是新目录，真实 home 只读）
- **会话判据** = 「`assistant/message` 在场 ∧ 任何 `turn/end` 递归无 `kind:error`」。唯一有效形态 —— session 目录在失败轮同样会被创建
- **三段对照**（原点拦 / 原点放 / 负向对照）用于任何「守卫是否真的生效」类判据
- **「只有版本串不同」的 tarball 复刻**：从已发布字节解包改 version 再 repack，判据因此只量一个变量
- **canonical 覆盖件 + post-staging `cp`** 作为构建产物补丁的唯一可重建形态（直接改产物会在下次 `npm pack` 时消失；手改 `counters.copied` 会打红 `copied 76 trees`）
- **三道提交闸**：`git status --porcelain` 空 + `git diff --quiet HEAD -- <f>` + `<f>` 在 `git log --format= --name-only -- <f>` 里 ≥1 次。从不使用 `git log -1`（只提交证据册的批次会把已提交的锚点判红）
- **假绿通道清单**（永不重引）：session 目录存在、npm 的 `+` 行、本仓 commit 校验默认 OFF、injection scanner 默认只告警、runbook 块末尾无条件 `exit 0`、`MISSING:`/`SKIPPED` 仍打印 ok、`--dump-config` 不是只读且从不 evaluate `!!js`

### Key Lessons

1. **「产物能否被宿主消费」必须走到真实消费路径**。CR-01（`skills/` 定位 off-by-one，72 个技能从未加载）是被 code review 发现的，不是被 phase 的 SC-1 证据 —— 后者用 `ls` 数包内 `SKILL.md`。更狠的一点：**版本串 `1.20.1-1.dsh022` 完全区分不出修复前后**，只有 `index.js` 的形态与技能加载结果能。
2. **exit code 一律不作判据**。失败轮同样创建 session 目录；`plugin add` / `--dump-config` 在 bundle 被静默跳过时同样 exit 0；`dsh plugin --profile <absent> add` 甚至 exit 0 并初始化 profile（与自己的 RESEARCH 相反）。
3. **digest 过期 ≠ 判定被推翻；但也绝不能用 `verification fingerprint` 重算 digest 去「刷新」报告** —— 那等于不重跑判定就自证通过，比留一份过期的真报告更糟。
4. **一次 404 不判红**。npm publish 回执到版本可读约 7 分钟（本次实测，`11:10:24Z` → `11:18:35Z`），传播窗口内的 404 是窗口不是失败；这条从纪律变成了有具体时长的读数。
5. **需求 → phase 的承保关系要在规划期闭合**。没有 phase 认领的需求 ID，verifier 永远不会看 —— 于是「能力做出来了」与「需求被判定过」之间会出现一条静默的沟。
6. **状态文件的自动写入一律复算**。`percent` / `completed_phases` / `Progress:` 行在本 milestone 里被自动改错 6 次，每次都以「工具说 updated: true」的形式发生。
7. **串行改共享文件的里程碑，收官前要预留重验成本**。否则整个里程碑只能在 `override_closeout` 下关闭 —— 记录得再清楚，也不等于重验过。

### Cost Observations

- **Model mix**：无法从本地数据得出（未按模型记录 token 归属）
- **Plan-level token actuals**：18/18 份 SUMMARY 都记了 `actuals.tokens`，合计 **168,015**；重头在 phase 04–05（`04-05` 18,615 / `05-02` 22,667 / `05-03` 20,531 / `05-04` 18,268 / `05-01` 17,439 —— 五个计划占 58%），轻头在 phase 02–03（`03-01` 1,096 / `04-02` 2,600）
- **Sessions**：未逐次统计
- **Notable**：`05-04` 单计划 wall clock **14h49m**，其中绝大部分是人类外部等待（发布传播窗口、3091 重启、对旧仓推送的裁决），不是模型时间。`03-03` 反过来 —— 9 min 的计划外，~67 min 都在线下等人类授权与探针仓跑 CI。**计划耗时数字必须区分「模型时间」与「人类等待」**，否则会被误读成效率指标

---

## Milestone: v2.0 — 上下文预算

**Shipped:** 2026-12-01
**Phases:** 5（6 / 7 / 8 / 8.1 / 9）| **Plans:** 18 | **Tasks:** 43

### What Was Built

- 基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`；`read_context_budget` 工具把 `ctx.tokenMeter` 的真数字交给 agent —— 判据全百分比口径（`usedPct` vs 实测窗口），GSD skill 在波界按 50/65/75 三级 advisory 腾挪，宿主 ~80% lossy 压缩只作兜底
- 桥接层兼容自持：hooks 行改指本包导出 + `engines.dsh "*"` 全量放行 + 阳性备忘七格矩阵 —— 旧版本「装不上」的止血机制
- 七格 CI 兼容矩阵 first-green（run `46504710895`，7/7）＋ 发布面三件（npm latest/deprecate 同刻 + GitHub Release + dshmarket PR #20286）
- Phase 9 在 3091 真实会话上完成 VER-02 UAT：百分比终证 `usedPct 54.8% ≥ 50 ∧ level notice`（实测窗口 1,048,576 同源）+ CTX9 DIFF 23 样本全零

### What Worked

- **百分比口径（D-03 用户裁定）**：判据不写死窗口绝对值后，1M 窗口的真实会话一次成立、未来窗口变化零改码；若固守 200k 硬值，这条终证会整体误判
- **双轨 UAT**：第一轨入参覆盖压门槛（便宜可重跑的机制预验）+ 第二轨字面灌大内容跨真实 50%（只记一轮、下一检查点才呈现 advisory）—— 机制与行为两级分开取证
- **D-04 双主体**：备料/取证归编排器、下达只归用户 —— 3091 会话记录本身成为一级证据，杜绝「演练冒充真实会话」
- **内容层字节证明**：tar 级 sha1 门被证明按构造不可达（每次构建随机 heredoc nonce）后，改用「registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0 ∧ 985/985」并把裁决交用户 —— 仪器失效不等于结论失效，但要留下裁决链
- **plan-checker 三轮修订**在本 phase 兑现：execution 中真遭遇到的三类假绿（无条件 PASS 门、零样本真空绿、npm pack 双形态）正是计划期被打掉的同一族缺陷
- **EOTP 人环**：publish/deprecate 两个写动作的 OTP 全由用户在终端完成，凭据零进 transcript/证据目录

### What Was Inefficient

- **字节门按 tar-sha1 设计**：09-01 计划把「本地快照 == 发布 tgz」当作可成立的对照，没预见到 (a) 09-02 的 CI 修复提交会改打包树、(b) 构建流水线每次注入随机 nonce —— 两项叠加使该对照在裁判时两次失效，收关必须开内容层修正并打扰用户裁决
- **D-9B 消费路径 finding**：README 主打的裸名/`@latest` 安装会被 `0.0.0-stage` 坏 packument 条目（dist.size 缺失）打穿（pnpm 12 实测），换装以 exact pin 绕行 —— 这应该在发布前用 `npm view dsh-gsd versions` 全量健康度检查发现
- **EOTP 轮次未建模进计划**：09-02 的 Task 4 把「publish + 传播窗口 + deprecate」当作一条命令链，实际每个写动作各被打断一次等人类 OTP —— 计划步骤粒度与 2FA 现实不一致
- **验证指纹的老问题复现**：phase 9 的 verifier passed 26/26 时,6/7/8/8.1 四份 VERIFICATION 的 digest 已经一如既往地过期 ——「每 phase 收官即验、之后不再碰共享文件」的隐含假设仍不成立（v1.0 同款教训,值得变成硬机制）

### Patterns Established

- **百分比判据纪律**：任何上下文使用量判定只用百分比（usedPct 值与实测 contextWindow）；绝对 token 硬值只允许出现在「禁止写死硬值」的自述句里
- **双轨 UAT**(机制预验 + 字面终证)与 **D-04 双主体**取证（当次 session 记录 + 同 boot 探针背靠背对）
- **内容层字节等同**作为 tar-hash 不可达时的发布字节证明替换（含把裁决交给用户的先例）
- **CI first-green 只认 push 后新 run**(headSha + createdAt 双锚;旧 run 一律不计、首红记档不抹)
- **build nonce 意识**:任何「同树重打包 == 同字节」的判据,先确认流水线没有每构建随机化注入

### Key Lessons

1. **先证明仪器可测,再写判据**。tar-sha1 等值在「每次构建随机 heredoc 哨兵」的流水线下按构造成立不了 —— 计划期的 09-01 快照对照错了两层(树会动、字节会变)。判据设计要回答「这架仪器在什么条件下会 FAIL-by-construction?」
2. **registry 写动作的每个 OTP 都是一次人环断点**,不是半次 —— 2FA 账号的发布计划要把「单命令 → 命令 + N 轮人环”的粒度写清楚
3. **裸名安装主路径要在发布前做过 packument 健康度检查**:一个坏的历史条目(dist.size 缺失)能让 `@latest` 解析直接失败,而 README 主打它
4. **百分比 vs 绝对值**是产品级决策不是实现细节:同样的 54.8%,在 1M 窗口模型上成立、在 200k 写死判据下不存在 —— 把口径选对,一次改动服务所有窗口

### Cost Observations

- **Plans**:Phase 9 四个 plan,token actuals 由其 SUMMARY 记录(T1 极小的 685 chars/4 —— 本 milestone 大批工作是证据任务零 in-repo diff)
- **Wall clock**:阶段 9 跨 ~11h+,大头仍是人类等待(CI 首绿等待、npm 传播窗口、2 次 EOTP 人环、3091 UAT 会话)
- **Notable**:长度最高的两个 plan(09-02 外部不可逆、09-03 判决面)分别停在 2 次 EOTP 与 1 次用户下达 checkpoint —— checkpoint 模式支撑得完整,但每轮的 executor cold-start 成本依旧每轮「十数量级 tokens」计

---

## Milestone: v2.2 — GSD 1.25.0 追齐与版本串简化

**Shipped:** 2026-12-15
**Phases:** 3（13 / 14 / 15）| **Plans:** 9 | **Tasks:** 25

### What Was Built

- 引擎追齐 `@opengsd/gsd-core@1.25.0`：canonical 双哈希先行 → 403 行 diff 现场 → 31 行 tier 表（skills 72→73、hooks 注册面零改动、新 env 仅 +`SHELL_TOOL_LIB`）→ 三档取件构建各 exit 0 + gates A/B/C（77 trees / 300 files / 73 skills）→ 全链锁步 `1.25.0-1`
- 版本串简化 `<gsd-ver>-<rev>`：parseVersion 单解析器双形态（parseDeclaredVersion 整删除）、validateVersion 分轴 + `LEGACY_RELEASES==CHANGELOG` 机器互锁、`pins.currentLine` 行解耦、文档/playbook 字样同步——历史 `1.x.y-*.dsh022` 字面在历史记录中字节不动
- 发布收尾：CI 回归格 gate C 计数修复（`GATE_C_EXPECT_SKILLS` env 注入，零新注册）、本地门 8/8 + 独立 verifier、npm `dsh-gsd@1.25.0-1` latest（2026-12-15，旧版本不 deprecate）+ GitHub Release 1.25.0-1（纯版本号标题、双语 notes 中文在前、--target CI_GREEN_SHA 8653db7）、三腿对账 1002 清单逐字节恒等

### What Worked

- **OTP 断点三段式承办**：publish 这类外部不可逆动作按 plan 设计拆「执行者前置腿 → 用户凭据持有者执行 → lead 发布后腿核对」（#2648 完成闸），凭据零进 transcript，三段各有完整证据与记账
- **回归格显式建模**：compat-matrix 的第二 GSD 轴值（1.24.0 旧串）在 CI 真跑 gate C 72 计数并当场暴露修复需求（13 轮计数旋转与白名单宇宙 = 一件事的两个面）——旧版本串的回归是由 CI 而不是人读保护的
- **diff 表逐行两个分支**：每一行 tier 标注 + 「纯引擎升级直追平 / DSH 方言等效·显式承保」二分归属，autopause tier=未实测 以成文承保（注册面零改动 + 惰性复制不接线）而非静默跳过
- **审计先于归档**：audit passed（REQ 10/10、integration 10/10、flows 8/8）+ 18 条 advisory 全部带 owner/resume——override_closeout 的每一条 override 都是「已知且记账」而非「漏检后补票」

### What Was Inefficient

- **covered_digest 陈旧第三次复现**：13/14 的 VERIFICATION 在收官时 stale（shared 文件被后续 phase 合法改动）——v1.0「隐含假设」、v2.0「同款教训」之后，v2.2 依然只能 override_closeout 记账。串行里程碑的 digest 模型需要一次机制级收敛
- **SUMMARY frontmatter 世代差**：13/14 的 SUMMARY/PLAN 是早期格式（无 frontmatter），`summary-extract` 与 `milestone.complete` 读不到 one-liner/tasks（tasks 计 0），统计只能逐文件手算并保留口径——数据管道对旧格式静默降级
- **状态翻转的人工修补轮**：audit 判 passed 时 PUB-01/03 checkbox 仍 `[ ]`（transition 半更新遗留），多花一轮 7dff79b 修补——checklist/traceability/ROADMAP 勾线应原子一致并由机器闸守护
- **发布 wall clock 仍以人类等待为主**：15-02 的发布腿跨 OTP、传播窗口与 Release 四字段回读（v2.0 EOTP lesson 的再次兑现），plan 的 Task 粒度与 2FA 现实持续需要拆段

### Patterns Established

- **里程碑编号与版本编号分居**（延续 v1.0）：`milestone-2.2` 注解 tag → 63254a1，对外版本 tag `1.25.0-1` → 8653db7（gh 凭 `--target` 自动建）——两个命名空间不混用，归档时 tag 不重建不移动
- **发布字节三腿对账**（leg1 候选自证 / leg2 npm 实发 / leg3 registry 回读）：`dist.shasum + fileCount + 1002 清单 cmp 恒等` 作为内容层证明——v2.0 accept-content-comparator 的历史续篇
- **审计 advisory 编号化 + owner/resume 表**：18 条 advisory 以 A# 编号整体载入 MILESTONES § Closeout 的 tech-debt ledger——跨里程碑结转不再靠散句
- **`audit-open acknowledge` 抑制器**：open-artifact（quick task missing）以 self-invalidating 标记记账，STATE `## Deferred Items` 只作披露记录——状态再变即自动复现

### Key Lessons

1. **covered_digest 的串行失效已三连**——要么里程碑开局就把「后续 phase 会改 shared 文件」写进 verifier 模型，要么承认 override_closeout 是串行项目的常态路径并做成一等公民（自动记账，而非每轮叙事豁免）
2. **过渡期状态翻转要原子一次写完**：PUB-03 的 checklist、traceability、ROADMAP 勾线三处应同一提交同一闸，否则审计必然发现人工修补轮
3. **旧格式 SUMMARY 的统计兜底**：summary-extract 失败时按 PLAN frontmatter `tasks:` 逐文件计数并保留口径，绝不把 0 写进正式统计

### Cost Observations

- **Phases:** 3 | **Plans:** 9 | **Tasks:** 25（13: 3+3+3 / 14: 3+3+2 / 15: 3+3+2）
- **Commits:** 52（`770d650..HEAD`，2026-12-14 → 2026-12-15）| **Files changed:** 70（+5,963 / −216）
- **Model mix:** 未按模型记录（延续本仓口径）
- **Notable:** publish → GitHub Release 发布后腿全部由人执行/判定（OTP + 平台面）；三个 phase 从头到尾无 revert 波、无 BLOCKED 面残留——计划内门裁决全部有 owner 与残逻辑记账

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | 未统计 | 5 | 首个里程碑：从「机制已验证的 spike」走到一条命令可用；判据从手测转为 harness；dogfooding 全程由本插件在 3091 上驱动 |
| v2.0 | 未统计 | 5 | 上下文预算：真 tokenMeter 读数进工具 + skill 波界 advisory；判据全面百分比化；七格 CI；发布面止血与判决面 UAT 真实会话闭环 |
| v2.2 | 未统计 | 3 | 版本串简化与第三轮引擎追齐：playbook 三档取证全绿；里程碑 tag 与版本 tag 双命名空间；审计先于归档（18 advisory ledger + override_closeout 记账） |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 47（默认 40 pass / 7 skip；`DSH_UAT_LIVE=1` 时 42 pass / 5 skip） | 无覆盖率统计（判据面以 UAT/SECURITY/VALIDATION 报告承载，132/132 must-haves） | 0（依赖仅 DSH 与 GSD 上游） |
| v2.2 | 102 registered / 95 pass / 0 fail / 7 skip（Phase 15 终态；含 build-smoke 真跑） | 无覆盖率统计（判据面以三份 VERIFICATION 16/16 + 20/20 + 27/27 passed 承载） | 0（依赖仅 DSH 与 GSD 上游） |

### Top Lessons (Verified Across Milestones)

1. *（v1.0 首条，尚无跨里程碑验证）* 「产物能否被宿主消费」必须走到真实消费路径 —— 文件在盘上不等于宿主加载得到，版本号也不等于实现形态。
2. *（v1.0 首条）* 假绿通道会以「工具打印成功」的形式反复出现；每发现一条就写进文档并加机器断守，否则它一定会回来。