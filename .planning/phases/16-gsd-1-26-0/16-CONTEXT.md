# Phase 16: GSD 1.26.0 追齐 - Context

**Gathered:** 2026-12-27（无人值守轮 N=14）
**Status:** Ready for planning

<domain>
## Phase Boundary

本 phase 交付：包内引擎从 `@opengsd/gsd-core@1.25.0` 追平到 `1.26.0`。以 1.26.0 canonical tarball 双解包 `diff -rq` 为唯一事实源产出差异清单（逐行 tier 标注），每类差异落「纯引擎升级直追平 / DSH 方言等效·显式承保」两分支之一；`THIRD-PARTY-NOTICES.md` 新版本行 double-hash 锁定；三档取件构建 + gates A/B/C 取证；全链锁步到 `1.26.0-1` 字面。交付 = REPO 内升级 + 证据成文；发布归 Phase 17（PUB-01/02/03）。
</domain>

<decisions>
## Implementation Decisions

### 执行形态（无人值守轮，锁定）
- **本轮 = 无人值守轮 N=14 的 Phase 16**，唯一 SOP = `docs/GSD-AUTO-UPGRADE-GUIDE.md`（冲突时 PLAYBOOK §1/§2 铁律与裁定恒优先）。stage 分工按 SOP §15：research+plan（本规划）→ execute → review 循环 → verifier 独立复核，**每 stage 一个子代理、根按序派发；波内零 git 写，提交归根在波界执行**；委派深度耗尽的子代理按角色 contract 内联执行并在终报声明形态。
- 无人值守裁决表（SOP §9）本轮命中项：可逆技术选型自动留痕（N-AUTO-DECISIONS.md）；计数/文件计格 CI 红灯→先修 CI；网络抖动→重试循环，registry 失联→诚实停；tier=未实测→显式承保 + Residual 不 block 主线；决策留痕按轮次维护。
- **npm 凭据纪律（Phase 17 触发，本轮预声明）**：发布环节需要 OTP/凭据且本机无 Automation token 时，写 `*-PREPUBLISH-HANDOFF.md` 停驻等用户回执——**不停驻不停、不自动重试密码**；Phase 17 执行者必须承接。

### 版本与差异面（milestone v2.3 定义阶段已锁定）
- 目标版本串 `1.26.0-1`（v2.2 已定型 `<gsd-ver>-<rev>`；rev 归 1；本轮**不改文法**）。本 phase 仅在 REPO 落该字面，不发布。
- 差异定级两分支：每类差异必须落入「纯引擎升级直追平」或「DSH 方言等效 / 显式承保」之一；DSH 方言承保须显式并附证据链接 — **Reversibility:** costly。
- canonical 唯一事实源 = registry.npmjs.org 回执：当前已知 1.26.0 `dist.shasum`=`19f2244a43a211f5b4615ae8ebd494bdb4d97d74`、`dist.integrity`=`sha512-de8Ou9DbGFVUjfL2Jq6wA9RYPeD1DhthDyLUH8EgftJmcCPpmSKGkmxHv6bAqn5k4v/9rHijbd4xdvPz8Li7Yg==`；本机 npm 镜像只作取件途径、不作事实源；写入前现场重查。
- `THIRD-PARTY-NOTICES.md` 新版本行置于旧行之上，旧行（1.25.0/1.24.0/1.23.0/1.20.1/1.19.0）与协议段逐字节不动。
- 三档取件（① GSD_TARBALL / ② .build-cache / ④ 在线 npm pack）各至少一次构建 exit 0 且 stdout 含 `gates: all passed (A/B/C)`、gate A 双锚 `fetched == staged == 1.26.0`；①/② 档取件字节双哈希等于 canonical。
- 全链锁步：build.mjs 默认 `GSD_VERSION`（恰 1 字面）→ pins.json（version + matrix.gsd 轴 `[1.26.0, 1.25.0]`）→ package.json → tests 锚点 → CHANGELOG 新 dated 首条目（== pkg.version）→ compat-matrix 七格字面；`check-pins --offline` exit 0。

### 保持不变式（§4，逐条 grep 复核）
- `engines.dsh` 恒 `"*"`；check-pins `(g)` engines.dsh === dshRange、`(h)` node 等值、`"*"` 回缩断言、三钉等值、`matrixTraceability`（WR-06）逐字节不动。
- 文法/策略分层（v2.2 已定型）= **本轮工具不是本轮对象**：`parseVersion` 文法层 / `validateVersion` 策略层（LEGACY_RELEASES）/ **发布门安装门不接线 validateVersion**；check-pins.mjs 零改动。
- `pins.currentLine` 与 `pins.lines` 结构、`LEGACY_RELEASES` 常量、历史 `1.x.y-*.dsh022` 字面、README「零具体版本串」不变式、NOTICES 旧行字节、产物五树（gitignored 永不手改）。
- **本轮技能计数 73→73**：gate C 期待值（run-gates.sh :99 功能值）、README 双语 73、locale 73、package description 73、upgrade-surface ②、build-smoke ①②⑤——**全部零旋转**；SOP §3.5「计数旋转例外前置」不触发。

### 执行纪律（playbook 三轮经验，视为锁定）
- 执行契约（LSUS-G）：波内零 stage/commit；不 `git add -A`。
- 空心绿禁令：gate 证据只认 `node build.mjs` stdout。
- 全量 `npm test` 与三档取证互斥（build-smoke 原地重建产物树）。
- 计划行号漂移：执行期 grep 全量为准。

### 用户既定发布裁定（PLAYBOOK §2，Phase 17 承接，本轮写死进 Deferred）
- 不 deprecate 旧版；Release 标题=纯版本号、正文双语中文在前、Added/Changed/Fixed 分类；dshmarket 无 PR（版本无关）；CI_GREEN_SHA 穿透；rev 语义。

### Decided autonomously（N-AUTO-DECISIONS.md 全文承接）
- [计划切分] 三需求各一 plan（16-01/02/03），依赖序，与 v2.2 拆同构。
- [证据目录] `/tmp/gsdupg-evidence/`，16- 前缀命名。
- [「must-have 断言测试化」口径] = 计划内 automated 门 + must_haves.truths 显式断言，**不新增 tracked 测试文件**（维持 BUILD.md:16 活体计数零旋转，13-01 先例同裁定）。
- [gate C env 表达式] 保留条件机制形态、值退化为恒等（`matrix.gsd == '1.25.0' && '73' || '73'`）。
- [antigravity 适配器分类] DSH 方言承保（惰性进包不接线）。
- [version.test 语义面] ③ 新增 `'1.25.0-1' true`（轴第二值回归句）、④ 新增 `'1.26.0-1.dsh022' false`；注册数零新增。

### Claude's Discretion
- 具体代码修改形态、commit 切分粒度、单测与 gate 实现细节由实现者裁量，但必须满足本文件锁定判据与 REQUIREMENTS v2.3 UPG-01/02/03。
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `build.mjs` 三档取件 + gates A/B/C 机制已存在（1.24 轮建成）：升级 = 换版本代号与锚字面，机制不求变。
- `tests/check-pins`（build/lib/check-pins.mjs）、`tests/run-gates.sh`、docs-consistency 锚体系、compat-matrix 七格守卫已有既定形态（v2.2 全绿基线 102/95/0/7）。
- `.planning/milestones/v2.2-phases/13-gsd-1-25-0/*`（归档）是加权参照样本：计划/证据/判定口径逐文件可沿用。

### Established Patterns
- 计划执行契约（LSUS-G）：执行波零 git 写、编排器在波界后把每计划分组原子提交。
- 证据不自证：执行者与判定者分离，verifier 独立复算关键等式（双哈希、字节 diff、exit 码与 stdout 锚行）。

### Integration Points
- 全链锁步旋转面（本轮全集）：`build.mjs` / `build/assets/pins.json` / `package.json` / `tests/{version,docs-consistency,notices-consistency,build-docs-rotation}.test.mjs` / `tests/run-gates.sh`（仅注释面）/ `BUILD.md` / `CHANGELOG.md` / `.github/workflows/compat-matrix.yml` / `THIRD-PARTY-NOTICES.md`（16-02）。
- 零旋转面（73 守恒）：README.md / locale/{en,zh}.json / tests/{upgrade-surface,build-smoke,on-crash-chain,context-budget,bridge-gate,row-probe,plugin-boot,uat-harness,pack-contents,rewrite-map,hooks-config-reload}.test.mjs / build/lib/check-pins.mjs / docs/*（SOP 冻结叙事）/ docs/dshmarket/*（catalog 冻结）。
- 当前本地环境：零产物树、`.build-cache` 空（现场实测）；证据件全部在 `/tmp/gsdupg-evidence/`（16- 前缀 8 份 + 双解包）。

### Deferred（Phase 17 全集，逐条）
- PUB-01 发布前门与 verifier（门①-⑧、candidate.shas、profile 六庭、BUILD.md:16 实测回填、独立 verifier）。
- PUB-02 发布面（CI 七格全 success → CI_GREEN_SHA 硬闸 → npm publish dry-run/OTP 停驻纪律/PREPUBLISH-HANDOFF → 发布后验证 → 三腿对照 → gh release create → 不 deprecate → dshmarket 无 PR）。
- PUB-03 状态翻转与归档（CHANGELOG 日期 == 发布日、状态句翻转、milestone tag、audit→complete→cleanup）。
- docs/GSD-AUTO-UPGRADE-GUIDE.md / GSD-UPGRADE-PLAYBOOK.md 的 SOP 历史叙事字面（含 `1.25.0-1` 示例锚）：冻结不动（本轮不设文档轮）。
- docs/dshmarket/README.md 引擎版本行（`1.25.0`）：catalog 冻结裁定豁免，不动。
</code_context>

<specifics>
## Specific Ideas

- 16-01 清点链一次打穿（diff evidence → 16-DIFFS tier 表 → 点名目标形状门），16-02 只依赖 16-01 的计数 relay（77 trees / 73 skills / 零 gate C 旋转声明 + 1.26.0 双哈希）。
- 16-02 成功形态 N（rewrote）是 16-03 的 BUILD.md:29 与 CHANGELOG 条目的单一真值——SUMMARY relay 是唯一取值通道。
- 每计划 verify 的 grep/count 门已对当前树跑过基线（`[HEAD=…]` 标注，#4927 纪律），执行期漂移即红。
</specifics>

<deferred>
## Deferred Ideas

- 发布面全部 → Phase 17（PUB-01/02/03）。
- deprecate（恒不做，用户裁定）；dshmarket PR（版本无关裁定，恒不做）。
- SOP 文档与 dshmarket catalog 的字面（见上）。
</deferred>
