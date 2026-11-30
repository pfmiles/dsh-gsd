# Phase 9: 真实验证与发布 — RESEARCH

**Researched:** 2026-12-01
**Phase:** 9-real-uat
**Scope:** 把 `09-CONTEXT.md` 的 8 条锁定决策翻译为可执行计划的领域事实锚。锁定决策不重开，本文只补「怎么做」。

<user_constraints>
## Implementation Decisions

### 发布面与顺序

- **D-01 — 发布面全量入 phase:**
  npm 真发 `1.23.0-1.dsh022`(`publishConfig.tag: latest` 自动成为 `dist-tags.latest`)+ GitHub Release + dshmarket 目录版本 PR + `1.20.1-1.dsh022` deprecate 同刻。— **Reversibility:** one-way — npm 发布字节不可变,发布后发现问题只能新 rev + deprecate 引导(registry 版本不可撤销);dshmarket PR 是其中唯一可关闭撤回件。
- **D-02 — 先发布、后 UAT,判决只落在发布字节上。**
  顺序 = npm 真发 → 3091 `dsh plugin add dsh-gsd`(裸名→latest)换装 + 重启 → 发布字节上跑真实会话 UAT。发布传播窗口按 PROJECT.md 硬教训 4:回执到版本可读约 7 分钟,**一次 404 不判红**。若 UAT 判失败:按版本方案⑤ 发 `1.23.0-2.dsh022` + deprecate 1 引导,不试图「修 registry」。— **Reversibility:** one-way — npm 发布不可撤销;顺序本身决定证据面(v1.0 Phase 5「7 条 live 用例在发布字节上」先例 + 硬教训 2「产物能否被宿主消费必须走真实消费路径」)。

### 3091 UAT 触发形态

- **D-03 — 跨档触发双轨:** 第一轨用 `config.contextBudget` 阈值覆盖(或工具入参)把跨档门槛压到小值,同一机制快速验证 advisory 链路(便宜、可重跑);第二轨按 VER-02 原文字面灌大内容跨真实 50% 终证。两档证据都入 SUMMARY;**终证以字面跨界为准**,阈值覆盖只做机制预验。(**前向注记 2026-12-01**:跨界判据按百分比口径不写死绝对量——终证 = 工具读数 `usedPct ≥ 50 ∧ level ≥ notice` + 下一检查点 advisory;灌入量由实测 contextWindow 决定,`ceil(实测窗口×50%)` 只作预算;硬值 200k/100k 不入判据。)
- **D-04 — 驱动分工(狗食路径):** 编排器备料(任务文案 + 取证口径),用户在 3091 开新会话下达一次任务,由 3091 的 agent(本插件自驱动,v1.0 同款狗食)自然跑 GSD 流程在波界/检查点触发 advisory;3080 主实例只做基建协助(PROJECT.md dogfooding 约定)。
- **D-05 — 同源证据形态:** 一级证据 = 探针逐字段对照(Phase 7 D-15 手法:3091 会话内直接读 `ctx.tokenMeter.contextPressure` + `sessionProjections`,与工具输出逐字段比对——同 session、`contextWindow` 相等、`pressureTokens` 差分 0,输出落盘可重跑);宿主 GUI/展示面可见读数作旁证。截图转述不得作一级证据。

### 回归门与 CI 首绿

- **D-06 — GHA 七格 first-green 为硬闸。** `compat-matrix.yml` 七格形态从未在 GHA 跑过(历史 6 次绿全是旧四格矩阵,BUILD.md:200),push 后必须等到**新矩阵**首次 run 全绿(不含旧矩阵 run)。网络按 PROJECT.md 推送纪律(`gh auth git-credential` + 显式 https,抖动降级 `-c http.version=HTTP/1.1`);真无法打通则该收口项**显式挂起入 SUMMARY、不计绿**,不冒充。
- **D-07 — 发布面文档同频 + 顺手收 DOC-01。** SC3 的「版本/CHANGELOG/README/pins 同步」落地为:CHANGELOG 定稿发布条目(带日期)、README 状态句改写(v2.0 已发布、对照表行先导 `1.23.0-1.dsh022`)、pins 已就位复核(现已是候选串);README 过时状态句(DOC-01)在本 phase 收口,发布叙事必须真实。
- VER-03 其余项(全量测试 / 72 skills / hooks 两行 / `row-probe` / `check-pins --offline`、`--test-concurrency=1`)按既定证据纪律机械执行:exit code 永不作判据、判据 = stdout 标记行 grep、一次性 `mkdtemp('/tmp/dsh-uat-')` 判据、registry 显式 npmjs.org。

### web/headless 更新时机

- **D-08 — 主 profile 不随本 phase 升级。** 照 v1.0 DEV 惯例「milestone 稳定后另行安装」:3091 发布字节 UAT 通过即示意 milestone 收官转交,web/headless 升级是 milestone 收尾动作;web 就是当前 3080 会话所在 profile,本 phase 动它 = 原地重启打断自己。本 phase 只动 3091。

### Claude's Discretion

- npm publish / GitHub Release / dshmarket PR 的具体回执门、tag 与提交组织(Release notes 取自 CHANGELOG 条目)
- 双轨 UAT 探针脚本的落法(沿用 ctx7/ctx8probe 手法)与证据文件布局
- CI 首绿等待期间的并行安排(如先跑本地 VER-03 全量回归门)
- CHANGELOG 发布条目粒度与日期、README 具体措辞(硬约束:docs-consistency 锚同步、双语)

## Deferred Ideas

- **启动时对未实测 dsh 版本打 advisory 日志**(08.1 候选加固:装得上且不装哑巴)——若本 phase 真实 UAT 暴露出「静默坏钩子」体验差,另起小任务;不在本 phase 判据
- **CI ①② live 用例设 `DSH_UAT_LIVE`**(PROJECT.md Backlog:CI 恒 skip)——本 phase 的真实会话 UAT 在 3091 完成,不等于 CI live;是否在 CI 开启另行裁决
- **web/headless 主 profile 升级** → milestone 收尾动作(D-08),本 phase 不执行
- **code-review open advisory(IN-01/02/03)**、`0.0.0-stage` E404 无果项——用户未授权,不在本 phase
</user_constraints>

## Summary

本 phase 是把「已全绿四遍的内部工件」抬到「真实世界可读」的收官:发布字节是唯一判决面(D-01/D-02 锁死),UAT/回归门/文档三件事全部挂在「npm latest = `1.23.0-1.dsh022`」这条真实链上。研究探明的事实里,有四条会直接改写计划的执行形态:

1. **3091/gsdtest 现场不复存在**——`~/.dsh/profiles/` 只有 `web`、`gsdtest` profile 缺失、端口 3091 无监听。因此「换装发布字节 + 重启」的第一个动作其实是**重建 profile**:`dsh plugin --profile gsdtest add dsh-gsd`(CLI 对缺失 profile「initialized on first use」),然后 `dsh gsdtest --port 3091 --no-open` 起实例。plan 必须把这个重建动作显式列为任务,而不是假设「已装旧形态待换装」。
2. **npm 鉴权当下是断的**:`npm whoami --registry=https://registry.npmjs.org/` 实测 `E401 Unauthorized`(config 里虽有 `//registry.npmjs.org/:_authToken`,但被拒,无 OTP 提示痕迹)。`npm publish` 之前需要人类 `npm login` 重鉴权——D-01 里「npm publish = 人类(OTP)」的 v1.0 分级因此仍是硬前提,且比 v1.0 多一步 login。
3. **CONTEXT 的「200k 窗口 ~100k+ tokens」口径与当前现场不符**:当前宿主配置(alipay provider / DeepSeek-V4-Pro-0813)的 `contextWindow = 1000000`(profile cordis.patch.yml 明写 + 真实会话 `request/context` 事件实测同值)。第二轨的字面跨界目标必须按 UAT 会话自己的 `request/context` 现读倍数推算(约 500k+),这恰好就是 D-05「同 contextWindow」判据的落地形态;200k/100k 两个数字只作历史假设入档。
4. **dshmarket 目录条目没有版本字段**——schema = `url/name/category/description.en(.zh)` + 可选 `icon/tarball`。v2.0「版本 PR」的可执行形态 = 单文件 PR 刷新 description 行(可带 context budget 卖点),机械同 v1.0 PR #18793(单文件、+6/-0、两 check);没有版本行可 bump。

**其余发布面事实全部就绪**:GitHub remote main(`eee1145`)是本地 main(`967a390`)的祖先,165 commits ahead → 快进 push 无分叉;推送纪律命令(`gh auth git-credential` + https)实测 fetch 成功;github.com 直连 HTTP/2 200;CI 历史上 6 次绿全是旧四格矩阵(最新 run `45939871087` 2026-11-27);npm registry 现状 `latest=1.20.1-1.dsh022`、`1.23.0-1.dsh022` 尚未存在、`1.20.1-1.dsh022` 未 deprecate。

**Primary recommendation(执行序,可直译为 plan 依赖链)**:

1. 版本/文档同步(CHANGELOG 定稿发布条目带日期、README zh:93/en:209 状态句「已发布」改写 + 对照表/42% 锚复核、pins 复核)→ 本地 VER-03 全量回归门(`npm test` 77 项注册 + `check-pins --offline` + gates A/B/C)全绿;
2. push(`gh auth git-credential` + https,降级 HTTP/1.1)→ **GHA 七格 first-green 硬闸**(只认新矩阵 run;等待期间并行备料:3091 任务文案、`/tmp/gsd09-pump/` 填充文件、探针 patch);
3. 人类 `npm login`(修复 E401)→ `node build.mjs` exit 0 → `npm run prepack` → `npm publish --registry https://registry.npmjs.org/`;
4. 7 分钟传播窗口内 `npm view dsh-gsd@1.23.0-1.dsh022` 轮询(一次 404 不判红)→ 可读后按 08.1 D-05 序 deprecate `1.20.1-1.dsh022`(消息指向 `1.23.0-1.dsh022`);
5. 3091 重建:profile 内 `dsh plugin add dsh-gsd`(裸名→latest)→ 发布字节复核(包内 marker/VERSION 行)→ `dsh gsdtest --port 3091 --no-open --patch /tmp/gsd09-probe.yml` 重启(探针随 launch 进同 boot,见「同源探针」节)→ 双轨 UAT(阈值覆盖机制预验 → 字面跨界终证)→ 证据入 `/tmp/gsd09-evidence/` + SUMMARY;
6. GitHub Release(`gh release create 1.23.0-1.dsh022 --target <PUBLISHED_SHA>`,无 `-p`;正文取 CHANGELOG 条目)→ dshmarket 单文件 PR(人类合并)→ milestone 收官转交(D-08 之外动作)。

## Architectural Responsibility Map

| 能力 Capability | 所属层 Layer | 事实锚 Anchor |
| --- | --- | --- |
| npm 真发 / dist-tags.latest / deprecate | **外部不可逆面(npm registry)**;人类 gate | `publishConfig.tag:latest`(package.json:57-60);`npm publish --registry https://registry.npmjs.org/`;registry 版本一经发布不可复用 [CITED npm publish docs] |
| GitHub Release / CI 七格首绿 | **GitHub 面**(workflow + Release);agent 开 Release、人类监管 | `.github/workflows/compat-matrix.yml:25-33`;`gh release create --target $SHA`(无 `-p` = prerelease:false) |
| dshmarket 目录条目 | **外部目录仓库**;PR agent 开、人类合并 | `data/plugins/pfmiles__dsh-gsd.yml`(无版本字段) |
| 真实会话 UAT + 同源探针 | **3091 验证实例层**(gsdtest profile + `~/.dsh/sessions` 记录) | `dsh gsdtest --port 3091 --no-open`;session.v4.jsonl.zstd 事件流 |
| 宿主读数(tokenMeter/投影/compaction) | **宿主运行时层**(DSH 服务,只读) | `ctx.tokenMeter.contextPressure(session)` / `ctx.sessionProjections.snapshot(session,['contextPressure'])` |
| 回归门(测试/gates/探针/pins) | **本仓源码层** | `tests/*.test.mjs`(77 注册)、`build/lib/{row,compat,check-pins}.mjs`、`build.mjs` gates A/B/C |
| 版本/CHANGELOG/README/pins 同步 | **本仓文档层**(单一真源 pins.json → 四处同向) | README.md:91-93/209、CHANGELOG.md [Unreleased]、BUILD.md:16 活体计数 |
| 编排/重启/提交兜底 | **3080 编排器层**(基建协助,不推进 phase) | PROJECT.md dogfooding 约定:84 |

## Phase Requirements

<phase_requirements>
- [ ] **VER-02**: 真实会话 UAT:在 3091 验证实例里调用 `read_context_budget`,读数与宿主报告同源(同 session、同 `contextWindow`);灌入大内容跨过 50% 后,skill 在下一个检查点给出腾挪 advisory(REQUIREMENTS.md:30)
- [ ] **VER-03**: 回归门不破:52+ 项测试全绿(按注册行数读,BUILD.md:16 现行 77)、回归矩阵全格(Phase 8.1 `pins.matrix` 七格)、72 skills、hooks 两行、`row-probe` 通过、`check-pins --offline` 全绿(REQUIREMENTS.md:31)
</phase_requirements>

## Release Pipeline Facts

### npm 面

- **registry 现状(发布前的基线,逐字实测)**:`npm view dsh-gsd dist-tags versions --registry=https://registry.npmjs.org/` → `dist-tags = { latest: '1.20.1-1.dsh022' }`、`versions = [ '0.0.0-stage', '1.20.1-1.dsh022' ]` [VERIFIED 2026-12-01 实跑]。`npm view dsh-gsd@1.23.0-1.dsh022 version` → `npm error code E404 ... No match found for version 1.23.0-1.dsh022` [VERIFIED];`npm view dsh-gsd@1.20.1-1.dsh022 deprecated` → 空(尚未 deprecate)[VERIFIED]。三者合读 = 08.1 D-05 登记态未变:`latest` 仍是 1.20.1、发布候选串未占用、deprecate 待 Phase 9 同刻。
- **鉴权现状(如实记录)**:`npm whoami --registry=https://registry.npmjs.org/` → `npm error code E401` / `401 Unauthorized - GET https://registry.npmjs.org/-/whoami`(log: `/Users/yue.weny/.npm/_logs/2026-11-30T17_19_03_575Z-debug-0.log`)[VERIFIED 实跑]。npm config 中存在 `//registry.npmjs.org/:_authToken = (protected)`,但现 token 被 registry 拒;本次输出中**无任何 OTP/2FA 挑战痕迹**(E401 而非 otp 提示)。结论:npm 写面鉴权当前不可用,`npm publish` 步骤前需人类 `npm login`/`npm adduser --registry=https://registry.npmjs.org/` 重鉴权(若 npm 账号开 2FA,登录/publish 都会要 OTP——v1.0 已按「npm publish = 人类(OTP + 不可逆)」分级执行 [CITED v1.0 05-DISCUSSION-LOG.md:90])。[ASSUMED] 现 token 失效/过期是 E401 的成因(未读 token 原文,不深究)。
- **`publishConfig.tag:"latest"` 语义**:`publishConfig` 是「仅 publish 时生效的配置覆盖」——官方文档定位即「want to set the tag, registry or access, so that you can ensure that a given package is not tagged with 'latest'」[CITED npm package.json docs];`npm-dist-tag` 文档:「Publishing a package sets the `latest` tag to the published version unless the `--tag` option is used」[CITED npm-dist-tag docs]。本包 `1.23.0-1.dsh022` 含 prerelease 标识符,默认 tag 行为对各 prerelease 版本并不promised,但显式 `publishConfig.tag` 使 tag 被钉死;先例实证:同形态 `1.20.1-1.dsh022` 正是靠这份 publishConfig 成为 `dist-tags.latest` 的 [VERIFIED registry 现状]。发布后判定命令:`npm view dsh-gsd dist-tags --registry=https://registry.npmjs.org/`(期望 `latest: '1.23.0-1.dsh022'`)。
- **不可逆性**:「The publish will fail if the package name and version combination already exists … can never be used again, even if removed with unpublish」[CITED npm publish docs] ⇒ D-01 的 one-way 定性有官方文本背书;失败补救只有新 rev + deprecate 引导(D-02/版本方案⑤)。
- **发布链(本仓契约)**:`node build.mjs`(exit 0 = 唯一可信任成功信号,BUILD.md:96)→ `npm run prepack`(= `node build.mjs && node --test --test-concurrency=1 tests/*.test.mjs`,package.json:54)→ `npm publish --registry https://registry.npmjs.org/` [VERIFIED BUILD.md:96,110 + 09-CONTEXT:122]。禁用 `--dry-run` 冒充可发布(v1.0 禁令式移交:`private:true` 下 dry-run 照样过 [CITED 03-03-SUMMARY.md:303]——本包现无 `private`,但 dry-run 不从判据纪律)。
- **deprecate 命令形态与 08.1 D-05 执行序**:命令 = `npm deprecate dsh-gsd@1.20.1-1.dsh022 "<指向 1.23.0-1.dsh022 的消息>" --registry=https://registry.npmjs.org/`(与 v1.0 对 `0.0.0-stage` 的同款形态 [CITED 05-UAT.md:54]);执行序(08.1 D-05 登记,Phase 9 才执行):① `npm view dsh-gsd@1.23.0-1.dsh022` 先证可读 → ② 404 按 7 分钟传播窗口重试、一次 404 不判红 → ③ deprecate 消息指向当刻真实存在的 `1.23.0-1.dsh022` [VERIFIED STATE.md:145 + CHANGELOG.md Unreleased D-05 段]。`0.0.0-stage` 的 deprecate 曾实测 `PUT /dsh-gsd` 404 被拒(不属本 phase,不再重试)[VERIFIED STATE.md:143]。
- **发布后 poll(7 分钟窗口)**:`npm view dsh-gsd@1.23.0-1.dsh022 version dist.shasum dist.tarball --registry=https://registry.npmjs.org/` 循环(可加 `--json`);窗口来源 = PROJECT.md 硬教训 4 逐字「一次 404 不判红:npm publish 回执到版本可读约 7 分钟(实测),这是传播窗口不是失败」[VERIFIED PROJECT.md:69]。
- **registry 纪律**:本机默认 registry = `registry.npmmirror.com`(npm config get registry 实跑),只读滞后镜像;读写一律显式 `--registry https://registry.npmjs.org/` [VERIFIED PROJECT.md registry 纪律]。

### GitHub 面

- **七格 workflow 形态**:`.github/workflows/compat-matrix.yml` — `name: compat-matrix`,`on: push branches[main] / pull_request / workflow_dispatch(带 dsh/gsd 手动 override inputs)`;`strategy.fail-fast:false`;`matrix.include` 七行 = 六个 dsh 实测格(`0.2.2-rc.1..rc.5`、`0.2.1-rc.5` × `gsd 1.23.0`)+ 一个构建管线回归档(`0.2.2-rc.5 × gsd 1.20.1`),全部 `expect: install-ok`(:25-33)[VERIFIED 读文件];每格步骤:check-pins --offline → `npm pack --ignore-scripts` + 隔离 `--prefix $RUNNER_TEMP` 宿主安装(显式 npmjs.org)→ compat-probe(hostVersion===--dsh 守卫)→ 一次性 DSH_HOME `dsh plugin --profile rowprobe add "file:$PWD"` + row-probe → `GSD_VERSION=${{matrix.gsd}} node build.mjs`(gates A/B/C)→ 完整测试(`--test-concurrency=1`);steps 级 `if:`(job 级 if 无 matrix context,GitHub 语义/actionlint 双确认,:35-39 注释)[VERIFIED]。
- **CI 历史与首绿对象**:`gh run list --repo pfmiles/dsh-gsd` 实测 6 次 completed/success 全部 compat-matrix,最新 `45939871087` `2026-11-27T04:25:38Z`(≈BUILD.md:200 在档「历史 6 次绿全在旧四格矩阵」)[VERIFIED 实跑交叉复核]。七格形态从未 push → 从未跑过;D-06 判据只认**本次 push 之后产生的新矩阵 run**(旧 run id 一律不算,09-CONTEXT Specifics)。
- **push 纪律与当前可达性**:`origin` = `git@github.com:pfmiles/dsh-gsd.git`(SSH,本机 key 无效)→ 一律 `git -c credential.helper= -c credential.helper='!gh auth git-credential' … https://github.com/pfmiles/dsh-gsd.git`,HTTP/2 抖动降级 `-c http.version=HTTP/1.1` [VERIFIED PROJECT.md 推送纪律逐字]。**本会话实测该纪律可行**:同前缀 `fetch main:refs/remotes/origin/main` exit 0,把 `origin/main` 从 `42cc5ba` 拉到 `eee1145`;分叉分析:remote `eee1145` 是本地 `967a390` 的祖先、`origin/main..HEAD` = 165 commits ⇒ **快进 push 场景,无分叉风险** [VERIFIED 实跑 2026-12-01]。
- **gh 鉴权**:`gh auth status` → `Logged in to github.com account pfmiles (keyring)`,scopes `'gist','read:org','repo','workflow'`(覆盖 push/release/run 读取;v1.0 已撤 `delete_repo`)[VERIFIED]。
- **github.com 直连**:`curl -sI https://github.com` → `HTTP/2 200`(2026-11-30T17:19Z 实测)[VERIFIED]。公网路径畅通;若 GHA 触发后长时间无 run,才需要 HTTP/1.1 降级重试 push(D-06 预案)。
- **CI 判绿命令**:`gh run watch <run-id> --repo pfmiles/dsh-gsd`(阻塞至结束;长时用 watch --exit-status)→ 结论查 `gh run view <run-id> --repo pfmiles/dsh-gsd --json status,conclusion,jobs --jq ...`(判据 = `conclusion:"success"` 行 + 七格 job 各 success,不以 gh 自身 exit code 定胜负);确认「新矩阵 run」= run 的 createdAt 晚于七格 workflow 的 push commit 时间。
- **`gh release create` 先例形态(v1.0,直接改版本串复用)**:
  ```bash
  PUBLISHED_SHA=$(git rev-parse HEAD)   # 被发布树所在的精确 commit
  gh release create 1.23.0-1.dsh022 \
    --target "$PUBLISHED_SHA" \
    --title "1.23.0-1.dsh022" \
    --notes-file /tmp/release-notes-1.23.0-1.dsh022.md
  ```
  不加 `-p`/`--prerelease` = `prerelease=false`(D-06 要求);不加 `--verify-tag`(tag 尚不存在会 abort);tag 由 gh 按 `--target` 自动创建,无需手工 `git tag`+push,SSH 不可用无碍;`--target` 必须钉到发布 commit,防「tag 指到从未发布过的 commit」的错位(gh 与 npm 无耦合)[CITED v1.0 05-RESEARCH.md:416-433]。v1.0 实测成品:`tagName=1.20.1-1.dsh022`、`targetCommitish=a0529acf…`、`isPrerelease=false`、`isDraft=false`、`publishedAt=2026-11-25T12:09:37Z`,该 commit check-runs 8/8 success [CITED 05-VERIFICATION.md:225]。Release 在 `npm publish` 成功**之后**创建、正文直接取 CHANGELOG 对应条目 [CITED 03-03-SUMMARY.md:301]。

### dshmarket 面

- **目录 schema(无版本字段)**:条目文件 = `data/plugins/<owner>__<repo>.yml`,字段:必填 `url`/`name`/`category`/`description.en`(`.zh` 可选);两个可选字段是 `icon`(GitHub 图床 png/jpg/jpeg/webp)与 `tarball`(GitHub Release 附件)**——版本字段不存在**;README 由脚本生成、禁手编 [VERIFIED gh api contents contributing.md 逐字节选]。PR #18793(v1.0 先例)= 单文件 `data/plugins/pfmiles__dsh-gsd.yml`、+6/−0、两 check pass [CITED 05-VERIFICATION.md:179;PR title 与文件名经 gh api 实查复证]。
- **当前条目内容(逐字)**:`url: https://github.com/pfmiles/dsh-gsd` / `name: pfmiles/dsh-gsd` / `category: workflow` / `description.en: 'GSD for DeepSeek Harness: a spec-driven coding workflow that ships 72 gsd-* skills, the GSD engine, and lifecycle guard hooks as one plugin bundle.'` / `description.zh: '把 GSD 规格驱动编码工作流装进 DeepSeek Harness:72 个 gsd-* 技能、GSD 引擎与生命周期守卫钩子合为一个插件包。'` [VERIFIED gh api contents]。
- **v2.0「版本 bump PR」的可执行落法**:同一单文件编辑,改 `description.en/zh` 行补充 v2.0 卖点(如 context budget 工具 `read_context_budget`),其余字段零改动;自动检查项 = filename 与 url slug 一致、url 形如 `https://github.com/owner/repo`、category 在合法枚举、description 单行句点结尾 [VERIFIED contributing.md];PR 人类合并,D-01 定性「唯一可关闭撤回件」。**记录一条相位内事实修正**:D-01 措辞「目录版本 PR」不存在要 bump 的版本行——PR 的版本语义由描述文案承载;plan 同步改写口径即可,不改 D-01。(附带记录:v1.0 档案称 `state=MERGED, mergedAt=2026-11-25T16:36:45Z`,本会话 `pulls/18793` API 返回 `state=closed, mergedAt=null`——以 v1.0 档案为准,API 视图差异不追因。)

## 3091 Instance & UAT Evidence Facts

### 实例现场(本会话实测)

- **gsdtest profile 不存在**:`ls ~/.dsh/profiles/` → 仅 `web` [VERIFIED]。**3091 不监听**:`lsof -nP -iTCP -sTCP:LISTEN` 仅 `127.0.0.1:3080`(pid 77755,`node …/bin/dsh web --no-open`)[VERIFIED]。→ Phase 9 的 3091 步骤从「重建 profile」开始,不是「重启旧实例」。
- **web profile 现状(不可动,D-08)**:profile 依赖 `"dsh-gsd": "1.20.1-1.dsh022"`、bundles 数组含 `dsh-gsd`;`node_modules/dsh-gsd/package.json` version = `1.20.1-1.dsh022`(旧形态,无 context-budget 注入块——见下)[VERIFIED 读 profile/package.json 与快照 package.json]。GSDROOT(= 该 web 快照)内 `skills/gsd-progress|gsd-execute-phase/SKILL.md` 无 `read_context_budget` 字样 [VERIFIED grep]。
- **profile 重建机制**:`dsh plugin --help` → 「the profile whose plugins to manage (**initialized on first use**)」[VERIFIED];v1.0 同机先例:`dsh plugin --profile gsdtest add file:. --force` 建出 profile 并解包至 `$DSH_PROFILE_DIR/node_modules/dsh-gsd`,当时 bundles = `["@deepseek-ai/dsh-base","@deepseek-ai/dsh-web-app","dsh-gsd"]` [CITED verify-evidence.md:10,21 + 05-UAT-EVIDENCE.md:615]。本 phase 换 registry 裸名:`dsh plugin --profile gsdtest add dsh-gsd`(解析 `dist-tags.latest` → 发布字节);初始化后 bundle 集经 `dsh --profile gsdtest --dump-config` 核对(注意:`--dump-config` **非只读**,会重写 `<profile>/cordis.yml`——对 gsdtest 可接受,对 web 禁用 [VERIFIED PROJECT.md 验证纪律])。
- **实例启动形态**:`dsh gsdtest --port 3091 --no-open`(v1.0 ps 实录:`node /Users/yue.weny/.nvm/versions/node/v24.21.0/bin/dsh gsdtest --port 3091 --no-open` [VERIFIED 05-UAT-EVIDENCE.md:723]);重启 = `lsof -nP -iTCP:3091 -sTCP:LISTEN` 记 PID → kill → 重启 [CITED 09-UAT-draft.md:5-10];**重启必须由编排器/主会话协作**(执行器不能从会话内重启自己),佐证 = 监听 pid 启动时间晚于 add 时间、新 token 会话 [VERIFIED BUILD.md:156-157]。
- **「换装的是发布字节」的机器证据(可复用序列)**:`node $DSH_PROFILE_DIR/node_modules/dsh-gsd/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` 自报 `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`;包内注入 marker grep(见下);`gsd-core/VERSION` mtime 落在安装窗口内 [VERIFIED BUILD.md:157-162 复验序逐条]。本 phase 额外加一条:发布字节 = `npm view dsh-gsd@1.23.0-1.dsh022 dist.shasum` × 本地 `npm pack` 出的 tgz sha1 逐字节相等(把「file: 快照」与「registry 字节」钉死为一物)。
- **换装后两行 hooks 复核**:`node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5`(裸名解析 + same-manifest 判定,行指向 `dsh-gsd/bridge`)[VERIFIED compat-matrix.yml:63-72 + 08.1 D-02 语义]。

### 会话取证路径(供 UAT 后取证)

- **记录目录**:`~/.dsh/sessions/<workspace-slug>/<session-id>/`,本文即 `session.v4.jsonl.zstd`(zstd 压缩 JSONL)+ `session.lock`;workspace-slug = `--` + 绝对 cwd 每个 `/` 换 `-` + `--`(本仓 cwd 例:`--Users-yue.weny-frontWorkspace-gsd-on-dsh-dsh-gsd--`)[VERIFIED ls];session-id 两种形态并存(裸 UUID 与 `session-<uuid>` 前缀,与 `~/.dsh/storages/session_projcache/sessions/<id>.json` 对应)[VERIFIED ls]。解码工具已备:`zstd`(/Users/yue.weny/miniconda3/bin/zstd)[VERIFIED]。
- **事件/文件形态(实测样本,逐字节选)**:
  - `assistant/message`(表层消息,含 usage)、`turn/end`(`{"type":"turn/end","seq":14220,…,"data":{"turn":73,"reason":{"kind":"completed"}}}`)
  - `hook/invoked`(样本:`{"type":"hook/invoked","seq":14218,"time":…,"data":{"turn":73,"point":"Stop","dialect":"claude-code","handlerId":"claude-code:Stop:19917"}}`)与 `hook/result`(`…"decision":"pass","exitCode":0,"durationMs":143.28…`)
  - `tool/call`(`{turn,step,callId,name,arguments}`)/`tool/result`(`{turn,step,message,…}`)/`request/context`(`{"type":"request/context",…,"data":{"provider":"alipay","model":"DeepSeek-V4-Pro-0813","contextWindow":1000000}}`)
  [VERIFIED 全部为 zstd -dc 实解码样本]。
- **判据纪律(硬性,直引 PROJECT.md 硬教训 3)**:「exit code 一律不作判据……会话判据的唯一有效形态是『`assistant/message` 在场 ∧ 任何 `turn/end` 递归无 `kind:error`』」[VERIFIED PROJECT.md:64-66 区间]。外部命令判据 = stdout 标记行 grep(如 `pins: all consistent`、`gates: all passed (A/B/C)`、`CTX7/CTX9` 证据行),不是 exit code。
- **证据落盘布局(建议,沿用 Phase 8 先例)**:`/tmp/gsd09-evidence/`(Phase 08-skill 先例「产物全在 /tmp/ctx8-evidence/,零 in-repo diff」[CITED STATE.md Phase 08-skill]);子件:实例 stdout 重定向日志(`/tmp/gsd09-instance.log`)、探针输出(`probe-<sessionId>.jsonl`)、发布字节核对、双轨 UAT 行级 grep 摘录;SUMMARY 内引用由「文件名 + grep 判据 + 抽样行」构成,不可只给 exit code。

### 同源探针的可执行形态(D-05 一级证据)

- **在仓资产**:`build/lib/ctx-budget-probe.mjs`(tracked,永不进安装包;`package.json.files` 白名单不含 `build/`,且探针文件零 `test(` 不扰活体计数)[VERIFIED ls + 文件头注释]。ctx8probe 是一次性物,不在仓(/tmp/ctx8-evidence)[CITED STATE.md Phase 08-skill]。**可参考的加载/调用形态(逐字)**:`( sleep 8; echo hi ) | DSH_HOME=$TMPH dsh --profile <p> --patch <probe-patch.yml> --json -`,其中 patch 的 insert 行 `name` 用探针**绝对路径**(宿主把 `isAbsolute(name)` 转 file:// URL,实测可行);证据纪律 = `process.stdout.write`,每行 `"CTX7 " 前缀 + 单行 JSON` [VERIFIED ctx-budget-probe.mjs:16-23]。
- **本 phase 的「同 boot 同 session」落法(推荐)**:探针不是开第二个进程,而是**随 3091 启动用 `--patch` overlay 注入同一 boot**:`dsh gsdtest --port 3091 --no-open --patch /tmp/gsd09-probe.yml > /tmp/gsd09-instance.log 2>&1 &`(`--patch` = extra patch-list overlay applied **after the profile layer**, repeatable [VERIFIED dsh --help])。同一 boot 内:
  - 拿 live session:`ctx.on('agent/pre-step', (payload, next) => …)` —— payload.agent.session(宿主真实代码先例:ArchivedSessionGate 同款订阅读 `agent.session.header` [VERIFIED dsh-api-session-controller/lib/index.js]);
  - 直接读宿主:`ctx.get('tokenMeter').contextPressure(session)` → `{pressureTokens?, contextWindow?}`;**projectedTokens 只从投影来**:`ctx.get('sessionProjections').snapshot(session, ['contextPressure']).values.contextPressure.projectedTokens` [VERIFIED context-budget.js:8-14、resolveReading:130-156 —— 这正是工具自身的两条数据入口,探针侧与工具侧同源对照成立];
  - 工具侧对照:探针 call `ctx.tools.get('read_context_budget').execute({}, { agent: { session } })`(ctx7 同款,Phase 7 已证 'tools'/'sessions' 可 inject)[VERIFIED ctx-budget-probe.mjs:28,54-58];
  - **逐字段差分判据(与 D-05 对齐)**:`tool.pressureTokens - raw.pressureTokens === 0`、`tool.contextWindow === raw.contextWindow`、`tool.usedPct === round1(pressureTokens/contextWindow*100)`、`tool.projectedTokens === raw.projection.projectedTokens`、`tool.level` 与 thresholds 映射一致——一条 `CTX9 DIFF {sessionId, tool, raw, diffs:{…}}` 全零即一级证据。
  - 时序注意(按 token-meter 语义成文):`pressureTokens` 只计 prompt 侧,「下一 request 报 usage 才前进一步」,且**看不见 compaction**;探针取样与 agent 自身调用发生在同一 turn 的两个瞬间,两者之间若有新 request 事件,读数会台阶式前进 → 差分判据只在「探针 execute 工具 ↔ 探针裸读」这一对**背靠背**读数上断言 0;agent 自身调用与探针取样的数值差如实记录并解释(monotonic,不冒充精度)[VERIFIED dsh-token-meter lib 源码注释 「Independent last-wins slots / prompt-side only / cannot see a compaction」]。
  - 工具可注册面(`ctx.tools`)在三 skill 注入处已是有声行为:agent 在 3091 的真实调用自然会留下 `tool/call{name:read_context_budget}` + `tool/result` 记录,即旁证面无缝衔接 [VERIFIED SessionEventMap 'tool/call'/'tool/result' 定义]。
  - 阈值覆盖行(config.contextBudget):profile `cordis.patch.yml` 内 `id: gsd` 行 `config: { contextBudget: { noticePct: 40, warnPct: 60, criticalPct: 70 } }` 改默认阈值,或 `contextBudget: false` 关工具(README zh 明文示例)[VERIFIED README.md:64-72 + context-budget-tool.js:45-50 + index.js:49]。**注意 config 是整体替换语义**(web cordis.patch.yml 注释明示),gsdtest 覆盖块须完整重述该行。第一轨(机制预验)即用此压门槛,如 `{ noticePct: 5, warnPct: 6, criticalPct: 7 }`。

### 灌内容跨 50% 的机制(D-03 第二轨)

- **contextWindow 的三处证明点**:① 宿主配置:`~/.dsh/profiles/<p>/cordis.patch.yml` 的 `llm-pi-ai` providers 模型表——web 现行 `contextWindow: 1000000, maxTokens: 384000`,`agent-default-model` = `provider: alipay / model: DeepSeek-V4-Pro-0813 / reasoningEffort: max` [VERIFIED 读 web cordis.patch.yml];② 会话级运行时真值:`request/context` 事件的 `contextWindow` 字段(实解码 ≈ 1000000)[VERIFIED 3 个真实会话记录];③ 工具输出 `contextWindow` 字段(D-05 同源判据同场)。**CONTEXT 的「200k 窗口 ~100k+」是旧假设**,与现行宿主 1M 窗口不符:第二轨的「真实 50%」目标必须按 3091 UAT 会话自己的 `request/context` 现读 × 50% 推算(现在约 500k+ tokens);3061 即便新建 profile,模型表以 gsdtest 自己的 cordis 组合为准,plan 应把「跨档目标 = ceil(实测窗口 × 50%)」写成判据公式而非硬数字[实测值是 VERIFIED,200k→100k 口径作 [ASSUMED] 历史文档处理]。
- **灌入形态(可行,按成本排序)**:
  1. **编排器预生成填充文件 + agent 逐波 read**(推荐):`/tmp/gsd09-pump/` 下生成 3-4 个 ~1MB 纯文本填充件(不限仓库;零 in-repo diff),3091 任务文案让 agent 在各波之间依次 `read` 一件;每次新 request 报 usage 才推进 `pressureTokens`(last-wins 语义),几轮后稳定跨线。口径:~0.25-0.5 token/字符,1MB×3 ≈ 75 万-150 万 token 量级,足够覆盖 50% 与 65% 两档。本仓自采内容仅 345KB(skills 全部 SKILL.md)+ 15.7MB(全树 md/mjs/js/yaml/json)——也可「read 大文件夹 + 长日志」但对齐门槛的数学不直观,填充件更可控[VERIFIED wc -c 实测]。
  2. 真实 GSD 工作多波累积(狗食路径天然形态,与 D-04 同一场任务:让 task 本身跨多个波界,每波真实消耗上下文)——与填充件并用,同一场 UAT 既算终证也算真实工作。
  3. 会话内直接贴长文(人工成本高,不作主推荐)。
- **「下一个检查点」与 advisory 判定锚(发布字节内)**:
  - 注入块 marker:`<!-- gsd:context-budget begin (generated by dsh-gsd build) -->` … `<!-- gsd:context-budget end -->`,在 `skills/gsd-progress/SKILL.md:81/100`、`gsd-execute-phase/SKILL.md:95/114`、`gsd-health/SKILL.md:65/75`(本仓构建产物=发布字节同源;web 旧快照 1.20.1 无此块[VERIFIED grep]——发布后 3091 装上的字节必须 grep 到,否则「旧文件被换装覆盖失败」)。
  - 波界触发句(统一契文):「每个波界 / 阶段门,在打开大块工作之前调用 DSH 工具 `read_context_budget`(由 dsh-gsd 插件提供),按返回的 `level` 处置:」(gsd-progress:85 / gsd-execute-phase:99)。
  - 三级 advisory 行 grep 锚(与 Phase 8 D-03 主体句式同源):notice「收尾当前任务,不再开新的大块工作;告知用户,下一个波界由用户开新会话继续」、warn「立即把剩余工作写进磁盘状态(STATE / plan / 交接),告知用户、由用户开新会话继续」、critical「停手,保存状态并告知用户」(三行含统一锚串「由用户开新会话继续」,warn 行亦有);规则行「**advisory only**——只告知,不硬拦」(progress:90-95 / execute-phase:104-109)[VERIFIED 读文件]。UAT 取证 grep:session 记录里 `"name":"read_context_budget"`(调用发生)∧ `"level":"notice"` 起(跨档读数)∧ assistant 文本含上述锚串(advisory 话语出口)——三者合取才是「行为级 advisory」,截图转述不作一级证据(D-05)。
  - 42% 宿主常量时效复核(08-UAT deferred ②)的机器落法:探针一并打宿主 `ctx.get('compaction').config.thresholdRatio` 与 `headroomTokens`(compaction-basic 公开 config 键实测存在 [VERIFIED dsh-compaction-basic lib/config 键清单]),按 `floor(min(window*ratio, window - reservedOutput - headroomTokens))/window` 现场重算,对照 README zh:68 / en:175 的「128k 窗口实约 42%」例证锚(`42%`/`65536`/`只作参考` 短串 [CITED 08-PATTERNS.md:179]);宿主升级才需重跑(升级复核纪律句在双语句内)。
- **降级路径补助(CTX-03,本 phase 不设主判据)**:没有 tokenMeter 的 profile 里工具须返回 `available:false + reason`、72 技能照常加载——加载期隔离已由 3199 临时实例两次干净 boot 验过(旧记录),若计划要闭环此面,可并入 3091 换装后的 `/gsd-health --context` 报告(health 三子项已锁:工具注册 / tokenMeter 可用 / 当前会话读数 [VERIFIED skills/gsd-health/SKILL.md:65-75])。

## Regression Gate Facts

- **Test framework**:`node --test --test-concurrency=1 tests/*.test.mjs`(Node 24.21.0;`--test-concurrency=1` 三处齐备——`test`/`prepack`/CI 全量步——build-smoke 会重建构建树,文件级并发会读到半写树,故不可省)[VERIFIED package.json:52-56 + BUILD.md:110]。
- **注册行数(现行)**:`tests/*.test.mjs` 里 `test(` 注册行精确计数 = **77**,与 BUILD.md:16「预期 77(tests 总数;本地 68 pass / 9 skip…CI…70 pass / 7 skip(预测型,待首次 push 后首次 CI 实测复核);live 环境 77/77)」一致 [VERIFIED grep 计数]。VER-03 原文「52+ 项测试」按注册行数读、现价 77(BUILD.md:16 是唯一可改写的活体计数行;．任何 test 增量必须同提交改该行实测值)。
- **72 skills**:gate C = 72×1 adapter 计数(`tests/run-gates.sh`,build/prepack/CI 三方共享单写)[VERIFIED BUILD.md:104-109];`skills/` 产物树不入 git,靠构建链保证。
- **hooks 两行 + row-probe**:判定物 = `cordis.patch.yml` 的两行 `gsd` + `gsd-hooks-bridge`(→ `dsh-gsd/bridge`);行级证据 = `node build/lib/row-probe.mjs --profile <profile> --dsh 0.2.2-rc.5`(same-manifest 判定)[VERIFIED cordis.patch.yml + compat-matrix.yml:63-72]。
- **check-pins**:`node build/lib/check-pins.mjs --offline` → 判据 grep `pins: all consistent (line dsh022)`;pins 单一真源 `build/assets/pins.json`(version `1.23.0-1.dsh022`、`matrix.dsh` 六值 × `matrix.gsd` 两项 = 7 格、`tested` 六值)[VERIFIED pins.json 全文]。
- **本地 vs CI 口径**:本地全量(宿主 checkout 在场)68/9;无宿主 checkout 66/11;CI 预测 70/7(首次 CI 实测将回填确定值);矩阵 7 格在 CI 各跑一遍完整测试 + build gates [VERIFIED BUILD.md:16 + compat-matrix.yml 步骤]。
- **CI 首绿等待期的并行安排(Claude's Discretion 条目)**:先跑本地 VER-03 全量回归门 + 备料 3091 任务文案/填充件/探针 patch/Release notes 草稿(CHANGELOG 条目即注释源)——把 push 之后的所有串行等待压缩到传播窗口一处。

## Environment Availability

| 工具 | 版本/状态 | 出处 |
| --- | --- | --- |
| node | **v24.21.0** | [VERIFIED node --version] |
| npm | **12.2.1** | [VERIFIED npm --version] |
| dsh(全局) | **0.2.2-rc.5** | [VERIFIED dsh --version] |
| gh | **2.103.3**(2026-10-26);auth pfmiles(keyring);scopes gist/read:org/repo/workflow | [VERIFIED gh --version + gh auth status] |
| curl | 8.7.1(x86_64-apple-darwin26.0,SecureTransport/3.3.6,nghttp2/1.69.0);github.com 直连 HTTP/2 200 | [VERIFIED curl -sI] |
| openssl | OpenSSL 3.0.18(30 Sep 2025) | [VERIFIED openssl version] |
| zstd | /Users/yue.weny/miniconda3/bin/zstd(session 记录解码所需) | [VERIFIED which zstd] |
| 3080 web 实例 | **运行中**:pid 77755,`node …/bin/dsh web --no-open`,LISTEN 127.0.0.1:3080 | [VERIFIED ps + lsof] |
| 3091 gsdtest 实例 | **未运行**;`~/.dsh/profiles/gsdtest` 不存在(profiles 仅 web) | [VERIFIED lsof + ls] |
| GSDROOT(web 快照) | dsh-gsd **1.20.1-1.dsh022**(旧形态,无 context-budget 注入块) | [VERIFIED 读快照 package.json + grep skills] |
| npm registry 默认 | `registry.npmmirror.com`(镜像);写面须显式 npmjs.org | [VERIFIED npm config get registry] |
| npmjs.org 鉴权 | **E401**(whoami 实跑;token 存在但被拒;无 OTP 痕迹) | [VERIFIED npm whoami] |
| GitHub git 推送路径 | 纪律命令 fetch 实跑 exit 0;remote `eee1145` = 本地 `967a390` 祖先,165 ahead,快进可推 | [VERIFIED git fetch 实跑] |
| GitHub Actions | 历史 6 次 success 全旧矩阵,最新 run `45939871087`(2026-11-27T04:25:38Z);七格未跑过 | [VERIFIED gh run list + BUILD.md:200] |

## Validation Architecture

- **Test Framework**:Node 内置 `node --test`(glob 形态;目录参数在 Node 24.21.0 机械失败,已适配 `tests/*.test.mjs`)[VERIFIED BUILD.md:110]。UAT 侧无「测试框架」——判据面 = 探针证据行(CTX9 单行 JSON)+ session 记录行级 grep + 发布面命令标记行 grep;全部 exit code 不作判据。
- **Phase Requirements → Test Map**:

| Requirement | 判定面 | 执行点 | 判据锚(非 exit code) |
| --- | --- | --- | --- |
| VER-02 同源读数 | 3091 真实会话,探针 raw vs 工具输出逐字段 | 3091 换装重启后,同 boot `--patch` 探针 | `CTX9 DIFF` 全零(差分=0、contextWindow 相等);`request/context.contextWindow == 工具 contextWindow` |
| VER-02 跨 50% advisory | 3091 真实会话,字面灌内容 | 双轨:阈值覆盖预验 + 实测窗口 ×50% 终证 | `"level":"notice"`(或更高)∧ assistant 文本含「由用户开新会话继续」∧ `"name":"read_context_budget"` 在场;advisory 不硬拦(turn 继续完成,无 `kind:error`) |
| VER-02 health/42%/分工(deferred ①②③) | 3091 `/gsd-health --context` 报告 + 探针 compaction config 重算 | 同上会话尾部 | health 三子项报告可读;42% 现场重算与 README 例证同数量级;双层分工话语在场 |
| VER-03 全量测试 | 本地 + CI 七格 | `npm test` / prepack / CI 全量步 | 注册行 77 全账;pass/skip 与 BUILD.md:16 实测子句一致;fail 0 |
| VER-03 check-pins | 本地 + CI | `check-pins --offline` | `pins: all consistent (line dsh022)` |
| VER-03 72 skills / gates | 构建链 | `npm run prepack`(`node build.mjs` 内嵌) | `gates: all passed (A/B/C)`(`(72 total)` 注入行) |
| VER-03 hooks 两行 | gsdtest(真机)+ CI 全格 | `row-probe.mjs` | 两行同本包同版本、same-manifest 判通过(CTX/row 标记行) |
| VER-03 矩阵全格 | GHA 七格 | push 后新矩阵 run(D-06 硬闸) | 7/7 job conclusion=success(只认新 run) |
| VER-03 一次性判据环境 | 局部安装类判据 | 如跑新 profile 安装时 | `mkdtemp('/tmp/dsh-uat-')` 前缀(home 级只读纪律)[CITED PROJECT.md Phase 5] |

- **Sampling Rate**:机制预验轨(阈值覆盖)可重跑多次、每次取样即一次完整 advisory 链;[ASSUMED] 字面终证轨一次(约 500k+ tokens 成本,跑一次足证);探针对表单次会话内取「pre-step / tool 背靠背 / post-turn」三个时点样本,差分断言只落在背靠背对上;42% 复核按「宿主升级才重跑」频率[VERIFIED README 升级复核纪律句语义]。
- **Wave 0 Gaps(计划必须先排的缺口)**:① gsdtest profile 真空(重建动作前置);② npm 鉴权 E401(人类 login 前置,阻塞发布步);③ GHA 七格从未跑(硬闸,依赖 push 成功;挂起预案已由 D-06 备好);④ 发布传播窗口 7 分钟(poll 循环内置);⑤ CONTEXT「200k/100k」口径与宿主 1M 不符(判据公式化规避,入 SUMMARY 事实修正);⑥ dshmarket 无版本字段(PR 形态改写为描述刷新);⑦ 逗号式执行序内「Release 在 publish 成功之后、UAT 在 publish 之后」的依赖链必须显式成任务边(09-CONTEXT Specifics 已给)。

## Security Domain(security_enforcement=true, ASVS L1)

本 phase 的全部「危险面」集中在凭据与不可逆发布,代码改动面零(仅文档)。适用 ASVS v4 类与威胁模式:

| ASVS 类 | 适用内容 | 本 phase 对应控制 |
| --- | --- | --- |
| V2 认证 | npm 写面身份(现 E401);gh keyring token;OTP/2FA 人类 gate | publish 前人类 `npm login`;OTP 不入仓、不入 transcript;v1.0 分级「npm publish = 人类」维持 [CITED 05-DISCUSSION-LOG:90] |
| V6 存储秘密 | token 存放(npmrc/keyring)与泄露面 | 判据/日志全部去 token;`.env` 类读取被本插件 secret-read-guard 硬拦(3080 会话内已实测触发);npm log 文件路径引用、不贴内容 |
| V9/V10 供应链与恶意代码 | 发布字节 = 本仓构建产物;上游 tarball 完整性 | `node build.mjs` 前跑 `npm run prepack`(gates A/B/C 内嵌);发布字节核对 = `npm view … dist.shasum` × 本地 tgz 逐字节;`check-pins` registry drift fail-closed;CI workflow 依赖 `actions/checkout@v7`/`setup-node@v7`(未逐 commit 钉死,按 L1 记入残余) |
| V14 配置 | `engines.dsh:"*"` 全量放行的安全叙事;deprecate 引导消息 | D-01 用户既往裁定(无闸声明+实测备忘表);deprecate 消息指向当刻版本、防「导向不存在版本」[VERIFIED STATE.md:145] |
| 不可逆发布(ASVS 外,项目自有) | npm 版本一经发布永久占用;GH Release 可改、dshmarket PR 可关 | 顺序闸:CI 七格绿 → publish → 传播窗口核读 → Release → PR;失败路径只走「新 rev + deprecate 1」不开「修 registry」 |

威胁模式:① MITM/镜像投毒 → registry 显式 canonical + 双 hash 钳制;② 凭据泄露 → keyring + OTP 人环、日志脱敏;③ 旧 file: 快照假绿 → 重装+重启+pid lstart+mtime 证据链;④ 静默失效安装 → row-probe 两行 + 注入 marker grep;⑤ 发布错位(Release 指到未发布 commit)→ `--target PUBLISHED_SHA`。`security_enforcement=true` 下 phase 的 SECURITY 件须覆盖以上 5 个威胁的对照表;本表为研究输入。

## Common Pitfalls

1. **exit code 判绿**(假绿通道之首):`plugin add`/`--dump-config` 在 bundle 被静默跳过时同样 exit 0;判据一律 stdout 标记行 grep / 文件行 [VERIFIED PROJECT.md 硬教训 3]。
2. **`--dump-config` 非只读**:会重写 `<profile>/cordis.yml` 且从不 evaluate `!!js`[VERIFIED PROJECT.md 验证纪律]——只对 gsdtest 用,web 禁(其 cordis.patch.yml 历史就是 `--dump-config` 重写过的现场)。
3. **file: 快照陈旧**:`add file:` 是打包冻结快照,改源后必须 re-add + 重启,证据要认 pid 启动时间/mtime [VERIFIED BUILD.md:156-157 + SPIKE 教训]。
4. **默认 registry 是 npmmirror 滞后镜像**:所有 view/publish/deprecate/whoami 显式 `--registry https://registry.npmjs.org/`;回归门在线取样同纪律 [VERIFIED]。
5. **传播窗口一次 404 判红**(硬教训 4 反面)[VERIFIED PROJECT.md]。
6. **旧矩阵 run 冒充首绿**:历史 run id `45939871087` 等 6 次全旧四格;只认推送后新 run [VERIFIED BUILD.md:200 + D-06]。
7. **`--test-concurrency=1` 可省**:会并发读到 build-smoke 半写的构建树 [VERIFIED BUILD.md:110]。
8. **BUILD.md:16 活体计数**:唯一可改写计数行;test 增量同提交改实测值(现行 77)[VERIFIED]。
9. **CONTEXT 窗口口径照抄 200k**:现场 1M(web)+ 3091 待实测;跨档目标公式化,不入 hardcode [VERIFIED / ASSUMED]。
10. **探针 stdout 早退截断**(Phase 7 IN-03):「打印完立即 exit」在管道下有理论截断;同 boot 长驻探针一律**写文件**(/tmp/gsd09-evidence/),不在 web 进程 stdout 拼证据 [CITED STATE.md Phase 7 IN-03]。
11. **在 3080/web 上跑 UAT**:违反 D-08,原地重启打断会话;只动 3091 [VERIFIED D-08]。
12. **npm 写面未重鉴权直接 publish**:现态 E401,login 步骤缺失会当场失败且浪费一次「发布尝试」痕迹 [VERIFIED whoami 实跑]。
13. **GH Release tag 漂移**:`--target` 不钉 = tag 指向 default branch HEAD,可能与已发布树错位;v1.0 已写死此坑 [CITED 05-RESEARCH:424-433]。
14. **dshmarket 照 09-CONTEXT 找「版本行」**:schema 无版本字段,bump PR = description 刷新(本文件已改口径) [VERIFIED]。

## Open Questions (RESOLVED)

- **OQ-1 npm 账号凭据修复方式**:E401 的 token 是否到期/未写?login 时是否触发 OTP/2FA?(发布步骤的人类 checkpoint 现场裁决;不预设答案。) — RESOLVED:路由到 09-02 Task 2 checkpoint:human-action——人类 npm login 现场修复 E401,OTP/2FA 是否触发由登录现场裁决(以 whoami 无 E401 判成),不预设答案。
- **OQ-2 新建 gsdtest 的默认模型/窗口**:fresh profile 的 `agent-default-model`/`llm-pi-ai` 组合未定(可能沿用默认厂商模型而非 alipay 1M)——决定字面终证泵量;以 UAT 会话 `request/context` 实测为准,公式已备。 — RESOLVED:以 UAT 会话 `request/context` 实测为准、公式已备(窗口值不预设,判据取实测窗口百分比)。
- **OQ-3 七格 CI 首跑时长与 flake**:7 格 × (pack + 宿主安装 + 双探针 + build + 77 项测试),timeout 30 分钟/run;首次实跑可能暴露格级安装收敛差异——观察项,不预设。 — RESOLVED:观察项预案到位——首绿只认 push 后新矩阵 run(旧 6 次四格不计),网络不可达走挂起分支显式入 SUMMARY 不计绿(09-02 Task 1)。
- **OQ-4 探针服务注入在 web boot 下是否与 CLI boot 等价**:ctx7 探针在 CLI boot 实证;(inject tools/sessions + `ctx.get('tokenMeter'/'sessionProjections'` 在 web 组合下应由宿主同构供给)——3091 首次启动用一行 smoke 证据行验证再正式 UAT。 — RESOLVED:3091 首次启动以 `CTX9 BOOT` smoke 证据行验证后再正式 UAT(判据已入 09-03 Task 1 verify 门)。
- **OQ-5 PR #18793 API 视图**:档案 `mergedAt=2026-11-25T16:36:45Z`,本次 pulls API 返 `mergedAt:null`(state closed)——以 v1.0 档案为真,不追因;若 bump PR 验收需要,以 PR checks/merge commit 为准。 — RESOLVED:以 v1.0 档案为真、不追因;bump PR 验收以 PR checks/merge commit 为准。

## Sources

- `.planning/phases/09-real-uat/09-CONTEXT.md`(:9-25,:27-58,:131-145)
- `.planning/REQUIREMENTS.md`(:30-31,:10-31)
- `.planning/ROADMAP.md`(:163-171)
- `.planning/STATE.md`(:97-,:143,:145;Phase 07/08/08-skill 决策行)
- `.planning/PROJECT.md`(硬教训 1-4 :64-69、推送/registry 纪律、dogfooding :84、验证纪律)
- `.planning/phases/08.1-bridge-compat-ownership/08.1-SUMMARY.md`(frontmatter+收官判据;只读)
- `.planning/phases/07-context-budget-tool/07-SUMMARY.md`(frontmatter;只读)
- `.planning/phases/08-skill/08-UAT.md`(Deferred Follow-Ups 3 条)
- `.planning/phases/08-skill/08-PATTERNS.md`(:179)
- `BUILD.md`(:16,:96,:104-110,:151-162,:166-179,:198-200,:206-210)
- `package.json`(:3,:7-13,:21-24,:38-60)
- `build/assets/pins.json`(全文)
- `.github/workflows/compat-matrix.yml`(全文)
- `context-budget.js`(:8-14,:16-30,:37,:115-156);`context-budget-tool.js`(:40-80);`index.js`(:45-70);`cordis.patch.yml`(全文)
- `build/lib/ctx-budget-probe.mjs`(:1-23,:54-58);`build/lib/` 目录清单 ls
- `skills/gsd-progress/SKILL.md`(:81-100);`skills/gsd-execute-phase/SKILL.md`(:95-114);`skills/gsd-health/SKILL.md`(:65-75);`README.md`(:64-72,:91-93,:209);`CHANGELOG.md`(Unreleased)
- `.planning/milestones/v1.0-phases/05-uat-1-0/05-UAT-EVIDENCE.md`(:581,:615,:723);`05-RESEARCH.md`(:416-433);`05-VERIFICATION.md`(:179,:225);`05-UAT.md`(:54);`05-DISCUSSION-LOG.md`(:90);`01-build-mjs/verify-evidence.md`(:10,:21);`03-03-SUMMARY.md`(:301-303)
- `.planning/tmp/09-UAT-draft.md`(:5-10,:29-31,:48-53,历史草稿)
- 环境实测(本会话):ps/lsof/git remote+fetch/dsh --help/dsh plugin --help/npm config get registry/npm whoami/npm view 系列/gh auth status/gh run list/gh api pulls+contents+zstd 会话解码/wc -c 内容量
- DSH 宿主源码(`$DSH_INSTALL_DIR/node_modules`):`@deepseek-ai/dsh-token-meter/lib/index.js`(last-wins/prompt-side/compaction 注释);`@deepseek-ai/dsh-compaction-basic`(config 键 thresholdRatio/headroomTokens);`@deepseek-ai/dsh-api-session-controller/lib/index.js`(agent/pre-step 订阅先例)、SessionEventMap(tool/call,tool/result,request/context,turn/end)
- npm 官方文档:`https://docs.npmjs.com/cli/v12/commands/npm-publish`(不可逆/已存在版本失败);`https://raw.githubusercontent.com/npm/cli/latest/docs/lib/content/configuring-npm/package-json.md`(publishConfig);`https://raw.githubusercontent.com/npm/cli/latest/docs/lib/content/commands/npm-dist-tag.md`(latest tag 语义)
- dshmarket:`gh api repos/awesome-dsh-plugin/awesome-dsh-plugin`(contributing.md、data/plugins/pfmiles__dsh-gsd.yml、pulls/18793)
