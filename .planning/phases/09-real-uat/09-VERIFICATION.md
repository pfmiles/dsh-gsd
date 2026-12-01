---
phase: 09-real-uat
verified: 2026-12-01T07:29:09Z
status: passed
score: 26/26 must-haves verified
covered_files: [".github/workflows/compat-matrix.yml", ".planning/phases/09-real-uat/09-01-PLAN.md", ".planning/phases/09-real-uat/09-01-SUMMARY.md", ".planning/phases/09-real-uat/09-02-PLAN.md", ".planning/phases/09-real-uat/09-02-SUMMARY.md", ".planning/phases/09-real-uat/09-03-PLAN.md", ".planning/phases/09-real-uat/09-03-SUMMARY.md", ".planning/phases/09-real-uat/09-04-PLAN.md", ".planning/phases/09-real-uat/09-04-SUMMARY.md", ".planning/phases/09-real-uat/09-SUMMARY.md", "BUILD.md", "CHANGELOG.md", "README.md", "build/lib/compat-probe.mjs", "build/lib/row-probe.mjs", "tests/bridge-gate.test.mjs"]
covered_digest: "v4:sha256:74f7e308b60699a648a38da6a31f235a7ba1955a565e60b95727fe970f064f42"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 9: 真实验证与发布 Verification Report

**Phase Goal:** 在 3091 验证实例上做真实会话 UAT 并出 `1.23.0-1.dsh022` 发布候选（rev 按 `(gsd-ver, 行)` 计数——BUILD.md § 版本方案 ⑤；1.23.0 首发即 rev 1）。
**Verified:** 2026-12-01T07:29:09Z
**Status:** passed
**Re-verification:** No — initial verification（前一版 `09-VERIFICATION.md` 为 executor 起草的 per-task 骨架，无 canonical status/score/fingerprint 且无 `gaps:`；依 Step 0 判定按 initial mode 重新规范生成本报告，其 Per-Task Map 8/8 逐项复核后并入本报告「Requirements Coverage」与「Probe Execution」节）。

## Goal Achievement

### Observable Truths

| #    | Truth | Status | Evidence |
| ---- | ----- | ------ | -------- |
| R1   | SC1（VER-02）：3091 真实会话调用读数与宿主同源（同 session / 同 contextWindow），灌大内容跨过 50% 后 skill 在下一检查点给腾挪 advisory | ✓ VERIFIED | 行为证据落在盘上：真实会话记录 `session-b04b06ae-…`（= `/tmp/gsd09-evidence/session-latest.jsonl`，5.3MB / 571 事件，cwd `/private/tmp`，createdAt 2026-12-01T13:37:43+08:00 在 UAT 窗口内）；verifier 亲测 grep：`"name":"read_context_budget"`=15、level prose（本体编码）9 行、锚串「由用户开新会话继续」=55、`"kind":"error"`=0（turn/end kind=completed）；终证行 `context: 54.4% used (570.8k/1M tokens, level notice…)` → `54.8% used (574.2k/1M tokens, level notice…)`；`"contextWindow":1048576` == 工具/探针读数；`/tmp/gsd09-evidence/uat-verdict.txt` 首行 `UAT verdict: PASS` |
| R2   | SC2（VER-03）：回归门全绿——测试、回归矩阵全格（以 Phase 8.1 `pins.matrix` 为准）、72 skills、hooks 两行、`row-probe`、`check-pins` | ✓ VERIFIED | `local-regression.txt` 四标记行在场（`gates: all passed (A/B/C)`、`(72 total)`、`ℹ tests 77 / pass 68 / fail 0 / skipped 9`、`pins: all consistent (line dsh022)`）；post-merge 复跑存档 `regression-gate.txt`/`postmerge-test-w4.txt` 同值 77/68/0/9；CI 七格 `first-green.txt`：run 46504710895 `conclusion: success` 且 7 job 全 success（headSha 1da0b6a，createdAt 2026-11-30T20:18:38Z 晚于 push；红前驱 46500263330 在列不擦除）；`mkdtemp-evidence.txt` `install-ok` + `row-probe: all 2 rows load under dsh 0.2.2-rc.5` |
| R3   | SC3：版本、CHANGELOG、README、pins 同步到发布候选并提交 | ✓ VERIFIED | CHANGELOG 首条目 `## [1.23.0-1.dsh022] - 2026-12-01`（执行当日，≠2026-11-27）+「已随 `1.23.0-1.dsh022` 发布同刻执行」叙事 + `[Unreleased]` 头零 bullet；README zh:93 / en:209 双语 v2.0「已发布」状态句；`package.json.version` == `pins.json.version` == `1.23.0-1.dsh022`（node 亲读）；release-candidate 提交在 HEAD 祖先链（91f8bab 等） |
| R4   | Goal：`1.23.0-1.dsh022` 发布候选落定（rev 1 首发；npm latest + GitHub Release + deprecate 同刻） | ✓ VERIFIED | 现场只读复核（本次验证现查）：`npm view dsh-gsd dist-tags` → `latest: "1.23.0-1.dsh022"`；`dsh-gsd@1.23.0-1.dsh022` shasum `daa515f8…` 可读；`1.20.1-1.dsh022 deprecated = "superseded by dsh-gsd@1.23.0-1.dsh022"`；`gh release view` 现查 `tagName 1.23.0-1.dsh022 / targetCommitish 07f522a… / isPrerelease:false / isDraft:false`；rev 计数 CHANGELOG「换 gsd-ver 时 rev 归 1」 |
| 01-T1 | CHANGELOG dated 首条目（六类小节闭集、版本等值、[Unreleased] 零 bullet）+ D-05 现实叙事 | ✓ VERIFIED | 直读 CHANGELOG :7-34；docs-consistency ⑧ 判绿（09-01-SUMMARY 记录 43/43 fail 0，后续全量 77/68/0/9 复核） |
| 01-T2 | README zh:93 / en:209 双语状态句；③⑤⑨⑫⑰⑳ 锚全绿；:56-71/徽章区/对照表零改动 | ✓ VERIFIED | 直读两行状态句（v2.0 已发布叙事、对照表 `1.23.0-1.dsh022` 先导）；docs-consistency 全套在 recorded suites 中 fail 0 |
| 01-T3 | ROADMAP :64 == :170「回归矩阵全格」口径；全仓「4 格矩阵」零残留 | ✓ VERIFIED | 直读 :64/:170 逐字一致；`grep '4 格矩阵' .planning/ROADMAP.md` 零命中 |
| 01-T4 | 本地回归：`gates: all passed (A/B/C)` + `(72 total)`；全量 77 注册 fail 0；68/9 与 BUILD.md:16 一致 | ✓ VERIFIED | `local-regression.txt` 四标记行 + BUILD.md:16「预期 77 … 本地 68 pass / 9 skip」直读一致 |
| 01-T5 | `pins: all consistent (line dsh022)`；mkdtemp 环境 install-ok + row-probe 两行 load 同本包同版本 | ✓ VERIFIED | `local-regression.txt` pins 行；`mkdtemp-evidence.txt` install-ok ×2 + 隔离宿主树 `all 2 rows load`（profile-only 首跑 finding 如实留档并已由 CI 同形补跑收口，09-01 deviation #1） |
| 01-T6 | 发布字节预证：`pub-tgz.shas` 双 hash 存档 + tgz 移入 /tmp + 仓内零 tgz | ✓ VERIFIED | `/tmp/gsd09-evidence/pub-tgz.shas`（sha1+sha512 两行）与 `pub-1.23.0-1.dsh022.tgz` 在场；`ls *.tgz` 与 `git status` 均零 tgz 残留（注意：此快照已被 09-02 deviation #5 + content-comparator 裁定取代，见下「证据链修正」） |
| 02-T1 | GHA 本次 push 后新矩阵 run 7 job 全 success（旧 run 不计；红前驱不擦除） | ✓ VERIFIED | `first-green.txt` JSON 亲读：run 46504710895 headSha 1da0b6a、jobs 长 7 全 success、`first-green-verdict: PASS`；run-list 含红前驱 46500263330 与历史 6 次旧矩阵 |
| 02-T2 | 人类 npm login 后 `whoami` 无 E401（OTP/2FA 零入仓零入 transcript） | ✓ VERIFIED | `/tmp/gsd09-evidence/whoami-verified.txt` 单行 `pf_miles1`；publish-evidence.txt 记 EOTP 人类闸（publish-attempt MARK + 回执）；证据面零凭据字面 |
| 02-T3 | publish 回执 `dist-tags.latest = 1.23.0-1.dsh022`；version/shasum/tarball 可读 | ✓ VERIFIED | 现场只读复核（本次现查）latest/shasum/version/tarball 全中；publish-evidence.txt post-publish 段同值 |
| 02-T4 | `1.20.1-1.dsh022` deprecated 消息含 `1.23.0-1.dsh022`（同刻序） | ✓ VERIFIED | 现场只读复核 `deprecated = "superseded by dsh-gsd@1.23.0-1.dsh022"`；deprecate-evidence.txt `deprecate-verify: PASS` |
| 02-T5 | BUILD.md:16 CI 子句实测 70 pass / 7 skip（去「预测型」、袋 77 守恒）+ :200 新 run id/日期 + 史实句保留 | ✓ VERIFIED | 直读 BUILD.md :16（70/7 实测 + `预期 77` + run 46504710895）与 :200（历史 6 次 + 七格首绿 + 红前驱 46500263330 不抹） |
| 03-T1 | 发布字节五级核证：registry dist.shasum==本地 sha1（修正锚）、runtime-identity 1.23.0、marker ×3、row-probe 两行、lstart 晚于 add | ✓ VERIFIED | `registry-byte-check.txt`：registry-tgz sha1 == dist.shasum == `daa515f8…` ∧ 985/985 rawDiff=0（content-comparator 修正锚）；`install-verify.txt`：identity `@opengsd/gsd-core@1.23.0`、marker 3/3、两行 load（隔离树）、LISTEN lstart 12:48:40 > add 结束 12:27:49；D-9E mtime 失败如实记录并由更强字节证据承接 |
| 03-T2 | CTX9 DIFF 全零（背靠背同源） | ✓ VERIFIED | verifier 现场程序化复算：`probe-session-b04b06ae-*.jsonl` `^CTX9 DIFF ` 23 样本、五字段差分非零数 = 0（observed levels ok→notice）；`CTX9 ERROR` = 0 |
| 03-T3 | 三合取：name 在场 ∧ level(≥notice) 在场 ∧ 锚串在场 ∧ 无 kind:error | ✓ VERIFIED | session-latest.jsonl 亲测：15 / 9（本体 prose 编码=level notice·critical，D-9F 如实留档；JSON 引号形态 0 属编码偏差非伪造）/ 55 / 0 |
| 03-T4 | 百分比口径终证：usedPct ≥ 50 ∧ level ≥ notice；request/context == 工具 contextWindow；不写死 200k/100k | ✓ VERIFIED | 54.4→54.8（≥50）∧ notice，contextWindow 1048576 == request/context 实测；`grep '200k|100k' 09-03-SUMMARY/09-SUMMARY` 在允许自述句外零命中 |
| 03-T5 | deferred ①②③ 收口 | ✓ VERIFIED | ①=三合取本身；② `CTX9 RECOMPUTE`（instance.log）pctAtDerived `0.4199981689453125` ≈42% 与 README zh:68 锚（42%/65536/只作参考）同数量级；③ 会话记录 gsd-health 12 处 + `Context utilization: 57% (healthy)` 三子项可读（uat-verdict 抽样 55% 为更早时点读数，单调增一致，D-05 时序语义） |
| 03-T6 | D-08：web/headless 零动作；GUI 读数仅旁证 | ✓ VERIFIED | 会话 cwd `/private/tmp`；session 内 npm/gh 写操作 0 行；`gui-corroboration.txt` 标注「旁证」；git status 仅三处用户 dirty 项（07-CONTEXT.md/.deja/08.1 .gitkeep，未触碰） |
| 04-T1 | GitHub Release 四字段：tagName、targetCommitish==PUBLISHED_SHA、isPrerelease=false、isDraft=false | ✓ VERIFIED | 现场只读复核（本次现查）四字段全中：`07f522aefe1b4faef83377952a70bcbe0d5ac94e`；release-evidence.txt 同值 |
| 04-T2 | dshmarket PR 打开且 changedFiles==1、唯一 `data/plugins/pfmiles__dsh-gsd.yml` | ✓ VERIFIED | 现场只读复核（本次现查）：`{"changedFiles":1,"state":"OPEN",…PR 20286}`；`gh api pulls/20286/files` 唯一 yml；diff 两行 +2/−2（09-04-SUMMARY + evidence） |
| 04-T3 | 09-SUMMARY/09-VERIFICATION/09-SECURITY 定稿（VER-02 satisfied / VER-03 passed + 五威胁表 + T-09-SC） | ✓ VERIFIED | 三件直读：09-SUMMARY 判词与 D-01..D-08 闭合表；09-SECURITY 五威胁 ①-⑤ 全 closed + T-09-SC + threats_open 0 |
| 04-T4 | REQUIREMENTS VER-02/03 [x] + Traceability Complete；ROADMAP SC1-3 [x] + 4/4 plans complete | ✓ VERIFIED | 直读 REQUIREMENTS :29-31/:65-66 与 ROADMAP :63-65/:173（`**Plans**: 4/4 plans complete`、Wave 1-4 全勾） |
| 04-T5 | D-08 转交登记：web/headless 零升级、3091 保留验证实例、CI DSH_UAT_LIVE 与 review open advisory 只记录不改 | ✓ VERIFIED | 09-SUMMARY「D-08 转交登记」+「只记录不改项」节直读 |

**Score:** 26/26 truths verified（0 present, behavior-unverified）

### 证据链修正与已裁定取代（采纳于判据，不构成缺口）

- **accept-content-comparator（人类裁定，09-02 deviation #5）**：tar 级逐字节 gate 按构造 FAIL（每构建随机 heredoc 哨兵 `GSD_[A-Z_]*_END_<32hex>` nonce 落入 60/985 文件）。发布字节完整性改由 content-level 三路承担：`registry-tgz sha1 == dist.shasum（daa515f8d25b5c5ec12316d767c20a2eba666471）` ∧ 哨兵归一化 diff 0 ∧ 985/985 文件表同构。09-01 存档 `pub-tgz.shas`（66398c94…）为发布前快照，已被取代（registry-byte-check.txt supersession note + 09-02-SUMMARY deviation #5）；本报告 R1/02-T3/03-T1 判据即用修正锚。
- **D-9A..D-9H 偏差台账（09-03-SUMMARY）**：全部为取证路径/编码层的如实复验修正（字节锚修订、pnpm-12 坏 packument 裸名安装、profile web 面缺失、patch 旗序、pnpm CAS mtime 不稳、level 本体编码、session 目录定位、README en 行号漂移），无一触碰判据实质，每项判材位置随行留档。verifier 复核未发现被平滑或掺假迹象。
- **09-01 deviation #1（mkdtemp gate）**：profile-only `file:` 安装的 row-probe 缺桥宿主 peer（bridge 真装入必红），以 compat-matrix.yml 同形隔离宿主树补跑取得 `all 2 rows load` 零 finding；首跑 finding 行如实保留未删。同一形态在 09-03 install-verify 中再现（profile-only 1 finding → 隔离树两行 load），判据目标（两行 hooks 在 dsh 0.2.2-rc.5 真装入）在正确拓扑下成立。

### Required Artifacts

（`gsd_run query verify.artifacts`/`verify.key-links` 对四份 plan 均返回 `total:0`——plan 的 must_haves 为字符串形态声明，动词无映射输出（exit 1 = 无条目可判，非 66/69）；故三级核验按手工完成，每件 artifact 存在/实质/接线均已在 Truths 表逐行举证，汇总如下。）

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `CHANGELOG.md` | dated 首条目 + 折叠四 bullet + 发布叙事 | ✓ VERIFIED | 直读 :9-31；docs-consistency ⑧ 判绿（recorded） |
| `README.md` | zh:93/en:209 状态句双语 | ✓ VERIFIED | 直读两行；锚网全绿（recorded suite） |
| `.planning/ROADMAP.md` | :64 七格口径 + SC1-3 勾选 + 4/4 | ✓ VERIFIED | 直读 :63-65/:173 |
| `BUILD.md` | :16 实测回填 + :200 首绿回填 | ✓ VERIFIED | 直读 :16/:200 |
| `.github/workflows/compat-matrix.yml` 等 CI 修复面（compat-probe/row-probe/bridge-gate.test） | 两级 boot 候选 + pnpm 共装 + WR-01..04 修复 | ✓ VERIFIED | 直读代码：row-probe.mjs:193-194 host-version guard、:130/:135/:142 嵌套候选、tests/bridge-gate.test.mjs:45 existsSync；review disposition c091e73 登记 |
| 四份 `*-SUMMARY.md` + `09-SUMMARY/09-SECURITY` | 判据/判词/威胁表 | ✓ VERIFIED | 全读 |
| runtime evidence（`/tmp/gsd09-evidence/`：uat-verdict/session-latest/probe-*/first-green/publish/deprecate/registry-byte-check/install-verify/local-regression/mkdtemp/3way-forensics/release/dshmarket-pr/gui-corroboration） | 标记行证据 | ✓ VERIFIED | 逐件直读/程序化复核（见上表） |
| npm registry 外部物（latest + deprecate） | `1.23.0-1.dsh022` latest、旧版 deprecated | ✓ VERIFIED | 现场只读复核（本次现查） |
| GitHub Release + dshmarket PR #20286 | 四字段 / changedFiles=1 OPEN 单文件 | ✓ VERIFIED | 现场只读复核（本次现查） |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| CHANGELOG dated 条目 | docs-consistency ⑧ | first-entry regex + pkg.version 等值 + 六类小节闭集 | ✓ WIRED | 条目形态合规 + suite fail 0（recorded） |
| README 状态句 | ③⑤⑨⑫⑰⑳ 锚网 + pins.json | docs-consistency 锚 + check-pins | ✓ WIRED | `pins: all consistent (line dsh022)` + suite fail 0 |
| 本地回归字节 | registry 发布字节 | registry-tgz sha1 == dist.shasum ∧ 985/985 rawDiff 0（修正锚） | ✓ WIRED | registry-byte-check.txt + 本次现查 shasum 一致 |
| push 树 | GHA 新矩阵 run | headSha == 已推 SHA ∧ createdAt 晚于 push | ✓ WIRED | first-green.txt：46504710895/headSha 1da0b6a；push-evidence head-pushed PASS |
| publish 前 gates | publish 回执 | prepublish-assert 四行 PASS → post-publish latest | ✓ WIRED | publish-evidence.txt 全文 |
| PUBLISHED_SHA（07f522a） | npm 所发树 & Release 目标 | 同树三方一致 | ✓ WIRED | Release targetCommitish == 07f522a（现查）；push-evidence remote main == 07f522a |
| session 记录 | 三合取/CTX9/百分比判据 | 行级 grep + 程序化 DIFF 解析 | ✓ WIRED | 本次 verifier 复核全中 |

### Data-Flow Trace（证据链 Level 4）

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| 3091 工具读数 | `usedPct / pressureTokens / contextWindow / level` | 宿主 `ctx.tokenMeter.contextPressure` + 会话投影（背靠背探针同源核对） | ✓（54.4/54.8/1048576/notice 实值） | ✓ FLOWING |
| registry 发布字节 | `dist.shasum` | npm registry 真发回执 | ✓（daa515f8… 现查一致） | ✓ FLOWING |
| CI 七格 | run.conclusion / jobs[] | GHA compat-matrix 新矩阵 run | ✓（46504710895 7/7） | ✓ FLOWING |
| BUILD.md :16 计数字面 | 70 pass / 7 skip | GHA 全量步 stdout 实测回填 | ✓（非预测值，run id 在行内） | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | 证据来源（recorded output，未重跑实机） | Result | Status |
| -------- | ---------------------------------------- | ------ | ------ |
| 全量套件 77 注册 fail 0 | `regression-gate.txt` / `postmerge-test-w4.txt`（orchestrator post-merge 存档）：`ℹ tests 77 / ℹ pass 68 / ℹ fail 0 / ℹ skipped 9` | 标记行在场且与 BUILD.md:16 一致 | ✓ PASS |
| prepack gates + 72 skills | `postmerge-build-w4.txt`：`gates: all passed (A/B/C)` + `injected notes into 72 skills (72 total)` | 双标记行在场 | ✓ PASS |
| CI 七格 first-green | `first-green.txt` JSON：run 46504710895 conclusion success + 7 job success + `first-green-verdict: PASS` | JSON 亲读全中 | ✓ PASS |
| UAT 三合取（真实会话） | `session-latest.jsonl` verifier 亲测 grep：15 / 9 / 55 / 0 | 四值全达标（level 按本体编码，D-9F） | ✓ PASS |
| CTX9 背靠背全零 | `probe-session-b04b06ae-*.jsonl` verifier 程序化：23 样本差异字段非零数 0 | 全零 | ✓ PASS |
| 百分比跨界终证 | session 记录 `context: 54.4%/54.8% … level notice` + contextWindow 1048576 == request/context | 跨界且同源 | ✓ PASS |
| registry 三值（现场现查） | `npm view` latest/deprecated/shasum（本次验证时点） | `1.23.0-1.dsh022` / superseded 消息 / `daa515f8…` | ✓ PASS |
| Release/PR 四字段与形态（现场现查） | `gh release view` + `gh pr view` + `gh api pulls/20286/files` | 字段全中、唯一 yml | ✓ PASS |

### Probe Execution

（本 phase 的探针 = compat-probe/row-probe 双探针与 3091 同 boot 探针；按「不重跑 3091 实例、优先 recorded outputs」纪律引用存档输出，行级标记在场。）

| Probe | 存档输出 | Result | Status |
| ----- | -------- | ------ | ------ |
| `mkdtemp` 一次性环境 compat-probe（`--dsh 0.2.2-rc.5 --expect install-ok`） | `mkdtemp-evidence.txt`：`compat-probe: install-ok confirmed (dsh 0.2.2-rc.5 satisfies engines.dsh *)` ×2 | 标记行在场 | PASS |
| 隔离宿主树 row-probe 两行真装入 | `mkdtemp-evidence.txt`：`row-probe: all 2 rows load under dsh 0.2.2-rc.5 (host …)` | 零 finding | PASS |
| 3091 同 boot 探针 | `/tmp/gsd09-instance.log`：`CTX9 APPLY / CTX9 RECOMPUTE(pctAtDerived 0.419998…) / CTX9 BOOT / CTX9 SERVICES {tokenMeter:true}` | BOOT smoke 与 42% 复核步在场 | PASS |
| CTX9 DIFF 落盘探针 | `probe-session-b04b06ae-*.jsonl`：23 × `CTX9 DIFF ` 全零 + `CTX9 ERROR` 0 | verifier 程序化复算 | PASS |

### Requirements Coverage

| Requirement | 声明 plan | Description | Status | Evidence |
| ----------- | --------- | ----------- | ------ | -------- |
| VER-02 | 09-03（09-04 共声明收口） | 3091 真实会话 UAT：读数与宿主同源（同 session/同 contextWindow），跨 50% 后 skill 下一检查点腾挪 advisory | ✓ SATISFIED | 09-03：三合取 + CTX9 23 样本全零 + 百分比终证（54.4→54.8 ≥ 50 ∧ notice ∧ contextWindow 1048576 同源）+ deferred ①②③；`UAT verdict: PASS` |
| VER-03 | 09-01、09-02（09-04 共声明收口） | 回归门不破：52+ 测试全绿、回归矩阵全格、72 skills、hooks 两行、row-probe、check-pins | ✓ SATISFIED | 09-01：gates A/B/C + (72 total) + 77 注册 fail 0 + pins + mkdtemp 双探针；09-02：CI 七格 7/7 first-green（run 46504710895） |

- REQUIREMENTS.md :29-31 checkbox `[x]`、:65-66 Traceability `Complete`、footer 2026-12-01 —— 直读一致，反映真实判定（非假绿）。
- **Orphaned IDs：无**。REQUIREMENTS.md 映射 Phase 9 的 ID 集合 {VER-02, VER-03} 与四份 plan 声明的 requirements 并集完全一致。

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| CHANGELOG/README/BUILD.md、compat-matrix.yml、compat-probe.mjs、row-probe.mjs、bridge-gate.test.mjs | — | 债务标记 TBD/FIXME/XXX/PLACEHOLDER/coming-soon 等 | — | **零命中**（7 文件全扫） |

Code-review disposition（c091e73 登记，不重复开单）：0 critical；WR-01..04 已修于 99ff936（verifier 直读代码确认：row-probe.mjs:193-194 host-version guard、:130/:135/:142 嵌套 boot 候选、bridge-gate.test.mjs:45 existsSync 严格 rethrow 路径均在）；IN-01..03 open advisory（首匹配序注记 / truth table 硬编码 pins.tested / 错误形状断言脆性）——按项目口径只记录不修，不属本 phase 判据面。

### Prohibitions（judgment-tier 裁决，ADR-550 D4）

| # | 来源 | statement（摘要） | LLM-judge 裁决 | 依据 |
| - | ---- | ----------------- | -------------- | ---- |
| P1 | 09-02 (VER-03) | 不得以旧矩阵 run/本地全绿/预测型 :16 冒充七格 first-green | held（无违例证据） | first-green.txt 只认 push 后新 run 46504710895（headSha==已推 SHA ∧ createdAt 晚）；:16 为带 run id 的实测值；红前驱与历史 run 保留未擦除 |
| P2 | 09-03 (VER-02) | 不得以编排器演练/预写记录/静态锚/截图冒充真实会话 UAT 一级证据 | held（无违例证据） | 真实用户 checkpoint（D-04）后产生的 session 记录：cwd `/private/tmp`、任务书全文 + pump 引用 346 处于内、createdAt/mtime 落 UAT 窗口；一级证据 = 会话记录行级 grep + 探针 DIFF，GUI 读数标注旁证 |
| P3 | 09-03 (VER-02) | 3091 验证实例不得持有/执行 npm/GitHub 写面凭据与动作 | held（无违例证据） | session 记录内 npm publish/deprecate/gh release/pr/git push 计数 = 0；publish/deprecate 均经 3080 侧人类 EOTP 闸（publish-evidence.txt Auth 段）；whoami 证据仅单行用户名 |

三项均为 judgment-tier、无 concrete 反证、且会话证据正面支持 → 按软闸记 LLM-judge held，**不打 unverified-prohibition 旗**、不转 human gate。

### Human Verification Required

无。D-04 的真实会话 UAT 已由人类（用户本人 3091 下达）执行完毕，session 记录即行为性证据——按 verifier 契约不将「已人类执行的 UAT」二次降级为 human_needed。外部面（npm registry / GHA / GitHub Release / dshmarket PR）全部有本次验证时点的现场只读读回 + 落盘回执，无 PRESENT_BEHAVIOR_UNVERIFIED 项（behavior_unverified=0）。

### 转交与只记录项（informational，非本 phase 缺口，不改变 verdict）

- **D-9B 裸名安装 packument 坏条目（转交裁量）**：registry `dsh-gsd@0.0.0-stage` stub 使 pnpm 12.11.2 裸名/`@latest` 安装失败（README 主打路径的实测风险面）；换装以精确 pin 完成。裁量项：packument 修复 vs `1.23.0-2.dsh022` 措辞（D-02 纪律：裁量落定前不修 registry）。已在 09-SUMMARY 转交节登记。
- **G1/G2 与返回体改进**（UAT agent 自报非判据项）：阈值覆盖未回显、`1M`=2^20 显示口径、`available:false` 降级路径、非结构化返回体——转后续排期。
- **dshmarket PR #20286 人类合并**：D-01 外部断点（登记不阻塞）；PR 聚合 check 的收尾 Build 步在 09-04 取证窗口时为 in_progress、零失败步（如实记录）。
- **IN-01..03 open advisory、CI DSH_UAT_LIVE 恒 skip、actions@v7 未逐 commit 钉死（ASVS L1 残余）**：项目口径只记录不改。
- **web/headless 主 profile 升级**：D-08 转交——「milestone 稳定后另行安装」；3091 保留为验证实例。

---

_Verified: 2026-12-01T07:29:09Z_
_Verifier: Claude (gsd-verifier) — initial mode（canonical 重新生成，取代 executor 起草的 per-task 骨架版）_
