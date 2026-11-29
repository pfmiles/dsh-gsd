# Phase 8: skill 接线与分层文档 - Research

**研究日期:** 2026-11-30
**域:** DSH 插件构建期注入（`build.mjs`）文案收口 + 双语 README 双层分工 + docs-consistency/`BUILD.md:16` 防漂移 + 一次性 profile 取证
**置信度:** HIGH — 全部改动对象（`build.mjs` 注入块、README 双语段、两条测试、BUILD.md:16、探针）本会话已逐行读取原文；取证链沿用 Phase 7 已实测的五步序列，无需主机外部规格。

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** 处置表**维持现表**（`build.mjs:114-118` 逐字不动档位语义）：`ok` 继续 ｜ `notice`(≥50%) 收尾当前任务、不再开新的大块工作，下一个波界腾挪 ｜ `warn`(≥65%) 立即把剩余工作写进磁盘状态、换新会话继续 ｜ `critical`(≥75%) 停手、保存状态并告知用户 ｜ `unavailable` 如实说明原因、退回 prose 估算继续。**advisory only**——只告知、不硬拦（REQUIREMENTS Out of Scope 锁定）。否决了"向引擎原生 `context_guard_mode` 措辞靠齐"（另一套刻度，已用对齐说明并存，见 `<canonical_refs>` 引擎条目）。— **Reversibility:** reversible — 文案改动只触注入块与 docs-consistency 锚句，随改随验。
- **D-02:** 调用频次取**字面语义**：每次**波界 + 每次阶段门**各调用一次 `read_context_budget`；计划内其它节点（review gate / verifier / regression gate）**不增加**调用。
- **D-03:** 「换新会话」的**主体写明"由用户执行"**（DSH agent 无自换会话能力）：notice/warn 两行改为「告知用户、由用户开新会话继续」。Phase 9 真实 UAT 的交接路径依赖此主体表述。
- **D-04:** skill 侧注入文案**只中文**（`level` 值、工具名、字段名保持英文）；中英对称由 README 承担（CTX-05 原义）。

- **D-05:** **维持文末独立章节**形态（marker 定界 `<!-- gsd:context-budget begin/end -->`，构建期 strip→re-add 幂等），**不织入**上游正文的 CHECKPOINT 模板。零侵入保证长期追随 GSD 升级（每版全新 staging + 重放注入）。
- **D-06:** `tests/docs-consistency.test.mjs` **新增锚句断言**：锁 README 中英双层分工段（含「skill 50% / harness ~80%」句与 D-10 的 42% 例证句），并可将注入表关键词纳入锚点——文案漂移必红。与既有 16 条同库同风格。
- **D-07:** 上游升级把三份目标 skill 改名/删除时**维持现行为**：`injectContextBudget` `console.error` 警告 + `build-smoke` 3×1 marker 断言兑底（测试红 ⇒ 发版前必被发现），**不改判构建失败**。

- **D-08:** README（双语）与注入表补 Phase 7 D-13 的短限定：兜底距离是「**ratio 空间估算、偏乐观、只作参考**」——不得暗示真实压缩点。现状文案「~80% 才做 lossy 压缩 / 就是距这条兜底线的百分点」需按此改写。
- **D-09:** critical 行**写入理由句**：真实压缩点受 headroom 拖累可能**早于 ~80%**（`floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))`，`headroomTokens` 默认 65536），75 停手是**安全余量**而非 5 个点的精确算术。
- **D-10:** 具体数字**写入 README 双语**作例证：128k 窗口实际触发约 **42%**（Phase 7 实测推导）。注意：此数随宿主 headroom/ratio 配置变化，宿主升级时必须与 `check-pins` 同步复核（D-06 的锚句会把过时值暴露为红）。

- **D-11:** Phase 8 证据层级 = **静态 + 安装**：① build-smoke 3-marker 断言（已有）；② 一次性 `mkdtemp('/tmp/dsh-uat-')` profile 安装后 gsd-health SKILL.md 含自检段；③ 工具表探针（沿用 Phase 7 D-15 手法：一次性 profile 内跑探针读 `ctx.tools.schemas()`，打出 `read_context_budget` 的 name / parameters / output schema）。**真跑** `/gsd-health` 会话（看报告真含自检段）与灌内容跨 50% 后的 advisory **留给 Phase 9**（VER-02，避免重复构造凭据环境——历史有 `MISSING_CREDENTIAL` 障碍）。
- **D-12:** health 注入段**逐字点名 CTX-06 三子项**：工具是否已注册 / `tokenMeter` 是否可用 / 当前会话读数——`available:false` 写具体 `reason`、不可用如实报 unavailable 不判失败。
- **D-13:** 自检段在报告中**固定小节标题**（`## Context self-check`），使 Phase 8/9 判据可证（产物可 grep）；unavailable 也照常落段、在段内写 reason。

### Claude's Discretion

- docs-consistency 锚句的具体措辞、条数与注入表关键词选择（约束：漂移必红、双语同步即可）
- 注入文案按 D-03/D-08/D-09/D-12 语义改写后的精确中文措辞
- 各 plan 拆波方式与证据格式（沿用 Phase 6/7 纪律：证据可重跑、叙述不代替读数、一次性 profile 探针重放）

### Deferred Ideas (OUT OF SCOPE)

- **真跑 `/gsd-health` + 灌内容跨 50% 后 advisory 触发** → Phase 9（VER-02/03，D-11）。
- **engine 原生 `context_guard_mode`（auto 触发 pause-work）与本工具三级（critical 停手）并存时的优先级/顺序** → 本 phase 只写并存说明，不在本 phase 整合；如 Phase 9 实测冲突再处理。
- **42% 例证数随宿主 headroom/ratio 配置漂移** → 宿主升级时与 `check-pins` 同步复核（已纳入 D-10 约束，非新 phase）。
- **hooks 桥接兼容声明权（PKG-01..03）与 README 版本对照表** → Phase 8.1（本 phase 只写双层分工叙事，不写版本对照表，避免同一段 README 重复改写）。
- **5 条 open Info findings（06-IN-01/02、07-IN-01/02/03）** → 用户未授权，不属本 phase。
- 本仓用户未提交改动（`07-CONTEXT.md`、`.planning/phases/08.1-bridge-compat-ownership/`、`.deja/`）**全程不得碰**。

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CTX-04 | GSD skill 接线：`gsd-execute-phase` / `gsd-progress` 的波界与阶段门在检查点调用该工具，按 `level` 给出 advisory（≥notice 提示收敛、≥warn 建议腾挪/换会话、critical 停手），**只告知不硬拦** | 接线已由 `build.mjs:142-146`（`CONTEXT_BUDGET_SKILLS` 三键映射）+ `:152-168`（`injectContextBudget`）+ `:429-430`（主流程调用）落地；本 phase 只收口 D-03/D-08/D-09 文案并用 ⑱ 锚句 + build-smoke ⑤′ 锁死（§Code Examples B；§Validation Architecture） |
| CTX-05 | 双层分工成文（README 双语 + skill 文案）：skill 在 50% 主动腾挪，harness 在 ~80%（`compaction-basic` `.8`）lossy 压缩兜底；工具输出携带 `compactionRatio` | README zh:56-71 / en:163-178 已存在，缺 D-08 限定与 D-10 42% 例证（§Code Examples C 逐行改法）；`compactionRatio` 已在 `OUTPUT_SCHEMA`（`context-budget-tool.js:34`）与 README JSON 示例（zh:62-63 / en:169-170），语义 Phase 7 已承保，本 phase 不改，只在锚句中顺带锁「README 示例含 `"compactionRatio"`」 |
| CTX-06 | `/gsd-health` 增加 context 能力自检项：工具是否已注册、`tokenMeter` 是否可用、当前会话读数（不可用时如实报 unavailable 而非失败） | health 注入块 `build.mjs:128-140` 已存在但未逐字点名三子项、未固定报告小节标题；D-12/D-13 改写见 §Code Examples B；证据 = ⑱ 静态锚 + D-11 ② 一次性安装后 grep 已装 SKILL.md（真报告留 Phase 9） |

</phase_requirements>

## Summary

Phase 8 是**收口文案 + 补防护 + 举证**，不是实现：代码已经在 HEAD 落地（`354db05` 注入器与 README 双语段、`80d2f9f` 对齐引擎刻度，两提交本会话经 `git log`/`git show --stat` 复核存在；工作树对 `build.mjs`/`README.md`/`tests/**` 干净，唯一未提交项是用户三处，全程不碰）。本 phase 的实质工作共四块：

1. **注入文案微调**（D-03/D-08/D-09/D-12/D-13，只改 `build.mjs:105-140` 两个数组的字符串元素，不改注入器结构）：notice/warn 行的会话切换主体改为「由用户执行」；critical 行写入 headroom 理由句；规则行与 README 补「ratio 空间估算、偏乐观、只作参考」限定；health 段逐字点名三子项并固定报告小节标题 `## Context self-check`。
2. **README 双语收口**（D-08/D-10，README zh:68 / en:175 两行）：补限定句 + 128k 窗口实约 42% 的例证（及“宿主升级后复核”的纪律句）。
3. **防漂移锁**（D-06/D-07）：`tests/docs-consistency.test.mjs` 新增 2 条注册（⑰ README 双语锚、⑱ build.mjs 注入锚），`BUILD.md:16` 活体计数 `68 → 70` 同提交（Phase 7 D-11 明文纪律）；build-smoke ⑤′（3×1 marker）不动，可选在既有 test 内加关键词 grep（零新增注册）。
4. **证据**（D-11 三层）：① build-smoke ⑤′ 真实构建断言（本机暖缓存 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 在场，canBuild 成立）；② 一次性 `mkdtemp` profile 安装 → grep 已装 `skills/gsd-health/SKILL.md` 含固定小节与三子项；③ **原样复用** `build/lib/ctx-budget-probe.mjs`（Phase 7 已实测的 11 条 `CTX7` 证据行含 TOOLTABLE/TOOLSCHEMA，恰是 D-11 ③ 要的工具表证据，不需要companion 探针、不需要任何凭据）。

**Primary recommendation:** 把本 phase 拆成 2 个 plan：Plan 1 = 文案改写 + ⑰⑱ 两条新测试 + `BUILD.md:16` 同提交（纯静态、秒级反馈）；Plan 2 = 一次性 profile 三层证据（build → 安装 → SKILL.md grep → 探针重放 → `08-SUMMARY.md` 落册 → 清理），沿用 Phase 7 `07-03` 的七门形状。所有可自动化判据落在 docs-consistency（恒可跑、CI 同样绿）；只有「安装后的现场字节」是 manual-only 的证据步骤。

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 注入文案（波界/health 检查点） | Build（`build.mjs` 构建期注入器） | — | `skills/` 是 gitignored 生成物，手改会被下次构建覆盖；唯一合法改动面是 `build.mjs` 的两个数组（`08-CONTEXT` 轴点） |
| 双层分工叙事 | Docs（README zh/en 两半） | Build（skill 文案） | D-04：中英对称由 README 承担，skill 侧只中文 |
| 漂移防线 | Tests（`docs-consistency.test.mjs` 静态锚） | Tests（`build-smoke.test.mjs` ⑤′ 产物断言） | 前者只读 tracked 文件、恒可跑；后者断构建产物字节、离线冷克隆 skip |
| 工具本体（`read_context_budget`） | Runtime（`index.js:49-70` → `context-budget-tool.js`） | — | Phase 7 已交付，本 phase **不改语义**，只静态引用 |
| 现场证据 | Operations（一次性 `mkdtemp` profile + 探针） | Build（`node build.mjs` 前置） | 证据必须来自真实消费路径（PROJECT.md 硬教训 2），真实 `~/.dsh` 只读 |

## Standard Stack

### Core — 本 phase 零新增第三方包

| 工具 | 版本 | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `node --test` | v24.21.0（本机实测） | docs-consistency / build-smoke 的宿主 | Node ≥ 24 是插件声明门槛；test runner 内置零依赖 |
| `dsh` CLI | `0.2.2-rc.5`（本机实测） | 一次性 profile 创建/安装/`--patch` 探针 | 宿主 CLI 即被证对象，唯一合法的运行时证据通道 |
| `node build.mjs` | 仓内 | 生成新文案的 built skills | 构建期注入是唯一改动面 |
| `build/lib/ctx-budget-probe.mjs` | 仓内（`e092643` 入库） | 工具表取证探针 | Phase 7 已实测 11 条证据行，原样复用（§Code Examples D） |

### Supporting — 本仓既有资产（全部只读引用）

`build/lib/check-pins.mjs --offline`（回归门）、`tests/run-gates.sh`（build 内嵌 gates A/B/C）、`tests/docs-consistency.test.mjs`（既有 16 条锚）、`tests/build-smoke.test.mjs`（⑤′ 3×1 marker）。

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| 注入关键词断言放 build-smoke ⑤′ 内（零新增注册） | 只放 docs-consistency（+2 注册） | build-smoke 在离线冷克隆 skip，防漂移锁必须落在恒可跑的 docs-consistency；build-smoke 内联 grep 只作可选加固 |
| 新写 companion 探针打 health/工具表 | 原样复用 `ctx-budget-probe.mjs` | D-11 ③ 要的证据（name/parameters/output schema）已由 `CTX7 TOOLTABLE`/`CTX7 TOOLSCHEMA` 打印；新探针=新维护面+新测试计数风险，无收益 |
| 把 42% 写成「精确压缩点」 | 写成「实约 42% + 随宿主配置漂移 + 升级复核」 | D-08/D-10 锁定：偏乐观估算只作参考，Dominant 口径是诚实度 |

**Installation:** 无。**Version verification:** 无新增包 ⇒ 跳过 registry 验证（§Package Legitimacy Audit）。

## Package Legitimacy Audit

> **N/A** — 本 phase 不安装任何外部包（改动面 = build.mjs 静态文案 + README + 两条测试 + BUILD.md:16 + 一次性 profile 证据）。无 SLOP/SUS 风险，无需 `checkpoint:human-verify`。

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
[build.mjs 源码（tracked，唯一改动面）]
   CONTEXT_BUDGET_WAVE / CONTEXT_BUDGET_HEALTH 数组（D-03/08/09/12/13 改这里）
        │  node build.mjs（⑧次主流程 :429-430 injectContextBudget）
        ▼
[skills/gsd-{execute-phase,progress,health}/SKILL.md]（gitignored 生成物，手改无效）
        │  npm pack（files 含 skills/）→ dsh plugin add "file:$PWD"
        ▼
[一次性 mkdtemp DSH_HOME profile]
   ├─ ② grep 已装 SKILL.md：固定小节 `## Context self-check` + 三子项 + 用户主体句
   └─ ③ --patch 覆盖层插 ctx-budget-probe → CTX7 TOOLTABLE/TOOLSCHEMA（工具注册证据）

[docs 防线]
   README zh/en（56-71 / 163-178）← D-08/D-10 改写 → ⑰ 双语锚（恒可跑）
   build.mjs 注入数组              ← ⑱ 关键词锚（恒可跑）
   BUILD.md:16 活体计数            ← ⑯ 自校验（动态扫描，新 test( 必须同提交 +1）
```

### Pattern 1: 构建期注入唯一改动面（D-05 的可执行形态）

**What:** 文案全部住在 `build.mjs:105-140` 两个**单引号数组**里（数组 join 免转义反引号，`build.mjs:103-104` 注释原话）；注入器 `stripContextBudget`（`build.mjs:148-150`，regex 剥旧 marker 块）→ 追加新版块（`injectContextBudget` `build.mjs:152-168`），每版构建从上游 tarball 全新 staging 后重放 ⇒ strip→re-add 幂等、上游升级永不丢注入。

**When to use:** 任何 D-03/D-08/D-09/D-12 文案修改——改数组元素，不改器结构；改完 `node build.mjs` 即分发到恰 3 份目标（`CONTEXT_BUDGET_SKILLS` `build.mjs:142-146`：`gsd-execute-phase`/`gsd-progress` ← WAVE、`gsd-health` ← HEALTH）。

**Example:** 见 §Code Examples B 逐行旧→新对照。

### Pattern 2: docs-consistency 锚句（D-06 的落点与既有风格）

**What:** 既有 16 条注册（①–⑯，本会话逐条复核）的风格公约：
- README 双语两半由 `firstTitle`/`enStart` 切片（`docs-consistency.test.mjs:34-37`：`readmeZh`/`readmeEn`），锚句用 `includes()` 正断言 + `!includes()` 负哨兵（④⑤）；
- 计数断言用 `matchAll` + **恰 1 处/恰 N 处**形态守卫（⑯「预期 N」与「N/N」自配对各恰 1 处）；
- 关键行用 byte 相等（⑫）或行级正则（⑮），不引入 YAML/外部依赖；
- 只读 tracked 文件（README/BUILD.md/package.json/pins.json/CHANGELOG/dshmarket/MIGRATION/workflow/tests 目錄）⇒ **CI 恒可跑、永不 skip**（与 DSH_UAT_LIVE 无关）。

新增 ⑰⑱ 照此风格：⑰ 复用 `readmeZh`/`readmeEn` 切片断言 42%/限定句/65536/双语对称；⑱ `read('build.mjs')` 断言注入数组关键词与 marker 结构。**关键事实（`08-CONTEXT` specifics ② 复核成立）**：当前 docs-consistency 对 context 相关文案**零命中**（本会话 `grep -n "context\|上下文\|50%\|80%" tests/docs-consistency.test.mjs` 无输出）——README 双层分工段至今无防漂移锁，正是 D-06 的原始动因。

**新增注册数与 BUILD.md:16 连带（口径已算清）：**
- 现注册总数 = **68**（`build-smoke 2 / compat-matrix 9 / context-budget 13 / docs-consistency 16 / pack-contents 4 / plugin-boot 3 / rewrite-map 7 / row-probe 4 / uat-harness 7 / version 3`，本会话逐文件 `grep -cE '^test(\.(skip|todo|only))?\('` 实测，和 `BUILD.md:16` 的 `预期 68` 相等）。
- 本 phase 建议 **+2**（⑰⑱，均静态、永不 skip）⇒ 新总数 **70**。
- `BUILD.md:16` 同提交改法（Phase 7 D-11 原文："`BUILD.md:16` 是仓内唯一允许改写的活体计数，'加一条 `test(` 就 +1，没有例外'"）：`预期 68 → 预期 70`；本地子句 `59 pass / 9 skip → 61 pass / 9 skip`；CI 子句 `61 pass / 7 skip（预测型）→ 63 pass / 7 skip（预测型）`；live 自配对 `68/68 → 70/70`。CI 的 7 skip 恒为 uat-harness live 用例（CI 从未设 `DSH_UAT_LIVE`，PROJECT.md backlog），不受本 phase 静态新增影响。
- ⑯ 自校验是**动态扫描**（读 `预期 N`/`N/N` 与 `tests/*.test.mjs` 顶层注册行比大小）⇒ **无需新增子用例**，忘改 BUILD.md:16 会直接被 ⑯ 判红；⑮（`--test-concurrency=1` 三处恰 3）不受影响（本 phase 不加 lifecycle script / workflow 步）。docs-consistency 文件头注释的覆盖清单（①–⑯）宜顺带补 ⑰⑱ 一句（纯注释，无断言）。

### Pattern 3: 一次性 profile 取证链（D-11 的可执行形态，全程不碰 `~/.dsh`）

Phase 7 实测形态（`07-RESEARCH.md` Pattern 3 + `07-SUMMARY.md:52-57`），本 phase 原样沿用、只换证据盘名：

```bash
# 0) 前置：新文案构建（gates A/B/C 内嵌，exit 0 为真）
node build.mjs

# 1) 一次性 home + shipped 模板建 profile（boot-free；prepareProfile 写 profile 的 cordis.yml）
TMPH=$(mktemp -d /tmp/dsh-uat-ctx8-XXXXXX)
DSH_HOME=$TMPH dsh --profile ctx8probe --from-default-profile headless --dump-config >/dev/null

# 2) 装本仓快照（`file:` 装的是打包快照 —— 上面的 build 必须在此命令之前）
DSH_HOME=$TMPH dsh plugin --profile ctx8probe add "file:$PWD"

# 3) D-11 ②：已装快照的 health SKILL.md 含自检段（逐字断言 + 与工作树 built 文件 byte 同）
grep -n "## Context self-check" "$TMPH/profiles/ctx8probe/node_modules/dsh-gsd/skills/gsd-health/SKILL.md"
grep -c "由用户开新会话继续" "$TMPH/profiles/ctx8probe/node_modules/dsh-gsd/skills/gsd-execute-phase/SKILL.md"   # 期望 2（notice+warn 两行）
diff -q "$TMPH/profiles/ctx8probe/node_modules/dsh-gsd/skills/gsd-health/SKILL.md" skills/gsd-health/SKILL.md   # IDENTICAL，证明"装进去的是本次产物"

# 4) D-11 ③：工具表探针（原样复用，probe-patch.yml 与 Phase 7 同形）
# probe-patch.yml 内容：一条 insert，一行的 name 用 ctx-budget-probe.mjs 的绝对路径：
#   - insert:
#       - id: ctx-budget-probe
#         name: '<$PWD>/build/lib/ctx-budget-probe.mjs'
( sleep 8; echo hi ) | DSH_HOME=$TMPH dsh --profile ctx8probe --patch /tmp/ctx8-evidence/probe-patch.yml --json - \
  > /tmp/ctx8-evidence/probe.out 2> /tmp/ctx8-evidence/probe.err
# 期望：exit 0；CTX7 DONE 恰 1；CTX7 ERROR 0；probe.out 含 CTX7 TOOLTABLE（read_context_budget 在场）
# 与 CTX7 TOOLSCHEMA（name/parameters/outputSchema/hasRender）

# 5) 清理（home.path 里记的值；真实 ~/.dsh 全程只读）
rm -rf "$TMPH"
```

**为什么不需要凭据**：探针挂成 `--patch` 覆盖层插件、自己驱动自己的 session 事件（`ctx-budget-probe.mjs:64-75` 播种注释原话：request/context 是 log-only、usage 是 pressureTokens 槽位），不发起 LLM 回合。历史 `MISSING_CREDENTIAL`（`04-03-SUMMARY.md:205` 原文：`dsh: MISSING_CREDENTIAL: llm-deepseek: no API key for provider route "deepseek-official"`）只打击**真实 agent 回合**——那正是 Phase 9 VER-02 的领域。Phase 7 `07-SUMMARY.md:192` 明写 "User Setup Required: None - no external service configuration required"，本 phase 证据面同构。

### Anti-Patterns to Avoid

- **手改 `skills/*/SKILL.md`**：gitignored 生成物，下次构建被 strip→re-add 覆盖；改动只进 `build.mjs` 数组（D-05）。
- **把锚句写成"整个句子逐字"**：上游/自己的措辞微调会让测试恒红而语义未漂——锚短字符串（`42%`、`只作参考`、`由用户开新会话继续`、`## Context self-check`）+ 恰 N 处计数，不断整句。
- **增量不加而只改 BUILD.md:16 的 `预期`**：⑯ 会把「预期 N ≠ 注册数」判红；正确顺序是先写 ⑰⑱ → 实跑取真数 → 同一提交改 `预期 70` 与全部分句与 `70/70`。
- **把 build-smoke 的 keyword grep 当成唯一防线**：它离线冷克隆 skip；恒可跑防线必须在 docs-consistency。
- **拿 `--dump-config` 证工具存在**（Phase 7 Pitfall 7）：dump 只到 composition row；工具可见性只能用探针的 `ctx.tools.schemas()`（D-15 一级证据）。
- **在 effect 里加同步依赖**：`index.js` 是 Phase 7 交付，本 phase 不改；`context-budget-tool.js` 语义也不动。
- **真跑 `/gsd-health` 会话/重启 3091**：留给 Phase 9（D-11/D-12 前序继承）。

## Recommended Project Structure（本 phase 触及的文件，全部已存在）

```
.tplanning 无新增。
改：
├── build.mjs                        # 105-140 两个注入数组（D-03/08/09/12/13）
├── README.md                        # zh:56-71（尤其 :68）、en:163-178（尤其 :175）
├── tests/docs-consistency.test.mjs  # +2 注册 ⑰⑱（D-06）
└── BUILD.md                         # :16 活体计数 68→70 同提交
不动:
├── context-budget.js / context-budget-tool.js / index.js   # 工具语义 Phase 7 承保
├── tests/build-smoke.test.mjs       # ⑤′ 既有（可选在 ⑤′ test 内不加注册地内联关键词 grep）
└── build/lib/ctx-budget-probe.mjs   # 原样复用，零改动
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| 工具表取证 | 新写探针/改宿主 | 原样复用 `build/lib/ctx-budget-probe.mjs`（`e092643` 入库，Output 已含 TOOLTABLE/TOOLSCHEMA） | Phase 7 实测 11 条证据行重放逐字节一致（verifier 亲跑）；新探针 = 新维护面 + `tests/pack-contents` FORBIDDEN_PREFIXES 风险 |
| 文案漂移防线 | 手写 diff 脚本/git hook | 既有 ⑯ 风格的新 ⑰⑱ 静态锚（同一文件、同一 `read()` 切片） | 秒级、恒可跑、CI 等价，且受 `--test-concurrency=1` 三处计数守护 |
| 一次性环境 | 手搭 profile 目录 | `mktemp -d /tmp/dsh-uat-ctx8-XXXX` + `dsh --from-default-profile headless` + `file:$PWD` | Phase 5/7 双轮实测；真实 `~/.dsh` 只读纪律（STATE 决策 10） |
| 测试计数 | 心算 pass/skip | BUILD.md:16 实测回填 + ⑯ 自校验兜底 | ⑯ 直接把「改漏」变成红 |
| skill 侧英文对称 | 注入块双语 | 只中文注入 + README 双语（D-04） | 70 份注入字节的维护面收敛到一个数组 |

**Key insight:** 本 phase 的全部新代码（⑰⑱）是**对已有纪律的直延**——docs-consistency 16 条里的「恰 N 处/双语两半/includes 锚」是最好的作者，不要发明新防线形态。

## Runtime State Inventory

> 本 phase 是**字符串改写/文案收口**性质（build.mjs 注入块 + README 两行），按 rename/refactor 触发条件逐类核对。

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | None — 注入文案只存在于构建产物文件；无 DB/缓存键 | — |
| Live service config | gsdtest/headless/web 三个真实 profile 里装的是**旧构建快照**（旧文案的 skills 已随 file: 安装冻结）——含 3091 验证实例 | **code edit（不是迁移）**：本 phase 证据用自己的 `mkdtemp` 快照 + `diff -q`；真实 profile 的重装与重启归 Phase 9（07 D-12 继承，D-11 明写） |
| OS-registered state | None | — |
| Secrets/env vars | 无新增；`DEEPSEEK_API_KEY` 不需要（探针自驱 session 事件；`MISSING_CREDENTIAL` 只影响真实回合，属 Phase 9） | — |
| Build artifacts | `skills/`（gitignored）仍带旧文案；npm 已发布的 tarball 是旧版（发布动作归 Phase 9） | `node build.mjs` 重放注入后才可取证；`npm pack`/发布不在本 phase |

**The canonical question** 的答案：除三个真实 profile 里的冻结快照外，没有旧文案会"缓存"在任何运行系统里——因为唯一生产消费者（会话读 SKILL.md）在 Phase 9 重装前仍消费旧字节，且这是 D-11/D-12 锁定的预期，不是泄漏。

## Code Examples

### B. build.mjs 注入文案：逐行旧 → 新（D-03/D-08/D-09/D-12/D-13）

现状逐字引自 `build.mjs:100-146`（本会话 Read，VERIFIED）。新行同时满足：D-01 档位语义不动、D-03 主体是用户、D-04 只中文（英文仅工具名/字段名/level 值/公式词）。

```js
// ─── CONTEXT_BUDGET_WAVE（build.mjs:105-126）───
// :115 notice 行（旧）：
'| `notice` | ≥50% | 收尾当前任务，不再开新的大块工作；下一个波界腾挪到新会话 |',
// （新，D-03）：
'| `notice` | ≥50% | 收尾当前任务，不再开新的大块工作；告知用户，由用户在下一个波界开新会话继续 |',

// :116 warn 行（旧）：
'| `warn` | ≥65% | 立即把剩余工作写进磁盘状态（STATE / plan / 交接），换新会话继续 |',
// （新，D-03）：
'| `warn` | ≥65% | 立即把剩余工作写进磁盘状态（STATE / plan / 交接），告知用户、由用户开新会话继续 |',

// :117 critical 行（旧）：
'| `critical` | ≥75% | 停手，保存状态并告知用户；宿主在 ~80% 会做 lossy 压缩 |',
// （新，D-09 理由句入格，D-08 撤掉"~80% 才做"的暗示）：
'| `critical` | ≥75% | 停手，保存状态并告知用户（宿主真实压缩点受 headroom 拖累、可能早于 ~80%；75 停手是安全余量，不是 5 个点的精确算术） |',

// :120 规则行（旧）：
'规则：**advisory only**——只告知，不硬拦用户请求；宿主的 `compaction-basic` 只是兜底。返回里的 `remainingToCompactionPct` 是距兜底线的百分点。',
// （新，D-08 限定）：
'规则：**advisory only**——只告知，不硬拦用户请求；宿主的 `compaction-basic` 只是兜底。返回里的 `remainingToCompactionPct` 是距兜底线的百分点（**ratio 空间估算、偏乐观、只作参考**）。',
// 其后新增一个数组元素（D-09 公式句，可锚）：
'兜底线的诚实口径：宿主真实触发点是 `floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))`（`headroomTokens` 默认 65536），受 headroom 拖累可能早于 ~80%——「距兜底线 N 个百分点」只作参考。',
```

```js
// ─── CONTEXT_BUDGET_HEALTH（build.mjs:128-140，整体替换 131-136，D-12/D-13）───
// 现行主体（逐字）：
'诊断时调用 `read_context_budget`，并在报告里加一节上下文用量：`level` / `usedPct` / `pressureTokens / contextWindow` / `remainingToCompactionPct`。',
'',
'- `available:false` 如实写出 `reason`（例如 profile 没有 tokenMeter），**不要判为失败**；',
'- 工具不存在（旧版本插件 / 未注册）也如实写「read_context_budget 未注册」，并继续其余诊断。',
// （新，逐字点名 CTX-06 三子项 + D-13 固定小节标题；小节标题行 `## Context budget self-check（dsh-gsd 插件）` 保持不动，它是 skill 自身的章节名，与报告内固定小节 `## Context self-check` 是两份文档、两个名字）：
'诊断时在报告里加**固定小节** `## Context self-check`，逐项自检以下三项：',
'',
'1. **工具是否已注册**：`read_context_budget` 不在当前会话工具表（旧版本插件 / 未注册）→ 段内如实写「read_context_budget 未注册」；',
'2. **`tokenMeter` 是否可用**：调用返回 `available:false` → 段内如实写 `reason`（例如 profile 没有 tokenMeter），**照常落段、不要判为失败**；',
'3. **当前会话读数**：`available:true` → 写 `level` / `usedPct` / `pressureTokens / contextWindow` / `remainingToCompactionPct`（距兜底线的百分点，ratio 空间估算、偏乐观、只作参考）。',
```

### C. README 双语：逐行旧 → 新（D-08/D-10，D-03 镜像）

现状逐字引自 `README.md` zh:56-71 / en:163-178（本会话 Read，VERIFIED；本会话 grep 确认 README 里 `42%`/`偏乐观`/`只作参考`/`reference-only`/`65536` 当前零命中）。

```markdown
<!-- zh :68（旧） -->
- **双层分工**：GSD 的 `gsd-execute-phase` / `gsd-progress` 在波界按 `level` 主动处理（≥50% 收尾并腾挪、≥65% 落盘换会话、≥75% 停手）；宿主 `dsh-compaction-basic` 在 ~80% 才做 lossy 压缩，只作兜底。`remainingToCompactionPct` 就是距这条兜底线的百分点。
<!-- zh :68（新） -->
- **双层分工**：GSD 的 `gsd-execute-phase` / `gsd-progress` 在波界按 `level` 主动处理（≥50% 收尾并腾挪、≥65% 落盘并告知用户换会话、≥75% 停手）；宿主 `dsh-compaction-basic` 在 ~80% 做 lossy 压缩，只作兜底。`remainingToCompactionPct` 是距这条兜底线的百分点——**ratio 空间估算、偏乐观、只作参考**：宿主真实触发点是 `floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))`（`headroomTokens` 默认 65536），会**早于** ~80% 触发，例如 128k（131072 tokens）窗口实际约在 **42%** 压缩（Phase 7 实测推导；此数随宿主 headroom/ratio 配置漂移，宿主升级后请复核）。

<!-- en :175（旧） -->
- **Two layers**: GSD's `gsd-execute-phase` / `gsd-progress` act on `level` at wave boundaries (≥50% converge and move, ≥65% persist state and switch session, ≥75% stop); the host's `dsh-compaction-basic` only compacts lossily at ~80% as a safety net. `remainingToCompactionPct` is the distance to that net.
<!-- en :175（新） -->
- **Two layers**: GSD's `gsd-execute-phase` / `gsd-progress` act on `level` at wave boundaries (≥50% converge and move, ≥65% persist state and tell the user to open a fresh session, ≥75% stop); the host's `dsh-compaction-basic` compacts lossily at ~80% as a safety net. `remainingToCompactionPct` is the distance to that net — a **ratio-space estimate, optimistic and reference-only**: the host's real trigger is `floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))` (`headroomTokens` defaults to 65536), so it fires **earlier** than ~80% — e.g. a 128k window (131072 tokens) actually compacts at around **42%** (derived from Phase 7 measurements; the figure shifts with the host's headroom/ratio config, re-check after every host upgrade).
```

> 注：zh :67 / en :174 的 `level` 四档行、README JSON 示例（含 `"compactionRatio": 0.8`）不动；`「~80% 才做」→「~80% 做」` 是 D-08 的「不得暗示真实压缩点」的最小改法，未改分工陈述本身。

### D. docs-consistency 新增 ⑰⑱（D-06 骨架，正中是锚串不是整句）

```js
// 顶部追加（复用既有 read()/readmeZh/readmeEn 切片，docs-consistency.test.mjs:24-37）：
// const buildMjs = read('build.mjs')

// ⑰ README 双语双层分工锚（D-08/D-10；与 ⑭ 同风格的双半断言 + 语言判别）
test('⑰ README 双语双层分工锚：双层分工段 + ratio 空间限定 + 42% 例证（D-08/D-10）', () => {
  for (const [name, half] of [['zh', readmeZh], ['en', readmeEn]]) {
    assert.ok(half.includes('双层分工') || half.includes('Two layers'), `README ${name} 段缺双层分工段`)
    assert.ok(half.includes('42%'), `README ${name} 段缺 42% 例证句（D-10）`)
    assert.ok(half.includes('65536'), `README ${name} 段缺 headroomTokens 默认值（D-08/D-09）`)
  }
  assert.ok(readmeZh.includes('只作参考'), 'README 中文段缺 ratio 空间限定词')
  assert.ok(readmeEn.includes('reference-only'), 'README 英文段缺 ratio 空间限定词')
  assert.ok(readmeZh.includes('compactionRatio'), 'README 中文段缺 compactionRatio 输出示例')
})

// ⑱ build.mjs 注入文案锚（D-01/D-02/D-03/D-05/D-07/D-09/D-12/D-13；build.mjs 是 tracked 源码，
// 免去读 gitignored skills/ 产物——锚的是"将要被注入的字节"）
test('⑱ build.mjs 注入文案锚：三级表/用户主体/理由句/health 三子项/固定小节/marker 结构', () => {
  // D-03 用户主体：notice、warn 两行各一（恰 2 处）
  const actor = [...buildMjs.matchAll(/由用户开新会话继续/g)]
  assert.equal(actor.length, 2, `「由用户开新会话继续」应恰 2 处（notice/warn 行），实际 ${actor.length}`)
  // D-01 维持现表：五档行按序在场且 advisory only 在场
  const rows = [...buildMjs.matchAll(/\| `(ok|notice|warn|critical|unavailable)` \|/g)].map((m) => m[1])
  assert.deepEqual(rows, ['ok', 'notice', 'warn', 'critical', 'unavailable'], `type table drifted: [${rows.join(', ')}]`)
  assert.ok(buildMjs.includes('advisory only'), 'build.mjs 注入文案缺 advisory only（D-01）')
  // D-02 频次语义仍封在波界/阶段门
  assert.ok(buildMjs.includes('每个波界 / 阶段门'), 'build.mjs 注入文案缺波界/阶段门调用点（D-02）')
  // D-09 理由句 + D-08 限定
  assert.ok(buildMjs.includes('安全余量'), 'critical 行缺安全余量理由（D-09）')
  assert.ok(buildMjs.includes('floor(min(contextWindow*ratio'), 'build.mjs 缺真实触发点公式（D-09）')
  assert.ok(buildMjs.includes('只作参考'), 'build.mjs 注入文案缺 ratio 空间限定（D-08）')
  // D-12 三子项 + D-13 固定小节
  assert.ok(buildMjs.includes('## Context self-check'), 'health 注入缺固定小节标题（D-13）')
  for (const k of ['read_context_budget 未注册', 'tokenMeter']) {
    assert.ok(buildMjs.includes(k), `health 注入缺三子项关键词: ${k}（D-12）`)
  }
  // D-05 marker 结构 + D-07 报警行仍在
  assert.ok(buildMjs.includes('<!-- gsd:context-budget begin (generated by dsh-gsd build) -->'), '缺 begin marker')
  assert.ok(buildMjs.includes('<!-- gsd:context-budget end -->'), '缺 end marker')
  assert.ok(buildMjs.includes('build: context-budget target skill missing'), '缺 D-07 的 console.error 报警行')
})
```

### E. BUILD.md:16 同提交改法（Phase 7 D-11 纪律的精确算术）

```
旧：# 每波可重跑测试（含真实构建 smoke）——预期 68（tests 总数；本地无宿主包时 59 pass / 9 skip，CI 含宿主包 61 pass / 7 skip（预测型，待首次 push 后首次 CI 实测复核），live 环境 68/68）
新：# 每波可重跑测试（含真实构建 smoke）——预期 70（tests 总数；本地无宿主包时 61 pass / 9 skip，CI 含宿主包 63 pass / 7 skip（预测型，待首次 push 后首次 CI 实测复核），live 环境 70/70）
```

执行器先写 ⑰⑱ → 实跑 `npm test` 取**实测**本地 pass/skip → 用实测值回填（本机此刻有 `node_modules/@deepseek-ai` 与暖缓存，本地实际形态可能与子句不同，以实跑为准；CI 子句 = 实测本地 + 2（plugin-boot ①③ 从 skip 转 pass）的算术延续，沿用「预测型」字样）。

## Common Pitfalls

### Pitfall 1: 改 build.mjs 数组时转义反引号
**What goes wrong:** 注入文案满是反引号（工具名、level 值），用模板字符串写会把 build.mjs 弄成语法错误。
**How to avoid:** 数组元素用单引号字符串（`build.mjs:103-104` 注释已立的公约），新增公式句照抄既有行写法。

### Pitfall 2: 锚句锁太死，语义没漂、措辞微调却恒红
**What goes wrong:** 把整句「宿主 `dsh-compaction-basic` 在 ~80% 才做 lossy 压缩，只作兜底」写进 `includes()`，D-08 把「才做」改成「做」就红，但那条锚断不到任何决策。
**How to avoid:** 锚**短词 + 计数**（§Code Examples D 全部用短锚）；整句逐字只用于错误文案比对。

### Pitfall 3: 只改 BUILD.md:16 的「预期」不改分句 / 自配对
**What goes wrong:** ⑯ 的「预期 N」与「N/N」不一致即红（`docs-consistency.test.mjs:524-528`）；分句不改成旧数则读者拿到的 pass/skip 算术不闭合。
**How to avoid:** 一行四处（预期/本地/CI/live 自配对）同提交改齐；⑯ 是执法者不是建议。

### Pitfall 4: 拿工作树 `skills/` 的 grep 当「已装证据」
**What goes wrong:** `file:` 安装的是**打包快照**（Phase 7 Pitfall 8）；工作树 grep 只证 build 产物，不证「装进去的是这份」。
**How to avoid:** `diff -q` 已装路径 vs 工作树 built 文件（IDENTICAL 三连），并把 `home.path` 与 UTC 记进 `08-SUMMARY.md`。

### Pitfall 5: `--patch` 探针裸跑（不保活）
**What goes wrong:** `--help` 与 `--json "一句话"` 在工具异步注册完成前退出，一行证据都打不出（Phase 7 实测）。
**How to avoid:** `( sleep 8; echo hi ) | … --json -` 的 stdin 保活形态 + 探针 4s 轮询（`ctx-budget-probe.mjs:30-31,161-183`），`CTX7 DONE` 恰 1 才是完跑。

### Pitfall 6: 把「skill 章节名」和「报告小节名」混成一谈
**What goes wrong:** D-13 的 `## Context self-check` 是**报告**里的小节；skill 自身的注入段标题是 `## Context budget self-check（dsh-gsd 插件）`——两份文档两个名字。若执行器把 skill 段标题改成 `## Context self-check`，会与 ⑱ 锚冲突且丢「（dsh-gsd 插件）」标注。
**How to avoid:** 只改报告小节指令行（§Code Examples B 的 HEALTH 新主体），skill 段标题行不动。

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | 注入块长度无硬上限：追加后 WAVE ≈ 42 行、HEALTH ≈ 16 行，与 Phase 6/7 已注入体量同阶，宿主加载无已知上限 `[ASSUMED]` | Code Examples B | LOW — 若不成立表现为技能加载问题，git 内可即回滚 |
| A2 | 上游 GSD 1.24.0 不改名/删除三份目标 skill `[ASSUMED]` | Pattern 1 | LOW — D-07 兜底（console.error + build-smoke 红，不判构建失败） |
| A3 | 42% 例证在宿主 `0.2.2-rc.5`（ratio 0.8 + headroom 65536 + reservedOutput 分配）下仍成立 `[VERIFIED: 07-CONTEXT.md D-13 的 Phase 7 实测推导]` | Code Examples C | MEDIUM — 宿主改了 headroom/ratio 配置则该数字漂移；D-10 的锚句 + 升级复核纪律就是退路 |
| A4 | BUILD.md:16 的 CI 分句以「实测本地 + 2」算术延续（预测型字样保留）`[ASSUMED]` | Code Examples E | LOW — 该分句本来就是预测型行文，首次 push CI 后复核 |

**If this table is empty:** N/A — 上表 4 条中 3 条属低风险假设，A3 有既定复核纪律。

## Open Questions

1. **docs-consistency 新锚在 CI 能不能跑？**
   - What we know: ⑰⑱ 只读 tracked 文件（README.md / build.mjs），无宿主包 import、无 skip 分支 ⇒ CI（`compat-matrix.yml` 完整测试步）恒真跑；与 `DSH_UAT_LIVE` 无关（那是 uat-harness 的 opt-in）。
   - What's unclear: 无。
   - Recommendation: 无需任何 CI 侧动作。
2. **一次性 profile 证据要不要 `DEEPSEEK_API_KEY`？**
   - What we know: 不要——Phase 7 同构序列（build → headless profile → add → dump → `--patch` 探针）全程无凭据（`07-SUMMARY.md:192`）；`MISSING_CREDENTIAL` 只发生在真实 agent 回合（`04-03-SUMMARY.md:205` 原文），而那归 Phase 9。
   - Recommendation: 计划里明写「不导出/不要求凭据」。
3. **探针复用还是companion？**
   - What we know: D-11 ③ 要的 name/parameters/output schema 恰好是 `CTX7 TOOLTABLE`/`CTX7 TOOLSCHEMA` 两行（`ctx-budget-probe.mjs:85-96`）；探针零 `test(` ⇒ 复用不动 BUILD.md:16。
   - Recommendation: **原样复用**；只有证据盘名（`/tmp/ctx8-evidence/`）与 SUMMARY 引用更新。
4. **42% 会在宿主升级后过时吗？**
   - What we know: 会（D-10 原话）——宿主升级时 D-06 锚句照旧绿因为数字没变，只有语义过期。
   - Recommendation: D-10 已给的「宿主升级时与 `check-pins` 同步复核」写成 plan 的注记行即可，不建新 phase。
5. **Blocker?** 无。本机 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 在场、`dsh` CLI `0.2.2-rc.5` 在场、Node v24.21.0 在场——三层证据链条的每一步本机已具备或 Phase 7 实测过。

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| node | 构建/测试 | ✓ | v24.21.0（实测） | — |
| `dsh` CLI | 一次性 profile 证据 | ✓ | 0.2.2-rc.5（实测） | — |
| `.build-cache/opengsd-gsd-core-1.23.0.tgz` | build-smoke 真跑 + 离线构建 | ✓ | 在场（实测 `ls`） | GitHub/npmjs registry（npm view 探测 + ④ 在线档） |
| `npm view @opengsd/gsd-core@1.23.0` 可达 | 无缓存时的 `canBuild` | ✓（registry 镜像纪律：显式 `--registry https://registry.npmjs.org/` 仅读写时，探测不加） | — | build-smoke 会 `t.skip`（WR-02 探测） |
| DEEPSEEK_API_KEY | 本 phase 证据 | **不需要**（探针自驱 session 事件） | — | — |
| 真实 `~/.dsh` | — | 只读 | — | 判据环境一律 `mkdtemp` |

**Missing dependencies with no fallback:** none（本 phase 三条证据链的环境全部就位）。
**Missing dependencies with fallback:** `DEEPSEEK_API_KEY` 只对 Phase 9 的真会话 UAT 必需；本 phase 无一命令需要它。

## Validation Architecture

> `workflow.nyquist_validation` 在 `.planning/config.json` 里为 `true` ⇒ 本节必填；planner 把本节形制直接抬进 `08-VALIDATION.md`（同 06/07 的 `## Test Infrastructure / ## Per-Task Verification Map / ## Wave 0 Requirements / ## Manual-Only Verifications` 四件套）。

### Test Framework

| Property | Value |
|----------|-------|
| Framework | `node:test`（Node 24 内置，无外部框架） |
| Config file | none — `package.json` 的 `test`/`prepack` 脚本即约定（`--test-concurrency=1` 三处齐备，由 ⑮ 守护） |
| Quick run command | `node --test --test-concurrency=1 tests/docs-consistency.test.mjs`（静态秒级） |
| Full suite command | `node --test --test-concurrency=1 tests/*.test.mjs`（真实构建 smoke 内含；本机暖缓存 ⇒ 真跑） |
| Estimated runtime | quick ≈ 5 s；full ≈ 90–150 s（build-smoke 420 s 超时兜底，Phase 6/7 实测口径） |

### 13 决策 + 3 需求 → 验证方式映射

| Decision / Req | Behavior | Test Type | Automated Command / Artifacts | 现状 |
|----------------|----------|-----------|-------------------------------|------|
| D-01 维持现表 + advisory only | 五档行按序在场、`advisory only` 在场；档位语义人工复核 | unit（静态锚）+ review | ⑱ 五档行顺序断言 + `advisory only`（`tests/docs-consistency.test.mjs`） | 拟新增 ⑱ |
| D-02 波界+阶段门各一次 | 「每个波界 / 阶段门」字面在场；行为级留给 Phase 9 | unit（静态锚）→ 行为 deferred | ⑱ `includes('每个波界 / 阶段门')`；真实触发 = Phase 9 VER-02 | 拟新增 ⑱ |
| D-03 换会话主体=用户 | notice/warn 两行含「由用户开新会话继续」恰 2 处 | unit（静态锚） | ⑱ `matchAll` 恰 2 | 拟新增 ⑱ |
| D-04 注入文案只中文 | 数组 prose 行 CJK 在场（英文仅 level 值/工具名/字段名） | unit（静态锚）+ review | ⑱ 可加「非 marker/非纯语法行必含 CJK」负哨兵（discretion） | 拟新增 ⑱（可选子句） |
| D-05 文末独立章节 marker 幂等 | 3×1 marker 不减不扩散；strip→re-add 结构在源码 | smoke（产物）+ unit（结构） | build-smoke ⑤′（已有，`tests/build-smoke.test.mjs:105-114`）+ ⑱ begin/end marker | ⑤′ 已存在，⑱ 拟新增 |
| D-06 新增锚句断言 | 文案漂移必红 | unit（静态锚） | ⑰⑱ 两条新注册（本文件自证） | 拟新增 ⑰⑱ |
| D-07 上游改名/删除保现行为 | console.error 行在 + ⑤′ 兑底 | unit（静态锚）+ smoke | ⑱ `includes('build: context-budget target skill missing')` + 既有 ⑤′ | ⑤′ 已存在，⑱ 拟新增 |
| D-08 ratio 空间限定 | 注入 + README 双语都有限定词 | unit（静态锚） | ⑱ `只作参考`；⑰ zh `只作参考` / en `reference-only` | 拟新增 ⑰⑱ |
| D-09 critical 理由句 | 安全余量 + 公式 + headroom 默认值在场 | unit（静态锚） | ⑱ `安全余量` + `floor(min(contextWindow*ratio`；⑰ `65536`（双语） | 拟新增 ⑰⑱ |
| D-10 42% 双语例证 | zh/en 各含 `42%`（+升级复核纪律句） | unit（静态锚） | ⑰ 双半 `42%` + `65536` | 拟新增 ⑰ |
| D-11 证据层级 静态+安装 | ①⑤′ ②安装后 SKILL.md grep ③探针 TOOLTABLE/TOOLSCHEMA | smoke + live evidence（manual-only） | ①`node --test --test-concurrency=1 tests/build-smoke.test.mjs`；②③一次性 profile 序列（§Pattern 3），证据落 `08-SUMMARY.md` | 探针已存在（复用） |
| D-12 health 三子项 | 逐字点名三子项 | unit（静态锚）+ live（安装 grep） | ⑱ `## Context self-check`/`read_context_budget 未注册`/`tokenMeter` + D-11 ② | 拟新增 ⑱ |
| D-13 固定小节标题 | 报告固定 `## Context self-check` | unit（静态锚）→ Phase 9 grep | ⑱ 含该字面；`08-SUMMARY.md` 证明 skill 指令含该字面 | 拟新增 ⑱ |
| **CTX-04** | 检查点文案 + 三级 advisory 只告知 | unit（静态）+ smoke + 行为 deferred | ⑱ 全部注入锚 + build-smoke ⑤′；真实 advisory = Phase 9 VER-02 | ⑤′ 已存在，⑱ 拟新增 |
| **CTX-05** | 双语双层分工 + compactionRatio 可读 | unit（静态）+ 既有 schema 门 | ⑰（双语双层/42%/限定/`compactionRatio` 示例）+ 既有 plugin-boot ③（OUTPUT_SCHEMA 编译，`context-budget-tool.js:34` `compactionRatio` 字段）——Phase 7 已绿，本 phase 不动只复跑 | ⑰ 拟新增 |
| **CTX-06** | /gsd-health 自检段三子项 | unit（静态）+ live（安装 grep）+ 真报告 deferred | ⑱ health 锚 + D-11 ② 一次性安装 grep；真报告 = Phase 9 | ⑱ 拟新增 |

### Sampling Rate

- **Per task commit:** `node --test --test-concurrency=1 tests/docs-consistency.test.mjs`（+ 若 touch 其它面则加对应套件，如 `tests/build-smoke.test.mjs`）
- **Per plan wave:** `node --test --test-concurrency=1 tests/*.test.mjs`
- **Phase gate:** Full suite green before `/gsd-verify-work`
- **Max feedback latency:** quick < 5 s；full ≤ 150 s

### Wave 0 Gaps

- [x] 无 — `tests/docs-consistency.test.mjs`（16 条既有 + ⑰⑱ 落点）、`tests/build-smoke.test.mjs`（⑤′）、`build/lib/ctx-budget-probe.mjs`（复用）与 `.build-cache`（暖缓存）全部在场；`BUILD.md:16` 的执法者 ⑯ 已在位。PLAN 只需按 §Code Examples B-E 的逐行改法写 `<action>`/`<verify>`。

*(No gaps: existing test infrastructure covers all phase requirements.)*

### Manual-Only Verifications (lifted into 08-VALIDATION.md table)

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 已装快照的 gsd-health SKILL.md 含固定小节 + 三子项（D-11 ②） | CTX-06 / D-12 / D-13 | 需要真实安装路径（`file:` 打包快照进一次性 profile）；裸 checkout 无此面 | §Pattern 3 步骤 0-3；`grep -n "## Context self-check"` 命中 + `diff -q` IDENTICAL；`home.path` 与输出记进 `08-SUMMARY.md`，收尾门复验真实 `~/.dsh` 零 `*probe*` profile、一次性 home 已 `rm -rf` |
| 工具表含 `read_context_budget` + schema 三件套（D-11 ③） | CTX-04（工具可见性半）/ D-11 | 依赖 cordis 运行时 + 异步注册窗口 | §Pattern 3 步骤 4；`probe.out` 含 `CTX7 TOOLTABLE`（`read_context_budget` 在场）/`CTX7 TOOLSCHEMA`/`CTX7 DONE` 恰 1 且 `CTX7 ERROR` = 0（`07-03` 的门同形） |
| 档位语义与「只告知不硬拦」读法 | D-01 / CTX-04 | 语义正确性机器断不了（只能断字符串在场） | 人工复核 ⑱ 所锚的注入表五行与 advisory 规则行（对 §Code Examples B 的新文案逐行比） |

## Security Domain

> Required（`security_enforcement: true`，`security_asvs_level: 1`，`security_block_on: high`）。本 phase 改动面 = build 期注入的**给 agent 读的散文** + README + 静态测试 + 计数行——无运行时代码路径、无输入解析、无新增依赖、无凭据接触。truthful 的威胁面是**构建供应链侧的指令篡改**与**证据伪造**，不是运行时注入。

### 威胁面（threat model input，planner 可直接抄入小 `<threat_model>` 块）

| # | Threat | STRIDE | 现成守卫（本 phase 只需维持/加锚，不需要新机制） |
|---|--------|--------|--------------------------------------------------|
| T-1 | `build.mjs` 的注入散文被篡改为恶旨指令，随构建分发进 3 份 SKILL.md，在真实会话被 agent 当作工作流纪律执行 | Tampering | ① 注入面收敛在 tracked `build.mjs` 两个数组（git 提交边界 + review）；② D-06 新增 ⑱ 锚：三子项/五档表/字母序/marker 漂移必红；③ build-smoke ⑤′ 3×1 marker 锁「只注入 3 份、各恰 1 份」；④ gates A/B/C 扫产物树；⑤ 上游 tarball 双哈希（若上游侧被污染）。残余（声明不夸大）：`build.mjs` 文本本身无签名，依赖仓库访问控制与 review——与仓内既有门同等级 |
| T-2 | 文案漂向「硬拦」措辞（违反 advisory-only 与 Out of Scope），后续 agent 据此拒绝用户操作 | Tampering | ⑱ `advisory only` 锚 + ⑰ README「只告知不硬拦」句在双语仍在（zh:69/en:176 已是既有行文，⑰ 可顺带锚） |
| T-3 | 42%/65536/~80% 例证数字过时，agent 误判「离兜底还有 N 点」的安全余量 | Tampering（时间面） | ⑱/⑰ `42%`+`65536` 锚锁**在场**（表述过时不红）；语义过期由 D-10 的「宿主升级时与 `check-pins` 同步复核」人工纪律兜底；注入文案只声明了「偏乐观、只作参考」，不夸大 |
| T-4 | 证据造假：没装/没跑探针却在 SUMMARY 里宣称 PASS | Spoofing / Repudiation | 纪律在案：一次性 `mkdtemp` home + `home.path` 记录 + 已装路径 `diff -q` byte 同 + `probe.out` 原始行逐字落册 + 退出码不作判据（PROJECT.md:66）+ 清理门复验真实 `~/.dsh` 零残留；verifier 重放同链（Phase 7 verifier 亲自重放先例） |
| T-5 | 上游 GSD 升级改名/删除三目标 skill，注入静默消失、检查点纪律丢失 | Tampering | D-07 锁定：`console.error` + build-smoke ⑤′ 红（发版前必被发现）；不改判构建失败（有意的 fail-visible） |
| T-6 | 注入散文把宿主内部字段/路径泄漏给模型（Info Disclosure） | Information Disclosure | 现注入文案只引用公开工具名/字段名（level/usedPct/pressureTokens/contextWindow/remainingToCompactionPct/compactionRatio）与公开公式（`07-CONTEXT` D-13 的 DSH 源码）+ 探针 `reason` 固定短语纪律（Phase 7 已有）；本 phase 新增行沿用该白名单 |

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V1 Architecture/Design | **partial** | 信任边界 = 构建管线；注入面单点（`build.mjs`）+ strip→re-add 幂等 + gates A/B/C + tarball 双哈希（上游面属 Phase 6 已交付） |
| V2/V3/V4 Authn/Session/Access | no | 本 phase 无认证/会话/授权面 |
| V5 Input Validation | no | 工具入参校验（`normalizeThresholds`）属 Phase 7 已交付，本 phase 不改 |
| V6 Cryptography | no | 无加密操作 |
| V7 Error Handling / Logging | **partial**（维持，不动） | D-07 的 `console.error` 报警行 + health「unavailable 如实报不判失败」是既有的 fail-visible 纪律，⑱ 锚锁在场 |
| V14 Configuration | no（adjacent） | `config.contextBudget` row config 本 phase 不动；README 示例行（zh:71/en:178）仍与 `index.js:49` 一致 |

**Level-1 结论：无 high-severity 新增面**。全部新增风险可由既有 ⑥ 道守卫（git 边界 / ⑰⑱ 锚 / build-smoke ⑤′ / gates / 上游双哈希 / 证据纪律）承保，phase 的 `<threat_model>` 小节的残余风险声明只需一句：`build.mjs` 源码文本无加密签名，其完整性依赖仓库访问控制与 code review（与仓内全部源文件同级，未引入新假设）。

## Sources

### Primary (HIGH confidence) — 本会话直接读取的仓内真源（全部 file:line 逐字入文）

- `build.mjs` — 注入器全量：`CONTEXT_BUDGET_BEGIN/END` :100-101、WAVE 数组 :105-126、HEALTH 数组 :128-140、`CONTEXT_BUDGET_SKILLS` :142-146、`stripContextBudget` :148-150、`injectContextBudget` :152-168（含 D-07 的 `console.error` :160）、主流程 `injectNote → injectContextBudget → gates` :425-446
- `README.md` — zh 上下文预算段 :56-71（改动点 :68）；en :163-178（改动点 :175）
- `index.js` — 工具注册门与 row config :45-70
- `context-budget.js` — `DEFAULT_THRESHOLDS`{50,65,75} :17、`HARNESS_COMPACTION_RATIO 0.8` + D-13 公式注释 :20-28、`LEVELS` 五档 :30、`SOURCES` 三值 :37、`remainingToCompactionPct` 算法 :106
- `context-budget-tool.js` — `OUTPUT_SCHEMA`（含 `compactionRatio` :34 / `remainingToCompactionPct` :35）、工具 description :53-57
- `tests/docs-consistency.test.mjs` — 16 条注册全量（①–⑯）；`readmeZh/readmeEn` 切片 :34-37；⑯ 活体计数自校验 :505-549（「预期 N」「N/N」各恰 1 处 + 动态扫描）
- `tests/build-smoke.test.mjs` — ⑤′ 3×1 marker 断言 :105-114；`canBuild` 暖缓存/registry 探测 :42-51；真实构建 timeout 420s :53
- `BUILD.md` — :16 活体计数现状逐字；:201 WR-01 指针化行（本 phase 不 touch）
- `build/lib/ctx-budget-probe.mjs` — Usage :16-19、TOOLTABLE :85-87、TOOLSCHEMA :88-96、轮询/保活 :30-31,161-183、零依赖/零 `test(` 纪律 :21-23 — 复用判定的事实基础
- 本会话实测命令输出：`node --version` v24.21.0；`dsh --version` 0.2.2-rc.5；`ls .build-cache` 含 `opengsd-gsd-core-1.23.0.tgz`；逐文件 `test(` 注册计数合计 68；README/build.mjs 中 `42%/偏乐观/只作参考/reference-only/headroom/65536` grep 零命中（D-06 动因复核）；`git log` 确认 `354db05`/`80d2f9f`，`git status` 确认仅用户三处未提交改动
- `.planning/phases/07-context-budget-tool/07-CONTEXT.md`（只读）— D-13 公式与 42% 推导：49、D-15 探针与 `MISSING_CREDENTIAL` 证据：51；以及 `08-CONTEXT.md` 引用的该文件 D-11
- `.planning/milestones/v1.0-phases/04-migration-coexistence/04-03-SUMMARY.md` — `MISSING_CREDENTIAL` 原文 :205（`llm-deepseek: no API key for provider route "deepseek-official"`）
- `.planning/phases/07-context-budget-tool/07-RESEARCH.md` Pattern 3 — 一次性 profile 取证五步命令（:234-256）
- `.planning/phases/07-context-budget-tool/07-SUMMARY.md` — probe-patch.yml 形态与探针命令（:52-58）、SC2/SC3 判读口径（:118-126）
- `.planning/phases/06-gsd-1-23-0/06-VALIDATION.md`、`.planning/phases/07-context-budget-tool/07-VALIDATION.md` — Validation 映射文件既定形制（frontmatter + Test Infrastructure + Per-Task Verification Map + Wave 0 + Manual-Only + Sign-Off）
- `.planning/REQUIREMENTS.md` — CTX-04/05/06 与 Out of Scope 原文；`.planning/ROADMAP.md` — Phase 8 Goal 与 SC1-3；`.planning/PROJECT.md` — 四条硬教训与活体计数纪律；`.planning/STATE.md` — Phase 7 悬置项、纪律 10（一次性 home）
- `.planning/phases/08-skill/08-CONTEXT.md` — 13 条锁定决策与 canonical_refs（本文件的契约源）

### Secondary (MEDIUM confidence)

- 无 — 本 phase 无外部文档依赖；宿主契约全部经 Phase 7 已实测 / 本仓文件承保。

### Tertiary (LOW confidence)

- A1（注入块长度无上限）、A4（CI 分句算术延续）——见 Assumptions Log；均为低风险且有一击即回滚/预测型行文的既有形态兜底。

## Metadata

**Confidence breakdown:**
- 改动面逐字现状（build.mjs/README/BUILD.md:16/两测试/探针）：**HIGH** — 全部本会话 Read + grep 实测，行号与数字均已在文中贴出
- docs-consistency 增量与 BUILD.md:16 连带算术：**HIGH** — 逐文件 `test(` 计数实测 68，⑯ 的执法逻辑逐行读过
- 一次性 profile 证据链：**HIGH** — 五步序列与 patch 形态引用 Phase 7 实测物（`07-SUMMARY.md`/`probe.out` 已入册的形态）；无凭据断言有 `04-03` 与 `07-SUMMARY` 两条 in-repo 实测背书
- 威胁面：**HIGH**（窄而真实）——6 条威胁全部落在既有守卫或本 phase 新锚的射程内，无新机制需求

**Research date:** 2026-11-30
**Valid until:** 2026-12-30（或任一宿主 `dsh` rc/GSD 引擎新版本落地之前——届时 A2/A3 与 BUILD.md:16 的数字需复跑复核）

## RESEARCH COMPLETE
