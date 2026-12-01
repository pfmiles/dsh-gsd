---
phase: 09-real-uat
plan: "03"
subsystem: uat
tags: [context-budget, read_context_budget, uat, ver-02, token-meter, registry-bytes, dual-track]
requires:
  - phase: 09-02
    provides: VER-02 判决（registry `dsh-gsd@1.23.0-1.dsh022` 已发布、CI 七格 first-green 已锤、deprecate 同刻登记与引导形态）
provides:
  - "VER-02 行为级验收裁决：UAT verdict PASS（百分比口径终证 usedPct≥50 ∧ level≥notice + 三合取 + CTX9 全零 + deferred ①②③）"
  - "发布字节换装证据链（registry dist.shasum × 本地 pub-tgz sha1 / runtime-identity / 注入块 marker / row-probe）与双轨 UAT 现场证据（runtime-only）"
affects: [09-04]
actuals:
  tokens: 4177
  tasks: 3
  commits: 0
plan_head_before: a48c091881c6c95ad5398f0cdc468b9d5cd4a2fd
plan_head_after: a48c091881c6c95ad5398f0cdc468b9d5cd4a2fd
tech-stack:
  added: []
  patterns:
    - "D-9 偏差台账（D-9A..D-9H）：发布字节核证与取证面偏差逐条登记、判材位置随行"
key-files:
  created:
    - .planning/phases/09-real-uat/09-03-SUMMARY.md
  modified: []
key-decisions:
  - "VER-02 判定 satisfied：3091 真实会话（发布字节 1.23.0-1.dsh022）工具读数 usedPct=54.4/54.8 ≥50 ∧ level=notice，实测 contextWindow=1048576 同源（百分比口径判据）；三合取 name=15/level 在场/锚串=55/kind:error=0；CTX9 DIFF 23 样本全零；deferred ①②③ 收口"
  - "D-9B 真实消费路径 finding 前向注：裸名/@latest 安装遇 0.0.0-stage 坏 packument（pnpm 12.11.2），以精确 pin dsh-gsd@1.23.0-1.dsh022 完成换装；建议 09-04/后续裁量——packument 修复 或 1.23.0-2 措辞"
requirements-completed: []  # VER-02 与 09-04 共声明、ready-ids 共享门保持 blocked：本 plan 不跑 mark-complete，REQUIREMENTS.md 零改动
coverage:
  - id: D1
    description: "3091 真实会话双轨 UAT——VER-02 行为级验收（三合取 + CTX9 背靠背全零 + 百分比口径终证 usedPct/level/contextWindow）"
    requirement: VER-02
    verification:
      - kind: manual_procedural
        ref: "grep 判据块 (a)(b)(c)(plan Task 3 <verify>) + executor 数值判读 /tmp/gsd09-evidence/readout-d.txt"
        status: pass
      - kind: other
        ref: "CTX9 DIFF 23 行全零（probe-session-b04b06ae-*.jsonl）+ 三合取 grep(name=15 / level notice·critical 在场 / 锚串 55 / kind:error 0) + request/context.contextWindow=1048576==工具读数"
        status: pass
    human_judgment: true
    rationale: "一级证据 = 3091 真实会话记录 grep 与同 boot 探针 DIFF（runtime-only，位于 /tmp，不入 git）；VER-02 transparency prohibition 明示不得以编排器演练/静态锚冒充，故即使全自动化判据可重跑，判定仍应人裁"
duration: 93min
completed: 2026-12-01
status: complete
---

# Phase 09 Plan 03: 3091 双轨 UAT 与 VER-02 行为级验证 Summary

**在 3091 验证实例（gsdtest profile，registry 裸名发布字节 1.23.0-1.dsh022 换装）上，真实用户会话（session-b04b06ae）字面灌大内容跨过 50% 窗口（工具读数 usedPct 54.4→54.8、level notice），三合取 / CTX9 背靠背全零 / deferred ①②③ 全绿，VER-02 裁决 PASS**

## Performance

- **Duration:** ~93 min（编排器备料 12:27 → 取证收口 14:00，+08:00）
- **Started:** 2026-12-01T12:27+08:00（Task 1 备料起点，取 add-window.env mtime 12:27）
- **Completed:** 2026-12-01T14:00+08:00
- **Tasks:** 3/3（Task 1 发布时间核证+换装+备料；Task 2 用户下达 via human-action checkpoint；Task 3 编排器取证+裁决+收口）
- **Files modified:** 1（仅 09-03-SUMMARY.md；UAT 全部一级证据 runtime-only 落 /tmp，不再入 git）

## Accomplishments

- **发布字节换装证据链五级全绿**：registry `dist.shasum` == 本地 pub-tgz sha1 逐字节；`runtime-identity` 自报 `@opengsd/gsd-core@1.23.0`；gsd-progress/gsd-execute-phase/gsd-health 三 skill 注入块 begin/end marker 各 ≥1；row-probe 两行同包 load；监听 pid lstart 晚于 add 时刻（/tmp/gsd09-evidence/{registry-byte-check.txt, install-verify.txt}）
- **真实会话双轨 UAT 完成**：3091 新会话（cwd /private/tmp）由用户下达任务书，agent 自驱动跑段 A 阈值覆盖机制预验 + 段 B 四波工作波间灌 1MB 泵件，波 3 界首次 54.4% 只记录、波 4 界 54.8% 呈现腾挪 advisory 后自然收尾（turn/end kind=completed）
- **VER-02 行为级验收裁决 PASS**：三合取、CTX9 DIFF 23 样本全零、百分比口径终证（usedPct≥50 ∧ level≥notice ∧ 实测 contextWindow=1048576 同源）、deferred ①②③ 全部收口（/tmp/gsd09-evidence/uat-verdict.txt）
- **deferred ②③ 收口**：探针 42% 复核步输出 pctAtDerived≈0.419998（≈42%）与 README zh:68 例证锚（42%/65536/只作参考）同数量级；会话内 /gsd-health 三子项（工具注册/tokenMeter 可用/当前读数）可读且 validate.context 报 `55% (healthy)`

## Task Commits

本 plan 的 in-repo 面只有本 SUMMARY 单文件（Task 1/3 工作物全部 runtime-only；D-05/D-08 要求证据不入 git），故无 per-task 提交，MEASURED commits=0（ledger `.git/gsd-plan-head-before-09-03` = a48c091）：

1. **Task 1: 发布字节核证 + 3091 重建/换装 + 双轨备料 + 探针 boot smoke** — 无 in-repo 提交（zero diff；证据 /tmp/gsd09-evidence/、/tmp/gsd09-pump/、/tmp/gsd09-probe.yml、/tmp/gsd09-probe-ctx9.mjs、/tmp/gsd09-instance.log）
2. **Task 2 (checkpoint:human-action): 用户在 3091 下达 UAT 任务** — human（D-04 双主体），用户报 "done"
3. **Task 3: 编排器取证** — 无 in-repo 提交（取证只读；verdict/SUMMARY 落账在本计划元数据提交）

**Plan metadata:** `{}`（docs(09-03)，见本计划最终元数据提交）

## Files Created/Modified

- `.planning/phases/09-real-uat/09-03-SUMMARY.md` — 本文件（in-repo 唯一变动）
- runtime-only（不入 git）：`/tmp/gsd09-evidence/{registry-byte-check.txt, install-verify.txt, session-b04b06ae-*.jsonl, session-latest.jsonl, probe-session-b04b06ae-*.jsonl, verify-a-verbatim.txt, verify-a-adapted.txt, verify-bc.txt, readout-d.txt, gui-corroboration.txt, uat-verdict.txt}`、`/tmp/gsd09-pump/{pump-01..04.txt, task-prompt.txt, out/}`、`/tmp/gsd09-probe.yml`、`/tmp/gsd09-probe-ctx9.mjs`、`/tmp/gsd09-instance.log`

## Decisions Made

1. **VER-02 判定 satisfied（百分比口径）**：终证行 = 发布字节内工具读数 usedPct 54.4/54.8 ≥ 50 ∧ level notice，实测 contextWindow 1048576 == request/context 值；判据全程不写死任何窗口硬值（预算公式 `ceil(实测窗口×50%)` 只作成本注记）。
2. **D-9B 前向注**：裸名/@latest 安装遇 `0.0.0-stage` 坏 packument（pnpm 12.11.2），换装以精确 pin `dsh-gsd@1.23.0-1.dsh022` 完成——真实用户消费路径 finding，转 09-04/后续裁量。
3. **取证面编码偏差如实计录（不伪造判据）**：plan 判据块的 JSON 引号形态（`"level":"notice"`）与发布工具的实际输出（prose `level notice`）不符，按记录本体编码复验并全量留档（verify-a-verbatim.txt / verify-a-adapted.txt）。

## Deviations from Plan

**Task 1（编排器备料）——D-9A..D-9E：**

**1. [D-9A] 字节锚修订（已裁定）** — registry-tgz sha1 == dist.shasum + unpack diff；09-01 快照被 09-02 发布后的事实形态取代。
**2. [D-9B, Rule-3 - Blocking] 裸名/@latest 安装遇坏 packument** — 详见下方单列 finding。
**3. [D-9C, Rule-3 - Blocking] gsdtest 全新 profile 缺 web 面** — 补 `@deepseek-ai/dsh-web-app@0.2.2-rc.5` 进 bundles（v1.0 风格三件套）。
**4. [D-9D, Rule-3 - Blocking] `--patch` 旗序** — 采用 `dsh gsdtest --patch <yml> --port 3091 --no-open`。
**5. [D-9E] 证据语义** — pnpm-12 CAS 使 `gsd-core/VERSION` mtime 判据不稳；字节同一性改由强证据（rawDiff=0 + sha1==dist.shasum）承担，如实记录。

**Task 3（编排器取证）——D-9F..D-9H：**

**6. [D-9F] verify (a) level-leg 编码偏差** — plan 判据 grep `"level":"(notice|warn|critical)"` 在当次记录计数 0（记录本体为工具 prose `level notice`/`level critical`）；按本体编码复验：记录内 9 行命中、tool/result 文本内 3 处（notice×2 + critical×1）→ level 在场判据满足。判材：`/tmp/gsd09-evidence/verify-a-verbatim.txt`（原文 FAIL 输出留档）+ `/tmp/gsd09-evidence/verify-a-adapted.txt`（适配复验 PASS）。
**7. [D-9G] session 记录定位** — plan 的 `ls -t ~/.dsh/sessions/--Users-yue.weny-frontWorkspace-gsd-on-dsh-dsh-gsd--/...` 首条指向编排器自身 subagent 会话（28b9b9b1，origin:subagent）；UAT 会话因 cwd=`/private/tmp` 落在 `~/.dsh/sessions/--private-tmp--/session-b04b06ae-*`。以探针自报 sessionId（payload.agent.session）+ 会话内容核对（任务书全文/gsd09-pump 引用 346 处）双锚定位，mtime 13:43:04 晚于会话 createdAt 13:37:43。判材：`/tmp/gsd09-evidence/session-latest.jsonl`（= session-b04b06ae 解码件）。
**8. [D-9H] README en 锚行号漂移** — plan 写 en:175，当前树 42%/65536/只作参考 英文锚在第 184 行（zh:68 不变）；以内容锚（42%/65536/只作参考 短串同在）而非行号验。

---

**Total deviations:** 8（5 条 Task 1 备料 + 3 条 Task 3 取证），全部如实入账、判材位置随行。
**Impact on plan:** 无一触碰判据实质——D-9F..H 均为取证路径/编码层的如实复验修正，未平滑、未掺假；三合取与 CTX9 判据按当次记录本体证据裁决。

## D-9B 真实消费路径 finding（单列）

裸名 `dsh plugin --profile gsdtest add dsh-gsd`（及 @latest 分辨率）在 pnpm 12.11.2 下命中 registry 上 `dsh-gsd@0.0.0-stage` 的坏 packument 条目而失败；换装改以精确 pin `dsh-gsd@1.23.0-1.dsh022` 完成。这是**真实用户第一条裸名安装路径**的风险面（README 裸名安装命令即此路径）。
**建议 09-04/后续裁量**：registry 侧 packument 修复（清/修 0.0.0-stage 条目）或 1.23.0-2 带措辞（README 显式写 pin 或指明 pnpm 12.x 行为）；在裁量落定前不修 registry（D-02 红路径纪律）。

## VER-02 判定 satisfied（证据段落）

- **百分比口径终证行（D-03 前向注记）**：session 记录 tool/result 抽样行
  `context: 54.4% used (570.8k/1M tokens, level notice, via both)` 与
  `context: 54.8% used (574.2k/1M tokens, level notice, via both)` —— usedPct ≥ 50 ∧ level ≥ notice；
  `request/context` 实测值 `contextWindow: 1048576` == 工具/探针 contextWindow（同窗口、同源，D-05）。
  预算公式 `ceil(实测窗口×50%)` 只作成本注记：实跨线压力（570.8k）≈ 该注记的 1.09 倍，数量级自洽。
- **第一轨机制预验（标注「机制预验」，不冒充终证）**：默认入参 1.5%→ok；覆盖 `{noticePct:5,warnPct:6,criticalPct:7}`→1.5% 仍 ok；补测 `{1,1.2,1.4}`→同一 1.5% 读数翻为 critical——阈值联动成立。
- **三合取**：`"name":"read_context_budget"` 计数 15 ≥1 ∧ level(notice|critical) 在场（本体编码，D-9F）∧ 锚串「由用户开新会话继续」计数 55 ≥1 ∧ `"kind":"error"` 计数 0（turn/end reason kind=completed，isError:0）。
- **CTX9 DIFF 全零**：`^CTX9 DIFF ` 23 样本，每条 diffs 五字段全 0（背靠背对）；`CTX9 ERROR` 零行（探针文件与 instance.log 双处）。时序语义如实：探针 pre-step 采样与工具调用行存在 ≤0.4pp 的 monotonic 差（prompt-side last-wins），未平滑（D-05）。
- **deferred ①**= 三合取本身（波界触发 + 三级 advisory 行为级）：跨线纪律在会话内逐字兑现——波 3 界 54.4%「只记录、不宣告」、波 4 界 54.8%「正式告知」。
- **deferred ②** 探针 42% 步：bootstrap tail `CTX9 RECOMPUTE` 现场重算 `pctAtDerived: 0.4199981689453125`（≈42%）与 README zh:68 例证锚（42%/65536/只作参考）同数量级。
- **deferred ③** /gsd-health 三子项（session 记录收尾消息内）：① `read_context_budget` 已注册（会话内 7 次 tool/call 全成功）② tokenMeter 可用（`via both` 实值）③ 当前读数 `54.8% / notice / 574.2k / 1,048,576`，`validate.context --tokens-used 574200 --context-window 1048576` → `Context utilization: 55% (healthy)`。
- **软纪律自述**：本判据与 SUMMARY 不写死 200k/100k 这类窗口硬值（此句为唯一允许出现硬值的自述句）。

## D-08 声明

web/headless 主 profile 全程零动作（未 add/未 patch/未重启；3080 与本编排会话不受扰）。取证仅读 3091 的实例日志与 session 记录；3091 实例（pid 72456）保持运行未 kill；gsdtest profile 未再动。GUI/展示面读数仅作旁证归档 `/tmp/gsd09-evidence/gui-corroboration.txt`（标注「旁证」），不入判据。

## Evidence（文件名 + grep 判据 + 样例行；exit code 永不作判据）

- `registry-byte-check.txt` — registry-sha1 == local-sha1 逐字节；`gsdtest publish-bytes check: PASS`
- `install-verify.txt` — runtime-identity `"packageName":"@opengsd/gsd-core","version":"1.23.0"`；marker begin/end ×3；row-probe 两行同包 1.23.0-1.dsh022
- `session-b04b06ae-f958-457e-b735-40a658c44b16.jsonl` = `session-latest.jsonl`（zstd 解码件，5.3MB，571 行事件；session createdAt 2026-12-01T13:37:43+08:00，mtime 13:43:04）
  - 三合取 grep：`"name":"read_context_budget"`=15；`level (notice|warn|critical)`=9 行（tool/result 文本内 3）；`由用户开新会话继续`=55；`"kind":"error"`=0
  - `request/context` 样例行：`"contextWindow": 1048576`（provider deepseek-account）
- `probe-session-b04b06ae-*.jsonl` — `^CTX9 DIFF ` 23 行 diffs 全零；样例行 `{"tool":{"available":true,"usedPct":54.4,...,"level":"notice"},"diffs":{...,"level":0}}`；`^CTX9 ERROR` 0 行
- `verify-a-verbatim.txt` / `verify-a-adapted.txt` — 原文 FAIL（level-at-nw=0 编码不符）与适配 PASS；D-9F 判材
- `verify-bc.txt` — `ctx9-diff-zero: PASS lines=23`；`percent-and-presence anchors: PASS`（ctx-window-event + tool-calls=29）
- `readout-d.txt` — 数值判读：request/context 行、tool/result 六次读数抽样、跨界行 54.4/54.8 notice、探针跨界行、monotonic 差记录、deferred ② RECOMPUTE 行
- `gui-corroboration.txt` — assistant 可见文本读数片段，标注「旁证（D-05: 一旁证不入判据）」
- `uat-verdict.txt` — 首行 `UAT verdict: PASS` + 四类证据行（三合取计数/CTX9 样本数与全零/上下文行 usedPct+level+contextWindow/百分比终证值）+ deferred ①②③ + 旁证行

## Issues Encountered

- UAT 会话内 agent 自行披露并记录的偏离：波 3 界已 54.4% 时继续灌 pump-03 将达 ~80.4%（压在 harness 兜底线、可能触发 compaction→任务书禁止的错误中断），故停读 pump-03/04 并在 STATE-UAT-3091.md 记录——符合「收尾、不再开新大块工作」的契约语义，记为行为证据而非失败。
- UAT agent 报告的改进面（非判据项，转 09-04/后续）：G1 覆盖阈值未回显于返回体；G2 返回体「1M」为 2^20 的 1,048,576（显示口径歧义）；`available:false` 降级路径未覆盖；返回体非结构化 JSON。已写入 `/tmp/gsd09-pump/out/STATE-UAT-3091.md` 第 5 节。

## Next Phase Readiness

- 09-04 就绪：GitHub Release + dshmarket 单文件 PR + 09-SUMMARY/VERIFICATION/SECURITY 定稿 + 勾选与 D-08 转交（web/headless 升级是 milestone 收尾动作，本 phase 未动）。
- VER-02 与 VER-03 在 09-04 共声明收口：ready-ids 共享门保持 blocked——本 plan 不 mark-complete、REQUIREMENTS.md 零改动、ROADMAP 复选框由协议动词记录执行态。
- 待裁量项：D-9B packument 修复 vs 1.23.0-2 措辞；G1/G2 与返回体 JSON 化的排期归属。

## Self-Check: PASSED

- SUMMARY 落盘：FOUND `.planning/phases/09-real-uat/09-03-SUMMARY.md`
- 裁决落盘：FOUND `/tmp/gsd09-evidence/uat-verdict.txt`，首行 `UAT verdict: PASS`
- leader 记录备考：`git merge-base --is-ancestor a48c091 HEAD` OK（本计划无 in-repo 提交，ledger head-before == head-after == a48c091，commits=0 如实）
- 判据四块：三合取(适配标记 PASS)、ctx9-diff-zero PASS(lines=23)、percent-and-presence anchors PASS、数值判读 usedPct=54.4/54.8≥50 ∧ level=notice ∧ contextWindow=1048576 同源
- 用户脏文件三处未触碰（07-CONTEXT.md / .deja/ / 08.1 .gitkeep）——git status 与计划开始时一致
- D-08 零违反；旁证独立归档标注；exit code 未作判据

---
*Phase: 09-real-uat*
*Completed: 2026-12-01*
