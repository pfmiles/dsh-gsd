# Milestones

## v2.3 v2.3 (Shipped: 2026-12-27)

**Phases completed:** 2 phases, 6 plans, 0 tasks

**Key accomplishments:**
- status: complete
- 门序 ①-⑧ 串行单程全绿（102/93/0/9 与 Phase 16 三方基线同值 + skip 9 条逐条分档 2/2/5）→ ⑧ 单次 prepack 候选字节自证（1035 entries / 15 top / dry-run interlock PASS）→ ⑦ profile 实装六庭全 PASS → BUILD.md:16 回填（本地 93/9 + CI 算术 95/7，总数 102；F-16-01 closed）→ 纯性守卫 rehearsal 坐实守卫③有齿。tracked 增量恰 1 处（BUILD.md）+ SUMMARY；零 git 写。
- PUBLISH_STATE= PUBLISHED
- PUBLISH_STATE= PUBLISHED → 文档状态面钉成一致：CHANGELOG 同发布日零改、PROJECT/MILESTONES 翻「已发布」、ROADMAP/STATE/REQUIREMENTS 只核零触碰、F-16 三条终态闭环（01 核 / 03 旋 / 02 照录）、milestone-2.3 tag 口径在册、§11 exit criteria 七项判定 + audit 链触发器、终态全量 102/93/0/9 复跑绿。全程 LD 0 零 git 写。

---

## v2.3 GSD 1.26.0 追平 (Shipped: 2026-12-27)

**Phases completed:** 2 phases, 6 plans, 17 tasks

**Key accomplishments:**
- 引擎 1.26.0 追齐（Phase 16）：差异清点 skills 73→73 计数不变（9 份 content 变化、路径改写面 300→315 文件）+ NOTICES 1.26.0 canonical 行 + 三档取证（77 trees / 315 files / 73 skills，gates A/B/C）+ 全链锁步 `1.26.0-1`——verifier 21/21、review clean 0/0/0（3 accepted-advisory 台账终态）、全量 102/93/0/9（UPG-01..03）
- 发布与收尾（Phase 17）：发布前本地门 ①-⑧ 单程全绿（证据册 /tmp/gsdupg-evidence/；独立 verifier 复核 32/32 passed（17-VERIFICATION.md））；CI 七格绿灯（CI_GREEN_SHA `3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec`，run 52076310795）+ 纯性守卫 + 三腿对照（reg==local==1035 files / top-level 15，tgz sha1 == dist.shasum == `df598b13…`）；npm latest = `dsh-gsd@1.26.0-1`（2026-12-27；旧版本不 deprecate：用户裁定）+ GitHub Release `1.26.0-1`（--target CI_GREEN_SHA、纯版本号标题、双语 notes）；dshmarket 无 PR（版本无关裁定）
- 状态翻转与归档收口：CHANGELOG dated 条目 `2026-12-27` == 实发日（零改动形态）、[Unreleased] 零 bullet 守恒；PROJECT/MILESTONES 状态句翻「已发布」；`milestone-2.3` 注解 tag 口径在册（tag 本体由编排器执）
- 终态全量复跑 102 tests / 93 pass / 0 fail / 9 skipped（17-03 终态，与 17-01 基线同值）

**Status:** **已发布 2026-12-27**。Phases 16–17 收官：发布前本地门 8/8 全绿（证据册 /tmp/gsdupg-evidence/；独立 verifier 复核 32/32 passed（17-VERIFICATION.md））；compat-matrix 七格绿灯（CI_GREEN_SHA 3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec，run 52076310795）；发布面完成——npm latest = `dsh-gsd@1.26.0-1`（2026-12-27；旧版本不 deprecate：用户裁定）、GitHub Release `1.26.0-1`（--target CI_GREEN_SHA、纯版本号标题、双语 notes，draft=false/prerelease=false 已回读）；dshmarket 无 PR（版本无关裁定）。

### Closeout

- **Archived 2026-12-27 → SHIPPED 2026-12-27**——milestone audit `passed`（`milestones/v2.3-MILESTONE-AUDIT.md`：需求覆盖 6/6、跨 phase 集成 9/9、tech-debt ledger、偏差表 27 行）。归档件 `milestones/v2.3-{ROADMAP,REQUIREMENTS,STATE,MILESTONE-AUDIT}.md` + `v2.3-phases/`（Phase 16/17 两目录 30 件）；活跃 `REQUIREMENTS.md` 已删（下一里程碑重建）。
- **Milestone marker:** git tag `milestone-2.3`（annotated → `9be62db`，已 push）；对外版本 tag `1.26.0-1` → `3b1d5bb`（GitHub Release 由 gh 按 `--target` 自建）。
- **Tech debt carried forward**（= audit ledger，owner/resume 逐条见 `milestones/v2.3-MILESTONE-AUDIT.md` §tech-debt）：F-16-02 on-crash-chain 陈旧注记、antigravity/live-hook 承保结转、OV-1/2 digest 收官 stale（判定未被推翻）、台账 blemish 三连、A7/A8/A9/A10、Phase 02 三条 open finding、主 profile 升级、`0.0.0-stage` 残留等。
- **Formal exemption #4972（用户裁定 2026-12-27）**：phase 级 `/gsd-validate-phase`（→ `VALIDATION.md`）与 `/gsd-secure-phase`（→ `SECURITY.md`）审计自 v1.0 起从未执行，引擎 `phase.complete` 与 milestone 审计每轮产生非阻塞 warning（#4972：verify:post 只路由不阻塞）。**裁定：记正式豁免、不补跑**；等效承保面 = 里程碑级四轴审计（passed）+ §14 code-review 循环收敛 clean + 独立 verifier（Phase 16 21/21、Phase 17 32/32）+ 全量 102/93/0/9。豁免跨里程碑持续有效；**重开条件** = 未来轮源码改动面出现新的安全敏感面（新代码执行路径 / hook 载荷 / 网络暴露面），由当轮 review/audit 触发重议。

## v2.2 GSD 1.25.0 追齐与版本串简化 (Shipped: 2026-12-15)

**Phases completed:** 3 phases, 9 plans, 25 tasks

**Key accomplishments:**
- 引擎 1.25.0 追齐：canonical 双哈希 + 差异清点一次打穿（403 行现场 → 31 行 tier 表，skills 72→73，零删除面）+ notices 1.25.0 行 + 三档取证（77 trees / 300 files / 73 skills，gates A/B/C）+ 全链锁步 `1.25.0-1`（check-pins 0 / compat 七格 / gate C 计数旋转同波）——verifier passed、全量 99/92/0/7（UPG-01..03）
- 单解析器 parseVersion 双形态 + validateVersion 分轴（新=matrix.gsd 轴 / 旧=LEGACY_RELEASES 白名单）+ pins.currentLine 行定位（resolveLine 五态）+ version.test ①-⑥ + 注册旋转闭环——全量 102 tests / 95 pass / 0 fail / 7 skipped 绿、BUILD.md:16 实测==声明==102。
- README 双语方案句 + CHANGELOG 头部方案段 + BUILD §⑨ + PROJECT 状态句/footer + dshmarket 备料两行全部切新文法 `<gsd-ver>-<rev>`；历史版本字面在历史记录中字节不动；守卫 ①③ 同波旋转（FL-07）。
- 升级指南切到新方案：§2 版本串条目改 `<gsd-ver>-<rev>` + currentLine 翻转手续（替代换行旋转清单）、§3-C.4/§5.15/§6 新口径、两处「现 72」→73、附录补 Phase 13/14 第三段——铁律与数字门条款逐字留存。
- CI 修复片三文件 env 注入(零新注册)+ 门序 ①-⑧ 单程全绿证据册 + 发布字节候选自证(1002 entries/15 top)+ BUILD.md:16 旋转 95/7 回填。
- 本 plan 因 OTP 断点按 plan 设计拆为三段承办：执行者前置腿（Task 1/2，停驻 CHECKPOINT）→ 用户凭据持有者执行 publish（2026-12-15）→ lead 链发布后腿（回读核对/三腿对照/Release/记账）。三段合计全部完成，本 SUMMARY 是 #2648 完成记录补写。
- 发布面（2026-12-15 npm `dsh-gsd@1.25.0-1` latest）与文档状态面钉成一致：CHANGELOG 旋日+Fixed、PROJECT/MILESTONES 翻「已发布」、ROADMAP 只核零触碰、playbook VER-04 核对通过、仓库外清单落盘、milestone-2.2 本地注解 tag。

**Status:** **已发布 2026-12-15**。Phases 13–15 收官：发布前本地门 8/8 全绿（证据册 /tmp/gsd15-evidence/）+ 独立 verifier；compat-matrix 七格绿灯（CI_GREEN_SHA 8653db7feb320d7aacb9a3b92d4ac54dd53d0a9a，run 49315598497）；发布面完成——npm latest = `dsh-gsd@1.25.0-1`（2026-12-15；旧版本不 deprecate：用户裁定）、GitHub Release 1.25.0-1（--target CI_GREEN_SHA 8653db7、纯版本号标题、双语 notes，2026-12-15 已建）；dshmarket 无 PR（版本无关裁定）。发布执行清单 = 本机 /Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.25.0-1.md（仓库外，playbook §3-E 口径）。

### Closeout

- **Archived 2026-12-15 → SHIPPED 2026-12-15**——milestone audit `passed`（`milestones/v2.2-MILESTONE-AUDIT.md`：REQ 10/10、phases 3/3、integration 10/10、flows 8/8、零 critical gaps、18 条 advisory 全部有 owner/resume）。归档件 `milestones/v2.2-{ROADMAP,REQUIREMENTS,MILESTONE-AUDIT}.md`；`REQUIREMENTS.md` 已删除（活跃需求待下一里程碑经 `/gsd-new-milestone` 新建）；13/14/15 phase 目录按 lead 裁定保留在 `.planning/phases/`（归档清理 = `/gsd-cleanup` 独立技能）。
- **Milestone marker:** git tag **`milestone-2.2`**（annotated → `63254a1`；2026-12-15 已按 v1.0/v2.0/v2.1 先例落下——本次归档**不重建、不移动**）。对外版本 tag `1.25.0-1` → `8653db7`（GitHub Release 时由 gh 凭 `--target` 自动创建）。两个 tag 的 push 统一由 lead 执行（本归档未 push）。
- **Closeout type:** `override_closeout`（lead 自治授权 proceed-anyway；结项统计与预检结论见 lead 报告）。
  - **Known verification overrides: 1 newly acknowledged, 0 carried forward**（open-artifact audit）——唯一开放项 = quick task `dsh-install-doc-issue`（status missing，仅 ISSUE.md）；经 `audit-open acknowledge` 抑制器记账（self-invalidating：状态再变即自动复现），行见 STATE.md `## Deferred Items`。
  - **verification digest 投影面（A4/A5）**：13/14 的 `*-VERIFICATION.md` 判定均为 `passed`（16/16、20/20），但 `covered_digest` 收官时 stale——被 Phase 14/15 对 shared 文件的合法改动所致（v2.0「4 carried forward」同族，判定未被推翻）；15 `passed` 27/27 当前有效；15-VER 正文 §8 旧指纹字面漂移（frontmatter 已是刷新后值）随此注记。`init.manager` 据此投影 13/14 `phase_complete=false`，phase 判定以三份 VERIFICATION 终值为准，本次未重跑 verifier（v1.0 先例：不重跑判定就不刷新 digest）。
- **Tech debt carried forward（= audit §8 的 18 条 advisory；owner/resume 逐条见 `milestones/v2.2-MILESTONE-AUDIT.md` §8）:**
  - 本轮闭环 5：A1 ROADMAP「🚧 进行中」→ SHIPPED（本归档 reorganize 完成）；A2 进度勾线随审计提交（bfe8e12 面）；A3 PUB-01/03 勾齐（7dff79b）；A5 上注；A11 已修（14-IN-03 死符号，15 已删引用）。
  - 移交 future 4：A7 autopause tier=未实测承保结转（下一里程碑讨论）；A8 compat-matrix.yml:97 第三轴（下轮 compat-matrix 波动时随 pins matrix 改写）；A9 validateVersion 对 `1.24.0-x` 放行（将来接线发布/安装门者复审 + 补负向）；A10 playbook §2「currentLine 单点」表述（下次实际换行者补实测行条目）。
  - 跨里程碑惯例/既有 backlog 8：A12 nyquist 13/14/15 VALIDATION 全 draft（`/gsd-validate-phase` 或记录结转）；A13 SECURITY.md 缺失（`/gsd-secure-phase` 或记录结转）；A14 registry `0.0.0-stage` 残留；A15 web/headless 主 profile 仍在 1.24.0-1.dsh022（「milestone 稳定后另行安装」惯例，用户执行 BUILD.md:201 升级命令）；A16 dshmarket 无 PR（版本无关裁定恒适用）；A17 CI `DSH_UAT_LIVE` 恒 skip；A18 BUILD.md:201/205 历史 hardcode 版本字面（维持或未来 §⑨ 整理）。
  - 移交 lead 1：A6 本地无 `1.25.0-1` tag（远端已由 gh 建、milestone-2.2 本地已同步）→ lead `git fetch --tags`（不建议本地补建覆盖 gh 标签）。

## v2.1 FileChanged 补齐与 GSD 1.24.0 追齐 (Shipped: 2026-12-03)

**Status:** **已发布 2026-12-03**。本地门 8/8 全绿（check-pins / 全量 99 registered 0 fail / build-smoke / row-probe / plugin-boot / pack-contents / profile 实装 / prepack；证据册 /tmp/dsh-uat12-evidence/）；发布字节候选已证（单次 prepack+pack 产出 candidate.shas 双行 hash + dry-run 清单互核）；发布面完成——npm latest = 1.24.0-1.dsh022（旧版本不 deprecate：用户裁定，此后一直适用）、GitHub Release 1.24.0-1.dsh022（双语 notes）、dshmarket v2.1 新 PR（v2.0 条目 PR #20286 已合并 2026-12-01）。10 步发布命令清单为本机执行清单 /Users/yue.weny/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md （本地执行清单，已移出仓库）；发布执行日翻 CHANGELOG 日期与状态句后补 Shipped 行与 Closeout（先例：v2.0「CHANGELOG 折叠成带执行日日期的 dated 首条目 + 双语『已发布』状态句」条与 v2.0 § Closeout——锚段名不锚行号，防止后续插入再漂移）。

### Closeout

- **Archived 2026-12-03 → SHIPPED 2026-12-03**——milestone audit `archived-now (ready state)`（12-AUDIT-MILESTONE.md：8/8 集成 seam、12/12 requirements、0 新问题）；归档件 `milestones/v2.1-{ROADMAP,REQUIREMENTS,STATE}.md` + `v2.1-phases/`。
- Deferred ledger（8 项，owner=用户发布执行日）见 audit 文件与本机执行清单 /Users/yue.weny/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md （本地执行清单，已移出仓库）：发布面 deed ③-⑩、BUILD.md:16 CI 实测回填、v2.1 dshmarket 新 PR（#20286 已合并）、ON_CRASH 宿主级 live 探针、uat ③-⑨ live 会话、实时读数档 live 半面。
- Closeout（Shipped 行 + git tag `milestone-2.1` 注释 tag + 状态句翻「已发布」）留待发布执行日补写。

## v2.0 上下文预算 (Shipped: 2026-12-01)

**Phases completed:** 5 phases, 18 plans, 43 tasks

**Key accomplishments:**
- BASE-01/BASE-02 的 12 个子项在 `46c7d9c` 上逐条落位：22 条事实锚点、23 条可重跑命令、8 条缺口 —— 零构建、零源改动。
- D-07 在 workflow 注释与 `BUILD.md:201` 各成文一组「构建管线回归档 / 不是支持声明」，25 条静态守卫保持全绿；① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack` 三档各跑一次独立构建，每次 exit 0 且 gates A/B/C 全过，三档取到的字节双哈希逐字节等于 `THIRD-PARTY-NOTICES.md:8`；④ 窗口关闭后缓存归位、双哈希不变。
- 全量 58 条在真实构建下 0 fail（50 pass / 8 skip，`build-smoke` 两条真跑含 WR-01 fail-closed 负向）；gsdtest 重装后引擎身份（快照文件 + 快照内 CLI）双双 `1.23.0`，`row-probe` 两行可加载且 exit 0；`06-SUMMARY.md` 定稿为九条 backlog + 五项/四提交聚合关系的可复核证据册。
- `BASE-01` / `BASE-02` 各写下可复核的逐条判定（`6/6`），`06-VALIDATION.md` 的 per-task 映射回填成恰 10 行 = 10 个任务 ID；四条「像缺口但不是」逐条承保，生命周期字段与 sign-off 原样留给 `/gsd-validate-phase`。
- `source` 从 `execute()` 的 D-03 归因一路穿到 `budgetReport` 形状（floor 恒 `'none'`）、`OUTPUT_SCHEMA` 的宿主方言（属性内 `required: true` + `enum: [...SOURCES]`）、`render` 的 `via` 来源标记与既有 ②③ 断言；`OUTPUT_SCHEMA` 导出并新增 host-gated ③，与 `BUILD.md:16` 58→59 落在同一提交。
- `execute()` 的 39 行决策逻辑整体下移成 host-free 的 `resolveReading`（D-09），阈值矛盾的 catch 用空参折算把「工具永不失败」落地（D-08）；`compactionRatio` 从宿主 `ctx.get('compaction')` 真读并按 D-13 的 ratio 空间语义写进文案；七条新用例把五条路径与单调性钉进单测，`BUILD.md:16` 59 → 66 同提交。
- tracked 取证探针 + 一次性 `mkdtemp` profile 里的 11 条 `CTX7` 原始证据行：SC1 的工具表与 schema 三件套、真 tokenMeter 算出的六条读数（`usedPct` 与窗口比值差 0、A3b≡A3、两会话互不串值）、矛盾阈值结构化降级、`compactionRatio` 与宿主 `thresholdRatio` 现场相等（0.8==0.8）；`CTX-01` 的 D-07 前向注记只追加不改写，phase 级 `07-SUMMARY.md` 五节定稿。
- build.mjs 注入文案按 D-03/D-08/D-09/D-12/D-13 逐字收口、⑱ 静态锚（第 17 条注册）防漂移、BUILD.md:16 活体计数 68→69 同提交，全链 编辑→锚→计数→构建→全绿 一遍走通
- README zh:68/en:175 双层分工行 D-08/D-10 限定收口（ratio 空间估算只作参考 + floor 公式 + 42% 例证 + 复核纪律句 + D-03 镜像）；⑰ 双语锚注册为第 18 条恒可跑防线；BUILD.md:16 活体计数 69→70 同提交；全量套件 70/61/9/0 实测闭合
- 一次性 ctx8probe profile 的 D-11 ②③ 两层现场证据落册——已装健康 SKILL.md 固定小节/三子项 grep 与 diff -q IDENTICAL 三连、原样复用 ctx-budget-probe 的 CTX7 TOOLTABLE/TOOLSCHEMA 工具表原始行；08-SUMMARY.md 四节定稿（SC 判定/现场证据/计数算术/局限与推迟）；清理门与 70/61/9/0 全量套件终态闭合
- SC1/SC2/SC3 ↔ CTX-04/CTX-05/CTX-06 按 D-11 三层证据逐条判 satisfied——⑰⑱ 静态锚复跑（docs-consistency 18/18）、build-smoke ⑤′ 真实构建 3×1、一次性 ctx8probe 安装后已装字节 diff -q IDENTICAL 三连、原样复用 ctx-budget-probe 的 CTX7 TOOLTABLE/TOOLSCHEMA 工具表现场；68→70 计数终态闭合（BUILD.md:16 四处一致）；真实会话 /gsd-health 报告与跨 50% advisory 及 3 条 flagged assumption / 3 条 prohibition 显式移交 Phase 9 VER-02
- pins/check-pins/CI 矩阵从 pin-per-rc 四格形态整体改为「阳性备忘全覆盖」七格 install-ok 形态(021 行与 `<unsupported>` 概念退役、WR-06 幽灵轴回溯 fail-closed、compat-probe --host 隔离宿主),负向对照降级为 bridge-gate doctored fixture 并在真实宿主上实测通过;BUILD.md:16 活体计数两段守恒 70→71→73
- D-04 双语叙事（README 实测建议表/无闸声明/MIGRATION ③′ 静默风险）与 D-01 措辞同步（REQUIREMENTS/ROADMAP/BUILD 语义段/CHANGELOG）落地并由 docs-consistency ②⑲⑳ 新锚钉死，BUILD.md:16 活体计数 73→75 守恒；D-05 registry 取证完成：授权的 `0.0.0-stage` deprecate 执行一次获真实 E404 回执 → SC5 等价回退与 Phase-9 deprecate 登记记入 08.1-SUMMARY，三 plan 收官
- 08.1-04 gap closure — the en half of docs/MIGRATION.md now mirrors the zh half's D-04 rewrite word-for-word, with a per-half bilingual regression guard and a live count backfill to 77; the only blocking verification gap (gap #1) is closed.
- CHANGELOG 折叠成带执行日日期的 dated 首条目 + README 双语「已发布」状态句 + ROADMAP SC2 七格口径改写，并跑通 VER-03 本机可验证面（gates A/B/C、77 注册 fail 0、pins、mkdtemp 双探针、发布字节 tgz 双 hash 存档）——工作树成为全绿发布候选。
- GHA 七格 first-green 硬闸 7/7 通过（run 46504710895）后 `dsh-gsd@1.23.0-1.dsh022` 真发为 latest，旧版 `1.20.1-1.dsh022` 同刻 deprecate，BUILD.md :16/:200 两处 CI 子句由预测改实测值
- 在 3091 验证实例（gsdtest profile，registry 裸名发布字节 1.23.0-1.dsh022 换装）上，真实用户会话（session-b04b06ae）字面灌大内容跨过 50% 窗口（工具读数 usedPct 54.4→54.8、level notice），三合取 / CTX9 背靠背全零 / deferred ①②③ 全绿，VER-02 裁决 PASS
- GitHub Release 1.23.0-1.dsh022（--target 钉 07f522a 发布树、tag 由 gh 自动创建、四字段读回 isPrerelease=false/isDraft=false）+ dshmarket 单文件 description 刷新 PR #20286（changedFiles=1、OPEN）+ 09-SUMMARY/09-VERIFICATION/09-SECURITY 定稿与 REQUIREMENTS/ROADMAP 勾选（VER-02/VER-03、SC1-3、4/4 plans）
- 发布面三件齐：npm 真发 `dsh-gsd@1.23.0-1.dsh022` latest + `1.20.1-1.dsh022` 同刻 deprecate（09-02）、GitHub Release `--target` 钉 07f522a 四字段读回全中（09-04）、dshmarket 单文件 description 刷新 PR #20286 OPEN（09-04）；VER-02 satisfied（3091 发布字节真实会话，百分比口径终证）、VER-03 passed（本地 77 fail 0 + CI 七格 7/7）——里程碑 v2.0 收官转交。

### Closeout

**Milestone marker:** git tag **`milestone-2.0`**（annotated，指向归档提交；沿用 v1.0 先例刻意不用 `v2.0` —— 本仓对外版本空间是插件包版本 `1.23.0-1.dsh022`，已由 tag `1.23.0-1.dsh022` 指发布树 `07f522a`）。**Closeout type:** `override_closeout`（用户裁定 proceed-anyway）—— **Known verification overrides: 4 carried forward**：Phase 6/7/8/8.1 的 4 份 `*-VERIFICATION.md` `covered_digest` 在收官时过期（共享文件被后续 phase 合法修改所致，非判定被推翻；与 v1.0 § Known verification overrides 同族）、4 个 phase 的 ROADMAP 完成勾线于本次收官统一补齐（彼时各自 `phase.complete` 只走 STATE 侧）。open-artifact 审计 `All artifact types clear`；requirements 14/14 勾选、Traceability 全 Complete。

**Tech debt carried forward（留待下一里程碑裁量）:** D-9B 裸名/`@latest` 安装遇 `0.0.0-stage` 坏 packument 条目（dist.size 缺失，pnpm 12 实测；修复 = packument 治理 或 1.23.0-2 措辞）；G1 阈值覆盖不回显 / G2 1M=2^20 显示口径（UAT agent 自报改进项）；IN-01..03 code review advisory open；dshmarket PR #20286 人类合并（外部断点）；`0.0.0-stage` deprecate（registry E404 史实，不影响 latest）；CI `DSH_UAT_LIVE` 恒 skip；`09-VALIDATION.md` 保 draft（可跑 `/gsd-validate-phase 9`）。

---

## v1.0 首发 (Shipped: 2026-11-27)

**Delivered:** `dsh plugin --profile <name> add dsh-gsd` 一条命令把 GSD Core（72 skills + 独立引擎 + 守卫钩子）装进 DSH 任一 profile —— 不写受管 `~/.dsh` 文件、不需要安装脚本，升级/回滚 = 同命令换版本号。

**Phases completed:** 5 phases, 18 plans, 48 tasks
**Git:** `aeafe73..42cc5ba` — 233 commits，2026-11-10 → 2026-11-27（16 天）· 141 files changed, **+32,664 / −0** · 39 个非 `.planning` 文件共 5,774 行（含双语文档）
**Shipped:** npm `dsh-gsd@1.20.1-1.dsh022`（`dist-tags.latest`，958 files / 4,582,650 B，sha1 `69cc8c8a5482fb2d097daa8dec5f7e0f510c3007` = registry `dist.shasum`，发布 commit `a0529ac`）· GitHub Release `1.20.1-1.dsh022`（`prerelease=false`，`targetCommitish=a0529ac`）· dshmarket [PR #18793](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/18793)（MERGED `2026-11-25T16:36:45Z`）· 旧仓 `pfmiles/install-gsd-dsh` 互链 `3af3f27`

**Key accomplishments:**
- build.mjs 资产来源切换为 @opengsd/gsd-core@1.20.1 npm tarball：npm pack/离线三档取件 → fetched==requested 预 gate → 官方 install.js --claude staging → 4 树白名单捕获 → staging 根改写 → 72 份 adapter 注入 → 双 gate，exit 0/1/2 契约 + THIRD-PARTY-NOTICES 完整性 pinning 全链落地
- 改写映射抽成可单测 CJS 模块（build/lib/rewrite-map.cjs 9 对映射 + 六组单测）、双 gate 外置为独立脚本 tests/run-gates.sh（gate A 双锚 / gate B 三段式 / gate C 72×1，build.mjs staging 清理前强制消费 exit 0/1/2）、产物 smoke tests/build-smoke.test.mjs 与 package.json test/prepack 链落地——SKIL-03/SKIL-04/INST-02 获得每波可重跑的机器验证锚点
- 验证实例三项复验 live 证据闭环（/gsd-health + 独立 CLI + read 精确 .env 硬拦 exit 2，含 hooks 桥接适配器回归的修复与新快照声明）+ BUILD.md 八章构建文档与 README/SBOM 双语互链
- 兼容判定管道全部层位贯通并出双向宿主证据：pin 真源 → check-pins 对照（篡改有牙）→ 宿主求值探针（0.2.2-rc.1 install-ok / 0.2.1-rc.5 reject）→ 4 格矩阵 workflow → 一致性静态防线；version 执行真值迁至 1.20.1-1.dsh022
- 版本号方案 `<gsd-ver>-<rev>.dsh<line>` 机器可校验（parseVersion/validateVersion 单测消费 check-pins 单一实现）、矩阵 GSD 轴第二值 1.19.0 落本地构建+身份+SBOM canonical 证据（§⑦ 双镜像实测 + ① 档离线消费回环）、README/BUILD 文档位双语成文并被 docs-consistency ①-⑦ 静态防线锁死
- 验证实例对 1.20.1-1.dsh022 快照的全量复验闭环：doctored fixture 被宿主 preflight 干净拒绝（VER-01 机器半 exit 1 + 人读半「可读」双关）、DEV-03 三项 live 复验 + 两条自动 verify 全绿留证 verify-evidence.md（新快照声明闭环）——Phase 1 契约回归（dump-config 双行、~/.dsh 零新增、guards 拦截不变）同证
- peer 收紧为 exact `0.2.2-rc.1`（manifest + pins 同提交，L37 零改动）后，npm 真实解析树收敛到 656 包并 install-ok 通过；workflow 补上 `contents: read` 与 install-ok 格门控的「解析树 == 矩阵格」正向断言；发布面防线以纯重命名纳管 tests/，全量 29/29，真 tarball（958 文件）在干净 profile `gsd-p3-release` 装成并 boot（引擎 1.20.1 / 72 skills / 两条 bundle patch 行）。
- manifest 补上 repo/homepage/bugs/keywords/author 并把 registry 钉到 npmjs.org；README 顶部摆出 MIT 与 DSH 行徽章、双语各补一条 catalog 同款裸名安装命令、状态文案改到 Phase 5 时间线；CHANGELOG 以 `1.20.1-1.dsh022` 开篇并与 package.json 版本机器等值；dshmarket 条目严格 5 字段（category=workflow、无 icon）连同提交流程说明一并入库；⑧⑨⑩ 三条防漂移断言落地后，串行全量两次同测 `ℹ tests 32`，BUILD.md:16 写 32/32。
- 首次推送落地 `d3c8e89..20e20c0 main -> main`：CI 史首跑 `43218878911` 全绿（四格 × 6 步），真实仓 `total_count` 0→1，无红跑历史；顺带固化两条影响后续一切操作的事实——本机 SSH 不可用，HTTPS 推送必须用 `gh auth git-credential` 覆盖 stale keychain（`origin` 保持 SSH 未改写）。
- 双语迁移指南 §① 的每条命令块都在临时 20 字符 `DSH_HOME` 里真跑过一遍：旧源 72 / 3084 B / 3195 B 且两条前提（20 字符 home + GSD 1.16.0）同轮断言 → 硬门 hits=1 → 卸载后 0 / absent / ABSENT → 包内 3587 B / 3856 B / 72 → dump `stderr 0 B` 且标头 24→25、`# == dsh-gsd` 出现、两 row 各 1；同一组数字逐字回填正文与证据册，README 中英各加一行入口而双语切片点未位移（docs-consistency 13/13）。
- `docs/MIGRATION.md` §② 在 zh/en 两半各长出 3 个 `###`（选型建议 → 四列三行三轴表 → 单列共同限制），zh 表头逐字沿用 D-12、en 半零 CJK 且同构；`docs/oldrepo-link/` 四件备料落盘而旧仓 HEAD / 工作树 / remote 一字未变——「英文片段是唯一正式件、中文片段备而不用」由文件首行的 HTML 注释固定下来。
- `docs/MIGRATION.md` §③ 把四层错配门写成双语五列四行表，每一格都从本轮实测抄来：静态注入 `pins.json` 的 `lines.022.peer` → `check-pins` exit 2（复原后 sha256 逐字节相同），运行时注入已装包的 `engines.dsh` → `EXIT=0` 但标头 25→24、行数 1255→1243、`# == dsh-gsd` 标签消失、stderr 恰 1 行 526 B，row 级 boot 更实拍到 `dsh: disabling profile plugin row "gsd-hooks-bridge"`（RESEARCH 的 A4 假设由此变为实测）；⑭ 用围栏感知的标题计数把「双语只写一半」变成机器判据（13→14，全量 37→38，`BUILD.md:16` 同提交 38/38）。
- MIG-04 从「能装能跑」改写成四条集合判据并在一次性 `DSH_HOME` 里真跑：静态段在真实已装物上证明四个 bundle 的五个 row id 两两不相交（`coexist-static ok`），动态段真装 `dsh-deja@0.24.0` + `dshmarket@1.73.15` + 本仓 tarball 后得到 `bundles=5 / stderr 0 B / headers 24→27 / 四个 id 各恰 1 / uniq -d 空` 并以 `COEXIST-DRILL PASS` 收尾；`@jiangzhenguo/dsh-codegraph` 未被动态安装这一缺口，与另两条局限一起写进文档与证据册，交给 Phase 5。
- 步骤 1 的硬门第一次有牙：`MIG-GATE` 块在卸载前真的能看到技能基线与「谁还只靠它们」并非零中止（逐 profile 裁决记录、机器级三态、exit 0/1/2）；步骤 6 拆成静态 / 演练专用 `COEXIST-DRILL` / 零安装 `COEXIST-REAL` 三段，真实迁移改用 listed ⇔ labeled 配对判据、不比较增量
- 在零残留 `/tmp` `DSH_HOME` 上把「装得上、跑得完、拦得住」变成可重放的机器判据：3 个 live 用例（UAT-01/02/03 + INST-01..05）实跑 `pass 3 / fail 0 / skipped 0`，并把 `--test-concurrency=1` 补齐到三处、用逐处计数断言钉住（D-10-1）。
- 把余下的验收面变成可重放的判据：两个 hook 在真实分发路径上各按设计行事（commit 校验三段对照 + injection 只落日志）、同一条 `plugin add` 能把版本换进换出、插件启动成本有一个带基线的数字（9 ms → 279 ms）、技能 watch 被诚实标成 `not measured`，并把 D-10-5 修成经得住重建的形态（canonical 覆盖件 + 拷贝步，连跑两次构建仍字节等值）。
- `dsh-gsd@1.20.1-1.dsh022` 已在 npm 上成为 `dist-tags.latest`，registry 通道装出的 958 个文件与 registry 那份 tarball 逐字节相同并通过 UAT-01 的会话谓词；GitHub Release 的 tag 解引用等于 `PUBLISHED_SHA` 且 `prerelease=false`；dshmarket 的单文件 PR（#18793）逐字节一致、四检中 ①②③ 已确认 —— 顺带量到「publish 回执 → 版本可读」约 7 分钟，把「一次 404 不判红」从纪律变成了有具体时长的读数。
- 真实 `~/.dsh` 从旧脚本单源迁到插件单源（旧源 0、两 profile 各 1 插件 row、包内 72 技能），G-4 用静态段四源 + CB-8b 闭合，3091 刷新到插件自供技能，旧仓 `install-gsd-dsh` 的 `README.md` 拿到与 `snippet.en.md` 逐字节相同的互链段。

### Closeout

**Milestone marker:** git tag **`milestone-1.0`**（annotated，指向归档提交）。**刻意不用 `v1.0`** —— 本仓的对外版本空间是插件包版本 `1.20.1-1.dsh022`（`<gsd-ver>-<rev>-dsh<line>`，编码上游 GSD 1.20.1），由 tag `1.20.1-1.dsh022` 标记 commit `a0529ac`；`v1.0` 会让人以为存在一个叫 1.0 的 npm 包或 Release（实际没有），而 `v1.0` 指向的树 `package.json` 里仍是 `1.20.1-1.dsh022`，检出后打出的包会**自称同一个版本号却是不同字节**。两套编号因此分居两个命名空间。

**Closeout type:** `override_closeout` —— 5 份 VERIFICATION 在各自收官时都是 `passed`，但 5 份 `covered_digest` 在收官时**全部对不上当前字节**。审计侧是干净的：`audit-open` 收官前报 2 条 `uat_gaps`（`05-UAT.md` / `05-UAT-EVIDENCE.md`，`open_scenario_count` 均为 0），成因是这两份手写交付物缺 GSD 期望的 `status:` frontmatter，**并非真的有待办场景**；本次给两份补上终态声明后 `audit-open` 报 `All artifact types clear.`，**没有 acknowledge 任何条目**，因此 STATE.md 里没有 `## Deferred Items` 行。

### Known verification overrides

| Phase | 报告判定 | 覆盖文件中已变的部分 | 归因 |
|---|---|---|---|
| 1 | `passed` 14/14 | `BUILD.md` `README.md` `build.mjs` `package.json` `tests/build-smoke.test.mjs` | P2–P5 追加文档段与参数化（如 `--test-concurrency=1`） |
| 2 | `passed` 13/13 | `.github/workflows/compat-matrix.yml` `build/assets/pins.json` `BUILD.md` `README.md` `package.json` +2 | 同上 |
| 3 | `passed` 13/13 | `.github/workflows/compat-matrix.yml` `CHANGELOG.md` `BUILD.md` `README.md` `03-01-SUMMARY.md` +2 | 同上；`03-01-SUMMARY.md` 的改动是本次收官的 YAML 修复 |
| 4 | `passed` 48/48 | `BUILD.md` `README.md` `tests/docs-consistency.test.mjs` | P5 扩了断言 |
| 5 | `passed` 44/44 | `05-01-SUMMARY.md` `05-02-SUMMARY.md` `05-UAT.md` `05-UAT-EVIDENCE.md` | **本次收官自身**，见下 |

phase 5 的 21 个 covered 文件里，`build.mjs` / `package.json` / `tests/*` / `.github/*` / `BUILD.md` / `README.md` / `CHANGELOG.md` **一个字节都没动**；变动的 4 份全是 `.planning/` 文档，且都是记账/语法级：3 份 `*-SUMMARY.md` 的 frontmatter 原本是**非法 YAML**（`summary-extract` 与 `milestone.complete` 读 one-liner / task 计数前就抛错 ⇒ 一直被静默丢出里程碑汇总），修法是只给 3 处标量加引号，正文零改动；另 2 份是给 UAT 交付物补终态声明。

**本次没有重跑任何 verifier，也没有用 `verification fingerprint` 重算 digest**——后者等于不重跑判定就自证通过，比留一份过期的真报告更糟。132/132 的 must-have 判定未被推翻，也没有一条被重新判定过。

### Known gaps

10 条需求至今未勾选，且**没有任何 phase 的 `Requirements:` 行承保它们**（ROADMAP 里 phase 1 只承保 SKIL-03/04，phase 2–5 的清单同样不含）⇒ 没有 verifier 针对这 10 个 ID 逐条判过。能力是存在的，缺的是 ID 级的承保与判定：

| ID | 主张 | 判据强度 | 证据位置 |
|---|---|---|---|
| SKIL-01 | 会话技能目录出现全部 72 个 `gsd-*` | 直接 | 判据段 15（干净 `/tmp` home 会话里列出 72）；D-10-3 迁移后 `gsdtest` 仍供 72 |
| SKIL-02 | `/gsd-health` 端到端（引擎经包内绝对路径） | 直接 | UAT-02 行 / 判据段 3 / 用例 ⑤ |
| HOOK-01 | 桥接经 bundle patch 行挂载 | 直接 | `--dump-config` 两 row 各 1（INST-03/05）；UAT-04 在真实分发路径跑到 |
| HOOK-02 | `.env` 阳性拦截（exit 2 + 文案） | 直接 | UAT-03 行 / 判据段 3（双哨兵对照） |
| HOOK-03 | 会话落盘有 hook 记录 | 直接 | 判据段 11 registry 轮事件含 `hook/invoked` / `hook/result` |
| DEV-04 | Phase 1 稳定后插件装到主 profile | 直接 | `web` / `headless` 均装 `1.20.1-1.dsh022`（D-10-3） |
| SKIL-05 | runtime_note 约定模型可执行 | 间接 | 每个 skill 都按 GSDROOT 展开读到（本次会话即是），无专门判据 |
| HOOK-04 | guard 行为与上游一致（basename 规则） | 间接 | `01-UAT.md` 3/3 + 文档；无 ID 级判据 |
| DEV-02 | 刷新协议文档化（`--force` + 重启） | 间接 | `BUILD.md` 有该段；无 ID 级判据 |
| DEV-01 | 3091 驱动、主实例不推进 phase | 事实可核 | 全部 5 个 phase 都在 3091/gsdtest 上跑完 |

### Open items carried forward

**Phase 02 的 code review 至今仍有 3 条 finding 是 `open`**（`02-REVIEW-DISPOSITION.md` 记 `open: 3 / total: 10`；其余四个 phase 均为 `open: 0`）。它们没有被后续 phase 处理，也都与「假绿」有关：

| ID | 内容 |
|---|---|
| WR-05 | `workflow_dispatch` 的输入零匹配时 4 格 × 6 步全 skip，run 不红 —— WR-03 的误导换了形态 |
| WR-06 | `pins.matrix.dsh` 的轴值未要求回溯 `pins.lines` ⇒ 幽灵轴可静默通过 |
| IN-04 | 矩阵门哨兵 ⑦ 只断 token 存在、不断布尔语义，且未覆盖 `uses` 步 |

其余开放项：

- **`dsh-gsd@0.0.0-stage`**：npm staged-publishing 的占位版本（2 files / 329 B）仍在 `versions` 列表里，**未 deprecate** —— registry 对该版本的 `PUT` 返回 `E404`（客户端选择成功、服务端拒绝）。`dist-tags.latest` 不受影响，只有显式 `@0.0.0-stage` 才会装到它。
- **UAT-06 的技能 watch 半段 = `not measured`**：结构性不可测（一次性会话每次都是新进程，watcher 只在长驻 `web` 进程里可观察，数 fsevents 需 root）。按 T-5-15 预登记退路判为满足 —— **不代表 watch 被观测过**。
- **OPEN-3（registry 通道的升级/回滚语义）与 OPEN-4（codegraph 同层合成）**：按决定推迟，理由在 `05-UAT.md` §(d)。
- **CI 从不设 `DSH_UAT_LIVE`**：①② 两个 live 用例在 CI 里恒 skip（T-5-12 的 opt-in 策略）；要覆盖需在 `compat-matrix.yml:56` 加 `env: DSH_UAT_LIVE: '1'`。
- **`05-VALIDATION.md` 保持 `nyquist_compliant: false`**：auditor 拒绝自证。
- **#4972 phase 级 nyquist/security 审计**：2026-12-27 用户裁定**正式豁免**（不补跑）；等效承保面与重开条件见「v2.3 → Closeout → Formal exemption #4972」。
- **README 状态句已过时**（DOC-01：「首发…随后落地」），**`05-UAT.md` 与 `verify-work.md:368` 的产物文件名撞车**（PLAN-01：`{phase_num}-UAT.md` 同名）。

---
