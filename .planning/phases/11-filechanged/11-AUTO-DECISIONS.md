# 11-AUTO-DECISIONS — validate-phase (Nyquist) 自主决策记录

- **Workflow:** gsd-validate-phase (Nyquist) · Phase 11 filechanged
- **Session type:** DSH subagent（agent-33，委派深度 1/1，剩余 0 层）
- **User delegation:** 用户已委托全部决策 —— 一律取 recommended/default/fix，不调用 AskUserQuestion；本文件为决策审计面。
- **Date:** 2026-12-03

---

## D1. Nyquist 开关检查（workflow Step 0）

`gsd_run loop render-hooks verify:post --raw` → activeStepHooks 含 `capId: "nyquist", kind: "step", ref.skill: "validate-phase", when: "workflow.nyquist_validation"` —— **Nyquist validation enabled，`onError: halt`**。工作流按全门执行，不提前退出。

## D2. 输入态检测（Step 1）

State **A**：`11-VALIDATION.md` 存在（draft 态，`nyquist_compliant: false`、`wave_0_complete: false`，Per-Task 表仅 1 行占位 `11-NN-01`）。走「audit existing → fill gaps → State A update」路径。

## D3. Gap 计划用户门（Step 4，TUI 替代）

工作流要求在 Step 4 以 gap 表询问用户（Fix all gaps / Skip manual-only / Cancel）。按委托令**自动选择 "Fix all gaps"**，不询问。

Gap 分析结论（Step 3）：CFG-01..05 五条需求全部 COVERED（有测试、钉到行为、本次实跑绿）；无 MISSING、无 PARTIAL 自动化缺口。唯一缺口是**验证文档自身**：draft 未回填的 Per-Task 表、未勾选的 Wave-0/Sign-Off、未置位的 frontmatter —— 本决策即「fix 该文档缺口」。

## D4. Auditor 派发（Step 5，委派深度受限）

工作流指示 spawn `gsd-nyquist-auditor` 子代理。本会话委派深度 1/1、剩余 **0** 层，`subagent`/`subagent_fork` 均不可再派发 → 按任务书预案**内联执行**：完整读取角色紧凑契约
`/Users/yue.weny/.dsh/profiles/web/node_modules/dsh-gsd/gsd-core/agents/gsd-nyquist-auditor.compact.md`
并依其执行（FORCE 对抗立场、实现零改动、最多 3 轮 debug 循环——本轮 0 轮触发、行为测试必须实跑取证）。

**内联审计结构化返回（按角色契约三种格式之 "GAPS FILLED"）：**

- **Phase:** 11 — FileChanged 等效补齐
- **Resolved:** 1/1（文档缺口：VALIDATION.md 回填 + frontmatter 置位 + Sign-Off）
- **Tests Created:** 0（wave-0 四件在执行期已由 11-01/02/03 落地，本次**验证而非重建**：`tests/hooks-config-reload.test.mjs` 8 注册、build-smoke ⑩ 组、docs-consistency ㉒㉓ 锚 21→23、BUILD.md:16 旋转至 99 全部在盘且本次实跑绿）
- **Escalated:** 0 —— CFG-01 宿主 live 会话面维持 Manual-Only（Phase 12 PUB-02），非本相scope 缺口。

## D5. BUILD.md:16（⑯ 纪律）

**无新增持久测试注册**（0 个新 test 文件 / 0 条新 test( 注册）→ BUILD.md:16 **不旋转**，维持 `预期 99` / `live 环境 99/99`、本地 `90 pass / 9 skip`。全量实跑复核：`ℹ tests 99 / pass 90 / fail 0 / skipped 9`（exit 0），⑯ 活体计数 ✔（99 声明 == 顶层 `test(` 注册行总数）。

## D6. 编排器更新跳过清单（本会话逐字未触碰）

- `STATE.md` / `ROADMAP.md` / `REQUIREMENTS.md` —— 按用户常设规则 + LSUS-G 契约零触碰。**待编排器收口项**：REQUIREMENTS CFG-01..05 勾选、ROADMAP v2.1 Phase 11 状态、STATE 相应行。
- **Commit（workflow Step 7 两条）—— 本会话零 git 写**：`test` commit 无新测试文件故 N/A；`11-VALIDATION.md` + `11-AUTO-DECISIONS.md` 两条 .planning 改动留给编排器原子提交。当前 HEAD=8e9ba3c（编排器三波已提交），工作树仅新增本验证两文件。

## D7. 证据指针（/tmp/gsd11-evidence/）

- `11-validate-suite.stdout` —— 全量 `npm test`：`ℹ tests 99 / pass 90 / fail 0 / skipped 9`，exit 0
- `11-validate-build.stdout` —— 真实 `node build.mjs`：exit 0，`gates: all passed (A/B/C)`，`copied 76 trees`（零 77）
- `11-validate-pins.stdout` —— `node build/lib/check-pins.mjs --offline`：`pins: all consistent (line dsh022)`，exit 0
- 相关子套件本跑：hooks-config-reload 8 + build-smoke 2 + docs-consistency 23（⑯/㉒/㉓ 在场）+ build-docs-rotation 5 = 38 pass / 0 fail / 0 skip（10.6s）

## D8. 其余自动决策

- **响应语言:** 用户指定中文散文 + English identifiers → 本文件与 VALIDATION.md 持续中文。
- **adversarial 复跑口径:** 不信任 SUMMARY 数字，一切以本会话重跑为准（结果与三份 SUMMARY 及 BASELINE 逐项相等，零漂移）。

---

# 11-AUTO-DECISIONS — secure-phase（TSA 威胁验证）追加决策记录

- **Workflow:** gsd-secure-phase · Phase 11 filechanged（agent-34，委派深度 1/1，剩余 0 层）
- **Date:** 2026-12-03

## S1. 执行门（workflow Step 0）

`gsd_run loop render-hooks verify:post --raw` → activeHooks 含 `capId: "security", kind: "step", ref.skill: "secure-phase", when: "workflow.security_enforcement", onError: "halt"` → **Security enforcement enabled**。config：`security_asvs_level: 1`、`security_block_on: high`（`.planning/config.json` 同值双证）。

## S2. 输入态（Step 1）→ State B

`11-SECURITY.md` 不存在；PLAN ×3（11-01/02/03 均含可解析 `<threat_model>`）+ SUMMARY ×3 在场 → **State B：从 artifacts 建 SECURITY.md**（本会话产出）。`register_authored_at_plan_time: true`（3/3 PLAN）。

## S3. 威胁注册（Step 2-3）

三份 PLAN 合并 5 行：T-11-01（InfoDisc/medium）、T-11-02（DoS exit-2/high）、T-11-03（DoS stdin stall+reader/medium）、T-11-04（Spoofing 路径守卫/low）、T-11-05（Tampering 文档口径/low）——全部 dispose=mitigate。SUMMARY `## Threat Flags` 零条目 → **零 unregistered_flag**。

## S4. 短截规则与审计派发（Step 3/5，TUI 与委派双受限）

- ASVS 1 + register_authored_at_plan_time: true + 初步分类 threats_open 0 → 工作流允许 L1 short-circuit 直入 Step 6。但**用户点检令要求 spot-check**，且本会话委派深度 0 不可 spawn gsd-security-auditor → 按任务书预案**内联执行紧凑契约审计**（`gsd-core/agents/gsd-security-auditor.compact.md`，FORCE 立场、grep-level 取证 + 实跑机证，实现文件零改动）。
- Step 4 用户门（threats_open > 0 时才触发）未触发——无需 TUI；任何需要询问处一律按委托令 auto-choose recommended/fix。

## S5. 内联审计结构化返回（"SECURED"）

- **Phase:** 11 — FileChanged 等效补齐
- **Threats Closed:** 5/5 · **ASVS Level:** 1 · **block_on:** high
- **threats_open:** 0（唯一 high 威胁 T-11-02 已 CLOSED）
- 逐条机证（本会话实跑，非引用 SUMMARY）：
  - T-11-01：canonical :132-157 五行固定摘要 + `!== undefined` 过滤；`readConfigFileBounded`（config-read.js:26）O_NONBLOCK/isFile/1MB EFBIG/fd finally 全部在场。
  - T-11-02：全文件零 `process.exit(2)`（仅 :33 散文）；`node --test tests/hooks-config-reload.test.mjs` 实跑 `ℹ pass 8 / fail 0 / skipped 0`。
  - T-11-03：`GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS`（:52）+ 8000ms 默认（:59）；用例 ⑦ 实测 859.71ms < 2000ms exit 0；⑧ EISDIR ✔。
  - T-11-04：basename 守卫 :91 + resolve 双守卫 :98-101，双向 else exit 0；用例 ③ ✔。
  - T-11-05：docs-consistency 顶层注册 23（㉒ :781 / ㉓ :814）；README 新旧字面 grep 零残留/在场；MIGRATION :401/:835 双语口号；dshmarket `git diff --exit-code` 零 diff。
- **Spot-check（用户点检令）**: 构建产物 `hooks/dsh-config-reload.cjs` 与 canonical 资产 `cmp` 逐字节相同（sha1 `b5b658fb02471ef895e9116ec218c3bd44ef75a9` 双边一致）；注册表 `build/assets/gsd-hooks.json` PostToolUse `write|edit` 组第二命令 `node …dsh-config-reload.cjs` timeout 5 在场。
- **Escalated:** 0。Informational 注记 2 条（env 旋钮 test-only；hooks/workflow/models 整子对象 k=v 回显受 1MB 上限约束）已记入 11-SECURITY.md 审计注记，非阻塞。

## S6. 产物与编排器跳过清单（本会话零 git 写）

- **产出**: `11-SECURITY.md`（新增，frontmatter `status: verified` / `threats_open: 0`）+ 本文件追加节。
- **Commit（workflow Step 7）——跳过**：`11-SECURITY.md` + `11-AUTO-DECISIONS.md` 留给编排器原子提交（常设规则：不 commit）。HEAD=8e9ba3c。
- **STATE.md / ROADMAP.md / REQUIREMENTS.md —— 零触碰**：待编排器收口 Phase 11 完成态。

## S7. 证据指针

- `/tmp/gsd11-evidence/`（validate 前驱会话留存；本会话独立实跑 8 用例套件取新证，`ℹ tests 8 / pass 8 / fail 0 / skipped 0`）。
