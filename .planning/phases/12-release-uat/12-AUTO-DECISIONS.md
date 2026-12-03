# 12-AUTO-DECISIONS — validate-phase (Nyquist) 无人值守裁定记录

Phase: 12-release-uat · 2026-12-03 · Workflow: gsd-validate-phase（State A — VALIDATION.md draft 审计填充）

> 范围：本文件只记本 validate 会话的自动选择与审计发现；不提交（编排器波后原子提交）、不触碰 STATE/ROADMAP/REQUIREMENTS。

## 1. 用户门（AskUserQuestion）自动选择

工作流 Step 4 的 gap-plan 用户门按环境裁定跳过（DO NOT ask），自动取**推荐档**。gap 分类与本轮处置：

| Gap | Requirement | 分类 | 自动选择 |
|-----|-------------|------|----------|
| 发布面写动作（registry sha1==dist.shasum 对照、npm publish/deprecate、GitHub Release/tag、dshmarket 新 PR） | PUB-03 | MISSING（by-design，需用户 OTP/远程写权限） | Skip → manual-only（VALIDATION.md Manual-Only 表已在档；本 milestone 常设裁定：zero external publish actions） |
| 宿主级 live 读数（DEEPSEEK_API_KEY 型 usedPct/level/source） | PUB-02 | MISSING（by-design，本 shell 无密钥） | Skip → manual-only（host-free 档已备且实测 PASS，不判红） |

其余全部 PUB-01/PUB-02/PUB-03 机器面 COVERED（既有 8 步门序 + 16 个测试文件），无新增持久测试（BUILD.md:16 活体计数 ⑯ 冻结；expected "Gaps found: 2 / Resolved: 0 / Escalated: 2" 已 append 至 12-VALIDATION.md Validation Audit 块）。

## 2. 角色代理派发降级

工作流 Step 5 的 gsd-nyquist-auditor 子代理因**委托深度已至上限（remaining 0）**无法派发；按环境裁定改为 inline 执行完整 compact contract（`gsd-core/agents/gsd-nyquist-auditor.compact.md`：load_context → analyze_gaps → generate_tests → run_and_verify → report）。adversarial stance 保持：每条 gap 先假设未覆盖，直到实测通过。审计结果 = `## GAPS FILLED` 语义（0 新增测试，机器面全部既有覆盖实测 green）。

## 3. 实跑验证证据（本轮 validate-phase 会话，不 recreate 波次产出）

- `node build/lib/check-pins.mjs --offline` → exit 0 + `pins: all consistent (line dsh022)` ✅
- `npm test` 全量 → 99 registered / 92 pass / 7 skip / 0 fail，13,521 ms ✅（= wave 证据基线；pass 面 90→92 如实——BUILD.md:16 注记口径）
- 候选 tgz `/tmp/dsh-uat12-evidence/dsh-gsd-1.24.0-1.dsh022.tgz`：sha1 `84c34474d87688bf7c6a1d916ed318e9d6b6d322`（== baseline）、4,949,752 B、tar 990 entries ✅
- 证据册 index.sha 校验：8/9 OK；`gate-order.log` FAILED 为**预期漂移**（wave-1 封册后被 12-02 计划 Task 2 合法追加 ⑦⑧ 行，12-01/12-02 SUMMARY 明文记载，非篡改）——记录不修册（波次产出不 recreate）
- 09-profile-probe.log：probe-core / tool-surface (calibrated) / hook-live-probe / probe-env 全部 PASS ✅ 六开庭证成立
- home-before.fp = `f177129768694d055240aa838e3180866cc1490d`（== baseline 指纹）✅
- `git status --porcelain -- README.md CHANGELOG.md BUILD.md .github/workflows/compat-matrix.yml` 空 → README/CHANGELOG zero-diff、BUILD.md:16 冻结成立 ✅
- BUILD.md:16 锚实测：`预期 99` ×1、`待矩阵实跑回填` ×2，本行未编辑 ✅
- 无 watch-mode 旗标（npm scripts = `node --test --test-concurrency=1`）✅

## 4. VALIDATION.md 变更摘要

- frontmatter：`status: draft→validated`、`nyquist_compliant: false→true`、`wave_0_complete: false→true`、新增 `validated: "2026-12-03"`
- Test Infrastructure：Full suite 行更新为终态实数（99/92/7/0；原 90/9 为执行前基线）
- Per-Task Map：占位行 `12-NN-01` → 6 条实体行（12-0X-T1/T2 ×3 plans，Status 全 ✅ green）
- Wave 0：勾选 + 执行前 fulfill 说明；Manual-Only：措辞对齐 docs/RELEASE-1.24.0-1.dsh022.md，新增 tool-surface 审计可见行；Sign-Off 全勾 + Approval 落 dated
- Audit trail 由 `gsd_run query verification.append-audit` append（Gaps 2 / Resolved 0 / Escalated 2）

## 5. 明确跳过 / 保留给编排器（本会话不写）

- STATE.md / ROADMAP.md / REQUIREMENTS.md（用户常设规则：不修改不 commit；当前 porcelain 仅 ` M .planning/STATE.md` —— 编排器携带面）
- 零 git 写：本会话无 add/commit/push/stash/checkout/reset
- 零对外发布动作：publish/deprecate/Release/PR 全数待用户（checklist TEXT 已由 12-03 成册）

---

# 12-AUTO-DECISIONS — secure-phase (Security) 无人值守裁定记录（第二次会话，append）

Phase: 12-release-uat · 2026-12-03 · Workflow: gsd-secure-phase（State B —— 无 12-SECURITY.md、3 PLAN 含 threat_model、3 SUMMARY 在档;产出 12-SECURITY.md）

## 6. 用户门（Step 4 threat plan）自动选择

threats_open == 0 与 register_authored_at_plan_time == true 与 asvs_level == 1 → 短路径规则命中,无需 present-threat-plan 用户门;即使命中 open 门也按环境裁定 DO NOT ask。自动选项 = "Verify all open threats"（等效 inline 验证执行）。

## 7. 角色代理派发降级 + inline auditor

- gsd-security-auditor 子代理因**委托深度已至上限（remaining 0）**无法派发（与 §2 同因）;按环境裁定改为 inline 执行完整 compact contract（`gsd-core/agents/gsd-security-auditor.compact.md`:load_context → analyze_threats → verify_and_return）。
- 输入:3 PLAN `<threat_model>` 注册表 T-12-01..06;config `security_asvs_level=1` / `security_block_on=high`;SUMMARY 无 `## Threat Flags`。
- adversarial stance 保持:每条 mitigation 先假设缺席,直到实测证据闭合(见下)。
- 返回语义:`## SECURED`,threats_open: 0,Closed 6/6,ASVS Level 1。

## 8. 本轮实测复核实录（不 recreate 波次产出,只读+复算）

- 候选 tgz 盘上字节:sha1 `84c34474d87688bf7c6a1d916ed318e9d6b6d322` == candidate.shas 行 1;sha512 `d38a5b7e…cc4baf` == 行 2;tar 条目 990 == dryrun.files 990 == dryrun.tar 990(cmp 全同)== dryrun.json files[] 990;08-prepack.log 恰 1 次 prepack + `gates: all passed (A/B/C)`。
- index.sha 复核 8/9 OK;gate-order.log FAILED = 封册后合法追加 ⑦⑧ 行漂移(§3 同源,Summary 明文记载),记录不修册。
- home-before.fp=`f177129768694d055240aa838e3180866cc1490d` 盘在,probe 后 before==after。
- docs/RELEASE-1.24.0-1.dsh022.md 本会话重跑 node-literal 守锚 15/15 PASS;活凭据扫描 none;git porcelain 无该文档漂移(0d96790 在册)。
- 证据册全册凭据面扫描:零实值(仅 gate 条件名提法,如 DEEPSEEK_API_KEY 缺席说明)。

## 9. 12-SECURITY.md 产出与裁定

- 新建 12-SECURITY.md:frontmatter `status: verified` / `threats_open: 0` / `asvs_level: 1`;Trust Boundaries 6;Threat Register 6 条全 closed;Accepted Risks Log 2 条(AR-12-02 ← T-12-02 low accept;AR-12-06 ← T-12-06 medium accept,deferred-by-design);Audit Trail 1 行 + inline auditor 附注;Sign-Off 全勾。
- 审计附注显式记录 gate-order.log post-seal append drift 为本 phase 唯一天然证据面漂移、非篡改。

## 10. 明确跳过（本会话不写）

- 工作流 Step 7 commit(`gsd_run query commit`):按环境裁定跳过,零 git 写(编排器波后原子提交口径)。
- STATE.md / ROADMAP.md / REQUIREMENTS.md:用户常设规则,零触碰(STATE.md 的 porcelain ` M` 为编排器携带面,未动)。
- 无 add/commit/push/stash/checkout/reset,无对外发布动作。
