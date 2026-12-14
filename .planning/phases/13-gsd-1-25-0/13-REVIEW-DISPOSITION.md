---
phase: 13-gsd-1-25-0
dispositioned: 2026-12-14T08:14:00Z
review_path: .planning/phases/13-gsd-1-25-0/13-REVIEW.md
rounds: 2
fix_iterations: 1
findings_total: 3
findings_fixed: 2
findings_accepted_advisory: 1
findings_open: 0
status: all_dispositioned
---

# Phase 13: Code Review Disposition

**执行形态:** 单会话双角色(委派深度已满,reviewer 维度独立只读审查 → fixer 维度独立修复)。
**修复纪律:** 只动实现文件;零新 test() 注册;每 finding 独立原子提交(gsd_run query commit,禁 git add -A);每轮修复后复跑受影响测试 + `node build/lib/check-pins.mjs --offline`;未创建/未提交 REVIEW-FIX.md(deja 先例:REVIEW-FIX 不入库),修复证据全部落在本文件。

## 逐 finding disposition

### WR-01(dshnull 行标签泄漏)— **fixed** ✅

- **严重度:** Warning
- **位置:** `build/lib/check-pins.mjs` (:152-163 (e) 段、:163/:170/:178/:191/:194×2/:202/:267 诊断/成功行)
- **问题:** 新方案(pv.line === null)下,成功行打印 `pins: all consistent (line dshnull)`,错误文案
  打印 `line dshnull.*`,与 BUILD.md:205 文档口径 `(line dsh022)` 互漂,行标签不可定位。
- **修复:** (e) 段引入 `lineKey` 单一标签导出(旧方案 lineKey = pv.line,新方案 = pins.lines 唯一键),
  8 处插值 `dsh${pv.line}` → `dsh${lineKey}`。门语义/exit 码零变化。
- **验证:** `node --check` 通过;`check-pins --offline` exit 0 且现场输出
  `pins: all consistent (line dsh022)`;受影响子套件 47/47;全量 npm test 99/92/7/0。
- **提交:** `c865f48` fix(13): WR-01 derive effective pins line label for new-scheme diagnostics

### WR-02(gate (d) 文案只载旧文法)— **fixed** ✅

- **严重度:** Warning
- **位置:** `build/lib/check-pins.mjs:137`
- **问题:** 非法版本格式拒绝文案只写 `<gsd-ver>-<rev>.dsh<line>` 单一形态,本 phase 起验收文法
  已是双形态,文案会把工程师纠正动作引向旧文法。
- **修复:** 文案追加 `or new-scheme <gsd-ver>-<rev> e.g. 1.25.0-1` 双形态措辞,判定逻辑零变化。
- **验证:** 同 WR-01 验证面;无任何测试硬锚旧文案(全仓 grep 确认)。
- **提交:** `a8f14b6` fix(13): WR-02 dual-form wording in gate (d) invalid-format message

### IN-01(BUILD.md :201/:202 示例对语义)— **accepted-advisory(不阻塞)** ⚪

- **严重度:** Info
- **位置:** `BUILD.md:201-202`
- **问题:** :201 升级示例钉在历史版本 `1.20.2-1.dsh022`(201-轮留存,plan 明文零触碰、test ④ 守护),
  :202 回滚示例按 13-03 plan 旋转为当前版本 `1.25.0-1`;两行连读时「回滚」指向最新字面,语义自相矛盾。
- **理由(不阻塞):** 1.24 轮同构先例已确立「:201 零触碰 / :202 旋转到当前版本」的既定旋转口径
  (13-03 Task 2 note 1 明文);结构性重排会动 test ④ 守护的历史叙事,与本 phase「零结构改写」
  边界冲突。移交 Phase 14(版本串文法与文档面字样整理)一并重排,不阻塞 Phase 13 交付。

## 循环轮次账

| 轮次 | findings 数(CR/WR/IN) | 处置 | 状态 |
| --- | --- | --- | --- |
| R1 review | 0 / 2 / 1 | — | issues_found |
| R1 fix(1 次迭代) | WR-01 → `c865f48`;WR-02 → `a8f14b6`;IN-01 → 呈报 lead 口径内 advisory | 0 open | 全绿 |
| R2 review | 0 / 0 / 0(修复复核无新发现) | — | **clean** |

未超 4 轮上限(1 次修复迭代即收敛)。

## 最终验证证据(R2 后)

- `node build/lib/check-pins.mjs --offline` → exit 0,`pins: all consistent (line dsh022)`。
- `npm test`(`node --test --test-concurrency=1 tests/*.test.mjs`)→ 99 tests / 92 pass / 7 skip
  (uat-harness live/hook 7 例)/ 0 fail,exit 0;build-smoke 真跑未 skip(真实构建 5.5s,
  77 树 + adapter 73×1 + ①′ realN==300==BUILD.md 声明)。
- 白名单宇宙门:`1.24.0-1.dsh022` 生存处恰 {CHANGELOG.md, tests/version.test.mjs}。
- 快速子套件(version/docs-consistency/notices-consistency/build-docs-rotation/compat-matrix/
  upgrade-surface)47/47、0 skip。

## 本轮提交清单

| 提交 | 内容 |
| --- | --- |
| `c865f48` | fix(13): WR-01(见上) |
| `a8f14b6` | fix(13): WR-02(见上) |
| `9c6e5a0`(本文件同波) | docs(13): code review artifacts — 13-REVIEW.md(clean) + 13-REVIEW-DISPOSITION.md |

## Phase 14 承接注意点(check-pins 双形态门面 × VER-01/02 接口面)

1. **`parseDeclaredVersion` 是临时门面**:Phase 14 VER-01 重写版本串文法时,应把 (d) 段切回
   正式解析器;`parseVersion`/`validateVersion` 未动是过渡契约(新方案字面 `validateVersion
   === false`,version.test ③ 显式断言锁住)。
2. **(e) 唯键规则是临时语义**:VER-02 引入 pins 顶层行指示字段时,必须把
   `lineKeys.length !== 1 → exit 2` 替换为「顶层字段 → lines[<field>]」显式行定位,并补
   多行 pins + 新方案字面的负向 fixture(本 phase 不得新增 test() 注册,该负向态目前只由
   compat-matrix.test ⑥ 的 check-pins 真实 spawn 间接覆盖)。
3. **诊断标签已单点化**:修复后所有文案走 `lineKey`,Phase 14 换行定位机制时文案面无需再改;
   新机制必须保持 `lineKey` 语义为「最终裁决的行键」。
4. **BUILD.md :201/:202 示例对**(IN-01)与 docs 面字样整理一并重排(升级 = 当前版本、
   回滚 = 上一版本串)。
5. **下一版本追级旋转面**(notices-consistency ROW 常量 / build-docs-rotation 四锚 /
   compat-matrix 七格 / docs-consistency ⑧ 字面 / BUILD.md 15 处锚)全为 pins 派生或显式锚,
   旋转时沿用本 phase 的「先 pins 单点 → 全链同波」顺序。

---

_Dispositioned: 2026-12-14T08:14:00Z_
_Orchestrator: phase13-reviewer_
