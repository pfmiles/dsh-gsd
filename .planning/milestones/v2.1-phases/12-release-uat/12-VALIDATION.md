---
phase: "12"
slug: "release-uat"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-03"
validated: "2026-12-03"
---

# Phase 12 — Validation Strategy

> 依据 12-RESEARCH.md "## Validation Architecture" 与 12-CONTEXT.md（18 锁定决策）生成。
> 本 phase 零对外发布写动作；全部判据在一次性环境内机器化。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test`（Node v24.21.0），`--test-concurrency=1` |
| **Config file** | none — `tests/*.test.mjs` glob |
| **Quick run command** | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs tests/build-smoke.test.mjs tests/docs-consistency.test.mjs` |
| **Full suite command** | `npm test`（99 registered / 92 pass / 7 skip / 0 fail —— validate-phase 终态复跑实测 2026-12-03，13.5s；skip 面 = 7 条 DSH_UAT_LIVE/host 门控 UAT 用例，如实录档不冒充绿；= BUILD.md:16 CI 口径 92/7） |
| **Release-candidate evidence** | 一次性 `mkdtemp('/tmp/dsh-uat-')` 环境；真实 `~/.dsh` 只读零触碰 |

---

## Sampling Rate

- **After every task commit:** quick run command
- **After every plan wave:** full suite + 该波相关门（profile 探针/ pack-contents 等）
- **Before `/gsd-verify-work`:** full pre-publish gate chain（8 步门序）green
- **Max feedback latency:** < 15s（快速子套件）

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 12-01-T1 | 01 | 1 | PUB-01, PUB-02 | T-12-01, T-12-02 | 就绪锚（check-pins 单一真值 + 版本串链 + registry 只读面）→ 门序 ①-⑥ 串行单程，每步 exit code + 标记行同断（exit code 不作唯一判据） | smoke | `node build/lib/check-pins.mjs --offline` + `npm test` + `node --test tests/build-smoke.test.mjs` + row-probe `--host` + plugin-boot/bridge-gate + pack-contents（门序 ①-⑥，证据 00-06） | ✅ | ✅ green |
| 12-01-T2 | 01 | 1 | PUB-01 | T-12-01 | BUILD.md:16 / compat-matrix 冻结复核（预期 99 ×1 / 待矩阵实跑回填 ×2 / CI 零发布 job）+ 外部面只读录档 + index.sha 自索引 + footprint 门 | static | bash gates：buildmd-frozen / compat-frozen / matrix-live-flag / sha256 自索引 / footprint（证据 07 + gate-order.log + index.sha） | ✅ | ✅ green |
| 12-02-T1 | 02 | 2 | PUB-03 | T-12-03, T-12-04 | 第 ⑧ 步单次 prepack 发布字节候选自证：`gates: all passed (A/B/C)` + copied 76 trees ×1 + 99/0；candidate.shas 双行存档；dry-run files[] vs 真实 tar 清单 set 相等 990/990 | smoke | `npm run prepack`（单次）+ `npm pack --ignore-scripts` + shasum 双行 + tar 互核（证据 08 + candidate.shas + dry-run-interlock.txt） | ✅ | ✅ green |
| 12-02-T2 | 02 | 2 | PUB-02 | T-12-03, T-12-04 | 第 ⑦ 步一次性 profile 实装六开庭证：plugin add → dump 两 row 各恰 1 / 72 skills / 引擎双锚（VERSION 1.24.0 + runtime-identity）/ tool-surface（校准：运行时供给侧 peer 0.2.2-rc.5 wiring）/ hook live probe / ~/.dsh 指纹零漂移 | integration | `<automated>` probe bash：probe-core / probe-tool（校准） / probe-hook / probe-env（证据 09-profile-probe.log 全 PASS；live 读数降级档如实） | ✅ | ✅ green |
| 12-03-T1 | 03 | 3 | PUB-03（DOC-01 收口） | T-12-05, T-12-06 | 四件状态句「已就绪待发布（发布面三件待用户执行）」口径：PROJECT 五行 + MILESTONES 新 v2.1 段（零 Shipped）+ CHANGELOG/README 零字节改动（git 零差分） | static | bash gates：project-sentences / project-wiring / milestones-section / review-files-frozen | ✅ | ✅ green |
| 12-03-T2 | 03 | 3 | PUB-01, PUB-03 | T-12-05, T-12-06 | docs/RELEASE-1.24.0-1.dsh022.md 十步发布命令清单 verbatim 成册（registry ×3 / OTP ×3 / E404 / --target 占位符 ×1，TEXT-only 零凭据）+ 终态复跑 npm test 99/0 + footprint 恰四处 | static + smoke | bash gates：checklist-base / checklist-steps / checklist-notes + `npm test`（证据 10-final-suite.log）+ footprint（校准） | ✅ | ✅ green |

*任务行由执行期回填（计划任务 ID 落位后 reconcile）。Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] 无新测试基建缺口——既有 8 步门序全部现役（check-pins / npm test / build-smoke / row-probe / plugin-boot / pack-contents / profile 实装探针 / prepack），一次性环境惯例为现役能力。执行期实测：门序 ①-⑥ 单程全绿（证据 00-06）；⑦⑧ 波 2 全绿（证据 08-09）；复用即验证，未新增任何持久测试文件（BUILD.md:16 活体计数 ⑯ 冻结合规，99 注册恒定）。

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| registry-tgz sha1 == dist.shasum 对照、npm publish/deprecate、GitHub Release/tag、dshmarket 新 PR | PUB-03 | 需用户 OTP / 远程写权限（本 milestone 站立裁定：推后为待用户执行项） | 按 docs/RELEASE-1.24.0-1.dsh022.md 十步发布命令清单执行（本 phase 只在-phase 形态 = 命令清单 TEXT + 状态句就绪档，零执行动作） |
| 宿主级 usedPct/level/source live 读数（DEEPSEEK_API_KEY 型） | PUB-02 | 本 shell 无宿主密钥;host-free 档（工具表/schema + hook stdin envelope）已备且实测 PASS，不判红 | 清单第 ④ 步后（发布日会话）按 host-free 档同形态实测实时读数 |
| ⑦ tool-surface 的 peer 供给侧 | PUB-02 | pnpm profile 快照不链接 peer `@deepseek-ai/dsh-tools`（运行时供给侧承供） | 已按校准形态机器化闭环（wiring pinned 0.2.2-rc.5 + 已装==候选 sha256 IDENTICAL），列此仅为审计可见，非待办 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s（快速子套件；全量 13.5s）
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-03（validate-phase 终态审计；无人值守门——自动选择记录见 12-AUTO-DECISIONS.md）

## Validation Audit 2026-12-03

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 0 |
| Escalated | 2 |
