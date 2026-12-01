---
phase: "9"
slug: "real-uat"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-01"
---

# Phase 9 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Seeded by plan-phase 5.5; per-task rows backfilled during execution (六-04 同款回填形态).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node built-in `node --test`(glob 形态:`tests/*.test.mjs`,`--test-concurrency=1` 不可省) |
| **Config file** | `package.json` scripts(`test` / `prepack`);活体计数 `BUILD.md:16`(现行 77) |
| **Quick run command** | `node --test --test-concurrency=1 tests/version.test.mjs tests/context-budget.test.mjs` |
| **Full suite command** | `node --test --test-concurrency=1 tests/*.test.mjs && node build/lib/check-pins.mjs --offline` |
| **Estimated runtime** | ~90 seconds(full;BUILD.md:16 实测族) |

---

## Sampling Rate

- **After every task commit:** 跑一次目标面判定命令(该 task 的 verify 行;发布面 task = `npm view`/`gh` 等标记行 grep)
- **After every plan wave:** `node --test --test-concurrency=1 tests/*.test.mjs`(post-merge build gates 同波)
- **Before `/gsd-verify-work`:** Full suite green + `check-pins --offline` 全绿
- **Max feedback latency:** ~90 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 09-03-T3 | 09-03 | 3 | VER-02 同源读数 | — | tokenMeter/投影只读,判据脱敏 | 现场探针 | `CTX9 DIFF` 全零(差分/contextWindow 相等,09-RESEARCH:154) | 探针在仓 `build/lib/ctx-budget-probe.mjs` ✅ | ⬜ |
| 09-03-T3 | 09-03 | 3 | VER-02 跨界 advisory | — | advisory 只告知不硬拦 | 现场 UAT | `"level":"notice"+` ∧ 锚串「由用户开新会话继续」∧ `"name":"read_context_budget"` 三合取 | 注入块已锁(gsd-progress:81/100)✅ | ⬜ |
| 09-03-T3 | 09-03 | 3 | VER-02 deferred ①②③(health 报告/42% 复核/双层分工) | — | 宿主 config 只读重算 | 现场探针 | `/gsd-health --context` 三子项;42% = `floor(min(w*ratio, w-reservedOutput-headroom))/w` 现算 | — | ⬜ |
| 09-01-T2 | 09-01 | 1 | VER-03 全量测试 | — | — | automated | `node --test --test-concurrency=1 tests/*.test.mjs`(77 注册,fail 0) | ✅ | ⬜ |
| 09-01-T2 | 09-01 | 1 | VER-03 check-pins | T-09-SC | fail-closed registry 断言 | automated | `node build/lib/check-pins.mjs --offline`→`pins: all consistent (line dsh022)` | ✅ | ⬜ |
| 09-01-T2 | 09-01 | 1 | VER-03 72 skills / gates | — | gates A/B/C 内嵌 | automated | `node build.mjs`→`gates: all passed (A/B/C)` + `(72 total)` | ✅ | ⬜ |
| 09-01-T3 | 09-01 | 1 | VER-03 hooks 两行 | — | same-manifest 两行全活 | automated | `node build/lib/row-probe.mjs --profile <gsdtest> --dsh 0.2.2-rc.5` | ✅ | ⬜ |
| 09-02-T1 | 09-02 | 2 | VER-03 矩阵 7 格 | — | 全部 install-ok、无 reject 格 | CI | GHA 新矩阵 run 7/7 success(D-06 硬闸) | workflow 在仓 ✅ | ⬜ |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] gsdtest profile 重建(现场真空:`~/.dsh/profiles/` 仅 web)→ 发布后 `dsh plugin --profile gsdtest add dsh-gsd` + `--patch` 探针 overlay + `dsh gsdtest --port 3091 --no-open`
- [ ] 人类 `npm login`(现 E401;发布/deprecate 写面的硬前置,09-RESEARCH:93)
- [ ] push 到 GitHub(纪律命令 + HTTP/1.1 降级预案)→ GHA 七格新矩阵 run 触达
- [ ] `/tmp/gsd09-pump/` 填充件 + `/tmp/gsd09-probe.yml` + UAT 任务文案备料(等待期并行)
- [ ] UAT 会话 `request/context.contextWindow` 实测(跨档预算公式的输入,不入判据硬值)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 3091 真实会话双轨 UAT(阈值覆盖预验 + 字面跨界终证) | VER-02 | 需用户在 3091 开新会话下达一次任务(D-04 狗食分工) | 编排器备料任务文案;证聚 = 探针落盘 + session 记录行级 grep 三合取(09-RESEARCH:168-169) |
| `/gsd-health --context` 端到端报告 | VER-02 deferred ③ | 真实会话内真跑,非静态锚 | 3091 会话内跑,报告含三子项,tokenMeter 不可用如实 unavailable |
| npm publish / deprecate | D-01 | 写面不可逆 + OTP/2FA 人类 gate | 前 `npm login` 重鉴权;后 `npm view`/`dist-tags` 标记行核对;传播窗口一次 404 不判红 |
| GitHub Release / dshmarket PR 合并 | D-01 | 人类合并 / 外部 review | `gh release create --target PUBLISHED_SHA`(无 `-p`);PR 单文件 description 刷新 |
| GHA 七格首绿确认 | D-06(VER-03) | 外部 CI,结果只读 | `gh run view --json conclusion,jobs` 判 7/7 success,只认 push 后新 run |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 90s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
