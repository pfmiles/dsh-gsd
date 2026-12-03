# Phase 12: 发布与验证 (Release & UAT) - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-03
**Phase:** 12-发布与验证 (Release & UAT)
**Areas discussed:** 发布面推迟与成档口径, 发布前本地门, 发布字节候选验证, 状态句收口, 用户发布命令清单
**Mode:** 里程碑级决策委托 — 用户将本里程碑全部决策委托给编排器;所有问题未向用户提问(含可逆技术、高代价技术与产品/偏好),候选答案由编排器代裁定并逐条入档,每条附 reversibility 评级。Binding 常设裁定:对外发布动作(npm publish/deprecate、GitHub Release/tag、dshmarket PR)一律推后为待用户执行项。

---

## 发布面推迟与成档口径

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 全推后为待用户执行项 | 发布字节不可撤销且需用户 OTP/远程写权限;自动面 = 本地门 + 字节候选 + 状态句就绪 + 命令清单 | ✓ |
| Q1 本 phase 真发 | 需要每次 publish/deprecate 的 EOTP 与远程写权限,与常设裁定相悖 | |
| Q2 PUB-01/03 就绪形态判定 | 本地门全绿 + 字节候选已证 + 四件就绪 + 清单完备即收口,三件实际执行记待用户项不判红 | ✓ |
| Q2 PUB-01/03 按已执行判定 | 发布被推迟时机器化必红,验证不可通过 | |
| Q3 状态句「已就绪待发布(command 清单)」挡位 | 四件按发布执行日即真的就绪形态成文,发布前不写已发布字样 | ✓ |
| Q3 状态句直接写「已发布」 | 发布未发生时文面说谎,违反发布叙事必须真实(v2.0 纪律) | |
| Q4 CHANGELOG :9 日期维持 2026-12-02 | 发布日若晚于它,按清单改实际执行日(发布日=执行日纪律),单行提交 | ✓ |
| Q4 现在就改日期 | 执行日未知,改也白改且违反 Phase 10 版本旋转成文形态 | |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** 推迟裁定可撤销(用户授权后照清单执行零返工),被推迟的动作本身 one-way;状态句挡位为产品类裁定。

---

## 发布前本地门

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 通过口径 99 registered / fail 0 | 本机 90 pass / 9 env skip;无宿主 checkout 86 pass / 13 skip;host-gated 4 条如实 skip 不冒充绿 | ✓ |
| Q1 按全 pass 读 | host-gated 用例在无宿主 checkout 必红,与既定口口径矛盾 | |
| Q2 门序 check-pins → npm test → build-smoke → row-probe → plugin-boot → pack-contents → profile 实装 → prepack | 与 v2.0 VER-03 序一致,plugin-boot/row-probe 先跑一次性环境 | ✓ |
| Q2 无序并行全跑 | build-smoke 需独占构建树,并行破坏串行纪律 | |
| Q3 判据环境一次性 mkdtemp('/tmp/dsh-uat-') + 真实 ~/.dsh 只读 | Key Decision 10,homes 级旧源不再静默满足判据 | ✓ |
| Q3 复用真实 profile | 会读到旧源,判据失真 | |
| Q4 profile 实装判据 = 72 skills 可见 + read_context_budget 现场可用 + 新 hook write|edit 载荷 live probe | 落盘探针证据可重跑,沿 Phase 7 探针与 VER-02 手法 | ✓ |
| Q4 只看计数不看现场载荷 | publishPlan 面 dedupe 判据空壳化 | |
| Q5 CI 七格 → 待用户项,BUILD.md:16 CI 子句注记保留 | push 是对外写;清单第①②步收口,不冒充 CI 首绿 | ✓ |
| Q5 CI 判据并入本 phase | 无 push 无法满足,机器化必红 | |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** 本机 90 pass 的 9 skip 与无宿主 86/13 均以 BUILD.md:16 现行活数与 host-gated 事实核对;skip 不是 fail。

---

## 发布字节候选验证

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 沿 accept-content-comparator 重构为候选自证 | build.mjs + prepack 单次 tgz 自证完整 + pack-contents 清单 + check-pins 全链一致;registry 对照列清单第 5 步 | ✓ |
| Q1 本 phase 直接 registry 对照 | dist.shasum 发布后才存在,技术上不可行 | |
| Q2 0.0.0-stage 维持不动 | PUT E404 史实在册、latest 不受影响;清单附注不阻塞 | ✓ |
| Q2 再试 deprecate 该版本 | 无新事实也拿不到写权限,E404 是 registry 行为 | |
| Q3 PR #20286 维持 OPEN、v2.1 条目更新为清单待用户项 | 人类合并是外部断点;新 PR 变更面仍限单文件 url/name/category/icon 零改动 | ✓ |
| Q3 本 phase 合并/重开 PR | 无远程写权限,与常设裁定相悖 | |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** 字节口径沿用户已裁定 comparator(v2.0 09-02),本 phase 只是把它拆成「发布前可机器化面 + 发布后一步对照」。

---

## 状态句收口

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 PROJECT.md :70 改 1.24.0-1.dsh022 + 已就绪待发布,:73 资产源默认 1.24.0,Current Milestone 增 v2.1 发布挡位句 | 与候选版本串一致,发布后一行翻转 | ✓ |
| Q1 保持 1.23.0-1.dsh022 | 与 package.json/pins 矛盾,状态句继续过时 | |
| Q2 MILESTONES.md 新增 v2.1 段照就绪口径、不写 Shipped | 本地门 n/n + 字节候选证据链 + 三件待用户执行,发布后补 Shipped 行 | ✓ |
| Q2 直接写 Shipped | 发布未发生,与 v2.0 段事实口径不一致 | |
| Q3 README 不加新句、复核零旧字样并保持文面 | 版本与变更节本就声明不追踪具体版本,旧句 v2.0 已收口 | ✓ |
| Q3 README 新增发布状态句 | 违背 README 自己的既定形态,增加维护面 | |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** 四件状态句成对形态:PROJECT/MILESTONES 是本次实际改写面;CHANGELOG 条目已存在、只可能差执行日日期;README 零改动。

---

## 用户发布命令清单

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 通道纪律:显式 --registry https://registry.npmjs.org/ + 显式 HTTPS + gh auth git-credential,origin SSH 不动 | Key Decision 9;tag 由 gh 按 --target 自动创建,零手工 git tag/push | ✓ |
| Q1 简单 npm publish / git push 默认通道 | 默认镜像 npmmirror 只读滞后、SSH 推送随时被环境卡,违反既定纪律 | |
| Q2 发布序列 ①push→②CI 首绿→③publish(OTP)→④传播窗口→⑤字节对照→⑥deprecate→⑦gh release --target→⑧dshmarket PR→⑨状态句翻转+回填 CI 子句 | 沿 v2.0 已验证序(版本同步 → push → CI → publish → 传播窗口 → 同刻三件) | ✓ |
| Q2 先 publish 后 push | 发布树与 CI-green 树断开,字节门失去判据对象 | |
| Q3 里程碑收尾另列:milestone-2.1 注释 tag + web/headless 另行安装 | 沿 v2.0 收尾形态,不在本 phase 判据 | ✓ |
| Q3 收尾并入发布序列 | 把 profile 升级混进发布当刻,风险面无谓扩大 | |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** 清单 10 步逐条写进 CONTEXT `## Specific Ideas`,计划 verbatim 入册;每步注明命令、回退与判据标记行。

---

## Decided autonomously

[auto] [发布面推迟与成档口径] — Q: "本 phase 是否执行 npm publish / deprecate、GitHub Release/tag、dshmarket PR?" → Selected: "一律推后为待用户执行项;自动面只做发布前本地门 + 发布字节候选验证 + 状态句就绪 + 命令清单" (reversible — 委托裁定: 发布字节不可撤销且需用户 OTP/远程写权限,推后选择本身零成本)
[auto] [发布面推迟与成档口径] — Q: "PUB-01/PUB-03 在发布动作推迟下如何判定收口?" → Selected: "在-phase 判据 = 就绪形态(本地门全绿 + 字节候选已证 + 四件就绪 + 清单完备),三件实际执行记待用户项不判红" (reversible — 委托裁定: 机器化通过面与对外动作解耦,撤销=改判定词)
[auto] [发布面推迟与成档口径] — Q: "状态句成档挡位,发布待用户执行口径 vs 上线口径?" → Selected: "已就绪待发布(command 清单)挡位——四件按发布执行日即真的就绪形态成文,发布前不写已发布字样,清单含执行日一行翻转" (product; reversible — 委托裁定: 文面即时真实且发布后零返工)
[auto] [发布面推迟与成档口径] — Q: "CHANGELOG :9 条目日期 2026-12-02 与推迟发布的关系?" → Selected: "维持不改;清单载明发布日若晚于 2026-12-02 则将条目日期改为实际执行日并单行提交,0.0.0-stage 警示行不动" (reversible — 委托裁定: 撤销=改一行日期,沿发布日=执行日纪律)
[auto] [发布前本地门] — Q: "全量测试通过口径?" → Selected: "99 registered / fail 0(本机 90 pass / 9 env skip;无宿主 checkout 86 pass / 13 skip,host-gated 4 条如实 skip 不冒充绿,skip 不是 fail)" (reversible — 委托裁定: 沿 Phase 11 Nyquist 99 registered 口径,改读即可)
[auto] [发布前本地门] — Q: "本地门清单与执行序?" → Selected: "check-pins(--offline) → npm test → build-smoke → row-probe(mkdtemp + --host) → plugin-boot → pack-contents → 测试 profile 实装 → npm run prepack" (reversible — 委托裁定: 与 v2.0 VER-03 序一致,撤销=改排程)
[auto] [发布前本地门] — Q: "判据环境形态?" → Selected: "一次性 mkdtemp('/tmp/dsh-uat-'),真实 ~/.dsh 只读零触碰(Key Decision 10);host 面全在一次性环境或 DSH_INSTALL_DIR 隔离宿主树内" (reversible — 委托裁定: 防 home 级旧源静默满足判据,撤销=换路径)
[auto] [发布前本地门] — Q: "测试 profile 实装判据物?" → Selected: "dsh plugin add file:<发布字节候选 tgz> 到一次性 profile → 72 skills 可见、read_context_budget 现场可用、新 hook write|edit 载荷 live probe('GSD config reloaded' + hookEventName 'PostToolUse'),证据落盘可重跑" (reversible — 委托裁定: 沿 Phase 7 探针与 VER-02 手法,撤销=换采集脚本)
[auto] [发布前本地门] — Q: "CI 七格 first-green 在 push 被推迟下如何处置?" → Selected: "不进本 phase 自动判据;BUILD.md:16 CI 子句「待矩阵实跑回填」注记如实保留,清单把 push → CI 首绿 → 回填列为待用户项,不冒充实跑" (reversible — 委托裁定: 撤销=改注记;push 本身是对外动作)
[auto] [发布字节候选验证] — Q: "字节验证口径(registry 对照需发布后才有 dist.shasum)?" → Selected: "沿 accept-content-comparator 重构:本 phase 验证发布字节候选(tgz 自证完整 + pack-contents 清单 + check-pins 全链一致);registry sha1 == dist.shasum 对照列清单第 5 步" (reversible — 委托裁定: 口径沿用户已裁定,撤销=换比对面)
[auto] [发布字节候选验证] — Q: "0.0.0-stage 未 deprecate(PUT E404 史实)如何处理?" → Selected: "维持现状不动 registry,latest 不受影响;清单附注在册不阻塞发布,packument 治理属后续工程量" (reversible — 委托裁定: 零动作,撤销无成本)
[auto] [发布字节候选验证] — Q: "PR #20286 状态与 v2.1 的 dshmarket 条目?" → Selected: "PR #20286 维持 OPEN 不合并,记外部断点;v2.1 条目更新 = 清单待用户项:改 data/plugins/pfmiles__dsh-gsd.yml 单文件后开新 PR,url/name/category/icon 零改动" (reversible — 委托裁定: 沿 v2.0 单文件先例,撤销=关闭或改 PR)
[auto] [状态句收口] — Q: "PROJECT.md 当前版本行(:70)与资产源行(:73)改法?" → Selected: "当前版本改 dsh-gsd@1.24.0-1.dsh022 + 已就绪待发布;资产源默认 GSD_VERSION 同步 1.24.0;Current Milestone 段增 v2.1 发布挡位句、过时 backlog 句顺带核销" (reversible — 委托裁定: 撤销=改两行文案)
[auto] [状态句收口] — Q: "MILESTONES.md 新增 v2.1 段措辞?" → Selected: "照「已就绪待发布」口径:本地门 n/n + 字节候选证据链 + 发布面三件状态(待用户执行),标题不写 Shipped;发布后再补 Shipped 行" (reversible — 委托裁定: 撤销=改一段)
[auto] [状态句收口] — Q: "README 是否新增发布状态句?" → Selected: "不加——「版本与变更」节已声明 readme 不追踪具体版本(zh :85 / en :204),旧「首发…随后落地」句 v2.0 已收口;复核零旧版本字样残留并保持文面不动" (product; reversible — 委托裁定: 撤销=加一行)
[auto] [用户发布命令清单] — Q: "通道纪律要点?" → Selected: "npm 读写显式 --registry https://registry.npmjs.org/;git push 显式 HTTPS + gh auth git-credential('-c credential.helper=' 形态),origin 保持 SSH 不动;版本 tag 由 gh 按 --target 自动创建,零手工 git tag/push" (reversible — 委托裁定: 沿 Key Decision 9,撤销=改清单文本)
[auto] [用户发布命令清单] — Q: "发布序列(待用户执行)?" → Selected: "①push → ②CI 七格首绿复核 → ③npm publish(需用户 OTP,latest 自动) → ④7 分钟传播窗口后 npm view 可读(一次 404 不红) → ⑤字节对照 → ⑥deprecate dsh-gsd@1.23.0-1.dsh022 → ⑦gh release create --target <发布树> → ⑧dshmarket PR → ⑨CHANGELOG 日期翻转 + 四件翻已发布 + 回填 BUILD.md:16 CI 子句" (reversible — 委托裁定: 沿 v2.0 已验证序,撤销=改清单顺序)
[auto] [用户发布命令清单] — Q: "里程碑收尾动作如何排?" → Selected: "发布序列之外另列:git tag milestone-2.1(注释 tag,沿 v2.0 先例)+ web/headless 升级沿「milestone 稳定后另行安装」惯例,均待用户执行、不在本 phase 判据" (reversible — 委托裁定: 撤销=重排)

---

## Claude's Discretion

未逐条裁定的执行级细节(证据采集脚本落法与 /tmp 证据目录布局、门内编排与重跑策略、状态句确切句式、任务切分与本地提交组织)由计划者/执行 agent 在 PUB-01..03 + ROADMAP SC1–5 约束内自行决定;硬约束:就绪口径、双语成对、docs-consistency 锚点同步、对外动作零执行。

## Deferred Ideas

- web / headless 主 profile 升级 — milestone 收尾动作(另行安装惯例),本 phase 不执行
- CI ①② live 用例设 DSH_UAT_LIVE — 待裁决,本 phase 真实面只在一次性 profile/3091
- 0.0.0-stage 治理(packument 修复)与 1.24.0-2 措辞 — 后续工程量,不阻塞发布
- PR #20286 人类合并、v2.1 dshmarket 新 PR — 外部断点,待用户
- Phase 02 遗留 3 条 code review finding、05-UAT 与 verify-work 产物同名 backlog 条 — 下一里程碑
- CI 七格 first-green 与 BUILD.md:16 CI 子句实测回填 — push 发生的当刻(清单第 ①② 步)
