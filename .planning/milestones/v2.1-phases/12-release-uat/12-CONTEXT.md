# Phase 12: 发布与验证 (Release & UAT) - Context

**Gathered:** 2026-12-03
**Status:** Ready for planning

<domain>
## Phase Boundary

出 `1.24.0-1.dsh022` 发布候选(命名已由 Phase 10 锁定,package.json 现即该串):全部发布前本地门机器化全绿(check-pins / 全量测试 99 registered fail 0 / build-smoke / row-probe / plugin-boot / pack-contents / 测试 profile 实装 72 skills 可见 + `read_context_budget` 可用 + 新 hook 载荷 live probe)+ 发布字节候选验证(沿 v2.0 已裁定字节口径重构为「发布字节已证」形态)+ README / CHANGELOG / PROJECT / MILESTONES 状态句以「已就绪待发布」口径收口 + 给用户的精确发布命令清单(含 registry 与 gh HTTPS 通道要点)。对外发布动作(`npm publish` / `npm deprecate`、GitHub Release/tag、dshmarket PR 与人类合并)一律推后为待用户执行项,本 phase 不发生;本 phase 的发布面判据形态 = 发布字节候选已证 ∧ 命令清单已备。不新增功能;不重开 v2.0 / Phase 10 / Phase 11 已定口径。

</domain>

<decisions>
## Implementation Decisions

本 phase 以里程碑级决策委托执行(常设裁定覆盖整个里程碑):用户将全部决策委托给编排器——含可逆技术、高代价技术与产品/偏好——均由编排器按候选答案代裁定并逐条入档,无用户现场提问;每条附 reversibility 评级(reversible / costly / one-way)。计划与执行 agent 不得重新提问,按此档展开。

**Binding 常设裁定(对外发布推迟):** 需用户 OTP 的 `npm publish` / `npm deprecate`、要求远程写权限的 GitHub Release/tag、dshmarket PR 的创建与人类合并,一律推后为待用户执行项。本 phase 自动完成:全部发布前本地门、发布字节候选验证(一次性环境)、四件状态句就绪形态、精确发布命令清单。发布动作本身本 phase 不发生,不判红、不冒充已执行。

### Decided autonomously

- [发布面推迟与成档口径] Q: "本 phase 是否执行 npm publish / deprecate、GitHub Release/tag、dshmarket PR?" → Selected: "一律推后为待用户执行项;自动面只做发布前本地门 + 发布字节候选验证 + 状态句就绪 + 命令清单" — 发布字节不可撤销且需用户 OTP/远程写权限,推后选择本身零成本,撤销=用户授权后照清单执行 (reversible)
- [发布面推迟与成档口径] Q: "PUB-01/PUB-03 在发布动作推迟下如何判定收口?" → Selected: "在-phase 判据 = 就绪形态:本地门全绿 + 发布字节候选已证 + 四件状态句就绪 + 命令清单完备;三件实际执行记作待用户执行项、发布后由用户回报翻转,不判红" — 机器化通过面与对外动作解耦,撤销=改判定词 (reversible)
- [发布面推迟与成档口径] Q: "状态句成档挡位,发布待用户执行口径 vs 上线口径?" → Selected: "已就绪待发布(command 清单)挡位——四件按发布执行日即真的就绪形态成文,发布前不写已发布字样,清单含执行日一行翻转" — 文面即时真实且发布后零返工,撤销=改几句文案 (product; reversible)
- [发布面推迟与成档口径] Q: "CHANGELOG :9 的 1.24.0-1.dsh022 条目日期 2026-12-02 与推迟发布的关系?" → Selected: "维持不改;清单载明发布日若晚于 2026-12-02 则将条目日期改为实际执行日并单行提交(沿 v2.0 发布日=执行日纪律),0.0.0-stage 警示行不动" — 撤销=改一行日期 (reversible)

- [发布前本地门] Q: "全量测试通过口径?" → Selected: "99 registered / fail 0(本机 90 pass / 9 环境 skip;无宿主 checkout 86 pass / 13 skip,host-gated 4 条如实 skip 不冒充绿,skip 不是 fail)" — 沿 Phase 11 Nyquist 99 registered 口径,改读即可 (reversible)
- [发布前本地门] Q: "本地门清单与执行序?" → Selected: "check-pins(--offline) → npm test(99 registered / 0 fail) → build-smoke(真实构建 + 篡改 fail-closed 负向 + 字节等值) → row-probe(mkdtemp 宿主树 + --host) → plugin-boot(host-gated) → pack-contents → 测试 profile 实装 → npm run prepack(发布链等价端到端)" — 与 v2.0 VER-03 序一致,撤销=改排程 (reversible)
- [发布前本地门] Q: "判据环境形态?" → Selected: "一次性 mkdtemp('/tmp/dsh-uat-'),真实 ~/.dsh 只读零触碰(Key Decision 10);row-probe / plugin-boot / 测试 profile 实装全在一次性环境或 DSH_INSTALL_DIR 隔离宿主树内" — 防 home 级旧源静默满足判据,撤销=换路径 (reversible)
- [发布前本地门] Q: "测试 profile 实装判据物?" → Selected: "dsh plugin add 'file:<发布字节候选 tgz>' 到一次性 profile → 72 skills 全部可见、read_context_budget 现场可用(usedPct / level / source 读数)、新 hook 载荷 live probe(一次 write|edit 命中 <cwd>/.planning/config.json 触发 'GSD config reloaded' 摘要且 hookEventName = 'PostToolUse'),证据落盘可重跑" — 沿 Phase 7 探针与 VER-02 手法,撤销=换采集脚本 (reversible)
- [发布前本地门] Q: "CI 七格 first-green 在 push 被推迟下如何处置?" → Selected: "不进本 phase 自动判据(push 是对外写);BUILD.md:16 CI 子句「待矩阵实跑回填」注记如实保留,清单把 push → CI 七格首绿复核 → 回填 BUILD.md:16 列为待用户项,不冒充实跑" — 撤销=改注记;push 本身是对外动作 (reversible)

- [发布字节候选验证] Q: "字节验证口径(registry 对照需发布后才有 dist.shasum)?" → Selected: "沿 v2.0 已裁定 accept-content-comparator 重构:本 phase 验证发布字节候选 = build.mjs + prepack 单次产出的 tgz 自证完整 + pack-contents 清单断言 + 版本串全链一致(check-pins);registry-tgz sha1 == dist.shasum 对照列为清单第 5 步(发布后立即可跑)" — 口径沿用户已裁定,撤销=换比对面 (reversible)
- [发布字节候选验证] Q: "0.0.0-stage 未 deprecate(PUT E404 史实)如何处理?" → Selected: "维持现状不动 registry,latest 不受影响;清单附注 E404 史实在册不阻塞发布,packument 治理属后续工程量" — 零动作,撤销无成本 (reversible)
- [发布字节候选验证] Q: "PR #20286 状态与 v2.1 的 dshmarket 条目?" → Selected: "PR #20286(description.en/.zh 两行刷新)维持 OPEN 不合并,记外部断点;v2.1 条目更新 = 清单待用户项:改 data/plugins/pfmiles__dsh-gsd.yml 单文件后开新 PR,url/name/category/icon 零改动" — 沿 v2.0 单文件先例,撤销=关闭或改 PR (reversible)

- [状态句收口] Q: "PROJECT.md 当前版本行(:70)与资产源行(:73)改法?" → Selected: "当前版本改 dsh-gsd@1.24.0-1.dsh022 并写「已就绪待发布(发布面三件待用户执行)」;资产源默认 GSD_VERSION 同步 1.24.0;Current Milestone 段增 v2.1 发布挡位句、过时 backlog 句顺带核销" — 撤销=改两行文案 (reversible)
- [状态句收口] Q: "MILESTONES.md 新增 v2.1 段措辞?" → Selected: "照「已就绪待发布」口径:本地门 n/n + 字节候选证据链 + 发布面三件状态(待用户执行),标题不写 Shipped;发布后再补 Shipped 行" — 撤销=改一段 (reversible)
- [状态句收口] Q: "README 是否新增发布状态句?" → Selected: "不加——「版本与变更」节已声明 readme 不追踪具体版本(zh :85 / en :204),旧「首发…随后落地」句 v2.0 已收口;本 phase 复核 README 零旧版本字样残留(现即零)并保持文面不动" — 撤销=加一行 (product; reversible)

- [用户发布命令清单] Q: "通道纪律要点?" → Selected: "npm 读写一律显式 --registry https://registry.npmjs.org/;git push 一律显式 HTTPS + gh auth git-credential(-c credential.helper= -c credential.helper='!gh auth git-credential' https://...),origin 保持 SSH 不动;版本 tag 由 gh 按 --target 自动创建,零手工 git tag/push" — 沿 Key Decision 9,撤销=改清单文本 (reversible)
- [用户发布命令清单] Q: "发布序列(待用户执行)?" → Selected: "①push(HTTPS + gh credential) → ②CI 七格首绿复核 → ③npm publish(需用户 OTP,latest 自动) → ④7 分钟传播窗口后 npm view 新版本可读(一次 404 不红) → ⑤字节对照(registry-tgz sha1 == dist.shasum) → ⑥npm deprecate dsh-gsd@1.23.0-1.dsh022(消息指向新版本) → ⑦gh release create 1.24.0-1.dsh022 --target <发布树> → ⑧dshmarket PR → ⑨CHANGELOG 日期翻转 + 四件状态句翻已发布 + 回填 BUILD.md:16 CI 子句" — 沿 v2.0 已验证序,撤销=改清单顺序 (reversible)
- [用户发布命令清单] Q: "里程碑收尾动作如何排?" → Selected: "发布序列之外另列:git tag milestone-2.1(注释 tag,沿 v2.0 先例)+ web/headless 升级沿「milestone 稳定后另行安装」惯例,均待用户执行、不在本 phase 判据" — 撤销=重排 (reversible)

### Claude's Discretion

未逐条裁定的执行级细节由计划者/执行 agent 在 PUB-01..03 + ROADMAP SC1–5 约束内自行决定:证据采集脚本的具体落法(沿 Phase 7 探针 / VER-02 手法)与 /tmp 证据目录布局;门内各步编排与重跑策略(build-smoke 需独占构建树的串行纪律不得破坏);状态句确切句式(硬约束:就绪口径、双语成对、受影响 docs-consistency 锚点同步);任务切分与本地提交组织(除对外动作外)。

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets

- `package.json` — version 已 `1.24.0-1.dsh022`(Phase 10 锁定);scripts:`build` = node build.mjs、`prepack` = `node build.mjs && node --test --test-concurrency=1 tests/*.test.mjs`、`test` = `node --test --test-concurrency=1 tests/*.test.mjs`;`publishConfig` = registry npmjs.org + tag latest(发布面零改动即可用)
- `build.mjs` — gates A/B/C(76 trees / 298 rewrites / 72 skills)、`run-gates.sh` 是 gate 唯一实现;`build/lib/check-pins.mjs`(--offline)、`build/lib/row-probe.mjs`(--host 接线,Phase 08.1 先例)
- `tests/` 16 个 *.test.mjs + run-gates.sh(99 registered):pack-contents(静态推导 958 文件白名单 + 手工 npm pack 交叉核对先例,非 host-gated)、plugin-boot(DSH_INSTALL_DIR 宿主闭包候选全落空才 skip、其余 rethrow)、row-probe、build-smoke(真实构建 + 篡改负向 + canonical==built 字节等值)、version / docs-consistency / notices-consistency / build-docs-rotation / on-crash-chain / upgrade-surface 等静态/纯 stdin 守卫
- 测试 profile 实装通道:`dsh plugin add "file:<tgz>"`(README/BUILD.md 在册),3091(gsdtest profile)是 v2.0 验证实例

### Established Patterns

- Key Decision 10:判据环境一律一次性 `mkdtemp('/tmp/dsh-uat-')`,真实 `~/.dsh` 只读零触碰
- Key Decision 8:`--test-concurrency=1` 三处齐备(test / prepack / CI)并由计数断言守护
- Key Decision 9:推送显式 HTTPS + `gh auth git-credential`,origin 保持 SSH;registry 读写显式 `--registry https://registry.npmjs.org/`
- v2.0 发布先例(09-real-uat 归档):发布日=执行日(CHANGELOG 条目日期改到执行日);npm 传播窗口约 7 分钟、一次 404 不判红;GitHub Release `--target` 发布树、tag 由 gh 自动创建;字节门 = 用户已裁定 accept-content-comparator(registry-tgz sha1 == dist.shasum ∧ sentinel 归一化 diff ∧ 计数面);deprecate 先证新版本可读再把消息指向新版本
- BUILD.md:16 活体计数纪律:唯一可改写计数行,test 增量同提交改实测值;现载:99 注册(本机 90 pass / 9 skip;CI 子句 92 pass / 7 skip 且带「待矩阵实跑回填」推算注记)

### Integration Points

- CI:`compat-matrix.yml` 七格(上次全绿 run 46504710895,全 7 格 success;CI 恒 skip ①② live 用例因未设 DSH_UAT_LIVE)
- npm 发布链:build.mjs → prepack(全量测试内嵌)→ npm publish;publishConfig.tag=latest 自动升 latest
- GitHub 面:push → CI 首绿 → Release `--target` 发布树(排除 .planning-only 后置 meta 提交,v2.0 先例:Tag 1.23.0-1.dsh022 → 树 07f522a)
- dshmarket:`data/plugins/pfmiles__dsh-gsd.yml` 单文件(description.en/.zh);PR #20286 现 OPEN
- 状态句四处:README zh :83-85 / en :202-204(不追踪具体版本声明);CHANGELOG :7 `[Unreleased]` 零 bullet、:9 dated 1.24.0-1.dsh022 条目;PROJECT.md :70 当前版本行(仍 1.23.0-1.dsh022 已发布)、:73 资产源行(默认 1.23.0)、:15 Current Milestone v2.1;MILESTONES.md 仅 v2.0 shipped 段、无 v2.1 段

</code_context>

<specifics>
## Specific Ideas

- **Requirements 原文(PUB-01..03,`.planning/REQUIREMENTS.md:26-28`)**:PUB-01 `1.24.0-1.dsh022` 命名过 `check-pins` + 发布面三件沿 v2.0 先例;PUB-02 发布前本地门 = 全量测试 + build-smoke + row-probe + plugin-boot + pack-contents + 测试 profile 实装(72 skills 可见、`read_context_budget` 可用、新 hook 载荷 live probe);PUB-03 四件状态句更新 + 发布字节验证沿用 v2.0 口径
- **Phase 9 遗留指针(现场核对结果)**:BUILD.md:16 CI 子句仍带「待矩阵实跑回填」推算注记(push 推迟 ⇒ 继续保留,清单收口);`0.0.0-stage` 未 deprecate(registry PUT E404 史实,latest 不受影响);PR #20286 OPEN(dshmarket description 刷新,人类合并为外部断点)
- **现场核对核心**:package.json 三 scripts 与 version 已就绪(prepack 内嵌全量测试);tests/pack-contents.test.mjs 静态推导形态(断言四层,958 面先例);tests/plugin-boot.test.mjs host-gated(DSH_INSTALL_DIR 闭包候选,全落空 skip);row-probe 一次性环境惯例(mkdtemp)沿 Key Decision 10
- **给用户的精确发布命令清单(计划 verbatim 入册,本 phase 不执行)**:① push:`git -c credential.helper= -c credential.helper='!gh auth git-credential' push https://github.com/pfmiles/dsh-gsd.git HEAD:<branch>`(origin SSH 不动);② CI 七格首绿复核后回填 BUILD.md:16 CI 子句;③ `npm publish --registry https://registry.npmjs.org/`(输入 OTP,latest 自动);④ 约 7 分钟传播窗口,`npm view dsh-gsd@1.24.0-1.dsh022 version dist.shasum --registry https://registry.npmjs.org/`,一次 404 不判红;⑤ 字节对照:registry-tgz sha1 == dist.shasum ∧ sentinel 归一化 diff;⑥ `npm deprecate dsh-gsd@1.23.0-1.dsh022 "use dsh-gsd@1.24.0-1.dsh022" --registry https://registry.npmjs.org/`(先证新版本可读);⑦ `gh release create 1.24.0-1.dsh022 --target <发布树 sha>`(tag 自动创建,notes 取 CHANGELOG 条目);⑧ dshmarket 单文件 PR;⑨ CHANGELOG :9 日期翻转(若晚于 2026-12-02)+ PROJECT/MILESTONES/README 状态句翻「已发布」;⑩ 里程碑收尾:`git tag milestone-2.1` + web/headless 升级(另行安装惯例)
- **发布面判据形态**:本 phase verifier 只判「发布字节候选已证 + 命令清单已备 + 四件就绪句 + 本地门证据册」,发布动作挂起为待用户项不判红;证据落 /tmp 或 .planning 证据册、可重跑
- 计划不得复研:gates 语义、字节口径、发布序列均已在档(v2.0 归档 + 本文件);计划任务 = 证据采集编排 + 状态句写句 + 清单成册

</specifics>

<deferred>
## Deferred Ideas

- web / headless 主 profile 升级 — milestone 收尾动作(另行安装惯例),本 phase 不执行
- CI ①② live 用例设 `DSH_UAT_LIVE` — 待裁决,本 phase 的真实面只在一次性 profile/3091
- `0.0.0-stage` 治理(packument 修复)与 1.24.0-2 措辞 — 后续工程量,不阻塞发布
- PR #20286 人类合并、v2.1 dshmarket 新 PR — 外部断点,待用户
- Phase 02 遗留 3 条 code review finding(open)、`05-UAT.md` 与 verify-work 产物同名 backlog 条 — 下一里程碑
- CI 七格 first-green 与 BUILD.md:16 CI 子句实测回填 — push 发生的当刻(清单第 ①② 步)

</deferred>
