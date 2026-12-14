# Phase 15: 发布与收尾 (Release & Close-out) - Research

**Researched:** 2026-12-14（本会话，编排者内联 researcher 角色——DSH 运行时无 agents/ 目录、subagent 派发深度耗尽，按 SKILL.md 运行时注记单会话内执行；13/14 同口径）
**Scope:** PUB-01 本地门全绿证据面 / PUB-02 发布面（npm + GitHub Release）/ PUB-03 状态翻转与归档面
**Precedent source:** `.planning/milestones/v2.1-phases/12-release-uat/`（三计划 + SUMMARY）+ 本机 v2.1 发布执行清单 `/Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md`

## Field Verification（本会话现场实测，2026-12-14）

### F-1 CI 红灯根因复核（lead 已实证，本场复证一致）
- `gh run list --workflow=compat-matrix`：run **49258322465**（dba4044「docs: transition Phase 14 complete → Phase 15 ready」）**completed failure**；run **49242313214**（Phase 13→14 transition）同 failure——两个 failure run 的失败格均为 7 格中唯一 `(0.2.2-rc.5, 1.24.0)` 回归档格。
- 根因链（lead 实证 + 本场逐环复核）：`tests/run-gates.sh:95-97` gate C 硬编码 `expected 73 skills`；`build.mjs:449-451` 内嵌 spawn `env: { ...process.env, GSD_VERSION, GSD_STAGING_ROOT }`——**spread process.env ⇒ 外部 env 可透传**（修复的机制前提成立）；`.github/workflows/compat-matrix.yml:91-93`「build + gates」步以 `GSD_VERSION=${{ matrix.gsd }} node build.mjs` 构建 → 回归档格产出 72-skills 树 → gate C 硬断言 73 → exit 2 → cell 红。过去 v2.1 矩阵 gsd 轴 `[1.24.0, 1.23.0]` 两代均 72 skills（gate C 当时硬编码 72）故从未引爆；Phase 13 把 gate C 总数旋转成 73 后才出现此组合。
- 格内其余步骤不红的机制（lead 实证，本场按文件核实）：`.github/workflows/compat-matrix.yml:94-96`「完整测试」步 = `node --test --test-concurrency=1 tests/*.test.mjs`，glob 展开序里 `tests/build-smoke.test.mjs` 先于 `tests/upgrade-surface.test.mjs` 运行（node --test 按环境 locale 的 glob 排序，本机实测该顺序），build-smoke 以默认 `GSD_VERSION=1.25.0` 重建产物树（73 skills），随后 upgrade-surface ② 计数守卫读到的已是 73 树 ⇒ 不红。故修复面仅「build + gates」步。

### F-2 修复设计三文件现状（lead 指定大纲，本场按行号核对）
- `tests/run-gates.sh`：gate C 文件循环 `:83-93`（每文件恰 1 个 `gsd:dsh-adapter begin`，循环不变——**修复零触碰**）；总数断言 `:94-98`（`TOTAL=$(ls skills/gsd-*/SKILL.md ... | wc -l)` + `[ "$TOTAL" != "73" ]` → exit 2）。头部契约注释 `:16`（「且总计 73」）。**GATE_C_EXPECT_SKILLS 注入落点 = 头注释 :16 + 总数断言 :94-98 + 段注释 :81。**
- `.github/workflows/compat-matrix.yml`:`build + gates` 步 = `:91-93` 三行。**注入约束（本场实证的关键测试面）**：`tests/compat-matrix.test.mjs` ⑦ 断言「每个 `/^\s+run:/` 行的上一行必须是含 `inputs.dsh+matrix.dsh+inputs.gsd+matrix.gsd` 四词的 `if:` 门」⇒ `env:` 键**必须排在 `run:` 键之后**（YAML mapping 键序无关语义、GHA 照常解析，但 ⑦ 按行文本断言上一行形态）；⑧(iv) 计数非注释行 `matrix.expect` 恰 1 次（新 env 行用 `matrix.gsd`，零冲突）；docs-consistency ⑮ 计数含 `node --test` 的 `run:` 行恰 1（新增 env 不加 run 行，零冲突）。
- `BUILD.md`:gate C 计数描述两处 = `:87`（「gate C 失败（exit 2，adapter 计数 ≠73）…」）与 `:111`（「gate C：73×1 adapter 计数（73 份 SKILL.md 各恰 1 个注入块）」）——同步改注入口径。`:29`（成功形态 77 trees/300/73）与 `:54`（「向 73 份 SKILL.md 注入」）是**当前轴默认构建**的描述，不是 gate C 的比较值定义，**零触碰**（build-docs-rotation ② 钉死 :29 逐字）。`:16` 活体计数行本修复片**零触碰**（旋转属 Task 3 本地门回填）。
- 零新 test 注册：tests 目录 git 追踪仅 `tests/run-gates.sh` 一处改动；BUILD.md:16 不动（`build-docs-rotation` ⑤ 钉「:16 行首 `# 每波可重跑测试` + 行内含 `预期 102`」；docs-consistency ⑯ 钉「`预期 <digits>` 全文恰 1、`<n>/<n>` 恰 1 且同值」）。

### F-3 本机构建面现状（发布门可跑前提）
- `.build-cache/` 现场含 `opengsd-gsd-core-1.23.0.tgz` / `opengsd-gsd-core-1.24.0.tgz` / `opengsd-gsd-core-1.25.0.tgz`——**1.24.0 缓存在场** ⇒ 修复的 full-fidelity 探针 `GSD_VERSION=1.24.0 GATE_C_EXPECT_SKILLS=72 node build.mjs` 可在离线 ② 档完成（failure run 的 CI 格语义 1:1 复现）。
- `package.json` version == `1.25.0-1`（本场 `node -p` 实测）；`build/assets/pins.json` version/currentLine/matrix.gsd `[1.25.0, 1.24.0]` 一致（check-pins --offline 首跑 exit 0 + `pins: all consistent (line dsh022)`，来自 14 轮末态）。
- `build/lib/row-probe.mjs:302` 成功形态 = **动态模板** `row-probe: all ${rows.length} rows load under dsh ${values.dsh} (host ${hostDir})`——子串锚用 `row-probe: all 2 rows load under dsh 0.2.2-rc.5`（v2.1 用定值行 `all 2 rows load`，子串仍命中，口径升级为带宿主与版本串）。
- 判据环境纪律截图：`tests/uat-harness.test.mjs` live 用例仅在 `DSH_UAT_LIVE==='1'` 时跑（未设 = **恒 skip** 且 t.skip 理由具名）——skip 身份逐条的可诊断源。

### F-4 测试计数面现状（BUILD.md:16 旋转的事实输入）
- Phase 14 末态全量实测（14-REVIEW-DISPOSITION 记录）：`102 tests / 95 pass / 0 fail / 7 skipped`（build-smoke 真跑在场）；BUILD.md:16 现状 =「预期 102 … 本地 90 pass / 9 skip（2026-12-03 全量实测；…）… live 环境 102/102）+ Phase 14 版本串复构（version.test 3→6 注册,+3）」——**本地子句数字与日期是陈旧快照（2026-12-03 90/9 世代）**，15-01 按「预测 102/95/0/7 → 实测 → 回填」旋转；CI 子句按算术口径同核（本地实测 pass + 宿主缺席面翻 pass 的条数、skip 同步减）。`build-docs-rotation` ⑤ 与 `docs-consistency` ⑯ 是旋转的机器守门（形态约束见 F-2）。
- skip 面三项前置（playbook §4 + BUILD.md:16 叙述）：① `DSH_UAT_LIVE` 未设（uat-harness ①② live）；② repo 宿主包缺席（`@deepseek-ai/dsh-*` 不在 repo node_modules 且未设 `DSH_INSTALL_DIR` ⇒ bridge-gate ①② + plugin-boot ①③ host-gated）；③ 其它具名前置（冷缓存 build-smoke 等——本机 `.build-cache` 三档暖缓存在场故预期不触发）。Task 2 的 skip 身份逐条 = 用 TAP `﹣ skip` 行逐条分类落证据（skip 不是 pass，13/14 同纪律）。

### F-5 registry 只读面预期（执行轮读回核对；数字以执行日实测为准）
- 预期 `npm view dsh-gsd dist-tags.latest` == `1.24.0-1.dsh022`；`versions` 恰 4 项（`0.0.0-stage` / `1.20.1-1.dsh022` / `1.23.0-1.dsh022` / `1.24.0-1.dsh022`；`1.20.1-2.dsh022` 从未发布——CHANGELOG 有该头但 registry 无，09 轮「rev 归 1 并入 1.23.0-1」叙事）；**`1.25.0-1` 必须缺席**（已发布 = 判据作废，停下）。
- 发布后 7 分钟传播窗口先例（PROJECT:91「一次 404 不判红」）：`npm view dsh-gsd@1.25.0-1 version dist.shasum --registry https://registry.npmjs.org/` 回读。

### F-6 发布面命令形态（v2.1 执行清单 + playbook §2/§3-E 口径）
- `npm publish --registry https://registry.npmjs.org/`（OTP 由用户在终端输入——KEY DECISION：发布是外部系统写入，执行者停下交用户）；`npm publish --dry-run --registry …` 会先执行 prepack 生命周期（= build.mjs + 全量测试）——dry-run 证据面齐备。
- 纯性守卫（v2.1 清单第 ③ 步三文件版本，15-02 用 CI_GREEN_SHA 三守卫）：① `git merge-base --is-ancestor "$CI_GREEN_SHA" HEAD`；② `git diff --name-only $CI_GREEN_SHA HEAD | grep -Ev '^(BUILD\.md|\.planning/)'` 空；③ `git status --porcelain | grep -Ev '^.. \.planning/'` 空。
- GitHub Release：`gh release create 1.25.0-1 --target <40 位 CI_GREEN_SHA>`，tag 由 gh 按 --target 自动创建、零手工 git tag/push；标题 = 纯版本号、notes 双语（中文段在前）+ Added/Changed/Fixed 分类（本版 CHANGELOG 条目仅 `### Changed` 一类 ⇒ 不设空段，playbook §2）；回读判据 `gh release view 1.25.0-1 --json tagName,isDraft,isPrerelease,targetCommitish`（isDraft=false/isPrerelease=false/target 40 位）。
- CI_GREEN_SHA 判定：`gh run list --workflow compat-matrix --branch main --json databaseId,headSha,status,conclusion` + `gh run view <id> --json jobs` 逐 cell conclusion==success；绿 run 的 headSha == 已推 HEAD。`gh auth status` 实测本会话 = pfmiles keyring ✓。

### F-7 状态翻转面现状（15-03 编辑对象逐行）
- `CHANGELOG.md:9` = `## [1.25.0-1] - 2026-12-14`（发布日 != 2026-12-14 时如实旋日期，`docs-consistency` ⑧ 日期 regex + pkg.version 等值守门）。
- `.planning/PROJECT.md`：`:19` Status 句「Phase 15 发布与收尾进行中；目标发布版本 1.25.0-1…」；`:26` Target features PUB 行；`:80` 当前版本行「`dsh-gsd@1.24.0-1.dsh022`（已发布 npm latest 2026-12-03…）→ v2.2 进行中:…（Phase 13 完成，未发布；发布归 Phase 15）」；`:62` Active 区 PUB 行；footer `:139` Last updated 嵌套注记——15-03 翻「已发布」。
- `.planning/MILESTONES.md`：首个 `## ` 段 = v2.1（`## v2.1 … (Shipped: 2026-12-03)` + `**Status:** 已发布 2026-12-03 …` + `### Closeout`）——15-03 在 v2.1 段**之上**（倒序惯例）新增 v2.2 段（Shipped 标题 + 已发布 Status + Closeout 留待里程碑归档）。
- `docs/GSD-UPGRADE-PLAYBOOK.md`：VER-04 已由 14-03 收口（§2 新文法、§3-E 十步、§5/§6/附录第三段 13/14 轮经验在册）——15-03 **只核对零触碰**（git diff 空 + §2 新文法 token 在场 + 无「照抄旧后缀」残留）。
- 禁改面（lead 委托 + deja 规则）：ROADMAP / STATE / REQUIREMENTS / config.json / `.deja` / `.planning/milestones/` / phases/{13,14}-*。ROADMAP 进度勾由引擎 transition/milestone 收尾完成（15-03 只核不碰）。milestone-2.2 注解 tag 先例（v2.1 清单 ⑩）：`git tag -a milestone-2.2 -m "Milestone v2.2: GSD 1.25.0 追齐与版本串简化"` + HTTPS+gh credential push `refs/tags/milestone-2.2`。**注意**：自 Phase 10 起执行波纪律 = 执行者零 git 写（LD 0），tag 与 push 归**编排器**在波界收口执（计划只承载口径与命令字面）。

## Open Questions（全部 RESOLVED）

1. **CI 七格仅回归档格红的修复** → RESOLVED：`GATE_C_EXPECT_SKILLS` env 注入（run-gates.sh 默认 73 / compat-matrix「build + gates」步按轴注入 72；每文件 1× 断言不变）。机制前提 = build.mjs:451 env spread（F-1）。**FLAGGED-1**：env 键必须排在 `run:` 之后（compat-matrix.test ⑦「上一行是 if: 门」逐行断言），任何把 env 提到 run 之前的「YAML 惯例整理」都会当场把 ⑦ 打红——plan 内把键序写成载荷面并加锚。
2. **BUILD.md:16 轮转口径** → RESOLVED：只旋本地子句数字与日期（预测 102/95/0/7 → 实测回填；若实测不同按实测），CI 子句按算术口径同核（本地实测 + host-gated 翻 pass 条数公式），形态约束 =「预期 N 恰 1 + N/N 恰 1 同值 + :16 行首锚」三锁（F-4）。
3. **发布清单落点** → RESOLVED：模板在仓库外（v2.1 先例 `/Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md`，PROJECT footer 与 playbook §3-E「仓库外」双证）；15-03 复制改版出 `/Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.25.0-1.md`（dictated by playbook §3-E + v2.1 移出仓库的终态裁定），仓内 docs/ 零新文件（git 零差分门）。
4. **CI 未绿的代偿面** → RESOLVED：15-02 Task 1 停在 CHECKPOINT 上报（executor 无权自裁决发布，npm publish 是 one-way）；lead 按 15-CONTEXT 代偿口径（本地门 8/8 + 纯性守卫 + 如实记账）或续等 CI 二选一。
5. **OTP 断点形态** → RESOLVED：`autonomous: false` + Task 2 停点写明（发布命令 = 用户在终端执行，executor 备好候选与 dry-run 证据后停驻，lead 协调用户执行并确认发布成后 resume）——v2.1「发布与 deprecate 两次 EOTP 由用户完成」先例，本版只有 publish 一次。
6. **IN-01（14 轮 accepted-advisory）发布门接线口径** → RESOLVED（发布门**不**接线 validateVersion）：命名面机判 = `parseVersion` 双形态（`1.25.0-1` → `{gsd:'1.25.0',rev:1,line:null}`、`1.24.0-1.dsh022` → `{gsd,rev,line:'022'}`）+ check-pins `(d)/(e)+resolveLine` 三级 fail-closed（exit 0 即合法）——validateVersion 对 `1.24.0-x` 新形态判 true 的语义张力不进发布门（其当前生产调用方为空，14 轮判据）；15-01 只做命名实测面而**不接线**，并在 SUMMARY 复记 IN-01 权限面。
7. **profile 实装判据集 v2.2 化** → RESOLVED：v2.1 12-02 Task 2 五开庭证同形，数字轮转（installed version `1.25.0-1` / skills `73` / `gsd-core/VERSION` `1.25.0` / identity 双锚含 `1.25.0` / tool-surface 六键 / hook live probe envelopes 不变）——一次性 mkdtemp 判据 home、真实 `~/.dsh` 指纹前/后盘比对（Key Decision 10 / STATE LD）。

## Validation Architecture

### 各计划验证策略（Nyquist per-plan）
- **15-01（PUB-01，wave 1）**：全自动化机械门——CI 修复片的双形态探针（默认 73 正 / 注入 72 负 / fixture 双向 / full-fidelity 1.24.0 构建）、check-pins --offline、门序 ①-⑧ 逐步 stdout 标记行落证据册 /tmp/gsd15-evidence/、skip 身份逐条、命名 parseVersion 双形态、prepack 单次自证、BUILD.md:16 预测→实测→回填 + build-docs-rotation ⑤/docs-consistency ⑯ 复跑守门。执行者与判定者分离：lead 在 executor 之后另派独立 verifier 子代理逐条判定（CONTEXT:26 编排事实）。
- **15-02（PUB-02，wave 2，autonomous:false）**：CI_GREEN_SHA 硬闸（gh run list/view 7/7 全绿 + headSha 等值）、纯性守卫三断言（merge-base 祖先 / 非豁免 diff 空 / porcelain 空）、publish dry-run 前置证据、registry-tgz sha1==dist.shasum 三腿内容对照（accept-content-comparator：腿1 registry 自洽 ↔ 后两腿防篡改）、Release 四字段回读。OTP 断点 = 用户 checkpoint，机器无法代跑的部分如实停下。
- **15-03（PUB-03，wave 3）**：文档面行级 grep 守锚（CHANGELOG 日期恰 1 且 == 发布日、docs-consistency ⑧ 复跑、PROJECT/MILESTONES 已发布句计数 + 无冒充、playbook 零差分 + 新文法 token、milestone-2.2 口径字面在册）+ 全量终态复跑；ROADMAP 勾齐由引擎 transition 收口（本 wave 只核不碰）。

### 证据册（/tmp/gsd15-evidence/，不入 git，可重跑）
- 15-01：`00-ready-state.log` / `01-check-pins.log` / `02-full-suite.log` / `02-skip-identity.txt` / `03-build-smoke.log` / `04-row-probe.log` / `05-plugin-boot.log` / `06-pack-contents.log` / `07-profile-probe.log` / `08-prepack.log` / candidate.shas / candidate-stats.txt / dry-run-interlock.txt / `dsh-gsd-1.25.0-1.tgz` / `09-purity-rehearsal.log` / `10-plancheck-fix-probes.log` / home-before.fp / gate-order.log / index.sha（末尾 sha256 自索引）。
- 15-02：`11-ci-green.log` / `12-purity-guard.log` / `13-dry-run.log` / `14-propagation.log` / `15-three-legs.log` / `16-release-readback.log` / notes-temp.txt（中英释放 notes 草稿，/tmp 不落仓）。
- 15-03：`17-final-suite.log` / `18-flip-diff.log`（与 15-03-SUMMARY 的 grep 实数共用）。

### 模型推演面（不进判据）
- CI 修复后新 sha 的七格矩阵预期：1.25.0 六格 gate C 默认 73 绿；1.24.0 回归档格 env 注入 72 绿；「完整测试」步各格由 build-smoke 重建 73 树后计数守卫不红（F-1 机制）。**唯一实测来源 = GitHub Actions run**——本 phase 不按推演判 CI 绿。
