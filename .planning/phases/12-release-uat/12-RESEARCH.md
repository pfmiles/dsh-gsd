# Phase 12: 发布与验证 (Release & UAT) - Research

**Researched:** 2026-12-03
**Domain:** npm/GitHub 发布候选取证、一次性环境 UAT、状态句收口 —— 对外发布动作全数推迟（本 phase 只出「已就绪待发布」形态）
**Confidence:** HIGH（判据面全在本仓 v2.0 Phase 9 归档先例；registry / gh auth / PR #20286 外部三面本会话现场只读核验完毕）

<user_constraints>
## User Constraints (from CONTEXT.md)
### Locked Decisions
- **Binding 常设裁定（对外发布推迟）:** 需用户 OTP 的 `npm publish` / `npm deprecate`、要求远程写权限的 GitHub Release/tag、dshmarket PR 的创建与人类合并，一律推后为待用户执行项。本 phase 自动完成：全部发布前本地门、发布字节候选验证（一次性环境）、四件状态句就绪形态、精确发布命令清单。发布动作本身本 phase 不发生，不判红、不冒充已执行。
- **在-phase 判据 = 就绪形态:** 本地门全绿 + 发布字节候选已证 + 四件状态句就绪 + 命令清单完备；三件实际执行记作待用户执行项、发布后由用户回报翻转，不判红。
- **状态句挡位:** 「已就绪待发布（命令清单）」——按发布执行日即真的就绪形态成文，发布前不写已发布字样，清单含执行日一行翻转。CHANGELOG :9 日期维持 `2026-12-02` 不改，清单载明发布日若更晚则该条目日期改为实际执行日并单行提交；0.0.0-stage 警示行不动。
- **本地门通过口径:** 99 registered / fail 0（本机 90 pass / 9 skip；无宿主 checkout 86 pass / 13 skip，host-gated 4 条如实 skip 不冒充绿）。
- **本地门执行序:** check-pins(--offline) → npm test(99/0) → build-smoke(真实构建 + 篡改 fail-closed 负向 + 字节等值) → row-probe(mkdtemp 宿主树 + --host) → plugin-boot(host-gated) → pack-contents → 测试 profile 实装 → npm run prepack(发布链等价端到端)。
- **判据环境:** 一次性 mkdtemp('/tmp/dsh-uat-')，真实 ~/.dsh 只读零触碰（Key Decision 10）；row-probe / plugin-boot / 测试 profile 实装全在一次性环境或 DSH_INSTALL_DIR 隔离宿主树内。
- **测试 profile 实装判据物:** `dsh plugin add 'file:<发布字节候选 tgz>'` 到一次性 profile → 72 skills 全部可见、read_context_budget 现场可用（usedPct / level / source 读数）、新 hook 载荷 live probe（一次 write|edit 命中 <cwd>/.planning/config.json 触发「GSD config reloaded」摘要且 hookEventName = 'PostToolUse'），证据落盘可重跑。
- **CI 七格 first-green:** 不进本 phase 自动判据（push 是对外写）；BUILD.md:16 CI 子句「待矩阵实跑回填」注记如实保留，清单把 push → CI 七格首绿复核 → 回填 BUILD.md:16 列为待用户项。
- **字节验证口径:** 沿 v2.0 accept-content-comparator：本 phase 验证发布字节候选 = build.mjs + prepack 单次产出的 tgz 自证完整 + pack-contents 清单断言 + 版本串全链一致（check-pins）；registry-tgz sha1 == dist.shasum 对照列为清单第 5 步（发布后立即可跑）。
- **0.0.0-stage 未 deprecate（PUT E404 史实）:** 维持现状不动 registry，latest 不受影响；清单附注 E404 史实在册不阻塞发布。
- **PR #20286:** 维持外部断点记档；v2.1 条目更新 = 清单待用户项：改 data/plugins/pfmiles__dsh-gsd.yml 单文件后开新 PR，url/name/category/icon 零改动。
- **PROJECT.md:** 当前版本行(:70)改 `dsh-gsd@1.24.0-1.dsh022` 并写「已就绪待发布（发布面三件待用户执行）」；资产源行(:73)默认 GSD_VERSION 同步 1.24.0；Current Milestone 段增 v2.1 发布挡位句、过时 backlog 句顺带核销。
- **MILESTONES.md:** 新增 v2.1 段照「已就绪待发布」口径（本地门 n/n + 字节候选证据链 + 发布面三件状态），标题不写 Shipped；发布后再补 Shipped 行。
- **README:** 不加发布状态句——zh :85 / en :204 已声明 readme 不追踪具体版本；本 phase 复核 README 零旧版本字样残留（现即零）并保持文面不动。
- **命令清单通道纪律:** npm 读写一律显式 `--registry https://registry.npmjs.org/`；git push 一律显式 HTTPS + gh auth git-credential（`-c credential.helper= -c credential.helper='!gh auth git-credential' https://...`），origin 保持 SSH 不动；版本 tag 由 gh 按 --target 自动创建，零手工 git tag/push。
- **发布序列（待用户执行）:** ①push → ②CI 七格首绿复核 → ③npm publish（需用户 OTP，latest 自动）→ ④7 分钟传播窗口后 npm view 新版本可读（一次 404 不红）→ ⑤字节对照（registry-tgz sha1 == dist.shasum）→ ⑥npm deprecate dsh-gsd@1.23.0-1.dsh022（消息指向新版本）→ ⑦gh release create 1.24.0-1.dsh022 --target <发布树> → ⑧dshmarket PR → ⑨CHANGELOG 日期翻转 + 四件状态句翻已发布 + 回填 BUILD.md:16 CI 子句；另列里程碑收尾：git tag milestone-2.1 + web/headless 升级（另行安装惯例），均待用户执行。
### Claude's Discretion
证据采集脚本落法（沿 Phase 7 探针 / VER-02 手法）与 /tmp 证据目录布局；门内各步编排与重跑策略（build-smoke 独占构建树的串行纪律不得破坏）；状态句确切句式（硬约束：就绪口径、双语成对、受影响 docs-consistency 锚点同步）；任务切分与本地提交组织（除对外动作外）。
### Deferred Ideas (OUT OF SCOPE)
web/headless 升级；CI DSH_UAT_LIVE；0.0.0-stage 治理与 1.24.0-2 措辞；PR #20286 人类合并、v2.1 dshmarket 新 PR；Phase 02 遗留 3 条 finding、05-UAT 同名；CI first-green 与 BUILD.md:16 回填（清单第 ①② 步）；不重开 v2.0 / Phase 10 / Phase 11 已定口径。
</user_constraints>

<phase_requirements>
## Phase Requirements
| ID | Description | Research Support |
|----|-------------|------------------|
| PUB-01 | `1.24.0-1.dsh022` 命名过 check-pins;发布面三件沿 v2.0 先例 | check-pins --offline 本会话实测 exit 0 `pins: all consistent`;三件推后为待用户项,在-phase 形态=命令清单完备 |
| PUB-02 | 发布前本地门全绿(全量/build-smoke/row-probe/plugin-boot/pack-contents/profile 实装) | 门清单与序已锁(CONTEXT:28);各门现役形态逐行核验见下;profile 实装沿 uat-harness createProfile/installPlugin 先例 |
| PUB-03 | 四件状态句更新;发布字节验证沿用 v2.0 口径 | 状态句四处现态逐行实测(见下);口径=accept-content-comparator,本 phase 只证候选自完整,registry 对照列清单第 5 步 |
</phase_requirements>

## Summary

Phase 12 是「取证 + 成文」phase：产物 = 全绿的发布前本地门证据册、一次性环境下的发布字节候选（单次 build + prepack 产出并落 /tmp 证据目录）、四件状态句的「已就绪待发布」形态、以及给用户的精确 10 步发布命令清单。所有对外写动作（registry/GitHub/dshmarket）是待用户项——判据面与对外动作彻底解耦，是 v2.0 之后第一次「推迟型」发布验证。

**Field-verification 突出发现:** ①本机现状全链一致——pins/package 同值 `1.24.0-1.dsh022`、check-pins 绿、工作树干净(main@588dfda)；②外部面已漂移——**PR #20286 已于 2026-12-01 被人类合并**（v2.0 条目已上线目录），CONTEXT「维持 OPEN」的表述需在清单措辞中原样更新为「已 merged，v2.1 = 新 PR」；③registry latest 现为 `1.23.0-1.dsh022`、gh keyring token 可用但 git 协议 = ssh——清单的 HTTPS 通道纪律是硬需求；④本 shell 缺 `DEEPSEEK_API_KEY`，usedPct/level/source 实时读数取证有降级档（见 Open Questions）。

**Primary recommendation:** 按 W1(ready-state + 本地门)→ W2(发布字节候选 + profile 探针)→ W3(状态句 + 清单)三波执行，证据一律带可 grep 标记行落 /tmp 证据册；清单成文后不再触碰任何对外动作；每波原子提交、编排器统一 commit。

## Architectural Responsibility Map
| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 版本/pins 一致性 | 仓库构建链(check-pins/version tests) | — | 纯离线机器门 |
| 发布前本地门 | 本仓 tests/(node:test) + 一次性 /tmp 环境 | DSH_INSTALL_DIR 隔离宿主 | Key Decision 10 真实消费路径 |
| 发布字节候选 | 一次性 /tmp 打包产物 + pack-contents 静态推导 | 真实 dry-run 交叉核对 | 发布链等价 = prepack |
| 状态句 + 命令清单 | 仓库文档层 + .planning 证据册(成文,不执行) | docs-consistency 静态守卫 | 就绪口径防漂,通道纪律 = Decision 9 |
| 外发面 | 用户执行日操作(OTP 人类闸) | GHA compat-matrix(无 publish 步) | 常设裁定:本 phase 不发生 |

## Standard Stack & Package Legitimacy Audit

**零新增外部包**；现役工具全实测：node v24.21.0(node:test 内置，`"test": "node --test --test-concurrency=1 tests/*.test.mjs"` [VERIFIED: package.json:55])、npm 12.2.1、dsh 0.2.2-rc.5（= pins line 022 dshRc）、zstd 1.5.7、gh 2.103.3。**Legitimacy Audit: N/A**——唯一 registry 面 = `dsh plugin add file:<候选 tgz>` 时解析的 pinned bridge 依赖 `@deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5` / `@deepseek-ai/dsh-hook-protocol@0.2.2-rc.5`[VERIFIED: pins.json 022.bridge == package.json:31-32]，check-pins (i)/(i2) 锁死，无需 checkpoint；候选清单互核用 `npm pack --dry-run --json`（⚠ 触发 build+全量，串行安排）。

## Field Verification（本会话 one-pass，逐行可复现）

**1. Local-gate inventory [FRESH]**
- **scripts**:`version`=`1.24.0-1.dsh022`[package.json:3];`prepack`=`node build.mjs && node --test --test-concurrency=1 tests/*.test.mjs`[package.json:54];`publishConfig` npmjs.org + tag latest [:57-59]。
- **check-pins**:本会话实测 `pins: all consistent (line dsh022)` exit 0；契约「0 ok / 1 IO·parse failure / 2 validation failure」[VERIFIED: check-pins.mjs:9]；--offline 跳过 (k) 采样[:215-242]。
- **pack-contents.test.mjs**:四层——①files 白名单非空/纯字面量/无宽泛条目(:123-155) ②推导面 .planning/ 与开发期路径零出现+顶层收敛(:157-176) ③条目都有实际内容(:178-188) ④安装形态 pluginRoot==包目录(:199-239)。**现役无固定文件数断言**——958(1.20.1)是头部注释的历史交叉核对先例[VERIFIED: :17-19「已…与真实 `npm pack --dry-run` 交叉核对:958 个文件、12 个顶层条目,逐条一致」]；W2 以真实 dry-run 取当次 N。
- **plugin-boot host-gated skip**:仅当 DSH_INSTALL_DIR 与 repo 两候选全 `ERR_MODULE_NOT_FOUND` 才 skip,其余 rethrow[VERIFIED: :32-47「host packages (@deepseek-ai/dsh-*) are not installed — neither via DSH_INSTALL_DIR nor in this checkout」];bridge-gate 同纪律[:40-49];row-probe.test.mjs(:15)是静态/纯函数防线,真实真装靠 build/lib/row-probe.mjs + `--host` 隔离宿主树(compat-matrix.yml:72/:84 形态)。
- **build-smoke (b)/(c)/(e)** = ⑩ 块子断言:(b) canonical 在场(:266-269)、(c) built `hooks/dsh-config-reload.cjs`==canonical 逐字节(:272-276)、(e) 构建#2==构建#1 字节等值(:331-337);另有 ①′ realN vs BUILD.md 声明 N 互核(:79-98)、WR-01 篡改 → exit 2 fail-closed(:344-366);真实构建需暖 .build-cache 或 registry 可查,否则 t.skip[WR-02:57-61]。**串行纪律**:独占构建树,门内不并发。
- **BUILD.md:16 活体计数**:现载 `预期 99` + 本地 `90 pass / 9 skip`(2026-12-03 实测,`bridge-gate ①② 经 DSH_INSTALL_DIR 全局宿主实跑真值`)+ CI `92 pass / 7 skip` 推算态带两处「待矩阵实跑回填」[VERIFIED: BUILD.md:16 直读]。本 phase 零触碰;发布后清单第 ② 步回填。

**2. Release-candidate verification apparatus 先例 [INHERITED]**
- **mkdtemp 证据流**:硬判据「判据环境必须落在 /tmp…显式钉 /tmp」[VERIFIED: uat-harness.test.mjs:57-60 `const UAT_TMP = '/tmp'`];uatEnv() 删 DSH_HOME/DSH_PROFILE/DSH_PROFILE_DIR/ALIPAY_API_KEY + NO_COLOR=1[:64-69];runDsh 唯一入口[:74-78];先例证据册 `/tmp/gsd09-evidence/`。
- **v2.0 字节门口径**(accept-content-comparator):tar 级 sha1 因每构建随机 heredoc nonce 按构造失败;发布字节 = CI-green 树构建产物,判据 = registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0 ∧ 985/985[INHERITED: 09-VERIFICATION.md:56]。**Phase 12 内**:候选自证 = 单次构建后 sha1/sha512 存档 + pack-contents 全绿 + 清单与 dry-run 互核;registry 面留清单第 5 步。
- **profile 实装通道**:`dsh plugin add "file:<tgz>"`(CONTEXT:59);createProfile = `dsh <p> --from-default-profile <template> --dump-config`(不起会话)[VERIFIED: uat-harness:372-378];managedSurface 五类恒 ABSENT[:409-436]。**72 skills 可见性** = 一次性 home 技能树 72 gsd-* + dump 两 row 各恰 1 + 已装 gsd-core/VERSION==1.24.0 + `runtime-identity --raw`==`@opengsd/gsd-core@1.24.0`(Phase 6 SC4 双锚,STATE:118)。
- **read_context_budget 双档**:host-free 档 = 工具表/schema 三件套(SC1 先例,STATE:135);实时读数档 = tokenMeter 会话(usedPct/level/source,需凭据;Phase 9 实测 54.4→54.8/notice/1048576)。
- **新 hook live probe**:stdin 档 = `node hooks/dsh-config-reload.cjs < payload`,断言 exit 0 + `hookSpecificOutput.hookEventName='PostToolUse'` + 「GSD config reloaded」[VERIFIED: hooks-config-reload.test.mjs:45-68];skip-if-unbuilt 先例(产物缺失才 skip、诊断点名 `node build.mjs`)[:35-41]。

**3. Status-sentence surface [FRESH]**
- **PROJECT.md**:`## Current Milestone: v2.1 FileChanged 补齐与 GSD 1.24.0 追齐`[VERIFIED: :15];:70 =「`dsh-gsd@1.23.0-1.dsh022`（已发布，npm `dist-tags.latest`；包内引擎 `@opengsd/gsd-core` 1.23.0）」;:73 =「`@opengsd/gsd-core@<GSD_VERSION>`（默认 1.23.0）」;Active 区 PUB 未勾(:52);footer:128「2026-12-03 after Phase 11…99 registered / 0 fail / 9 env skip」。
- **MILESTONES.md**:`## v2.0 上下文预算 (Shipped: 2026-12-01)`[VERIFIED: :3],v1.0 段 :36,无 v2.1 段——v2.1 段插 :3 之上(倒序),标题就绪口径不写 Shipped,发布后补 closeout/marker(先例 :28-32)。
- **CHANGELOG.md**:`:7 ## [Unreleased]`(零 bullet)、`:9 ## [1.24.0-1.dsh022] - 2026-12-02` 4 bullet 已就绪,本 phase 复核不动(日期锁定,CONTEXT:25)。
- **README.md**:零旧版本字样状态句——zh :83 `### 版本与变更` :85「readme 不追踪具体版本——每个版本的变更见 CHANGELOG.md」;en :204 同义;grep 全文件无残留。文面不动。
- **BUILD.md:16 / compat-matrix.yml(96 行全读)**:CI 子句两处「待矩阵实跑回填」保留至清单第 ② 步;**无 publish/release job——CI 不会自动发布**;步序 = pins 对齐校验(:43-45) → 宿主求值探针(:46-90) → build+gates(:91-93) → 完整测试(:94-96);CI 不设 DSH_UAT_LIVE ⇒ uat-harness ①② 恒 skip。
- **docs-consistency 影响面**:本 phase 只编辑 PROJECT/MILESTONES/.planning 证据册——CHANGELOG/README 零编辑 ⇒ 锚点零改动义务(仅需全量复跑守 99/0)。

**4. Publish checklist step validation [FRESH]**
- **registry 现态**(2026-12-03):`npm view dsh-gsd dist-tags.latest --registry https://registry.npmjs.org/` = `1.23.0-1.dsh022`;`versions` = `["0.0.0-stage","1.20.1-1.dsh022","1.23.0-1.dsh022"]`——1.24.0-1.dsh022 未发布(预期);0.0.0-stage 在册(E404 史实不阻塞)。
- **gh auth**:`gh auth status` = Logged in to github.com as **pfmiles**(keyring),scopes `gist/read:org/repo/workflow`,**Git operations protocol: ssh** → HTTPS 推送必须带 `-c credential.helper='!gh auth git-credential'`(Decision 9)。
- **PR #20286 ⚠️ 已漂移**:`gh api pulls/20286` = `state:"closed", merged:true, merged_at:"2026-12-01T16:28:43Z"`,merge `f165b9b`,唯一文件 `data/plugins/pfmiles__dsh-gsd.yml`——v2.0 条目已上线,清单措辞必须更新(Open Questions Q2);v2.1 = 新 PR,单文件形态不变。
- **OTP 现实**:v2.0 先例 = publish 与 deprecate 两次 EOTP 均由用户在终端完成[INHERITED: STATE:157「发布与 deprecate 两次 EOTP 由用户在终端完成」],零凭据入仓入 transcript(09-VERIFICATION 02-T2);清单第 ③⑥ 步原文已含「输入 OTP」。

## Architecture Patterns

- **Pattern 1: 一次性判据环境 + 标记行证据** —— 每个 live 判据在新 `mkdtemp('/tmp/dsh-uat-')` DSH_HOME 内执行；宿主隔离态用 DSH_INSTALL_DIR；证据以可 grep 标记行（`row-probe: all 2 rows load`、`gates: all passed (A/B/C)`）落证据册（v2.0 先例 `/tmp/gsd09-evidence/`）。**When:** 全部 W1/W2 门与探针。
- **Pattern 2: prepack 单次产出即候选** —— 候选 tgz = 一次 `npm run prepack` → 一次 `npm pack --ignore-scripts --pack-destination <dir>`；全程不二次重跑 build（每次构建随机 sentinel nonce，跨构建比对按构造不可达——v2.0 裁定本体）。**When:** W2。
- **Anti-pattern 1**:真 ~/.dsh 当判据环境——home 级旧源（72 旧 skills / patch 两行）静默满足 72-skills 可见性，必 mkdtemp（PROJECT:98 假绿清单）。
- **Anti-pattern 2**:`--dump-config` 当只读 / exit code 当判据 / 并发跑 build——dump 会重写 profile/cordis.yml 且从不 evaluate `!!js`；failed session 同造 sessions/、bundle 静默跳过仍 exit 0。唯一有效谓词 = `assistant/message` 在场 ∧ turn/end 无 kind:error（uat-harness:25-31）；build-smoke 与 prepack 争构建树时产物清单 21/494/957/958 跳变（pack-contents:11-13）⇒ 门内必须串行。

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| 包根 pluginRoot 求值 | 手写路径片段 | pack-contents ④ 模拟安装形态子进程真求值 | 多一个 `..` = 72 skills 全丢 |
| cordis effect 契约复现 | 自造模拟 | plugin-boot ①② 现役契约镜像 | 2026-11-27 真机 boot 挂点先例 |
| 版本串一致性 | 多处 grep 手工核 | check-pins --offline（pins.json 单一真源） | 19 条 fail-closed 断言 + WR-06 幽灵轴回溯 |
| registry 读通道 | 本机默认镜像(npmmirror 只读滞后) | 显式 `--registry https://registry.npmjs.org/` | PROJECT:108 纪律 |

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| node / npm | 全门 | ✓ | v24.21.0 / 12.2.1 | — |
| dsh CLI | profile 实装 / row-probe | ✓ | 0.2.2-rc.5（= pins dshRc） | — |
| zstd / gh CLI | live 会话解析（若走 live 档）／清单成文（执行日由用户跑） | ✓ | 1.5.7 / 2.103.3、pfmiles | — |
| DEEPSEEK_API_KEY | usedPct/level/source 实时读数档探针 | ✗ | 本 shell absent | stdin 档（hook）+ 工具表/schema + 降级读数；读数档证据降级或由编排器注入后升级 |
| registry.npmjs.org | check-pins(k)/dry-run 对照 | ✓ | 本会话 npm view 通 | --offline 跳过(k)先例 |

**Missing dependencies with no fallback:** 无（唯一缺口 DEEPSEEK_API_KEY 有降级档）。

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | node:test（node v24.21.0 内置，零测试依赖；序列化靠 `--test-concurrency=1`，Decision 8） |
| Quick run command | `node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs tests/notices-consistency.test.mjs tests/build-docs-rotation.test.mjs tests/on-crash-chain.test.mjs tests/upgrade-surface.test.mjs`（静态/stdin 面，秒级） |
| Full suite command | `node --test --test-concurrency=1 tests/*.test.mjs`（预期 `ℹ tests 99 / pass 90 / fail 0 / skipped 9`；无宿主 86/13；与 BUILD.md:16 衡等）；发布链门 = `npm run prepack`（build.mjs + 全量测试内嵌） |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PUB-01 | 版本/pins/engines 全链一致(fail-closed) | gate | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/version.test.mjs` | ✅ |
| PUB-02 | 全量 + 真实构建 + 篡改负向 + 字节等值 | integration/smoke | `npm test`（build-smoke 真跑需暖缓存/registry，WR-02 skip 先例） | ✅ |
| PUB-02 | row-probe 两行 load 零 finding | integration(一次性) | `node build/lib/row-probe.mjs --profile <tmp> --dsh 0.2.2-rc.5 --host <隔离宿主树>` | ✅ |
| PUB-02 | plugin-boot 契约 + pack-contents 四层 | unit/static | `DSH_INSTALL_DIR=<global dsh 根> node --test tests/plugin-boot.test.mjs tests/bridge-gate.test.mjs tests/pack-contents.test.mjs`；手工 `npm pack --dry-run --json`（⚠ 触发 build+全量，串行） | ✅ |
| PUB-02 | profile 实装 72 skills / read_context_budget / hook live probe | e2e(一次性 home) | `DSH_HOME=<tmp> dsh plugin --profile p add 'file:<tgz>'` → dump 两 row / VERSION + runtime-identity 双锚 / stdin envelope 断言 | ✅（复用 uat-harness + hooks-config-reload 形态） |
| PUB-03 | 状态句四处（README 不动/CHANGELOG 复核/PROJECT 两行+MILESTONES 新段） | static | `npm test`（docs-consistency 锚网）+ 行级 grep 守新句 | ✅ |

### Sampling Rate
- **Per task commit:** quick run（该任务触碰面的测试文件）；**Per wave merge:** full suite + 门序前 7 步（编排器统一跑并落证据）。
- **Phase gate:** 门序 8 步全绿 + 可重跑证据册在位 + 状态句行级 grep，再由 verifier 消费。

### Wave 0 Gaps
- [ ] 证据册目录 scaffold（如 `/tmp/dsh-uat12-evidence/`，含 gate-order.log 步骤 stdout 保存策略）。其余零缺口——所有测试文件与探针现役存在，无新增测试框架需求。

## Recommended Implementation Sequence

- **W1 ready-state + 本地门:** ①复核 pins/package/CHANGELOG 链（check-pins --offline）；②按锁序跑门：check-pins → `npm test`（99/0；`DSH_INSTALL_DIR=<global dsh 根>` 使 host-gated 4 条真值，否则 86/13 如实）→ build-smoke（暖缓存或 registry；含 WR-01 负向与 (b)/(c)/(e)）→ row-probe（隔离宿主树 + --host）→ pack-contents；③串行；④每步 stdout 存证据册（标记行档案）。产物：门清单证据册 + 异常诊断（逐条可重跑）。
- **W2 发布字节候选 + profile 探针:** ①`npm run prepack` 一次 → `npm pack --ignore-scripts --pack-destination <evidence>` 出候选 tgz；②sha1/sha512/文件数存档 + `npm pack --dry-run --json` 清单互核（当次 N 实测写入证据；958/985 仅先例注释）；③`mkdtemp('/tmp/dsh-uat-')` DSH_HOME：`dsh plugin --profile p add 'file:<tgz>'` → 72 skills 可见 + dump 两 row 各恰 1 + 已装 gsd-core/VERSION==1.24.0 + `runtime-identity --raw` 双锚；④read_context_budget：工具表/schema 三件套档（无凭据时），有 key 则升级 usedPct/level/source 实测；⑤新 hook 载荷 probe：stdin 档 envelope 断言（注册表 write|edit 第二命令 timeout 5 已由 build-smoke ⑩(d) 守）；⑥证据落盘、候选 tgz 零入 repo（仓内零 tgz 纪律）。
- **W3 文档/状态句 + 清单收口:** ①四件状态句：PROJECT.md :70（`dsh-gsd@1.24.0-1.dsh022` +「已就绪待发布（发布面三件待用户执行）」）、:73（默认 1.24.0）、:15 增 v2.1 发布挡位句 + Validated 补 PUB-01..03 + footer 更新；MILESTONES.md 顶部新 v2.1 段（就绪口径，无 Shipped）；CHANGELOG/README 零编辑（复核 only）；②10 步发布命令清单 verbatim 成册（含 PR #20286 已 merged 措辞更新 + E404 附注 + OTP 提示 + --target 发布树 + CI 首绿复核 + BUILD.md:16 回填 + milestone-2.1 tag + web/headless 升级）；③全量复跑（99/0）+ 行级 grep 守新句；④编排器 commit。

## Common Pitfalls

- **Pitfall 1: home 级旧源假绿** — 真 ~/.dsh 旧 skills/patch 让「72 skills 可见」由旧源满足（本机 headless/web 各有 72 旧 gsd-* 与 patch 两行）。避免：判据一律 mkdtemp + uatEnv() 删 DSH_* 键；Warning sign：dump 的 VERSION mtime 早于构建窗口。
- **Pitfall 2: 字节口径用错档** — 拿 tar 级 sha1 跨构建相比必红（随机 heredoc nonce 落在 60/985 文件）。避免：内-phase 只比单次构建自完整 + 清单互核；registry-tgz sha1 == dist.shasum 只在清单第 5 步（同一发布树）。
- **Pitfall 3: 状态句把「就绪」写成「已发布」** — 冒充已执行（用户还没跑 OTP/cmd）。避免：四处文案含「待用户执行」字样，清单载明执行日一行翻转。
- **Pitfall 4: BUILD.md:16 擅自回填** — 以将来时记 CI 数（非实跑）。避免：本 phase 零触碰 :16，待清单第 ② 步回填。
- **Pitfall 5: 并发 build 污染证据** — build-smoke 与 prepack 并行抢构建树，产物/计数跳变。避免：门内严格串行、一次只跑一个构建型命令。

## Code Examples

```bash
# 候选 tgz 落盘 + 档证（沿 v2.0 /tmp/gsd09-evidence 惯例）
mkdir -p /tmp/dsh-uat12-evidence
npm run prepack 2>&1 | tee /tmp/dsh-uat12-evidence/prepack.log          # gates: all passed (A/B/C) + tests 99/...
npm pack --ignore-scripts --pack-destination /tmp/dsh-uat12-evidence
T=/tmp/dsh-uat12-evidence/dsh-gsd-1.24.0-1.dsh022.tgz
shasum -a 1 "$T" > /tmp/dsh-uat12-evidence/candidate.shas

# mkdtemp profile 实装（组合行 + 引擎双锚）
H=$(mktemp -d /tmp/dsh-uat-XXXX) && DSH_HOME=$H dsh plugin --profile p add "file:$T"
DSH_HOME=$H dsh --profile p --dump-config | grep -cE '^- id: (gsd|gsd-hooks-bridge)$'   # 2
cat "$H/profiles/p/node_modules/dsh-gsd/gsd-core/VERSION"                # 1.24.0
node "$H/profiles/p/node_modules/dsh-gsd/gsd-core/bin/gsd-tools.cjs" runtime-identity --raw

# 新 hook stdin 档 envelope 断言
printf '%s' '{"tool_name":"edit","tool_input":{"file_path":"<tmp>/.planning/config.json"},"tool_response":"ok","cwd":"<tmp>"}' | node hooks/dsh-config-reload.cjs | grep -o '"hookEventName":"PostToolUse"'
```

## Security Domain

**V2 Authentication**(yes):npm EOTP 人类闸；gh keyring；零凭据入仓入 transcript（09-VERIFICATION 02-T2）。**V6 Cryptography**(yes):sha1 == registry dist.shasum 对照（候选自证 + 清单第 5 步）；NOTICES canonical 双哈希。**V5 Input Validation**(yes):check-pins 19 条 fail-closed（幽灵轴/针漂移/格式）；version 白名单 regex。

**Threat patterns:** 发布字节替换（Tampering → dist.shasum 对照 + gates fail-closed + pack-contents 白名单）；凭据泄露入档（Info Disclosure → 证据只存标记行，不存凭据字面）。

## Assumptions Log
- **A1**(W1):编排器执行时可把 `DSH_INSTALL_DIR` 指向全局 dsh 安装根（BUILD.md:16「经 DSH_INSTALL_DIR 全局宿主实跑」先例）——错则按 lock 的 86/13 如实口径，不阻塞判据。
- **A2**(W2):`npm pack --dry-run --json` 与候选 tgz 清单互核在单次构建中可达——错则以实时 dry-run 为准重推，不修改测试断言。

## Open Questions

1. **usedPct/level/source 实时读数取证档位**——本 shell 无 DEEPSEEK_API_KEY。已知：host-free 档（工具表/schema 三件套 + 降级读数）可证「可用」；读数档需凭据会话。**Recommendation:** W2 先取 host-free + stdin 档；留 optional 分支（编排器注入 key 时升读数档），不判红。
2. **PR #20286 已合并的措辞更新面**——CONTEXT:35「维持 OPEN」已漂移（本会话 gh api 证 closed/merged）。**Recommendation:** 清单第 ⑧ 步与 MILESTONES/PROJECT 就绪句改为「v2.0 条目已上线（#20286 merged 2026-12-01）；v2.1 更新 = 新 PR」；单文件/两行 description/url/name/category/icon 零改动等形态约束不动。
3. **发布树如何钉入清单 + backlog 核销范围**——v2.0 = CI-green 树（--target 钉入，排除 .planning-only meta 提交，STATE:161）。**Recommendation:** 清单第 ⑦ 步用占位符 `--target <发布树 sha>`，由第 ② 步 CI 首绿 headSha 在执行日填入；PROJECT backlog 只核销发布面相关的一条（README 状态句过时 DOC-01 句，已被 Phase 9 收口），其余不牵引。

## Sources

**Primary（本会话 Read 直读）:** `.planning/phases/12-release-uat/12-CONTEXT.md`、`.planning/REQUIREMENTS.md`(PUB-01..03)、`.planning/ROADMAP.md`(Phase 12 SC1-5)、`.planning/STATE.md`(Key Decisions 0..10b)、`.planning/milestones/v2.0-phases/09-real-uat/{09-VERIFICATION,09-04-SUMMARY}.md`；package.json:3/:52-59、build/lib/check-pins.mjs:1-245、build/assets/pins.json、tests/{pack-contents,plugin-boot,row-probe,build-smoke,uat-harness,hooks-config-reload,bridge-gate}.test.mjs；PROJECT.md:15/:52/:70/:73/:128、CHANGELOG.md:7/:9、.planning/MILESTONES.md:3/:36、README.md:83-85/:204、BUILD.md:16、.github/workflows/compat-matrix.yml(全 96 行)。

**Field outputs（本会话）:** `node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)` exit 0；`npm view dsh-gsd dist-tags.latest --registry https://registry.npmjs.org/` → `1.23.0-1.dsh022`（versions 3 项）；`gh auth status` → pfmiles(keyring)/scopes gist,read:org,repo,workflow/protocol ssh；`gh api pulls/20286` → closed/merged f165b9b @2026-12-01T16:28:43Z；env 探测 dsh 0.2.2-rc.5 / zstd 1.5.7 / node v24.21.0 / npm 12.2.1 / DEEPSEEK_API_KEY absent。

## Metadata
**Confidence breakdown:** 本地门/字节口径/状态句面:HIGH（逐行直读 + v2.0 归档先例）；外部面:HIGH（本会话现场只读）；profile 实装读数档:MEDIUM（key 缺口）。**Research date:** 2026-12-03。**Valid until:** 2026-12-17（registry/PR 状态在发布日再核）。

## RESEARCH COMPLETE

**Phase:** 12 - 发布与验证 (Release & UAT) · **Confidence:** HIGH · **File Created:** `.planning/phases/12-release-uat/12-RESEARCH.md`

+ digest — Phase 12 是推迟型发布验证 phase:对外三件(registry/GitHub/dshmarket)全部为待用户项,在-phase 判据 = 本地门全绿 + 发布字节候选已证 + 四件状态句就绪 + 10 步命令清单完备。现场核验:ready-state 已就绪(1.24.0-1.dsh022 全链一致、check-pins 实测 exit 0、工作树干净);唯一硬缺口 = 本 shell 无 DEEPSEEK_API_KEY(读数档降级 host-free 档);外部三面时效性已刷新(registry latest=1.23.0-1.dsh022、gh=pfmiles keyring ssh 协议、PR #20286 已被人合并 2026-12-01 → 清单措辞须更新为「v2.0 条目已上线,v2.1=新 PR」)。执行序 W1(ready+门,串行)→ W2(单次 prepack 候选 tgz + mkdtemp profile 探针)→ W3(状态句就绪口径 + 清单),字节口径沿 accept-content-comparator,registry 对照留给清单第 5 步,发布动作本 phase 零执行。

**Key Findings:** [FRESH] ready-state 全链一致(99 registered / fail 0 门序待跑);[FRESH] PR #20286 closed/merged f165b9b @2026-12-01;[INHERITED] 字节口径 accept-content-comparator(候选自证留 phase 内,registry 对照列清单第 5 步,跨构建 tar 比对按构造不可达);[INHERITED] 纪律面(mkdtemp /tmp/dsh-uat-*、~/.dsh 零触碰、显式 registry、HTTPS+gh credential、BUILD.md:16 零触碰、OTP 全待用户);[FRESH] 环境缺口 DEEPSEEK_API_KEY absent(降级档已备)。

**Confidence:** Standard Stack HIGH(零新增依赖) / Architecture HIGH(v2.0 Phase 9 归档+17 测试文件逐行) / Pitfalls HIGH(本仓源码级假绿先例)。

**Open Questions:** 读数档 key 缺口(备降级档);PR #20286 措辞已被计划吸收;发布树 --target 占位符待 CI 首绿填入;PROJECT backlog 核销窄化(DOC-01 句)。

**Ready for Planning:** Planner 可创建 PLAN.md——W1 → W2 → W3 三波、串行构建纪律、编排器统一 commit。
