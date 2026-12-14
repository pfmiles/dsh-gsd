# Phase 15: 发布与收尾 (Release & Close-out) - Context

**Gathered:** 2026-12-14
**Status:** Ready for planning

<domain>
## Phase Boundary

本 phase 交付:`1.25.0-1` 全绿上市——发布前本地门 + 独立 verifier → npm publish + GitHub Release(旧版本不 deprecate、dshmarket 无 PR)→ 状态翻转与归档(CHANGELOG 日期核对、PROJECT/MILESTONES 句翻转、ROADMAP 勾齐、`milestone-2.2` 注解 tag)、playbook 同步收口(VER-04 产物随趟入库)。Phase 13/14 的产物全部在此消费。
</domain>

<decisions>
## Implementation Decisions

### 发布面(里程碑定义阶段用户已锁定 + v2.1 发布先例)
- 发布版本串 `1.25.0-1`(Phase 13 已全链锁步;本 phase 不改任何版本字面) — **Reversibility:** one-way — npm 发布不可撤回。
- npm publish 用显式 `--registry https://registry.npmjs.org/` 口径;OTP 挑战由用户在终端执行(先例:发布与 deprecate 两次 EOTP 由用户完成;本 phase 只有 publish 一次) — **Reversibility:** one-way — 发布动作是外部系统写入。
- 旧版本**不 deprecate**(用户裁定,永续);**dshmarket 无 PR**(版本无关裁定:仅核心能力新增才更新) — **Reversibility:** costless(无动作)。
- GitHub Release:标题 = 纯版本号 `1.25.0-1`;正文双语(中文段在前)+ Added/Changed/Fixed 分类,直接取 CHANGELOG 对应条目;`--target` 全 40 位 sha(发布树 = CI-green 树;phase on 的 2026-12-14 树);tag 由 `gh` 按 `--target` 自动创建,零手工 `git tag`/`push` — **Reversibility:** costly — Release/tag 一旦建立需手工删除。
- `CI_GREEN_SHA` 穿透:发布前确认 CI 在待发布树 sha 上全绿(七格矩阵);若 CI 未跑到该 sha,按 v2.1 先例以本地门 + 发布树纯性守卫代偿并如实记账。

### 本机发布前门(用户已锁定 PUB-01 清单)
- check-pins `--offline` exit 0;publish 树纯性守卫(发布字节 = CI-green 树构建产物,registry-tgz sha1 == dist.shasum);prepack 产物口径;命名机器校验 `1.25.0-1` 合法(parseVersion 双形态新方案面,Phase 14 已落;注意 Phase 14 复核注记 IN-01:validateVersion 对 `1.24.0-x` 新形态会因 matrix.gsd[1] 回归档放行——发布/安装门若接线它需补负向测试并复审语义)。
- 全量测试 99 registered / fail 0;build-smoke 真跑未 skip;skip 面按既有三项前置如实记身份(DSH_UAT_LIVE 未设 / 密钥未设 / zstd/tgz 未设),skip 不是 pass。
- row-probe / plugin-boot / pack-contents / profile 实装(mkdtemp 判据环境,真实 `~/.dsh` 只读)。
- **执行者与判定者分离**:本环境子代理不可嵌套——由 lead 在 executor 之后单独派发独立 verifier 子代理逐条判定(此为编排事实,不是可选项)。

### 状态翻转与归档(用户已锁定 PUB-03)
- CHANGELOG dated 首条目(`## [1.25.0-1] - 2026-12-14`)的发布日期按发布日核对(同天不改,不同天如实改成发布日)。
- PROJECT/MILESTONES 状态句翻「已发布」;ROADMAP 进度表由 phase.complete 引擎勾齐;`milestone-2.2` 注解 tag(与 v2.x 前例一致)。
- `docs/GSD-UPGRADE-PLAYBOOK.md` 收口 VER-04 产物随趟入库(Phase 14 已更新过则本 phase 只核对)。

### Decided autonomously
- [plan 切分] Q: "三需求切几个 plan?" → Selected: "15-01(PUB-01 本地门+证据)/ 15-02(PUB-02 发布面,含一处用户断点 OTP)/ 15-03(PUB-03 状态翻转+归档)依赖序" — 纯编排,调整无代价。
- [证据目录] Q: "发布证据放哪?" → Selected: "/tmp/gsd15-evidence/(v2.1 惯例),仓库零残留" — 临时文件可重跑。
- [BUILD.md:16 承接] Q: ":16 本地 pass/skip 子句与现测 92/0/7 不符,谁转?" → Selected: "15-01 用发布门实测回填旋转(预测→实测→回填先例),旋转面只限本地子句数字与日期;"(若实测与 92/0/7 不同以实测为准,CI 子句按算术口径同时核对) — 文档旋转,可回滚。

### Claude's Discretion
- 发布清单模板(docs/)的填充组织、各门执行顺序由实现者裁量,但必须满足 ROADMAP Phase 15 成功判据 1–3;任何机器无法完成的步骤(npm OTP、gh 鉴权交互)如实停下交用户,不得绕过。
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `.planning/milestones/v2.1-phases/12-release-uat/`(归档)是本 phase 的发布流程前身样本。
- 本机发布执行清单曾以 /Users/yue.weny/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md 形式存在(移出仓库);其第 ③-⑩ 步口径(publish OTP → Release --target → 状态翻转 → tag → web/headless 升级)沿用。
- `docs/` 发布清单模板(VER-03 已换新方案口径)与 BUILD.md §⑨ 是填充对象。
- gh CLI 已恢复可用(account pfmiles,keyring);npm 已可用。

### Established Patterns
- 发布树纯性:v2.1 判例「发布字节 = CI-green 树构建产物(registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0)」。
- 推送纪律:显式 HTTPS + `gh auth git-credential` + HTTP/1.1 + 抖动重试(本会话已实证);GitHub 侧抖动是已知环境面。
- 状态句翻转走 gsd 工作流(transition/complete)而非手改。

### Integration Points
- package.json / CHANGELOG / tags / Releases / npm registry / PROJECT / MILESTONES / BUILD.md:16 / playbook §2-§4。
</code_context>

<specifics>
## Specific Ideas

- 发布日的 CHANGELOG 首条目由 Phase 13 已写(2026-12-14);若实际发布晚于 14 日,15-03 把日期如实旋到发布日。
- Phase 14 将产出 VER-01..04 全部;15-01 的 check-pins/命名校验必须跑在 Phase 14 终态之上。
- CI 实况:七格矩阵第一次 full run 在本 milestone 首次 push 之后才会发生——15-02 前需有该次 run 或如实按代偿口径记账(以发布日实况为准)。
</specifics>

<deferred>
## Deferred Ideas

- web/headless 主 profile 升级:转交项(milestone 稳定后另行安装,v1.0 惯例)。
- dshmarket 条目与旧版本 deprecate:不做(用户裁定)。
- CI `DSH_UAT_LIVE` secret:维持未设,①② live 用例恒 skip(登记不阻塞)。
- 0.0.0-stage 历史版本残留于 registry:记录延续,无动作。
</deferred>
