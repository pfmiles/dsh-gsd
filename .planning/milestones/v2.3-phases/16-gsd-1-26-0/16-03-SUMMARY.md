# Phase 16 Plan 03: UPG-03 全链锁步 Summary

**status: complete** — 版本链一次性锁步到 `1.26.0-1`；零文法动作；check-pins --offline exit 0、全量 102 / 93 pass / 0 fail / 9 skip、build-smoke 真跑零 skip、不变式守恒、白名单宇宙在设计面。

## 现场记录

HEAD sha:
9562d8e4f01ef1707e225bf4266f526bad6e30a8

- **check-pins --offline**: exit 0 + `pins: all consistent (line dsh022)`（16-03-checkpins.stdout；改前基线同绿）。
- **build.mjs**: 默认值恰 1 个 1.26.0 字面 + `默认 1.26.0` 注释；:321 regex 与 :11 计数注释「73 SKILL.md」、:346/:363 历史叙事逐字节未动（git diff 恰 :319/:320 两行）。
- **pins/package**: `1.26.0-1` + `matrix.gsd ["1.26.0","1.25.0"]`；currentLine/lines/tested/matrix.dsh/node 键零触碰；desc `(73 skills,` 零旋转。
- **tests 锚点**: version.test ① ② ③ ④ ⑥ 换面 + ③④ 新轴句（`1.25.0-1` true / `1.26.0-1.dsh022` false），⑤ 零触碰、注册数恒 102；docs-consistency 旧串 0 / 新串 3；notices ROW_1260 byte-exact + 五旧行；bdr ① ② ③ 旋转 + ④ ⑤ 零触碰。
- **compat 七格**: 6×1.26.0 + 1×1.25.0 回归格、1.24.0 零残留；env 表达式恒等形态 `matrix.gsd == '1.25.0' && '73' || '73'`；compat-matrix.test ② ⑦ 实测绿。
- **BUILD**: 15+2 锚旋转（`1.25.0` 恰 1 = 回滚全字面、`1.26.0` = 15 行、1.24 面零残留）；:29 成功形态三数 = 16-02 实测 **315 files / 77 trees / 73 skills**（直接构建 16-03-build.stdout 复证同值）；§⑦ canonical 表 1.26.0 双哈希 + 2026-12-27；:16 活体计数行零触碰。
- **CHANGELOG**: 新 dated 首条目 `## [1.26.0-1] - 2026-12-27` == pkg.version == pins.version（docs-consistency ⑧ 绿）；「路径改写面 300 → 315」声明在场；历史条目零改写；LEGACY_RELEASES 无变化（version.test ⑤绿）。
- **run-gates.sh**: 注释面三处旋转（1.24.0/72 → 1.25.0/73 恒等叙述），`72` 零残留、`:-73` 恰 2、gate A/B 全文与 :99 功能值/比较逻辑零触碰、bash -n 绿。
- **npm test（16-03-npmtest.stdout）**: **102 tests / 93 pass / 0 fail / 9 skipped**，exit 0。skip 身份逐条：plugin-boot ①③ = host packages（@deepseek-ai/dsh-*）本 checkout 未装且 DSH_INSTALL_DIR 未设（2 条）；uat-harness ③④⑤⑥⑦ = DSH_UAT_LIVE 未设/DEEPSEEK_API_KEY 未设/无 tgz（5 条）；uat-harness ①② = DSH_UAT_LIVE 未设（2 条）。相对 15-01 记录基线 95/7 的 +2 skip/−2 pass 全部归因 host 包缺席，零未归因 skip。
- **build-smoke 真跑**: 全量内含 + 单跑（16-03-buildsmoke.log）2 tests / 2 pass / 0 skip；直接 `node build.mjs` 默认档 exit 0 + `gates: all passed (A/B/C)` + `copied 77 trees, rewrote paths in 315 files, injected notes into 73 skills (73 total)`（16-03-build.stdout 逐字留证）。
- **on-crash-chain**: 产物树 1.26.0（== matrix.gsd[0]）下 ① ② 真跑绿（非 skip）。
- **uat live 尝试（16-03-uat.stdout）**: `DSH_UAT_LIVE=1` 下 hook ①②（UAT-04）真跑 exit 0；5 条 live 档 skip 原因逐字（无 API key / 无 tgz），零伪造绿。
- **不变式**: skills 73/73；upstream context-budget 两次独立解包字节 identical（A）+ built↔upstream 恰 4 hunk 且 4/4 全部落在已文档化 DSH 方言三类别（/gsd- 命令语法×2、$DSH_HOME、$DSH_PROFILE_DIR——13-03 Deviation #4 既定设计面，逐 pair token-strip 验证，16-03-cb-built.diff）；config==build/assets + 零 cursor|statusline + hooks 17（docs-consistency ㉒绿）；README 零版本串；upgrade-surface 2/2/0/0。
- **白名单宇宙（16-03-whitelist.stdout）**: legacy 针 `1.24.0-1.dsh022` 恰 {CHANGELOG, version.test, check-pins} 3 文件；prev-release 针 `1.25.0-1` 恰 {BUILD(回滚×1), CHANGELOG(5), version.test(3), bdr(3), check-pins(2 处文法文档示例)} 5 文件（16-PLAN-CHECK 执行期增补裁决：prohibition 禁改 check-pins 层级高于设计集枚举，锁定实现胜）。
- **零文法动作落点（lead 复核面）**: `git diff -- build/lib/check-pins.mjs` = 0 行；README/locale/package desc/upgrade-surface 73 面零旋转；零新 test 注册（102 恒等，docs-consistency ⑯ 自校验绿）。
- **footprint**: git porcelain 非 .planning 恰 12 文件（files_modified 全集），无越界改动。

## Deviations

1. **prev-release 白名单集扩展**（16-PLAN-CHECK 已登记裁决）：`1.25.0-1` 在 check-pins.mjs 恰 2 处（:27 文法文档示例/:152 报错文案示例），该文件逐字节禁改 → 设计集补全为 5 文件执行同名门，零遗漏判据不变。
2. **BUILD gate C 三处叙述改词**（16-PLAN-CHECK 已登记裁决）：计划建议的「env 注入 73(1.25.0 回归档格…)」叙述字面与同计划硬门 `1.25.0` 恰 1 互斥 → 硬门胜，:81/:87/:111 用零旧字面等价措辞（:81 为 grep 普查补出的同族第三处），机制/恒等语义全保留。
3. **plan Task 3 gate i2 的 cmp-identical 判据**对 context-budget 按构造不成立（13-03 Deviation #4 既定设计面：构建管线 DSH 方言改写）→ 以锁定实现胜的等价更严判据执行（上游双解包 identical + built↔upstream 恰 4 方言 hunk，逐 pair 验证；13-03 同型先例）。
4. 计划 verify 内嵌 `grep -qF` 的双反斜杠行（:321 regex 锚）在真实 bash 执行时过度转义不命中 → 以等价现场证据（文件行字节逐字 + git diff 恰两行）复核通过；判据未改。

## 边界声明

本波零 git 写；tracked 改动 = 12 文件（files_modified 全集）+ 16-03-SUMMARY.md + 16-PLAN-CHECK.md 裁决增补；发布面零动作（Phase 17）；真实 ~/.dsh 零触碰。BUILD.md:16 本地/CI 子句回填归 PUB-01（发布前门）；本轮实测终值 102/93/0/9 已留证供回填。
