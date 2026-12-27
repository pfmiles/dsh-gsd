# Phase 17: 发布与收尾 (Release & Close-out) - Context

**Gathered:** 2026-12-27（无人值守轮 N=14，planner 子代理）
**Status:** Ready for planning

<domain>
## Phase Boundary

本 phase 交付：`1.26.0-1` 全绿上市——发布前本地门 ①-⑧ + 独立 verifier → CI 七格绿灯 + `CI_GREEN_SHA` 穿透 + npm publish（Source-token 自动路径）+ GitHub Release（旧版本不 deprecate、dshmarket 无 PR）→ 状态翻转与归档（CHANGELOG 日期核对、PROJECT/MILESTONES 句翻转、milestone-2.3 注解 tag 口径、§11 exit criteria 全勾）。Phase 16（引擎追齐）的全部产物在此消费。
</domain>

<decisions>
## Implementation Decisions

### 执行形态（无人值守轮，锁定）
- **本轮 = 无人值守轮 N=14 的 Phase 17**，唯一 SOP = `docs/GSD-AUTO-UPGRADE-GUIDE.md`（冲突时 PLAYBOOK §1/§2 铁律与裁定恒优先）。stage 分工按 SOP §15：research+plan（本规划）→ execute → review 循环 → verifier 独立复核，每 stage 一个子代理、根按序派发；波内零 git 写，提交归根在波界执行；委派深度耗尽时按角色 contract 内联执行并在终报声明形态。
- 无人值守裁决表（SOP §9）本轮命中项：可逆技术选型自动留痕（N-AUTO-DECISIONS.md）；网络抖动→重试循环 + registry 失联→诚实停；需要用户凭据→停驻 HANDOFF（唯一面 = npm token E401/E403）；tier=未实测→显式承保 + Residual；决策留痕按轮次维护。
- **npm 凭据纪律**：发布通道 = 执行机 Automation token（~/.npmrc + .bashrc 注入；规划现场 whoami 已回 pf_miles1）。publish 前每次 `source ~/.bashrc`（一次性、不打印值）→ whoami 证明 → publish；E401/E403/身份异常 → **停驻 HANDOFF**（写 `17-PREPUBLISH-HANDOFF.md`，零自动重试、零 token 入册）。token 值永不入任何仓库文件/日志/plan/SUMMARY。

### 发布面（用户既定裁定，PLAYBOOK §2 全量照抄，locked）
- 发布版本串 `1.26.0-1`（Phase 16 已全链锁步；17 零版本字面写动作，CHANGELOG 日期旋除外）— **Reversibility:** one-way — npm 发布不可撤回。
- **不 deprecate**：任何旧版本永不执行 `npm deprecate`（2026-12-04 裁定起长期有效）。
- **GitHub Release**：标题 = 纯版本号 `1.26.0-1`；正文双语（中文段在前、英文段在后镜像），按 `### Added / Changed / Fixed` 分类（没有的类不设空段——本版仅 Changed）；正文取 CHANGELOG dated 条目。
- **dshmarket**：描述版本无关；仅「核心能力新增」才开 PR——本版零 PR。
- **发布树 sha** = CI first-green 的 headSha，同一值贯穿 push/publish/Release（`--target`），简称 `CI_GREEN_SHA`（规划现场：7 格已全绿于 `6a334d7…`，执行期现场读回）。
- 版本串 `<gsd-ver>-<rev>`（rev 纯数字、≥1、无前导零；rc 不入串）；换 gsd-ver 时 rev 归 1。

### 发布前门与发布面（§6/§7 锁定面）
- 门序 ①-⑧ 串行单程 + 每步 stdout 落证据册；② 全量基线 = 102/93/0/9（Phase 16 三方同值）且 skip 身份逐条分档（宿主 2 / hook 2 / live 5）；③-⑥ 单跑（build-smoke 2/2/0、row-probe 0.2.2-rc.5、plugin-boot+bridge fail 0、pack-contents 4/0）；⑦ 命名机判（parseVersion 双形态 + validateVersion 策略层不接线）；⑧ prepack 单次 = 候选唯一字节源；profile 六庭（mkdtemp + 真实 ~/.dsh 指纹）；candidate.shas + dry-run interlock + candidate-stats；BUILD.md:16 回填（F-16-01）。
- **执行者与判定者分离**：本环境委派深度已耗尽——由 lead 在 executor 之后另派独立 verifier 子代理逐条判定（编排事实，不是可选项）。
- CI_GREEN_SHA 硬闸双形态（== HEAD 或 祖先+豁免面 `^(BUILD\.md|\.planning/)`）；纯性守卫三断言先于 publish；传播窗 7 分钟；三腿对照；Release 四字段 gh api 回读。

### 状态翻转与归档（§8/§11 锁定面）
- CHANGELOG dated 首条目（`## [1.26.0-1] - 2026-12-27`）日期按发布日核对（同天不改，不同天如实旋）；`### Fixed` 按红灯修复实况（本 round 预期无）。
- PROJECT/MILESTONES 状态句翻「已发布」；ROADMAP 勾齐与 REQUIREMENTS Complete 由引擎 transition（本 phase 只核）；`milestone-2.3` 注解 tag（v2.x 先例同形，口径在册编排器执）。
- §11 exit criteria 七项全勾（⑤ audit→complete→cleanup 链属 milestone 层：本 plan 写触发器与验收点，实际执行由 root/后续子代理）。
- playbook VER-04 面已在 14 轮落地 → 本 phase 只核对（零差分 + 新文法 token 在场）。

### Decided autonomously（N-AUTO-DECISIONS.md 承接）
- [plan 切分] 三需求各一 plan（17-01/02/03），依赖序，与 v2.2 15 同构。
- [证据目录] `/tmp/gsdupg-evidence/`，17-01-/17-02-/17-03- 前缀命名。
- [17-02 autonomous] token 在册 → autonomous:true 自动路径；HANDOFF 分支为 plan 内合法终态（E401/E403 停驻）。
- [F-16 闭环归属] F-16-01 → 17-01 回填 + 17-03 只核；F-16-03 → 17-03 单行旋（publish 后）；F-16-02 → accepted-advisory 交接照录（17-03 不触碰 on-crash-chain）。
- [PROJECT 资产源句] `默认 1.25.0`→`1.26.0`（16 轮遗留陈旧字面）同文件机械修复，归 17-03 翻转面（D-14）。
- [row-probe 宿主] 隔离树仍锚 `0.2.2-rc.5`（matrix 参考档）；全局宿主 0.3.0-rc.4 只记环境注记，不进本轮探针面。
- [仓库外发布清单] 本机无既有仓库外 RELEASE 清单目录 → 不设清单件（15-03 形态不做），口径由 17-02 notes/Release 本体 + SUMMARY 承载。

### Claude's Discretion
- 各门执行顺序、SUMMARY 措辞、notes 英文镜像措辞由实现者裁量，但必须满足本文件锁定判据与 REQUIREMENTS v2.3 PUB-01/02/03；任何机器无法完成的步骤（registry 失联、E401/E403）如实停下并按 HANDOFF/CHECKPOINT 分支上报，不得绕过。
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `.planning/milestones/v2.2-phases/15-release-close-out/`（归档）是本 phase 全套先例：15-01（门序 ①-⑧ + 候选 + profile + :16 旋转）、15-02（CI 硬闸 + 纯性 + publish + 三腿 + Release + 零动作面）、15-02-PREPUBLISH-HANDOFF（交接件四节形态）、15-03（翻转 + tag 口径）。
- 证据前提：/tmp/gsdupg-evidence/ 已有 Phase 16 三方基线件（16-03-npmtest.stdout 等）与 1.25.0/1.26.0 双解包树。
- gh CLI 在册（pfmiles，scopes 含 repo+workflow）；npm 身份在册（pf_miles1，via ~/.npmrc Automation token）。

### Established Patterns
- 发布树纯性：v2.1/v2.2 判例「发布字节 = 发布树构建产物（registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0 ∧ 清单/计数互核）」。
- 推送纪律：显式 HTTPS + `gh auth git-credential` + HTTP/1.1 + 抖动重试（milestone-2.3 tag push 会用到）；GH 侧抖动已知常态。
- 状态句翻转走 gsd 工作流（transition/complete）而非手改 ROADMAP/REQUIREMENTS。

### Integration Points
- package.json（version 1.26.0-1 / publishConfig canonical+latest / prepack=build+全量）/ CHANGELOG / BUILD.md:16 / compat-matrix.yml / npm registry / GitHub Releases+tags / PROJECT / MILESTONES / ROADMAP / REQUIREMENTS / 16-REVIEW-DISPOSITION（F-16 三条）/ docs/dshmarket/README.md。
</code_context>

<specifics>
## Specific Ideas

- CHANGELOG 首条目已在 phase 16 写就（2026-12-27）；发布预期同日——17-03 大概率零改动形态。
- CI 实况：七格已在 6a334d7 全绿（run 52070775746）；17-01/17-02 波界推送的文档提交会触发新 run（纯 BUILD.md/.planning 面）；硬闸按双形态现场读回。
- 17-02 的 notes 中文段直接取 CHANGELOG `## [1.26.0-1]` 的 4 条 `### Changed` bullet；英文镜像由执行者译写（Added/Fixed 不设空段）。
</specifics>

<deferred>
## Deferred Ideas

- deprecate（恒不做，用户裁定）；dshmarket PR（版本无关裁定，恒不做）。
- dshmarket catalog YAML / 描述面：冻结（版本无关）。
- SOP 文档（GUIDE/PLAYBOOK）叙事字面：本轮零改动（docs-consistency 锚网 + 冻结纪律）。
- web/headless 主 profile 升级：转交项（milestone 稳定后另行，v1.0 惯例）。
- SOP §5.7 的「发布日 != 执行日时回旋」：本 round 发布预期与执行同日；若漂移由 17-03 Task 1 单行旋承接。
- 仓库外 RELEASE 清单：本机无既有目录，不设（D-decided）。
</deferred>
