# Phase 17 — PLAN-CHECK 记录

**Checked:** 2026-12-27（planning 波现场，3 计划合一记录，revision 第 1 轮收敛）
**Plans:** 17-01 / 17-02 / 17-03（`.planning/phases/17-release-close-out/`）
**Role note:** 本会话为 planner 子代理（委派深度已耗尽、不派孙代理）——researcher / planner / plan-checker 三角色按各自 contract 在本会话内依次内联执行，检查口径未合并（每计划 verify 全部按 checker 维度逐项执行）。证据本文件 + 计划内 verify 门 + 本会话现场监控输出。
**先例:** 15-PLAN-CHECK（同构）+ 16 轮计划修订教训（grep -c 陷阱 → canonical `grep -oF/-oE … | wc -l` 匹配计数）。

## 机器检查（本会话现场）

| 检查 | 结果 |
|---|---|
| `frontmatter.validate --schema plan` ×3 | **valid: true ×3**（missing=[]、invalidValue=[]；17-01/02/03 全过） |
| `verify.plan-structure` 17-01 | **valid: true**，0 errors，0 warnings，task_count 3 |
| `verify.plan-structure` 17-02 | **valid: true**，0 errors，1 warning（R4 advisory，见下） |
| `verify.plan-structure` 17-03 | **valid: true**，0 errors，1 warning（R4 advisory，见下） |
| 全部内嵌 `<automated>` bash 体 | 40/40 **bash -n 全过**（逐件提取 → 按执行语义单层双引号解转义 `\\→\ \$→$ \"→"` → `bash -n -c <body>`；解转义口径 = 调用 shell 消费 `bash -c "…"` 后传给 bash 的真实形态；失败件 0） |
| 内嵌 node payload | 3/3 已现场复跑或等同形态（⑦ 命名机判已实跑 `naming-check: PASS`；versions 解析门、dry-run interlock 抽取与 15-01 同形同库） |
| check verify-failure-directions | **ok**：40/40 runnable `<automated>` 均带 `<fails_when>` 且点名可观察失败信号（FAIL 文案串 + exit 码）；counts blocker 0 |
| check verify-command-paths | `not_applicable`（无破坏性路径面；无 blocker finding） |
| grep/count 门 [HEAD=] 基线 | 现场跑过并入 plan：naming-check PASS、check-pins exit 0 + `pins: all consistent (line dsh022)`、pkg.version==1.26.0-1、registry latest==1.25.0-1 / versions==5 / 1.26.0-1 缺席、skip 三档 2/2/5（16-03 三方基线）、全量 102/93/0/9（16-03/review-r0/verify 三 stdout）、run-gates `GATE_C_EXPECT_SKILLS`=3、BUILD.md 预期 N=1 + N:N 自对=1、PROJECT 旧句 `Phase 17 发布与收尾（待）`=1、MILESTONES 已发布=6、dshmarket `1.25.0` 引擎注记=1、on-crash `1.24.0` 三处（F-16-02 面） |
| threat-ID 唯一性 | T-17-01..06 + T-17-SC 各自恰 1 次，零重号 |
| tracked-source 核对 | files_modified 全部路径 ∈ tracked 源码（BUILD.md / CHANGELOG.md / .planning/PROJECT.md / .planning/MILESTONES.md / docs/dshmarket/README.md 逐一 `git ls-files --error-unmatch` 命中）；*SUMMARY/HANDOFF 为新增文件；零 gitignored 镜像面 |
| Requirements coverage | PUB-01 → 17-01、PUB-02 → 17-02、PUB-03 → 17-03，各 `requirements:` 恰 1 次 |
| CI 实况锚 | run 52070775746 @ 6a334d7（七格全 success 含 1.25.0 回归档）——17-02 Task 1 硬闸的 planning 基线；执行期现场读回为准 |
| 不写 STATE/ROADMAP | 三 plan 均只核不碰（17-03 readonly-faces 门钉死）；ROADMAP 勾齐归引擎 transition |

## Coverage Summary

| Requirement | Plans | Status |
|-------------|-------|--------|
| PUB-01 | 17-01 | Covered（门序 ①-⑧ + 候选自证 + profile 六庭 + BUILD.md:16 回填 + 纯性守卫 rehearsal + 独立 verifier 判定面） |
| PUB-02 | 17-02 | Covered（CI_GREEN_SHA 硬闸双形态 + 纯性守卫 + Source-token 自动路径/E401→HANDOFF 双分支 + 三腿对照 + Release 四字段 gh api 回读 + 零 deprecate/dshmarket） |
| PUB-03 | 17-03 | Covered（CHANGELOG 发布日核对 + PROJECT/MILESTONES 翻转 + ROADMAP 只核 + F-16 三条闭环 + milestone-2.3 口径 + §11 exit criteria 七项 + audit 链触发器） |

| Plan | Tasks | Wave | deps | autonomous | verdict |
|------|-------|------|------|------------|---------|
| 17-01 | 3（tracer+auto+auto） | 1 | [] | true | Valid |
| 17-02 | 3（auto+auto+auto） | 2 | [17-01] | true（HANDOFF 分支为 plan 内合法停驻终态） | Valid |
| 17-03 | 2（auto+auto） | 3 | [17-02] | true | Valid |

## Dimension 复核（checker contract 内联执行摘记）

1. **Requirement Coverage** — PASS：ROADMAP 3 ID 各入一 plan 且任务组回指。
2. **Task Completeness** — PASS：8/8 任务 files/action/verify/done 齐；40 verify 全自动且带 `<fails_when>` 点名信号；acceptor 断言全部落在 exit 码/计数/字节/标记行可判面；每任务 `<read_first>` 具名源行。
3. **Dependency Correctness** — PASS：17-01 → 17-02 → 17-03 线性；wave = max(deps)+1；files_modified 跨波零重叠（BUILD.md 只在 17-01、CHANGELOG 只在 17-03）。
4. **Key Links Planned** — PASS：17-01 候选 → 17-02 三腿真值源链；CI_GREEN_SHA → publish/Release 同一值链；:16 回填 → 17-03 F-16-01 只核链；16-REVIEW-DISPOSITION 三条 → 17-03 闭环。
5. **Scope Sanity** — PASS：3/3/2 tasks；estimate 46k-51k / confidence=low（estimate-calibration 现场 factor=1、sample_count=0 → 直报 low）。
6. **Verification Derivation** — PASS：must_haves.truths 每条可执行证据串；prohibitions descriptor-less 显式 unverified（specless fallback 合规）。
7. **Context Compliance** — PASS：锁定决策逐条入 decisions_applied（发布裁定全量 §2 / 门序 / token 通道 / F-16 归属 / D-14）；Deferred（deprecate/dshmarket/SOP 字面/web 升级/仓库外清单）零进入 plan 执行面。
8. **Cross-Plan Data Contracts** — PASS：candidate.shas/stats/interlock（17-01 产 → 17-02 腿3 消费）；CI_GREEN_SHA（17-02 产 → 17-03 只核引用 + §11 表）；发布日（17-02 SUMMARY 产 → 17-03 日期门消费）。
9. **Research Resolution** — PASS：17-RESEARCH F-1..F-8 全附判据 + 本 round 差异五条（无 CI 修复片 / 自动 token / :16 实测定值 / 宿主 0.3.0-rc.4 漂移 / 无仓库外清单）。
10. **CLAUDE.md** — SKIPPED（repo 无 CLAUDE.md；项目规范 = GUIDE/PLAYBOOK + CONTEXT 已并入 plans）。

## Advisories（已处置/记录）

1. **R4 warning ×2（已处置，同 15-PLAN-CHECK advisory #1 口径）**：`verify.plan-structure` 对 17-02/17-03 各报一次 git-in-pipeline 启发式。触发面 = ①17-02 纯性守卫 `git diff --name-only … | grep -Ev …`（§7.2 GUIDE verbatim 守卫形态，grep 即断言、`&& {…exit 1}` 闭环 fail-closed——启发式不穿透 `&&`/`||` 链路语义）；②17-03 的 git status 捕获后 printf|grep 消费形态（捕获变量 + `$?` 显式判）。两处均无「git 失败被吞」盲区（PASS 行必落 log / 捕获状态即判），与 15-01/15-02 接受的同一 advisory 类同源，无遗留盲区。
2. **初检阻断级发现（第 1 轮已修，第 2 轮归零）**：①17-01/17-03 两处 `grep -cF … ==N` 精确计数（R1 陷阱：grep -c 计行不计次）→ 已改 canonical `grep -oF … | wc -l`；②17-03 含 `1.26.0` 字面 + 负向类 accept 判定 → 加 `<!-- planner-discipline-allow: 1.26.0 -->`；③npm view 读回 `| tail -1` 形态 → 改 capture-then-filter。第二轮 17-01 全净、17-02/17-03 各仅剩 1 条 R4 advisory。

## Orchestration 面（与 lead 约束对齐的记录）

- **不写 STATE.md / ROADMAP.md**（lead 禁改清单）：三 plan 只核不碰（17-03 readonly-faces 门）。
- **ROADMAP 进度勾齐归引擎**：transition/phase.complete 由 lead 引擎执行。
- **执行者零 git 写（LD 0）**：footprint 门按「未提交携带面」校准；17-02 的 publish/dry-run/gh release 是 registry/GitHub 面写（非 git 工作树），tag 由 gh server-side 建；17-01/17-03 波界推送 + milestone-2.3 tag/push 执 = 编排器（口径 verbatim 在 17-03 Task 2 E 与 SUMMARY）。
- **commit_docs=true**：研究件（17-RESEARCH/17-CONTEXT）+ plans + PLAN-CHECK + N-AUTO-DECISIONS 分提交；conventional commit、显式文件列表、禁 `git add -A`；不提交 ROADMAP/STATE/REQUIREMENTS。
- **无 push**（lead 统一推）；不跑 phase transition。
- **独立 verifier**：由 lead 在 17-01/17-02 执行波后另派独立子代理逐条重推（执行者与判定者分离，§15）。

## VERIFICATION PASSED

**Phase:** 17-release-close-out（发布与收尾）
**Plans verified:** 3/3
**Iterations:** 2（初检 R1 精确计数陷阱 ×2 + 禁用字面 + tail 管道形态 → 一轮 revision 后全绿）
**Status:** All checks passed（0 blocker；R4 advisory 2 条有处置；40/40 automated 体 bash -n 全过）
