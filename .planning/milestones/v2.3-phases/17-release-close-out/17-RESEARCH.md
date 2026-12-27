# Phase 17 — Research（发布与收尾 · round N=14）

**Gathered:** 2026-12-27（planner 子代理，planning 波）
**Purpose:** 轻量研究件——发布面先例提炼 + 本 round 差异（token 渠道 / home 六庭 / CI 现状）。判据全文以 `docs/GSD-AUTO-UPGRADE-GUIDE.md` §6/§7/§8/§11 与 `docs/GSD-UPGRADE-PLAYBOOK.md` §2 为准；冲突时 PLAYBOOK 恒优先。
**先例**:`.planning/milestones/v2.2-phases/15-release-close-out/15-RESEARCH.md`（F-1..F-7 灯语先例）+ 15-0{1,2,3}-PLAN。

## F-1 发布版本串与不变式（§4/PLAYBOOK §2）
- 目标 `1.26.0-1`（`<gsd-ver>-<rev>` 新文法；rev 归 1；本轮不改文法）。Phase 16 已全链锁步（pins/package/CHANGELOG/compat/tests），17 零版本字面写动作（CHANGELOG 日期旋除外）。
- `engines.dsh` 恒 `"*"`（现场实测）；`parseVersion` 文法层 / `validateVersion` 策略层（LEGACY_RELEASES）分层现状 = 本轮工具；发布门/安装门不接线 validateVersion（IN-01 恒裁决）。
- 规划现场基线（已跑）：naming-check: PASS（parseVersion 1.26.0-1 双形态 + validateVersion 策略层两断言）、check-pins --offline exit 0 + `pins: all consistent (line dsh022)`。

## F-2 发布前门 ①-⑧（§6）
- 门序串行、每步 stdout tee 证据册（/tmp/gsdupg-evidence/ 17-01- 前缀）、pass/skip 实数如实录档、index.sha 自索引。⑦⑧ 机械反转（候选唯一字节源 = ⑧ 单次 prepack → ⑦ profile 六庭消费候选）。
- ② 全量基线 = Phase 16 三方同值 **102/93/0/9**（16-03-npmtest.stdout / 16-review-r0-npmtest.stdout / 16-verify-npmtest.stdout）。skip 身份三档：宿主包缺席（plugin-boot ①③）=2 / DSH_UAT_LIVE 未设（uat hook ①②）=2 / live 三前置（uat ③④⑤⑥⑦）=5。
- ③ build-smoke 2/2/0 skip；④ row-probe 隔离宿主 `@deepseek-ai/dsh@0.2.2-rc.5`（matrix 参考档；本机全局宿主已是 0.3.0-rc.4——不属于本轮矩阵实测面，仅环境注记）；⑤ plugin-boot+bridge-gate fail 0（基线同环境 = DSH_INSTALL_DIR 未设）；⑥ pack-contents 4/4/0。
- 候选自证：candidate.shas 两行（40/128 hex）+ entries/top-level 实测零死锚 + dry-run interlock（`--json --ignore-scripts` files[] vs 真实 tar 清单 cmp 恒等）。
- profile 六庭：dump 两 row 各恰 1 / installed 1.26.0-1 / skills 73 / VERSION 1.26.0 + runtime-identity 双锚 / context-budget-tool OUTPUT_SCHEMA 六键 + register 函数 / hook live probe 三信封。判据环境 mkdtemp、真实 ~/.dsh 指纹盘比对。
- BUILD.md:16 回填（F-16-01）：本地 93 pass / 9 skip（2026-12-27 全量实测）+ CI 算术 95/7（P=93+2 宿主翻 pass、K=9−2）；`预期 102` 活体令牌 + 形态三锁（预期 N 恰 1 / N:N 恰 1 同值）。

## F-3 三门禁改面（现场核实）
- 本 round **无 CI 修复片**：run-gates.sh `GATE_C_EXPECT_SKILLS` 恰 3 处（未设默认 73）、compat env 表达式恒等形态 `matrix.gsd == '1.25.0' && '73' || '73'`（:97，键仍排在 run 之后）——全部零触碰。
- BUILD.md：152 候选基线「预期 N 恰 1、N:N 自对恰 1」；`1.25.0-1` 恰 1（回滚面）。
- tests/ 零新注册（102 恒等）；check-pins.mjs 零 diff。

## F-4 CI 七格绿灯与 CI_GREEN_SHA 硬闸（§7.1）
- 规划现场：run **52070775746** @ headSha `6a334d7d6de4d8b60a96409607e8ca3b1014740a`（= phase 16 完成提交，已 push）status completed / conclusion success，**七格 jobs 全 success**（6×1.26.0 + 1× (0.2.2-rc.5, 1.25.0, install-ok) 回归档）。
- 执行期判真 = `gh run list`/`gh run view` 现场读回（Planning 基线只作线索）；17-01 波界推送 BUILD.md+planning 文档后会有新 run——硬闸双形态：绿 run headSha == HEAD，或绿 sha 为 HEAD 祖先且 `CI_GREEN_SHA..HEAD` 差集全在豁免面 `^(BUILD\.md|\.planning/)`。未绿停驻 CHECKPOINT（executor 无授权面）。
- readback 口径：`gh run list --workflow compat-matrix --branch main --limit 10 --json databaseId,headSha,status,conclusion,createdAt` + `gh run view <id> --json jobs`。

## F-5 npm 凭据通道（本 round 关键差异）
- 现场核实：执行机 `~/.npmrc`（0600）载 `//registry.npmjs.org/:_authToken=<Automation token>`；`~/.bashrc` 另导出 `NPMJS_TOKEN`（另一注入通道）。`npm whoami --registry https://registry.npmjs.org/` **已回 `pf_miles1`**（规划现场实测）。
- 纪律（§1 无头机认证 + §7.4）：publish 前每次 `source ~/.bashrc`（一次性）→ whoami 证明 →publish；**E401/E403 或身份异常 → 停驻 NON-AUTO:HANDOFF 分支**（写 17-PREPUBLISH-HANDOFF.md：发布命令字面/发布后验证清单/三腿口径；零自动重试密码、零 token 入册；恢复判据 = 用户回执）。token 值永不入仓库文件/日志/plan。
- canonical 纪律：本机 npm 默认 registry = `https://registry.antgroup-inc.cn`（私有镜像）——一切主站读/写显式 `--registry https://registry.npmjs.org/`；镜像永不作为事实源/发布目的地。
- publishConfig 现场核实：`{"registry":"https://registry.npmjs.org/","tag":"latest"}`；prepack = `node build.mjs && node --test --test-concurrency=1 tests/*.test.mjs`（dry-run 即 carry gates 行 + `ℹ fail 0`）。

## F-6 发布后验证与三腿（§7.5/7.6）
- 传播窗 7 分钟（60s 间隔、一次 404 不判红、超窗停报）；回读 `npm view dsh-gsd@1.26.0-1 dist dist-tags.latest versions`。
- 三腿：腿1 = registry-tgz sha1 == dist.shasum；腿2 = CI_GREEN_SHA worktree 检出重打包 vs registry tgz 双解包哨兵归一化 diff 0；腿3 = entries/top-level == 17-01 candidate-stats 实测 + dry-run interlock PASS + fileCount 对账（零死锚）。逐字节比对对构建 nonce 按构造不可达，不作判据。

## F-7 GitHub Release 与零动作面（§7.7/7.8 + PLAYBOOK §2）
- `gh release create 1.26.0-1 --target <CI_GREEN_SHA 全 40 位> --title 1.26.0-1`（title 纯版本号；tag 由 gh 自建零手工）；notes 双语中文在前 + English 镜像，Added/Changed/Fixed 分类不设空段——CHANGELOG `## [1.26.0-1] - 2026-12-27` 现仅有 `### Changed` 四条 bullet。
- 回读 = `gh api repos/pfmiles/dsh-gsd/releases/tags/1.26.0-1 --jq '{tag_name,isDraft,isPrerelease,target_commitish,name}'` 四字段。
- 恒不做：deprecate（用户裁定）、dshmarket PR（版本无关）。gh 通道现场核实：pfmiles、scopes 含 repo+workflow。

## F-8 收尾与 §11 exit criteria（§8/§11）
- CHANGELOG 日期核对（2026-12-27 已写；发布日 != 当日则单行旋）；### Fixed 按红灯修复实况（本 round 预期无）。
- PROJECT/MILESTONES 翻「已发布」（ROADMAP 勾齐归引擎只核）；milestone-2.3 注解 tag 口径（§8.3：`git tag -a` + HTTPS+gh credential push；远端复核 gh api）；audit→complete→cleanup 链（§8.4）触发器 = root/后续子代理。
- §11 七项：npm latest==1.26.0-1 + sha1 + 三腿 / Release 非 draft + targetCommitish==CI_GREEN_SHA / 远端 tag（1.26.0-1 + milestone-2.3）/ 全量 102/93/0/9 / audit passed + 归档 / origin/main==HEAD + 干净树 / 无 deprecate 无 dshmarket PR。

## 本 round 差异摘要（vs v2.2 15-phase）
1. **无 CI 修复片**（15-01 有 gate C env 注入三文件片）：CI 已在 phase 16 完成提交上七格全绿。
2. **publish 自动路径**（15-02 为 OTP 用户断点）：执行机 Automation token 在册 → autonomous=true，E401/E403 → HANDOFF 停驻分支双写进计划。
3. **BUILD.md:16 回填 = 实测定值**（15-01 为预测→实测→回填）：102/93/0/9 三方基线已坐实，17-01 只需本地/CI 子句数与日期旋转。
4. **主机宿主漂移**：全局宿主已 0.3.0-rc.4（matrix 轴未变）；row-probe 隔离树仍锚 0.2.2-rc.5。
5. **本机无仓库外 RELEASE 清单目录**（15-03 有 /Users/wenyue/… 模板）：不设仓库外清单件，口径由 17-02 notes 与 Release 本体承载（CONTEXT Deferred 注记）。
