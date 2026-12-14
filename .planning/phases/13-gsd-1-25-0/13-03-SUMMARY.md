# Phase 13 Plan 03: UPG-03 全链锁步 Summary

版本链与计数链一次性锁步到 `1.25.0-1`:Plan A 文法共生落位、check-pins --offline exit 0、全量 99 tests / 92 pass / 0 fail / 7 skip、不变式守恒、白名单宇宙恰两文件。

## 现场记录

HEAD sha:
efbe690

- check-pins --offline: exit 0 + `pins: all consistent`（13-03-checkpins.stdout;新方案行解析走唯键规则;输出行 `(line dshnull)` 为已知装饰性残留,BUILD.md:205 叙述与文法终稿归 Phase 14）。
- build.mjs: 默认值恰 1 个 1.25.0 字面 + `默认 1.25.0` 注释;:321 regex 与 :346/:363 历史叙事逐字节未动;计数注释 73/77/73。
- pins/package: `1.25.0-1` + `matrix.gsd ["1.25.0","1.24.0"]`;lines/tested/matrix.dsh 键面零触碰（无顶层行指示字段,prohibition 2 全守）。
- 守卫锚点: docs-consistency 旧串零残留;version.test 恰 2 处回归样本（轴第二值 true + parseDeclaredVersion line '022'）;ROW_1250 在场;compat 七格 6×1.25.0+1×1.24.0。
- 文档/计数: BUILD 零 1.24.0 ∧ 15×1.25.0、:29 三数 = 13-02 实测 77/300/73;README/locale 零 72（hook 17 未动）;CHANGELOG 首 dated 条目 `## [1.25.0-1] - 2026-12-14` == pkg.version;run-gates gate C 73 零残余（13-02 前置片）。
- npm test（13-03-npmtest.stdout）: 99 tests / 92 pass / 0 fail / 7 skipped;build-smoke 真跑 ✔（77 树/73×1/identity/桥接守卫,token 无 skip 标记）;WR-01 篡改负向 exit 2 ✔。
- uat live 尝试（13-03-uat.stdout）: hook ①② 真跑绿;live 5 例 skip 原因逐字: DEEPSEEK_API_KEY 未设 / zstd 不可用 / DSH_UAT_TGZ 未设（零伪造绿）。
- 不变式: skills 73/73;upstream context-budget 124↔125 字节 identical;built↔upstream 恰 4 处 DSH 方言定位 hunk（/gsd- 命令语法、$DSH_HOME、$DSH_PROFILE_DIR;13-03-cb-built.diff + verify-cb-dialect.mjs）;registry==build/assets、命令 hook 17、零 cursor/statusline;README 零版本串。
- 白名单宇宙: `1.24.0-1.dsh022` 恰于 {CHANGELOG.md, tests/version.test.mjs}。
- Plan A 落点声明（lead 复核面）: parseDeclaredVersion 新增 + (d)/(e) 双形态门面;parseVersion/validateVersion/matrixTraceability 三导出与 (g)-(k)/WR-06 逐字节未动;pins 无新顶层字段。

## 偏差（计划内矛盾/漏列,现场证据驱动,未改计划文件）

1. **任务 1 门 3 与白名单门同计划互斥**（old-str==0 双文件 vs 白名单要求 version.test 在宇宙 + Task1 步骤 4 要求保留回归样本）→ 按 CONTEXT 锁定决议「旧串白名单宇宙 = CHANGELOG + version.test 回归样本」执行:docs 域零、version.test==2 回归样本（授权面更强,whitelist 门全绿）。
2. **build-smoke test 漏列**（fail-closed 计数门 72/76→73/77,计划 files_modified 未含）→ 不转 npm test 必红;同族旋转落位（5 处注释/标题 + 1 处 live 断言）,加计 files_modified。
3. **docs-consistency ③**（dsh-gsd@ 示例 parseVersion 严格门）与 BUILD.md:202 旋转后新方案字面互斥 → 消费面切 parseDeclaredVersion（声明双形态合法;计划内未点名,属 Plan A 的必然消费面）。
4. **context-budget cmp 门字面**（built cmp up125 exit 0）被构建管线 DSH 方言改写天然打破（设计如此）→ 等价更严判据:upstream 124↔125 identical + built↔upstream 恰 4 处方言 hunk。
5. **build-smoke gates 行**在测试内 execFile 捕获、不透传外层 → 真跑判据改 ✔/﹣ 标记 + 三档 stdout gates 行复证。
6. 计划门缺陷修复:grep -c 双文件计数口径、new-str 累计数。

## 边界声明

本波零 git 写;tracked 改动 = 17 文件 files_modified + 偏差 2/3 的两测试文件;发布面零动作（Phase 15）;真实 ~/.dsh 零触碰;证据全在 /tmp/gsd13-evidence/。
