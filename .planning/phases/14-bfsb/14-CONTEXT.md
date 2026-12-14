# Phase 14: 版本串简化 - Context

**Gathered:** 2026-12-14
**Status:** Ready for planning

<domain>
## Phase Boundary

本 phase 交付：对外版本串从 `<gsd-ver>-<rev>.dsh<line>` 收窄为 `<gsd-ver>-<rev>`（`1.25.0-1` = 新方案首版）：版本解析/校验文法重写、`pins.json` 版本与内部行号解耦、文档面字样同步、升级 playbook 实现后更新（VER-04）。不发布（发布归 Phase 15）。
</domain>

<decisions>
## Implementation Decisions

### 版本串文法（里程碑定义阶段用户已锁定）
- 新形态 `<gsd-ver>-<rev>`（rev 保留为 bug 修订位）：`<gsd-ver>-1` 判定为新方案合法形态 — **Reversibility:** one-way — 发布后的版本号是公共契约；本 phase 只落 REPO 文法与字样，不发布。
- 旧形态 `<gsd-ver>-<rev>.dsh<line>` 按「历史白名单 + 回归样本」收紧判定（CHANGELOG 历史 + version.test 现有回归样本），不被完全删除 — **Reversibility:** costly — 解析器兼容历史版本是插件升级路径的真实约束。
- 历史版本号 `1.x.y-*.dsh022` 在历史记录(如 CHANGELOG 历史条目)中原样保留、不改写 — **Reversibility:** one-way — 历史发布事实不可改写。

### pins 与守卫（用户已锁定）
- `pins.lines` 键保留为纯代号（内部工程键，与宿主版本无机械关系），值结构（三钉/`dshRange`/bridge/peer）原样不动；仅新增顶层「当前内部行」指示字段 — **Reversibility:** costly — check-pins 与 compat 矩阵回溯的对照语义必须以不漂移方式迁移。
- `check-pins` 的（g）`engines.dsh` === `dshRange`、（h）`"*"` 回缩断言、三钉等值、WR-06 矩阵回溯**全部原样保留**——仅行定位改由顶层指示字段 — **Reversibility:** costly — 这些是安装兼容面 fail-closed 断言，弱化即回归。
- `engines.dsh` 恒 `"*"` 最大容忍度不变 — **Reversibility:** one-way — 安装成功率优先的用户既定裁定。

### 文档面（用户已锁定）
- VER-03 范围精确：README 版本声明节、CHANGELOG 头部版本方案段、BUILD.md §⑨、PROJECT 状态句/技术上下文、发布清单模板（`docs/`）。范围外不扩散。
- VER-04 顺序（用户裁定）：**实现完成后**（VER-01..03 落地后）更新 `docs/GSD-UPGRADE-PLAYBOOK.md`——§2 版本串条目改新文法、删除「换行旋转」清单、补入本轮新经验。

### Decided autonomously
- [pins 字段名] Q: "顶层当前行指示字段叫什么?" → Selected: "`currentLine`（string，值 == 某个 `lines` 键名，如 \"022\"；与 Phase 13 研究面命名一致）" — 单 JSON 键 + check-pins 读点全在 REPO 内，改名成本≈0。
- [实现载体] Q: "文法重写在哪个模块?" → Selected: "`build/lib/` 下现有版本解析/校验实现（check-pins 与 version.test 共用面），以测试先行驱动" — 纯模块内重构，可回滚。
- [切分] Q: "四个需求切几个 plan?" → Selected: "VER-01/VER-02 合一个实现 plan（14-01，文法+pin 解耦互锁）、VER-03 文档面单独一个 plan（14-02）、VER-04 playbook 收口单独一个 plan（14-03，必须在 14-01/02 完成后）" — 纯编排，调整无代码代价。

### Claude's Discretion
- 具体代码形态、字段校验方式、测试矩阵组织由实现者裁量，但必须满足本文件与 ROADMAP Phase 14 成功判据 1–4。
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- 版本判定现状集中在 `tests/version.test.mjs` 与 `build/lib/check-pins.mjs`（对照器，fail-closed exit 2）；`build/assets/pins.json` 形态见 13-CONTEXT。
- `docs-consistency.test.mjs` 是对文档面版本字样的现有锚守卫（双语锚体系）——VER-03 需同步其锚字面。
- `.planning/milestones/v2.1-phases/12-release-uat/`（归档）含发布清单与状态翻转的成熟流程，Phase 15 复用，本 phase 不提前动。

### Established Patterns
- 发布清单模板在 `docs/`（发布执行时按版本填充；VER-03 改其版本串格式字面）。
- 旋转纪律（Phase 11 决策 0a）：任何锚旋转须同波旋转对应活体令牌锚；多头改动一次到位。

### Integration Points
- 全链字面面：README / CHANGELOG / BUILD.md / PROJECT / docs 模板（VER-03）；pins.json + check-pins.mjs + version.test.mjs（VER-01/02）；playbook §2/§3（VER-04）。
</code_context>

<specifics>
## Specific Ideas

- 升级 playbook 的 §2 版本串条目是旧文法，VER-04 按新文法重写并删除已不适用的「换行旋转」清单项（旋转对象清单归 Phase 13/14 现实形态）。
- Phase 13 若证实 skills/hooks 计数有变，其计数旋转（README/BUILD.md 锚）在 Phase 13 内完成；Phase 14 只负责版本串字样，不去重复旋。
</specifics>

<deferred>
## Deferred Ideas

- 发布面（npm publish / GitHub Release / tag / 状态翻转）→ Phase 15。
- dshmarket、deprecate：不动（用户裁定）。
- 0.2.3/更多 DSH 矩阵扩展：不做（Out of Scope）。
</deferred>
