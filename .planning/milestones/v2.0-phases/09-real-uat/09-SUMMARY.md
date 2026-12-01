---
phase: 09-real-uat
plans: 4
completed: 2026-12-01
status: complete
requires:
  - phase: 08.1-bridge-compat-ownership
    provides: 桥接层兼容自持（engines.dsh "*" + 七格矩阵 + dsh-gsd/bridge 行）
provides:
  - npm `dsh-gsd@1.23.0-1.dsh022` latest + `1.20.1-1.dsh022` deprecate 同刻（09-02）
  - GitHub Release `1.23.0-1.dsh022`（--target 07f522a 四字段读回，本 phase 09-04）
  - dshmarket 单文件 description 刷新 PR #20286（本 phase 09-04，人类合并外部断点）
  - VER-02 satisfied / VER-03 passed + SC1-3 判定 + D-01..D-08 闭合 + 09-VERIFICATION/09-SECURITY 定稿
affects: ["milestone 收官（web/headless 升级 = D-08 转交）", "D-9B packument 修复或 1.23.0-2 措辞裁量"]
---

# Phase 09: 真实验证与发布 — Phase Summary（收官件）

**发布面三件齐：npm 真发 `dsh-gsd@1.23.0-1.dsh022` latest + `1.20.1-1.dsh022` 同刻 deprecate（09-02）、GitHub Release `--target` 钉 07f522a 四字段读回全中（09-04）、dshmarket 单文件 description 刷新 PR #20286 OPEN（09-04）；VER-02 satisfied（3091 发布字节真实会话，百分比口径终证）、VER-03 passed（本地 77 fail 0 + CI 七格 7/7）——里程碑 v2.0 收官转交。**

**Phase:** 09-real-uat
**Plans:** 09-01 / 09-02 / 09-03 / 09-04（4/4 complete）
**Completed:** 2026-12-01

---

## 收官判据（ROADMAP SC1-3 + VER-02 / VER-03）

### SC1 — satisfied（真实会话同源读数 + 跨 50% 腾挪 advisory）

证据（单向引用 09-03-SUMMARY + `/tmp/gsd09-evidence/`）：
- 同源：`probe-session-b04b06ae-*.jsonl` 内 `^CTX9 DIFF ` 23 样本五字段全零（背靠背对）；`request/context` 实测 `contextWindow: 1048576` == 工具/探针读数。
- 跨 50% advisory：三合取 —— `"name":"read_context_budget"` 计数 15 ≥1 ∧ level（notice·critical）在场（本体编码，D-9F）∧ 锚串「由用户开新会话继续」计数 55 ≥1 ∧ `"kind":"error"` 计数 0（turn/end reason kind=completed）——见 `uat-verdict.txt` 首行 `UAT verdict: PASS`。

### SC2 — satisfied（回归门全绿：测试 / 七格矩阵 / 72 skills / 两行 hooks / row-probe / check-pins）

证据（09-01-SUMMARY + 09-02-SUMMARY）：
- 全量测试：`ℹ tests 77 / ℹ pass 68 / ℹ fail 0 / ℹ skipped 9`（local-regression.txt；与 BUILD.md:16 一致）。
- CI 七格矩阵：run `46504710895` conclusion success、7/7 job 全 success（first-green.txt；headSha 1da0b6a、createdAt 晚于 push 时刻，只认 push 后新矩阵 run）。
- 72 skills / gates：`gates: all passed (A/B/C)` + `(72 total)`（local-regression.txt）。
- 两行 hooks / row-probe：`row-probe: all 2 rows load under dsh 0.2.2-rc.5`（mkdtemp-evidence.txt，隔离宿主树口径）。
- check-pins：`pins: all consistent (line dsh022)`（local-regression.txt）。

### SC3 — satisfied（版本、CHANGELOG、README、pins 同步到发布候选并提交）

证据（09-01-SUMMARY）：CHANGELOG dated 首条目 `## [1.23.0-1.dsh022] - 2026-12-01` + D-05「已随发布同刻执行」叙事；README zh:93 / en:209 双语 v2.0「已发布」状态句（DOC-01 收口）；pins 已就位（单一真源 1.23.0-1.dsh022）；docs-consistency ⑧⑥⑬⑰⑲⑳ 锚网全绿。

### VER-02 — satisfied（百分比口径；禁止写死窗口硬值）

VER-02: satisfied — 3091 真实会话（发布字节 1.23.0-1.dsh022）工具读数 `usedPct = 54.4 / 54.8（≥ 50）` ∧ `level = notice`，实测 `contextWindow = 1048576` 与 `request/context` 同源；三合取与 CTX9 DIFF 23 样本全零；deferred ①②③ 收口。判据全程百分比口径：跨档目标 = `ceil(实测窗口×50%)` 只作成本预算。本 SUMMARY 不写死 200k/100k 窗口硬值（此句为唯一允许出现硬值的自述句）。

3091 真实会话（发布字节 1.23.0-1.dsh022）工具读数 `usedPct = 54.4 / 54.8（≥ 50）` ∧ `level = notice`，实测 `contextWindow = 1048576` 与 `request/context` 同源；三合取与 CTX9 DIFF 23 样本全零；deferred ①②③ 收口（② 现场重算 `pctAtDerived ≈ 0.419998` ≈ 42% 与 README 例证锚同数量级、③ /gsd-health 三子项可读 + validate.context 报 55% healthy）。判据全程百分比口径：跨档目标 = `ceil(实测窗口×50%)` 只作成本预算。本 SUMMARY 不写死 200k/100k 窗口硬值（此句为唯一允许出现硬值的自述句）。

### VER-03 — passed（回归门不破）

VER-03: satisfied — 本地（09-01）+ CI 七格（09-02）：52+ 项测试按注册行数读现价 77 fail 0；七格矩阵 7/7；72 skills；hooks 两行 row-probe；check-pins --offline 全绿。

本地（09-01）+ CI 七格（09-02）：52+ 项测试按注册行数读现价 77 fail 0；七格矩阵 7/7；72 skills；hooks 两行 row-probe；check-pins --offline 全绿。

---

## D-01..D-08 闭合表

| 决策 | 落点 | 状态 |
|------|------|------|
| D-01 发布面全量入 phase（npm + Release + dshmarket PR + deprecate 同刻） | npm 真发+deprecate：09-02（publish-evidence.txt / deprecate-evidence.txt）；GitHub Release：09-04（release-evidence.txt 四字段）；dshmarket PR：09-04（#20286 OPEN，人类合并外部断点，登记不阻塞） | ✅ closed |
| D-02 先发布、后 UAT，判决只落在发布字节上 | 3091 从 registry 裸名→latest 换装发布字节后真实会话 UAT（09-03）；UAT 通过 ⇒ 红路径（1.23.0-2 + deprecate 1）未触发 | ✅ closed |
| D-03 双轨触发（机制预验 + 字面终证） | 轨 1 阈值覆盖（{1,1.2,1.4}→critical 联动）；轨 2 字面终证 usedPct 54.4/54.8 ∧ notice（09-03；百分比口径，前向注记生效） | ✅ closed |
| D-04 驱动分工（狗食路径） | 用户在 3091 开新会话下达任务、agent 自驱动四波工作（09-03 Task 2 human-action）；3080 只做基建协助 | ✅ closed |
| D-05 同源证据（探针逐字段） | CTX9 DIFF 23 样本全零 + request/context.contextWindow == 工具读数（session-b04b06ae 记录 + probe jsonl；GUI 读数仅旁证） | ✅ closed |
| D-06 GHA 七格 first-green 硬闸 | run 46504710895 7/7 success（只认 push 后新矩阵 run；红前驱 46500263330 在列不擦除） | ✅ closed |
| D-07 发布面文档同频 + DOC-01 | CHANGELOG dated 首条目 + README zh:93/en:209 状态句 + ROADMAP :64 七格口径（09-01 commit 91f8bab） | ✅ closed |
| D-08 主 profile 不随本 phase 升级 | web/headless 全程零 add/patch/重启；3091（gsdtest）保留为验证实例；升级归「milestone 稳定后另行安装」转交——见下「D-08 转交登记」 | ✅ closed（转交登记完成） |

---

## 发布面取证摘要（registry / GitHub / 3091；证据文件名 + grep 判据 + 抽样行）

### npm registry

- `publish-evidence.txt` — `post-publish dist-tags (npm view dsh-gsd dist-tags --registry=https://registry.npmjs.org/): latest: '1.23.0-1.dsh022'`
- `deprecate-evidence.txt` — deprecated 行逐字含 `superseded by dsh-gsd@1.23.0-1.dsh022`
- `registry-byte-check.txt` — registry `dist.shasum`（daa515f8…）== 本地 pub-tgz sha1（d9d92516…），`gsdtest publish-bytes check: PASS`

### GitHub

- `first-green.txt` — `first-green-verdict: PASS {"run":"success","jobs":7}`（run 46504710895）
- `release-evidence.txt`（09-04 新）— `{"isDraft":false,"isPrerelease":false,...,"tagName":"1.23.0-1.dsh022","targetCommitish":"07f522aefe1b4faef83377952a70bcbe0d5ac94e"}`；Release URL: https://github.com/pfmiles/dsh-gsd/releases/tag/1.23.0-1.dsh022
- `dshmarket-pr-evidence.txt`（09-04 新）— `{"changedFiles":1,"state":"OPEN",...,"url":"https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20286"}`；`gh api .../pulls/20286/files --jq '.[].filename'` → 唯一 `data/plugins/pfmiles__dsh-gsd.yml`；PR 编号 #20286

### 3091 验证实例

- `uat-verdict.txt` — 首行 `UAT verdict: PASS` + 三合取计数 / CTX9 23 样本全零 / usedPct 54.4/54.8 ∧ level notice / contextWindow 1048576 同源
- `session-b04b06ae-f958-457e-b735-40a658c44b16.jsonl`（= session-latest.jsonl）— 三合取 grep：name 15 / level 9 行 / 锚串 55 / kind:error 0
- `install-verify.txt` — runtime-identity `@opengsd/gsd-core@1.23.0`、注入块 marker begin/end ×3 skill、row-probe 两行同包 1.23.0-1.dsh022

---

## 挂起项与 Deferred / 转交

### 挂起项

无。Waves 1-3 全绿（09-01/09-02/09-03 判据逐项 PASS），PASS 口径执行。dshmarket PR 的人类合并是 D-01 定性的**外部断点（登记不阻塞）**，非挂起项。

### D-9B 裸名安装前向裁量注记（转交动议）

裸名 / @latest 安装（README 裸名安装命令即此路径）在 pnpm 12.11.2 下命中 registry 上 `dsh-gsd@0.0.0-stage` 的坏 packument 条目而失败（09-03 D-9B 实测）；换装以精确 pin `dsh-gsd@1.23.0-1.dsh022` 完成。**转交 09 后续 / 下个里程碑裁量**：registry 侧 packument 修复（清/修 0.0.0-stage stub 条目）或发 `1.23.0-2.dsh022` 带 README 措辞（显式 pin / 指明 pnpm 12.x 行为）；裁量落定前不修 registry（D-02 红路径纪律）。

### G1/G2 非判据改进项（09-03 UAT agent 报告，不属判据）

- G1：入参覆盖的阈值未回显于工具返回体；
- G2：返回体「1M」为 2^20 的 1,048,576（显示口径歧义）；
- `available:false` 降级路径未覆盖；返回体非结构化 JSON。—— 排期归属转交后续。

### D-08 转交登记

web/headless 主 profile 全程零升级动作（09-03「D-08 声明」：未 add/未 patch/未重启、3080 与编排会话不受扰；本 phase 只动 3091）。升级归「milestone 稳定后另行安装」转交项（v1.0 DEV 惯例）；3091 实例保留为验证实例（未杀进程）。

### 只记录不改项

- CI 从未设 `DSH_UAT_LIVE` ⇒ uat-harness ①② live 用例 CI 恒 skip（PROJECT.md Backlog，另行裁决）；
- code-review open advisory IN-01/02/03（open:3，项目口径只记录不修）；
- `0.0.0-stage` deprecate 被 registry E404 拒（08.1 史实，README 占位警示已承担）。

---

## 证据唯一来源指针

全部判据单向引用既有 plan SUMMARY 与 runtime 证据（不重造）：

- `.planning/phases/09-real-uat/09-01-SUMMARY.md`（本地回归门 / 文档快照 / 发布字节归档）
- `.planning/phases/09-real-uat/09-02-SUMMARY.md`（push / CI 七格首绿 / publish / deprecate / 字节门裁决）
- `.planning/phases/09-real-uat/09-03-SUMMARY.md`（换装证据链 / 双轨 UAT / VER-02 裁决 / D-9A..H 台账）
- `/tmp/gsd09-evidence/`（runtime-only；每行判据 = stdout 标记行 grep，exit code 一律不作判据）
- 本 phase 新证：`release-evidence.txt`、`dshmarket-pr-evidence.txt`（09-04）

---

*Phase: 09-real-uat*
*Completed: 2026-12-01*
