---
gsd_state_version: "1.0"
milestone: v2.0
milestone_name: 上下文预算
current_phase: 06
current_phase_name: GSD 1.23.0 基线迁移
status: In progress
stopped_at: Phase 6 planned — 4 plans in 4 waves, ready to execute
last_updated: "2026-11-27T12:58:17.966Z"
last_activity: 2026-11-27
last_activity_desc: Milestone v2.0 initialized (requirements + roadmap approved)
state_head: 866b417cab2d4fad45772d358d450711bfd931ab
progress:
  total_phases: 4
  completed_phases: 0
  total_plans: 4
  completed_plans: 0
  percent: 0
---

# STATE: dsh-gsd

## Current Position

Milestone: **v2.0 上下文预算** — in progress（2026-11-27 起）
Phase: 06 (GSD 1.23.0 基线迁移) — READY TO EXECUTE
Plan: —
Status: v2.0 已按严格流程重开（手工推进，auto_advance=false）；等用户触发 Phase 6 的 discuss/plan
Last activity: 2026-11-27 — 按用户要求把 v2.0 重开为严格流程：Phase 6–8 状态回退为 pending，先前的直改提交保留为代码现状（是否回退待用户决定）

Progress: [░░░░░░░░░░] 0% — Phase 6 context gathered（v2.0 共 4 个 phase）

## Project Reference

See: [.planning/PROJECT.md](PROJECT.md)（2026-11-27 v1.0 收官后的完整演进复核）

**Core value:** 一条命令装好、声明式可回滚的 GSD —— 如果其他都失败，`dsh plugin add dsh-gsd` → 重启 → `/gsd-health` 可用这条链路必须成立。
**Current focus:** v2.0 —— 基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`，并交付 `read_context_budget`（`ctx.tokenMeter` 真数字 → agent），GSD skill 在 50% 主动腾挪、宿主 80% 压缩兜底。v1.0 已发布：npm `dsh-gsd@1.20.1-1.dsh022` + GitHub Release + dshmarket 收录。

## Artifacts

- 归档（`.planning/milestones/`）：`v1.0-ROADMAP.md` / `v1.0-REQUIREMENTS.md` / `v1.0-STATE.md` / `v1.0-phases/`（5 个 phase 目录，95 个文件）
  - **`v1.0-STATE.md` 是本文件的历史快照**：v1.0 的逐阶段叙事、`## Progress Log`、`## Performance Metrics`（每计划耗时/任务数/文件数）、以及 60 余条带理由的 `## Decisions` 都在那里。本文件保留当前状态与仍需记住的结论。
- 里程碑记录：[MILESTONES.md](MILESTONES.md) —— 含 `Known verification overrides`（5 份 digest 过期，非判定被推翻）、`Known gaps`（10 个无承保 phase 的需求 ID）、`Open items carried forward`
- 复盘：[RETROSPECTIVE.md](RETROSPECTIVE.md)

## Key Decisions（已锁定）

1. 名称 `dsh-gsd`（registry 主流形态，repo/npm/条目三处同名）
2. 引擎资产嵌入插件包（版本自锁），GSD 升级 = 发新插件版本
3. 全局 gsd_run 不安装；skills 用 `$DSH_PROFILE_DIR/node_modules/dsh-gsd/...` 路径
4. hooks 桥接走 bundle patch YAML 行（`ctx.plugin` 已证不订阅事件）
5. secret-read-guard 保持上游 basename 行为
6. ~~开发隔离：GSD phase 只在 3091 验证实例驱动，主 profile 须等 Milestone 稳定通过~~ → **已满足**：v1.0 全程在 3091 完成，插件随后装到 `web` / `headless`
7. install-gsd-dsh.sh 保留作迁移/离线保底
8. `--test-concurrency=1` 三处齐备（`test` / `prepack` / CI 全量步），并由逐处计数断言守护
9. 推送一律显式 HTTPS + `gh auth git-credential`（`origin` 保持 SSH 不动）；registry 读写一律显式 `--registry https://registry.npmjs.org/`
10. 判据环境一律一次性 `mkdtemp('/tmp/dsh-uat-')`，真实 `~/.dsh` 只读 —— 否则 home 级旧源会静默满足判据

## Open blockers（移交下一里程碑）

- **Phase 02 遗留 3 条 code review finding（`open`，`02-REVIEW-DISPOSITION.md` 记 open:3/total:10）**：WR-05 零匹配 `workflow_dispatch` 使 4 格全 skip 而 run 不红；WR-06 `pins.matrix.dsh` 轴值未回溯 `pins.lines`（幽灵轴）；IN-04 矩阵门哨兵 ⑦ 只断 token 存在、不断布尔语义且未覆盖 `uses` 步
- `dsh-gsd@0.0.0-stage` 未 deprecate（registry 对该版本 `PUT` 返回 E404；`dist-tags.latest` 不受影响）
- CI 从未设 `DSH_UAT_LIVE` ⇒ ①②两个 live 用例在 CI 恒 skip
- `gsd-p3-release` profile 是 CR-01 修复前形态（0 个 `gsd-*` 技能来源），待裁决（重装 or 删除）
- README 状态句过时（DOC-01）；`05-UAT.md` 与 `verify-work.md:368` 产物同名（PLAN-01）

## Operator Next Steps

- Start the next milestone with /gsd-new-milestone

## Session

**Last session:** 2026-11-27T12:58:17.941Z
**Stopped at:** Phase 6 planned — 4 plans in 4 waves, ready to execute
**Resume file:** .planning/phases/06-gsd-1-23-0/06-01-PLAN.md
